export interface Note {
  _id: string;
  title: string;
  content: string;
  author: string;
  tags: string[];
  isPinned: boolean;
  isArchived: boolean;
  color?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNoteFormData {
  title: string;
  content: string;
  tags?: string[];
  isPinned?: boolean;
  isArchived?: boolean;
  color?: string;
}

export interface UpdateNoteFormData {
  title?: string;
  content?: string;
  tags?: string[];
  isPinned?: boolean;
  isArchived?: boolean;
  color?: string;
}

export interface NoteFilters {
  isPinned?: boolean;
  isArchived?: boolean;
  color?: string;
  tags?: string[];
}
