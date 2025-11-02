import { describe, test, expect, beforeEach, afterEach } from '@jest/globals';
import type { Note, CreateNoteFormData, UpdateNoteFormData } from '../types/note';
import { createNoteSchema, updateNoteSchema } from '../lib/validations';

describe('Notes Workflow', () => {
  // Mock note data
  const mockNote: Note = {
    _id: 'note123',
    title: 'Test Note',
    content: '<p>This is test content</p>',
    author: 'user123',
    tags: ['test', 'demo'],
    isPinned: false,
    isArchived: false,
    color: '#FFEB3B',
    createdAt: '2025-11-02T00:00:00.000Z',
    updatedAt: '2025-11-02T00:00:00.000Z',
  };

  const mockNotes: Note[] = [
    mockNote,
    {
      _id: 'note124',
      title: 'Pinned Note',
      content: '<p>Important note</p>',
      author: 'user123',
      tags: ['important'],
      isPinned: true,
      isArchived: false,
      color: '#FF5722',
      createdAt: '2025-11-01T00:00:00.000Z',
      updatedAt: '2025-11-01T00:00:00.000Z',
    },
    {
      _id: 'note125',
      title: 'Archived Note',
      content: '<p>Old note</p>',
      author: 'user123',
      tags: [],
      isPinned: false,
      isArchived: true,
      createdAt: '2025-10-01T00:00:00.000Z',
      updatedAt: '2025-10-01T00:00:00.000Z',
    },
  ];

  // Mock localStorage for storing notes data
  let localStorageMock: { [key: string]: string };

  beforeEach(() => {
    localStorageMock = {};

    Storage.prototype.getItem = jest.fn((key: string) => localStorageMock[key] || null);
    Storage.prototype.setItem = jest.fn((key: string, value: string) => {
      localStorageMock[key] = value;
    });
    Storage.prototype.removeItem = jest.fn((key: string) => {
      delete localStorageMock[key];
    });
    Storage.prototype.clear = jest.fn(() => {
      localStorageMock = {};
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Note Creation', () => {
    test('should validate required fields for creating note', () => {
      const invalidNote = {
        title: '',
        content: '',
      };

      const result = createNoteSchema.safeParse(invalidNote);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues.some(issue => issue.path.includes('title'))).toBe(true);
        expect(result.error.issues.some(issue => issue.path.includes('content'))).toBe(true);
      }
    });

    test('should validate title length constraints', () => {
      const longTitle = 'a'.repeat(201);
      const invalidNote = {
        title: longTitle,
        content: 'Valid content',
      };

      const result = createNoteSchema.safeParse(invalidNote);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues.some(
          issue => issue.path.includes('title') && issue.message.includes('200')
        )).toBe(true);
      }
    });

    test('should validate content length constraints', () => {
      const longContent = 'a'.repeat(10001);
      const invalidNote = {
        title: 'Valid title',
        content: longContent,
      };

      const result = createNoteSchema.safeParse(invalidNote);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues.some(
          issue => issue.path.includes('content') && issue.message.includes('10000')
        )).toBe(true);
      }
    });

    test('should validate color format (hex)', () => {
      const invalidNote = {
        title: 'Valid title',
        content: 'Valid content',
        color: 'red', // Invalid - not hex
      };

      const result = createNoteSchema.safeParse(invalidNote);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues.some(
          issue => issue.path.includes('color') && issue.message.includes('hex')
        )).toBe(true);
      }
    });

    test('should accept valid hex color format', () => {
      const validNote = {
        title: 'Valid title',
        content: 'Valid content',
        color: '#FFEB3B',
      };

      const result = createNoteSchema.safeParse(validNote);
      expect(result.success).toBe(true);
    });

    test('should create note with all optional fields', () => {
      const newNote: CreateNoteFormData = {
        title: 'New Note',
        content: '<p>New content</p>',
        tags: ['tag1', 'tag2'],
        isPinned: true,
        isArchived: false,
        color: '#4CAF50',
      };

      const result = createNoteSchema.safeParse(newNote);
      expect(result.success).toBe(true);
    });

    test('should create note with only required fields', () => {
      const minimalNote: CreateNoteFormData = {
        title: 'Minimal Note',
        content: 'Minimal content',
      };

      const result = createNoteSchema.safeParse(minimalNote);
      expect(result.success).toBe(true);
    });
  });

  describe('Note Update', () => {
    test('should allow partial updates', () => {
      const partialUpdate: UpdateNoteFormData = {
        title: 'Updated Title',
      };

      const result = updateNoteSchema.safeParse(partialUpdate);
      expect(result.success).toBe(true);
    });

    test('should validate title length on update', () => {
      const longTitle = 'a'.repeat(201);
      const update: UpdateNoteFormData = {
        title: longTitle,
      };

      const result = updateNoteSchema.safeParse(update);
      expect(result.success).toBe(false);
    });

    test('should validate content length on update', () => {
      const longContent = 'a'.repeat(10001);
      const update: UpdateNoteFormData = {
        content: longContent,
      };

      const result = updateNoteSchema.safeParse(update);
      expect(result.success).toBe(false);
    });

    test('should update multiple fields', () => {
      const update: UpdateNoteFormData = {
        title: 'Updated Title',
        content: '<p>Updated content</p>',
        tags: ['updated'],
        isPinned: true,
      };

      const result = updateNoteSchema.safeParse(update);
      expect(result.success).toBe(true);
    });

    test('should toggle isPinned status', () => {
      const update: UpdateNoteFormData = {
        isPinned: true,
      };

      const result = updateNoteSchema.safeParse(update);
      expect(result.success).toBe(true);
      expect(result.data?.isPinned).toBe(true);
    });

    test('should toggle isArchived status', () => {
      const update: UpdateNoteFormData = {
        isArchived: true,
      };

      const result = updateNoteSchema.safeParse(update);
      expect(result.success).toBe(true);
      expect(result.data?.isArchived).toBe(true);
    });

    test('should update note color', () => {
      const update: UpdateNoteFormData = {
        color: '#E91E63',
      };

      const result = updateNoteSchema.safeParse(update);
      expect(result.success).toBe(true);
    });
  });

  describe('Note Tags Management', () => {
    test('should add tags to note', () => {
      const noteWithTags: CreateNoteFormData = {
        title: 'Tagged Note',
        content: 'Content with tags',
        tags: ['javascript', 'typescript', 'react'],
      };

      const result = createNoteSchema.safeParse(noteWithTags);
      expect(result.success).toBe(true);
      expect(result.data?.tags).toHaveLength(3);
    });

    test('should update tags array', () => {
      const update: UpdateNoteFormData = {
        tags: ['new-tag1', 'new-tag2'],
      };

      const result = updateNoteSchema.safeParse(update);
      expect(result.success).toBe(true);
      expect(result.data?.tags).toEqual(['new-tag1', 'new-tag2']);
    });

    test('should allow empty tags array', () => {
      const noteWithoutTags: CreateNoteFormData = {
        title: 'No Tags',
        content: 'Content without tags',
        tags: [],
      };

      const result = createNoteSchema.safeParse(noteWithoutTags);
      expect(result.success).toBe(true);
      expect(result.data?.tags).toHaveLength(0);
    });

    test('should handle tags as optional', () => {
      const noteWithoutTags: CreateNoteFormData = {
        title: 'No Tags',
        content: 'Content without tags',
      };

      const result = createNoteSchema.safeParse(noteWithoutTags);
      expect(result.success).toBe(true);
    });
  });

  describe('Note Filtering', () => {
    test('should filter pinned notes', () => {
      const pinnedNotes = mockNotes.filter(note => note.isPinned);
      expect(pinnedNotes).toHaveLength(1);
      expect(pinnedNotes[0].title).toBe('Pinned Note');
    });

    test('should filter archived notes', () => {
      const archivedNotes = mockNotes.filter(note => note.isArchived);
      expect(archivedNotes).toHaveLength(1);
      expect(archivedNotes[0].title).toBe('Archived Note');
    });

    test('should filter active notes (not archived)', () => {
      const activeNotes = mockNotes.filter(note => !note.isArchived);
      expect(activeNotes).toHaveLength(2);
    });

    test('should filter notes by color', () => {
      const yellowNotes = mockNotes.filter(note => note.color === '#FFEB3B');
      expect(yellowNotes).toHaveLength(1);
      expect(yellowNotes[0].title).toBe('Test Note');
    });

    test('should filter notes by tag', () => {
      const testTaggedNotes = mockNotes.filter(note => 
        note.tags.includes('test')
      );
      expect(testTaggedNotes).toHaveLength(1);
      expect(testTaggedNotes[0].tags).toContain('test');
    });

    test('should filter notes by multiple tags', () => {
      const multiTaggedNotes = mockNotes.filter(note => 
        note.tags.includes('test') && note.tags.includes('demo')
      );
      expect(multiTaggedNotes).toHaveLength(1);
    });

    test('should combine multiple filters', () => {
      const filteredNotes = mockNotes.filter(note => 
        !note.isArchived && note.isPinned
      );
      expect(filteredNotes).toHaveLength(1);
      expect(filteredNotes[0].title).toBe('Pinned Note');
    });
  });

  describe('Note Sorting', () => {
    test('should sort notes by creation date (newest first)', () => {
      const sortedNotes = [...mockNotes].sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      expect(sortedNotes[0].title).toBe('Test Note');
      expect(sortedNotes[2].title).toBe('Archived Note');
    });

    test('should sort notes by title alphabetically', () => {
      const sortedNotes = [...mockNotes].sort((a, b) => 
        a.title.localeCompare(b.title)
      );
      expect(sortedNotes[0].title).toBe('Archived Note');
      expect(sortedNotes[1].title).toBe('Pinned Note');
      expect(sortedNotes[2].title).toBe('Test Note');
    });

    test('should prioritize pinned notes', () => {
      const sortedNotes = [...mockNotes].sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return 0;
      });
      expect(sortedNotes[0].isPinned).toBe(true);
    });
  });

  describe('Note Search', () => {
    test('should search notes by title', () => {
      const searchTerm = 'test';
      const results = mockNotes.filter(note => 
        note.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
      expect(results).toHaveLength(1);
      expect(results[0].title).toBe('Test Note');
    });

    test('should search notes by content', () => {
      const searchTerm = 'important';
      const results = mockNotes.filter(note => 
        note.content.toLowerCase().includes(searchTerm.toLowerCase())
      );
      expect(results).toHaveLength(1);
      expect(results[0].title).toBe('Pinned Note');
    });

    test('should search notes case-insensitively', () => {
      const searchTerm = 'TEST';
      const results = mockNotes.filter(note => 
        note.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
      expect(results).toHaveLength(1);
    });

    test('should return empty array for no matches', () => {
      const searchTerm = 'nonexistent';
      const results = mockNotes.filter(note => 
        note.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
      expect(results).toHaveLength(0);
    });

    test('should search across title and content', () => {
      const searchTerm = 'note';
      const results = mockNotes.filter(note => 
        note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        note.content.toLowerCase().includes(searchTerm.toLowerCase())
      );
      expect(results.length).toBeGreaterThan(0);
    });
  });

  describe('Note Data Integrity', () => {
    test('should maintain note structure', () => {
      expect(mockNote).toHaveProperty('_id');
      expect(mockNote).toHaveProperty('title');
      expect(mockNote).toHaveProperty('content');
      expect(mockNote).toHaveProperty('author');
      expect(mockNote).toHaveProperty('tags');
      expect(mockNote).toHaveProperty('isPinned');
      expect(mockNote).toHaveProperty('isArchived');
      expect(mockNote).toHaveProperty('createdAt');
      expect(mockNote).toHaveProperty('updatedAt');
    });

    test('should have valid date formats', () => {
      const createdDate = new Date(mockNote.createdAt);
      const updatedDate = new Date(mockNote.updatedAt);
      expect(createdDate).toBeInstanceOf(Date);
      expect(updatedDate).toBeInstanceOf(Date);
      expect(isNaN(createdDate.getTime())).toBe(false);
      expect(isNaN(updatedDate.getTime())).toBe(false);
    });

    test('should have valid boolean flags', () => {
      expect(typeof mockNote.isPinned).toBe('boolean');
      expect(typeof mockNote.isArchived).toBe('boolean');
    });

    test('should have tags as array', () => {
      expect(Array.isArray(mockNote.tags)).toBe(true);
    });

    test('should handle optional color field', () => {
      const noteWithColor = mockNotes[0];
      const noteWithoutColor = mockNotes[2];
      
      expect(noteWithColor.color).toBeDefined();
      expect(noteWithoutColor.color).toBeUndefined();
    });
  });

  describe('HTML Content Handling', () => {
    test('should preserve HTML content', () => {
      const noteWithHTML: CreateNoteFormData = {
        title: 'HTML Note',
        content: '<p><strong>Bold</strong> and <em>italic</em> text</p>',
      };

      const result = createNoteSchema.safeParse(noteWithHTML);
      expect(result.success).toBe(true);
      expect(result.data?.content).toContain('<strong>');
      expect(result.data?.content).toContain('<em>');
    });

    test('should handle complex HTML structures', () => {
      const complexHTML = `
        <h1>Heading</h1>
        <p>Paragraph with <a href="#">link</a></p>
        <ul>
          <li>Item 1</li>
          <li>Item 2</li>
        </ul>
      `;

      const noteWithComplexHTML: CreateNoteFormData = {
        title: 'Complex HTML',
        content: complexHTML,
      };

      const result = createNoteSchema.safeParse(noteWithComplexHTML);
      expect(result.success).toBe(true);
      expect(result.data?.content).toContain('<h1>');
      expect(result.data?.content).toContain('<ul>');
    });

    test('should handle empty paragraphs', () => {
      const emptyParagraph = '<p></p>';
      const noteWithEmptyP: CreateNoteFormData = {
        title: 'Empty Paragraph',
        content: emptyParagraph,
      };

      const result = createNoteSchema.safeParse(noteWithEmptyP);
      expect(result.success).toBe(true);
    });
  });

  describe('Note Colors', () => {
    test('should accept valid color codes', () => {
      const validColors = ['#FFEB3B', '#4CAF50', '#2196F3', '#FF5722', '#9C27B0'];
      
      validColors.forEach(color => {
        const note: CreateNoteFormData = {
          title: 'Colored Note',
          content: 'Content',
          color,
        };
        const result = createNoteSchema.safeParse(note);
        expect(result.success).toBe(true);
      });
    });

    test('should reject invalid color formats', () => {
      const invalidColors = ['red', 'rgb(255,0,0)', '#FFF', '#GGGGGG', 'blue'];
      
      invalidColors.forEach(color => {
        const note: CreateNoteFormData = {
          title: 'Colored Note',
          content: 'Content',
          color,
        };
        const result = createNoteSchema.safeParse(note);
        expect(result.success).toBe(false);
      });
    });

    test('should allow lowercase hex colors', () => {
      const note: CreateNoteFormData = {
        title: 'Colored Note',
        content: 'Content',
        color: '#ffffff',
      };
      const result = createNoteSchema.safeParse(note);
      expect(result.success).toBe(true);
    });

    test('should allow uppercase hex colors', () => {
      const note: CreateNoteFormData = {
        title: 'Colored Note',
        content: 'Content',
        color: '#FFFFFF',
      };
      const result = createNoteSchema.safeParse(note);
      expect(result.success).toBe(true);
    });
  });

  describe('Edge Cases', () => {
    test('should handle very long tag names', () => {
      const longTag = 'a'.repeat(50);
      const note: CreateNoteFormData = {
        title: 'Note with long tag',
        content: 'Content',
        tags: [longTag],
      };
      const result = createNoteSchema.safeParse(note);
      expect(result.success).toBe(true);
    });

    test('should handle many tags', () => {
      const manyTags = Array.from({ length: 20 }, (_, i) => `tag${i}`);
      const note: CreateNoteFormData = {
        title: 'Note with many tags',
        content: 'Content',
        tags: manyTags,
      };
      const result = createNoteSchema.safeParse(note);
      expect(result.success).toBe(true);
      expect(result.data?.tags).toHaveLength(20);
    });

    test('should handle special characters in title', () => {
      const note: CreateNoteFormData = {
        title: 'Note with $pecial Ch@racter$! & symbols',
        content: 'Content',
      };
      const result = createNoteSchema.safeParse(note);
      expect(result.success).toBe(true);
    });

    test('should handle unicode characters', () => {
      const note: CreateNoteFormData = {
        title: 'Note with emoji 📝✨🎉',
        content: 'Content with unicode: こんにちは 你好',
      };
      const result = createNoteSchema.safeParse(note);
      expect(result.success).toBe(true);
    });

    test('should handle exact length limits', () => {
      const exactTitle = 'a'.repeat(200);
      const exactContent = 'a'.repeat(10000);
      
      const note: CreateNoteFormData = {
        title: exactTitle,
        content: exactContent,
      };
      const result = createNoteSchema.safeParse(note);
      expect(result.success).toBe(true);
    });
  });
});
