import { motion } from 'framer-motion';
import type { Note } from '../../types/note';

interface NoteCardProps {
  note: Note;
  onEdit: (note: Note) => void;
  onDelete: (noteId: string) => void;
  onTogglePin: (noteId: string, isPinned: boolean) => void;
  onToggleArchive: (noteId: string, isArchived: boolean) => void;
}

export const NoteCard = ({ 
  note, 
  onEdit, 
  onDelete, 
  onTogglePin, 
  onToggleArchive 
}: NoteCardProps) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -2 }}
      className={`bg-white rounded-lg shadow-md border-l-4 p-4 cursor-pointer transition-all duration-200 ${
        note.isPinned ? 'border-l-blue-500 shadow-lg' : 'border-l-gray-200'
      }`}
      style={{ borderLeftColor: note.color || '#e5e7eb' }}
      onClick={() => onEdit(note)}
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
          {note.title}
        </h3>
        <div className="flex items-center space-x-1 ml-2">
          {note.isPinned && (
            <span className="text-blue-500 text-sm">📌</span>
          )}
          {note.isArchived && (
            <span className="text-gray-500 text-sm">📦</span>
          )}
        </div>
      </div>

      <p className="text-gray-600 text-sm mb-3 line-clamp-3">
        {note.content}
      </p>

      {note.tags && note.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {note.tags.map((tag, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>{formatDate(note.updatedAt)}</span>
        <div className="flex items-center space-x-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onTogglePin(note._id, !note.isPinned);
            }}
            className={`p-1 rounded hover:bg-gray-100 ${
              note.isPinned ? 'text-blue-500' : 'text-gray-400'
            }`}
            title={note.isPinned ? 'Unpin' : 'Pin'}
          >
            📌
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleArchive(note._id, !note.isArchived);
            }}
            className={`p-1 rounded hover:bg-gray-100 ${
              note.isArchived ? 'text-gray-500' : 'text-gray-400'
            }`}
            title={note.isArchived ? 'Unarchive' : 'Archive'}
          >
            📦
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(note._id);
            }}
            className="p-1 rounded hover:bg-red-100 text-red-500"
            title="Delete"
          >
            🗑️
          </button>
        </div>
      </div>
    </motion.div>
  );
};
