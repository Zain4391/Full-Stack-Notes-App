import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/axios';
import type { Note, CreateNoteFormData, UpdateNoteFormData, NoteFilters } from '../types/note';

// Notes API functions
const notesApi = {
  getNotes: async (filters?: NoteFilters): Promise<Note[]> => {
    const params = new URLSearchParams();
    if (filters?.isPinned !== undefined) params.append('isPinned', filters.isPinned.toString());
    if (filters?.isArchived !== undefined) params.append('isArchived', filters.isArchived.toString());
    if (filters?.color) params.append('color', filters.color);
    if (filters?.tags && filters.tags.length > 0) params.append('tags', filters.tags.join(','));
    
    const response = await api.get(`/notes?${params.toString()}`);
    return response.data.data;
  },

  getNoteById: async (id: string): Promise<Note> => {
    const response = await api.get(`/notes/${id}`);
    return response.data.data;
  },

  createNote: async (data: CreateNoteFormData): Promise<Note> => {
    const response = await api.post('/notes', data);
    return response.data.data;
  },

  updateNote: async (id: string, data: UpdateNoteFormData): Promise<Note> => {
    const response = await api.patch(`/notes/${id}`, data);
    return response.data.data;
  },

  deleteNote: async (id: string): Promise<void> => {
    await api.delete(`/notes/${id}`);
  },
};

// Custom hook for notes
export const useNotes = (filters?: NoteFilters) => {
  const queryClient = useQueryClient();

  const notesQuery = useQuery({
    queryKey: ['notes', filters],
    queryFn: () => notesApi.getNotes(filters),
  });

  const createNoteMutation = useMutation({
    mutationFn: notesApi.createNote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
    },
  });

  const updateNoteMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateNoteFormData }) => 
      notesApi.updateNote(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
    },
  });

  const deleteNoteMutation = useMutation({
    mutationFn: notesApi.deleteNote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
    },
  });

  return {
    notes: notesQuery.data || [],
    isLoading: notesQuery.isLoading,
    error: notesQuery.error,
    createNote: createNoteMutation.mutate,
    updateNote: updateNoteMutation.mutate,
    deleteNote: deleteNoteMutation.mutate,
    isCreating: createNoteMutation.isPending,
    isUpdating: updateNoteMutation.isPending,
    isDeleting: deleteNoteMutation.isPending,
  };
};

// Hook for individual note
export const useNote = (id: string) => {
  return useQuery({
    queryKey: ['note', id],
    queryFn: () => notesApi.getNoteById(id),
    enabled: !!id,
  });
};
