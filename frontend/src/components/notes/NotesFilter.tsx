import { useState } from 'react';
import { motion } from 'framer-motion';
import type { NoteFilters } from '../../types/note';

interface NotesFilterProps {
  filters: NoteFilters;
  onFiltersChange: (filters: NoteFilters) => void;
  onClearFilters: () => void;
}

export const NotesFilter = ({ filters, onFiltersChange, onClearFilters }: NotesFilterProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const colorOptions = [
    { value: '#ffffff', label: 'White', color: '#ffffff' },
    { value: '#fef3c7', label: 'Yellow', color: '#fef3c7' },
    { value: '#fecaca', label: 'Red', color: '#fecaca' },
    { value: '#bfdbfe', label: 'Blue', color: '#bfdbfe' },
    { value: '#c7d2fe', label: 'Purple', color: '#c7d2fe' },
    { value: '#d1fae5', label: 'Green', color: '#d1fae5' },
  ];

  const handleFilterChange = (key: keyof NoteFilters, value: string | boolean | string[] | undefined) => {
    onFiltersChange({
      ...filters,
      [key]: value,
    });
  };

  const hasActiveFilters = Object.values(filters).some(value => 
    value !== undefined && value !== null && value !== ''
  );

  return (
    <div className="bg-gray-900 rounded-lg shadow-sm border border-gray-700 p-4 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-yellow-400">Filters</h3>
        <div className="flex items-center space-x-2">
          {hasActiveFilters && (
            <button
              onClick={onClearFilters}
              className="text-sm text-red-400 hover:text-red-300"
            >
              Clear all
            </button>
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="text-sm text-yellow-400 hover:text-yellow-300"
          >
            {isOpen ? 'Hide' : 'Show'} filters
          </button>
        </div>
      </div>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Status
              </label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.isPinned === true}
                    onChange={(e) => handleFilterChange('isPinned', e.target.checked ? true : undefined)}
                    className="rounded border-gray-600 bg-gray-800 text-yellow-500 focus:ring-yellow-500"
                  />
                  <span className="ml-2 text-sm text-gray-300">Pinned</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.isArchived === true}
                    onChange={(e) => handleFilterChange('isArchived', e.target.checked ? true : undefined)}
                    className="rounded border-gray-600 bg-gray-800 text-yellow-500 focus:ring-yellow-500"
                  />
                  <span className="ml-2 text-sm text-gray-300">Archived</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Color
              </label>
              <select
                value={filters.color || ''}
                onChange={(e) => handleFilterChange('color', e.target.value || undefined)}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-600 text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              >
                <option value="">All colors</option>
                {colorOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Tags
              </label>
              <input
                type="text"
                placeholder="Enter tags (comma-separated)"
                value={filters.tags?.join(', ') || ''}
                onChange={(e) => {
                  const tags = e.target.value
                    .split(',')
                    .map(tag => tag.trim())
                    .filter(tag => tag.length > 0);
                  handleFilterChange('tags', tags.length > 0 ? tags : undefined);
                }}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-600 text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={onClearFilters}
                className="w-full px-4 py-2 bg-gray-800 text-gray-300 rounded-md hover:bg-gray-700 transition-colors border border-gray-600"
              >
                Reset Filters
              </button>
            </div>
          </div>

          {hasActiveFilters && (
            <div className="pt-4 border-t border-gray-700">
              <div className="flex flex-wrap gap-2">
                {filters.isPinned && (
                  <span className="px-2 py-1 bg-yellow-900 text-yellow-300 text-sm rounded-full">
                    Pinned
                  </span>
                )}
                {filters.isArchived && (
                  <span className="px-2 py-1 bg-gray-800 text-gray-300 text-sm rounded-full">
                    Archived
                  </span>
                )}
                {filters.color && (
                  <span className="px-2 py-1 bg-yellow-900 text-yellow-300 text-sm rounded-full">
                    Color: {colorOptions.find(c => c.value === filters.color)?.label}
                  </span>
                )}
                {filters.tags && filters.tags.length > 0 && (
                  <span className="px-2 py-1 bg-yellow-900 text-yellow-300 text-sm rounded-full">
                    Tags: {filters.tags.join(', ')}
                  </span>
                )}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};
