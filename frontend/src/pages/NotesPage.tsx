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
    isDeleting,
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
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link to="/dashboard" className="text-xl font-semibold text-gray-900">
                Notes App
              </Link>
              <Link to="/dashboard" className="text-gray-600 hover:text-gray-900">
                Dashboard
              </Link>
              <span className="text-gray-600">Notes</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                Welcome, {user?.firstName || user?.username}!
              </span>
              <button
                onClick={logout}
                className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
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
              <h1 className="text-3xl font-bold text-gray-900">My Notes</h1>
              <p className="text-gray-600 mt-1">
                {notes.length} {notes.length === 1 ? 'note' : 'notes'}
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleCreateNote}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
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
            note={selectedNote}
            onSubmit={handleSubmitNote}
            onCancel={handleCloseForm}
            isLoading={isCreating || isUpdating}
          />
        )}
      </div>
    </div>
  );
};
