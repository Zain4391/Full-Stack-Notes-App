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
      whileHover={{ y: -4, scale: 1.02 }}
      className={`bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-xl shadow-xl border-l-4 p-5 cursor-pointer transition-all duration-200 backdrop-blur-sm ${
        note.isPinned ? 'border-l-yellow-400 shadow-2xl ring-2 ring-yellow-500/50' : 'border-l-gray-700'
      }`}
      style={{ 
        borderLeftColor: note.color || '#374151',
        boxShadow: note.isPinned 
          ? '0 10px 30px rgba(0, 0, 0, 0.5), 0 0 20px rgba(234, 179, 8, 0.3)' 
          : '0 10px 25px rgba(0, 0, 0, 0.4)'
      }}
      onClick={() => onEdit(note)}
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="text-lg font-semibold text-yellow-400 line-clamp-2">
          {note.title}
        </h3>
        <div className="flex items-center space-x-1 ml-2">
          {note.isPinned && (
            <span className="text-yellow-400 text-sm">📌</span>
          )}
          {note.isArchived && (
            <span className="text-gray-400 text-sm">📦</span>
          )}
        </div>
      </div>

      <div 
        className="text-gray-300 text-sm mb-3 line-clamp-3 prose prose-sm prose-invert max-w-none"
        dangerouslySetInnerHTML={{ __html: note.content }}
      />

      {note.tags && note.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {note.tags.map((tag, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-gray-800 text-gray-300 text-xs rounded-full border border-gray-700"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-gray-400">
        <span>{formatDate(note.updatedAt)}</span>
        <div className="flex items-center space-x-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onTogglePin(note._id, !note.isPinned);
            }}
            className={`p-1 rounded hover:bg-gray-800 ${
              note.isPinned ? 'text-yellow-400' : 'text-gray-500'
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
            className={`p-1 rounded hover:bg-gray-800 ${
              note.isArchived ? 'text-gray-400' : 'text-gray-500'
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
            className="p-1 rounded hover:bg-red-900 text-red-400"
            title="Delete"
          >
            🗑️
          </button>
        </div>
      </div>
    </motion.div>
  );
};
