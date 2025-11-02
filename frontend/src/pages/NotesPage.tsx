import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCurrentUser } from '../hooks/useAuth';
import { useNotes } from '../hooks/useNotes';
import { NotesList } from '../components/notes/NotesList';
import { NoteForm } from '../components/notes/NoteForm';
import { NotesFilter } from '../components/notes/NotesFilter';
import type { Note, NoteFilters, CreateNoteFormData, UpdateNoteFormData } from '../types/note';

export const NotesPage = () => {
  const { logout } = useAuth();
  const { data: user } = useCurrentUser();
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [filters, setFilters] = useState<NoteFilters>({});

  const {
    notes,
    isLoading,
    createNote,
    updateNote,
    deleteNote,
    isCreating,
    isUpdating,
  } = useNotes(filters);

  const handleCreateNote = () => {
    setSelectedNote(null);
    setShowNoteForm(true);
  };

  const handleEditNote = (note: Note) => {
    setSelectedNote(note);
    setShowNoteForm(true);
  };

  const handleCloseForm = () => {
    setShowNoteForm(false);
    setSelectedNote(null);
  };

  const handleSubmitNote = (data: CreateNoteFormData | UpdateNoteFormData) => {
    if (selectedNote) {
      // Update existing note
      updateNote({ id: selectedNote._id, data: data as UpdateNoteFormData });
    } else {
      // Create new note
      createNote(data as CreateNoteFormData);
    }
    handleCloseForm();
  };

  const handleDeleteNote = (noteId: string) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      deleteNote(noteId);
    }
  };

  const handleTogglePin = (noteId: string, isPinned: boolean) => {
    const note = notes.find(n => n._id === noteId);
    if (note) {
      updateNote({ 
        id: noteId, 
        data: { isPinned } 
      });
    }
  };

  const handleToggleArchive = (noteId: string, isArchived: boolean) => {
    const note = notes.find(n => n._id === noteId);
    if (note) {
      updateNote({ 
        id: noteId, 
        data: { isArchived } 
      });
    }
  };

  const handleFiltersChange = (newFilters: NoteFilters) => {
    setFilters(newFilters);
  };

  const handleClearFilters = () => {
    setFilters({});
  };

  return (
    <div className="min-h-screen bg-black relative z-10">
      <nav className="bg-black shadow-sm border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link to="/dashboard" className="text-xl font-semibold text-yellow-400">
                Notes App
              </Link>
              <div className="flex items-center space-x-2 text-sm">
                <Link to="/dashboard" className="text-gray-300 hover:text-yellow-400 transition-colors">
                  Dashboard
                </Link>
                <span className="text-gray-500">&gt;</span>
                <span className="text-yellow-400 font-medium">Notes</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                to="/profile"
                className="text-gray-300 hover:text-yellow-400 transition-colors flex items-center space-x-1"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span className="text-sm">
                  {user?.firstName || user?.username}
                </span>
              </Link>
              <button
                onClick={logout}
                className="bg-yellow-400 text-black px-4 py-2 rounded-md hover:bg-yellow-500 transition-colors font-medium border-2 border-yellow-600"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-yellow-400">My Notes</h1>
              <p className="text-gray-300 mt-1">
                {notes.length} {notes.length === 1 ? 'note' : 'notes'}
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleCreateNote}
              className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-black px-6 py-3 rounded-lg hover:from-yellow-500 hover:to-yellow-600 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 transition-all font-semibold shadow-lg hover:shadow-yellow-500/50"
            >
              + New Note
            </motion.button>
          </div>

          <NotesFilter
            filters={filters}
            onFiltersChange={handleFiltersChange}
            onClearFilters={handleClearFilters}
          />
        </div>

        <NotesList
          notes={notes}
          onEdit={handleEditNote}
          onDelete={handleDeleteNote}
          onTogglePin={handleTogglePin}
          onToggleArchive={handleToggleArchive}
          isLoading={isLoading}
        />

        {showNoteForm && (
          <NoteForm
            note={selectedNote || undefined}
            onSubmit={handleSubmitNote}
            onCancel={handleCloseForm}
            isLoading={isCreating || isUpdating}
          />
        )}
      </div>
    </div>
  );
};
