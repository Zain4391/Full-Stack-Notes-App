import mongoose, { Document, Schema } from 'mongoose';

export interface INote extends Document {
  title: string;
  content: string;
  author: mongoose.Types.ObjectId;
  tags: string[];
  isPinned: boolean;
  isArchived: boolean;
  color?: string;
  createdAt: Date;
  updatedAt: Date;
}

const NoteSchema = new Schema<INote>({
  title: {
    type: String,
    required: [true, 'Note title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  content: {
    type: String,
    required: [true, 'Note content is required'],
    trim: true,
    maxlength: [10000, 'Content cannot exceed 10000 characters']
  },
  author: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Note author is required']
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [30, 'Tag cannot exceed 30 characters']
  }],
  isPinned: {
    type: Boolean,
    default: false
  },
  isArchived: {
    type: Boolean,
    default: false
  },
  color: {
    type: String,
    default: '#ffffff',
    match: [/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex color code']
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      const { __v, ...noteObject } = ret;
      return noteObject;
    }
  }
});


// Pre-save middleware to ensure tags are unique and lowercase
NoteSchema.pre('save', function(next) {
  if (this.tags && this.tags.length > 0) {
    // Remove duplicates and convert to lowercase
    const lowerCaseTags = this.tags.map(tag => tag.toLowerCase());
    const trimmedTags = lowerCaseTags.map(tag => tag.trim());
    const uniqueTags = [...new Set(trimmedTags)];
    this.tags = uniqueTags;
  }
  next();
});



export default mongoose.model<INote>('Note', NoteSchema);
