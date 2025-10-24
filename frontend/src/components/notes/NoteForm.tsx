import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { createNoteSchema, updateNoteSchema, type CreateNoteFormData, type UpdateNoteFormData } from '../../lib/validations';
import type { Note } from '../../types/note';
import { RichTextEditor } from './RichTextEditor';

interface NoteFormProps {
  note?: Note;
  onSubmit: (data: CreateNoteFormData | UpdateNoteFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export const NoteForm = ({ note, onSubmit, onCancel, isLoading = false }: NoteFormProps) => {
  const isEditing = !!note;
  const [currentTag, setCurrentTag] = useState('');
  
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateNoteFormData | UpdateNoteFormData>({
    resolver: zodResolver(isEditing ? updateNoteSchema : createNoteSchema),
    defaultValues: note ? {
      title: note.title,
      content: note.content,
      tags: note.tags || [],
      isPinned: note.isPinned,
      isArchived: note.isArchived,
      color: note.color,
    } : {
      title: '',
      content: '',
      tags: [],
      isPinned: false,
      isArchived: false,
      color: '#ffffff',
    },
  });

  const watchedTags = watch('tags') || [];

  const addTag = () => {
    if (currentTag.trim() && !watchedTags.includes(currentTag.trim())) {
      const newTags = [...watchedTags, currentTag.trim()];
      setValue('tags', newTags);
      setCurrentTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    const newTags = watchedTags.filter(tag => tag !== tagToRemove);
    setValue('tags', newTags);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  const colorOptions = [
    '#ffffff', '#fef3c7', '#fde68a', '#fbbf24', '#f59e0b',
    '#000000', '#1a1a1a', '#333333', '#666666', '#999999',
    '#ffd700', '#fff9c4', '#fcd34d', '#eab308', '#d97706',
    '#fecaca', '#fca5a5', '#ef4444', '#dc2626', '#b91c1c',
    '#bfdbfe', '#93c5fd', '#3b82f6', '#2563eb', '#1d4ed8',
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={onCancel}
    >
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.9 }}
        className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b bg-gradient-to-r from-yellow-50 to-yellow-100 flex-shrink-0">
          <h2 className="text-xl font-semibold text-black">
            {isEditing ? 'Edit Note' : 'Create New Note'}
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto">
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
              Title *
            </label>
            <input
              {...register('title')}
              type="text"
              id="title"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter note title"
            />
            {errors.title && (
              <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">
              Content *
            </label>
            <RichTextEditor
              content={watch('content') || ''}
              onChange={(content) => setValue('content', content)}
              placeholder="Start writing your note..."
              className="h-[300px]"
            />
            {errors.content && (
              <p className="text-red-500 text-sm mt-1">{errors.content.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tags
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {watchedTags.map((tag, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded-full flex items-center"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="ml-1 text-blue-600 hover:text-blue-800"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={currentTag}
                onChange={(e) => setCurrentTag(e.target.value)}
                type="text"
                placeholder="Add tag"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onKeyPress={handleKeyPress}
              />
              <button
                type="button"
                onClick={addTag}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
              >
                Add
              </button>
            </div>
            {errors.tags && (
              <p className="text-red-500 text-sm mt-1">{errors.tags.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Color
            </label>
            <div className="grid grid-cols-10 gap-2">
              {colorOptions.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setValue('color', color)}
                  className={`w-8 h-8 rounded-full border-2 ${
                    watch('color') === color ? 'border-gray-800' : 'border-gray-300'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            {errors.color && (
              <p className="text-red-500 text-sm mt-1">{errors.color.message}</p>
            )}
          </div>

          <div className="flex items-center space-x-4">
            <label className="flex items-center">
              <input
                {...register('isPinned')}
                type="checkbox"
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">Pin this note</span>
            </label>
            <label className="flex items-center">
              <input
                {...register('isArchived')}
                type="checkbox"
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">Archive this note</span>
            </label>
          </div>
          </form>
        </div>

        <div className="p-6 border-t bg-gradient-to-r from-yellow-50 to-yellow-100 flex justify-end space-x-3 flex-shrink-0">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2 text-black bg-white border-2 border-black rounded-md hover:bg-black hover:text-white transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            onClick={handleSubmit(onSubmit)}
            disabled={isLoading}
            className="px-6 py-2 bg-yellow-400 text-black rounded-md hover:bg-yellow-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed font-medium border-2 border-yellow-600"
          >
            {isLoading ? 'Saving...' : (isEditing ? 'Update Note' : 'Create Note')}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
