import React, { useState, useEffect } from 'react';
import { X, Users, Check } from 'lucide-react';
import { Group, Category, Flashcard, QA, createGroup, updateGroup, getCategories, getFlashcards, getQAs } from '../utils/database';

interface GroupFormProps {
  group?: Group | null;
  onSave: () => void;
  onCancel: () => void;
}

const GroupForm: React.FC<GroupFormProps> = ({ group, onSave, onCancel }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [selectedFlashcards, setSelectedFlashcards] = useState<string[]>([]);
  const [selectedQAs, setSelectedQAs] = useState<string[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [qas, setQAs] = useState<QA[]>([]);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'flashcards' | 'qa'>('flashcards');

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (group) {
      setName(group.name);
      setDescription(group.description);
      setCategoryId(group.categoryId);
      setSelectedFlashcards(group.flashcardIds);
      setSelectedQAs(group.qaIds);
    }
  }, [group]);

  const loadData = () => {
    const categoriesResult = getCategories();
    if (categoriesResult.success) {
      setCategories(categoriesResult.data);
    }

    const flashcardsResult = getFlashcards();
    if (flashcardsResult.success) {
      setFlashcards(flashcardsResult.data);
    }

    const qasResult = getQAs();
    if (qasResult.success) {
      setQAs(qasResult.data);
    }
  };

  const handleFlashcardToggle = (id: string) => {
    setSelectedFlashcards(prev =>
      prev.includes(id)
        ? prev.filter(cardId => cardId !== id)
        : [...prev, id]
    );
  };

  const handleQAToggle = (id: string) => {
    setSelectedQAs(prev =>
      prev.includes(id)
        ? prev.filter(qaId => qaId !== id)
        : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      let result;
      if (group) {
        result = updateGroup(group.id, {
          name,
          description,
          categoryId,
          flashcardIds: selectedFlashcards,
          qaIds: selectedQAs
        });
      } else {
        result = createGroup(name, description, categoryId, selectedFlashcards, selectedQAs);
      }

      if (result.success) {
        onSave();
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedCategory = categories.find(cat => cat.id === categoryId);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {group ? 'Edit Group' : 'Create New Group'}
            </h2>
            <button
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Group Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="e.g., Algebra Basics, Spanish Vocabulary..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category *
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                rows={3}
                placeholder="Brief description of this group..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                <Users className="inline mr-2" size={16} />
                Select Items for Group
              </label>
              
              <div className="flex bg-gray-100 rounded-lg p-1 mb-4">
                <button
                  type="button"
                  onClick={() => setActiveTab('flashcards')}
                  className={`px-4 py-2 rounded-md transition-colors ${
                    activeTab === 'flashcards'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Flashcards ({selectedFlashcards.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('qa')}
                  className={`px-4 py-2 rounded-md transition-colors ${
                    activeTab === 'qa'
                      ? 'bg-white text-purple-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Q&A ({selectedQAs.length})
                </button>
              </div>

              <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg">
                {activeTab === 'flashcards' ? (
                  <div className="p-4 space-y-3">
                    {flashcards.length === 0 ? (
                      <p className="text-gray-500 text-center py-4">No flashcards available</p>
                    ) : (
                      flashcards.map(flashcard => (
                        <div
                          key={flashcard.id}
                          className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                            selectedFlashcards.includes(flashcard.id)
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => handleFlashcardToggle(flashcard.id)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="font-medium text-gray-900 mb-1">
                                {flashcard.frontText}
                              </div>
                              <div className="text-sm text-gray-600">
                                {flashcard.category}
                              </div>
                            </div>
                            {selectedFlashcards.includes(flashcard.id) && (
                              <Check className="text-blue-600" size={20} />
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                ) : (
                  <div className="p-4 space-y-3">
                    {qas.length === 0 ? (
                      <p className="text-gray-500 text-center py-4">No Q&A pairs available</p>
                    ) : (
                      qas.map(qa => (
                        <div
                          key={qa.id}
                          className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                            selectedQAs.includes(qa.id)
                              ? 'border-purple-500 bg-purple-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => handleQAToggle(qa.id)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="font-medium text-gray-900 mb-1">
                                {qa.question}
                              </div>
                              <div className="text-sm text-gray-600">
                                {qa.category} • {qa.difficulty}
                              </div>
                            </div>
                            {selectedQAs.includes(qa.id) && (
                              <Check className="text-purple-600" size={20} />
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-6 py-3 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: selectedCategory?.color || '#3B82F6' }}
              >
                {isSubmitting 
                  ? 'Saving...' 
                  : group 
                    ? 'Update Group' 
                    : 'Create Group'
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default GroupForm;