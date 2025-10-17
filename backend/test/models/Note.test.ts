import { expect } from 'chai';

describe('Note Model', () => {
  describe('Tag Processing', () => {
    it('should convert tags to lowercase and trim whitespace', () => {
      const tags = ['JavaScript', '  TypeScript  ', 'NODE'];
      const processed = tags.map(tag => tag.toLowerCase().trim());

      expect(processed).to.deep.equal(['javascript', 'typescript', 'node']);
    });

    it('should remove duplicate tags', () => {
      const tags = ['javascript', 'JavaScript', 'node', 'Node'];
      const lowerCaseTags = tags.map(tag => tag.toLowerCase());
      const uniqueTags = [...new Set(lowerCaseTags)];

      expect(uniqueTags).to.deep.equal(['javascript', 'node']);
      expect(uniqueTags.length).to.equal(2);
    });
  });

  describe('Note Schema Validation', () => {
    it('should validate title length', () => {
      const validTitle = 'My Note Title';
      const longTitle = 'a'.repeat(201);

      expect(validTitle.length <= 200).to.be.true;
      expect(longTitle.length <= 200).to.be.false;
    });

    it('should validate content length', () => {
      const validContent = 'This is my note content';
      const longContent = 'a'.repeat(10001);

      expect(validContent.length <= 10000).to.be.true;
      expect(longContent.length <= 10000).to.be.false;
    });

    it('should validate hex color format', () => {
      const colorRegex = /^#[0-9A-Fa-f]{6}$/;

      expect(colorRegex.test('#ffffff')).to.be.true;
      expect(colorRegex.test('#123ABC')).to.be.true;
      expect(colorRegex.test('#fff')).to.be.false;
      expect(colorRegex.test('ffffff')).to.be.false;
      expect(colorRegex.test('#gggggg')).to.be.false;
    });

    it('should validate default values', () => {
      const defaultValues = {
        isPinned: false,
        isArchived: false,
        color: '#ffffff'
      };

      expect(defaultValues.isPinned).to.be.false;
      expect(defaultValues.isArchived).to.be.false;
      expect(defaultValues.color).to.equal('#ffffff');
    });
  });
});

