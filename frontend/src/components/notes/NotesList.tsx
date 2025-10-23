import { motion, AnimatePresence } from 'framer-motion';
import { NoteCard } from './NoteCard';
import type { Note } from '../../types/note';

interface NotesListProps {
  notes: Note[];
  onEdit: (note: Note) => void;
  onDelete: (noteId: string) => void;
  onTogglePin: (noteId: string, isPinned: boolean) => void;
  onToggleArchive: (noteId: string, isArchived: boolean) => void;
  isLoading?: boolean;
}

export const NotesList = ({ 
  notes, 
  onEdit, 
  onDelete, 
  onTogglePin, 
  onToggleArchive, 
  isLoading = false 
}: NotesListProps) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, index) => (
          <div key={index} className="bg-gray-900 rounded-lg shadow-md p-4 animate-pulse border border-gray-700">
            <div className="h-4 bg-gray-700 rounded mb-2"></div>
            <div className="h-3 bg-gray-700 rounded mb-2"></div>
            <div className="h-3 bg-gray-700 rounded w-3/4"></div>
          </div>
        ))}
      </div>
    );
  }

  if (notes.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-12"
      >
        <div className="text-6xl mb-4">📝</div>
        <h3 className="text-lg font-medium text-yellow-400 mb-2">No notes yet</h3>
        <p className="text-gray-300">Create your first note to get started!</p>
      </motion.div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <AnimatePresence>
        {notes.map((note) => (
          <NoteCard
            key={note._id}
            note={note}
            onEdit={onEdit}
            onDelete={onDelete}
            onTogglePin={onTogglePin}
            onToggleArchive={onToggleArchive}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};
