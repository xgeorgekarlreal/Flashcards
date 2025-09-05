import React, { useState, useEffect } from 'react';
import { ArrowLeft, Users, Play, Trophy, BookOpen, HelpCircle } from 'lucide-react';
import { Group, Category, getGroups, getCategories, getGroupItems } from '../utils/database';
import StudyMode from './StudyMode';
import QuizMode from './QuizMode';

interface GroupTestModeProps {
  onBack: () => void;
}

const GroupTestMode: React.FC<GroupTestModeProps> = ({ onBack }) => {
  const [groups, setGroups] = useState<Group[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [testMode, setTestMode] = useState<'study' | 'quiz' | null>(null);
  const [groupItems, setGroupItems] = useState<{flashcards: any[], qas: any[]}>({ flashcards: [], qas: [] });
  const [selectedCategory, setSelectedCategory] = useState<string>('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const groupsResult = getGroups();
    if (groupsResult.success) {
      setGroups(groupsResult.data);
    }

    const categoriesResult = getCategories();
    if (categoriesResult.success) {
      setCategories(categoriesResult.data);
    }
  };

  const handleGroupSelect = (group: Group) => {
    const itemsResult = getGroupItems(group.id);
    if (itemsResult.success) {
      setGroupItems(itemsResult.data);
      setSelectedGroup(group);
    }
  };

  const handleStartTest = (mode: 'study' | 'quiz') => {
    setTestMode(mode);
  };

  const getGroupItemCount = (group: Group) => {
    return group.flashcardIds.length + group.qaIds.length;
  };

  const getCategoryById = (id: string) => {
    return categories.find(cat => cat.id === id);
  };

  const filteredGroups = selectedCategory 
    ? groups.filter(group => group.categoryId === selectedCategory)
    : groups;

  // If in test mode, render the appropriate component
  if (testMode && selectedGroup) {
    const allItems = [...groupItems.flashcards, ...groupItems.qas];
    
    if (testMode === 'study') {
      return (
        <StudyMode
          items={allItems}
          type="flashcard" // Mixed mode
          onBack={() => {
            setTestMode(null);
            setSelectedGroup(null);
          }}
        />
      );
    } else {
      return (
        <QuizMode
          items={allItems}
          type="flashcard" // Mixed mode
          onBack={() => {
            setTestMode(null);
            setSelectedGroup(null);
          }}
        />
      );
    }
  }

  // If group is selected but no test mode, show test options
  if (selectedGroup) {
    const category = getCategoryById(selectedGroup.categoryId);
    const totalItems = getGroupItemCount(selectedGroup);

    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSelectedGroup(null)}
                  className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors"
                >
                  <ArrowLeft size={20} />
                  Back to Groups
                </button>
                <div className="h-6 w-px bg-gray-300" />
                <Users className="text-blue-600" size={24} />
                <h1 className="text-2xl font-bold text-gray-900">{selectedGroup.name}</h1>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-xl shadow-sm border p-8 mb-8">
            <div className="text-center mb-8">
              <div
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundColor: category?.color + '20' }}
              >
                <Users style={{ color: category?.color }} size={32} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{selectedGroup.name}</h2>
              {selectedGroup.description && (
                <p className="text-gray-600 mb-4">{selectedGroup.description}</p>
              )}
              <div className="flex items-center justify-center gap-6 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <BookOpen size={16} />
                  <span>{groupItems.flashcards.length} Flashcards</span>
                </div>
                <div className="flex items-center gap-2">
                  <HelpCircle size={16} />
                  <span>{groupItems.qas.length} Q&A</span>
                </div>
                <div className="font-medium">
                  {totalItems} Total Items
                </div>
              </div>
            </div>

            {totalItems === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-600 mb-4">This group doesn't have any items yet.</p>
                <button
                  onClick={() => setSelectedGroup(null)}
                  className="text-blue-600 hover:text-blue-800 transition-colors"
                >
                  Choose a different group
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <button
                  onClick={() => handleStartTest('study')}
                  className="p-6 border-2 border-green-200 rounded-xl hover:border-green-400 hover:bg-green-50 transition-all group"
                >
                  <div className="text-center">
                    <Play className="mx-auto mb-4 text-green-600 group-hover:scale-110 transition-transform" size={48} />
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Study Mode</h3>
                    <p className="text-gray-600">
                      Review flashcards and Q&A at your own pace. Perfect for learning new material.
                    </p>
                  </div>
                </button>

                <button
                  onClick={() => handleStartTest('quiz')}
                  className="p-6 border-2 border-purple-200 rounded-xl hover:border-purple-400 hover:bg-purple-50 transition-all group"
                >
                  <div className="text-center">
                    <Trophy className="mx-auto mb-4 text-purple-600 group-hover:scale-110 transition-transform" size={48} />
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Quiz Mode</h3>
                    <p className="text-gray-600">
                      Test your knowledge with timed multiple-choice questions and get scored.
                    </p>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Main group selection view
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={onBack}
                className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors"
              >
                <ArrowLeft size={20} />
                Back to Library
              </button>
              <div className="h-6 w-px bg-gray-300" />
              <Users className="text-blue-600" size={24} />
              <h1 className="text-2xl font-bold text-gray-900">Group Tests</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category Filter */}
        {categories.length > 0 && (
          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 mb-3">Filter by Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </div>
        )}

        {filteredGroups.length === 0 ? (
          <div className="text-center py-12">
            <Users className="mx-auto mb-4 text-gray-400" size={48} />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No groups available</h3>
            <p className="text-gray-600 mb-6">
              Create some groups with flashcards and Q&A to start taking tests.
            </p>
            <button
              onClick={onBack}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Go to Categories & Groups
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGroups.map(group => {
              const category = getCategoryById(group.categoryId);
              const itemCount = getGroupItemCount(group);
              
              return (
                <div
                  key={group.id}
                  className="bg-white rounded-xl shadow-sm border hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => handleGroupSelect(group)}
                >
                  <div className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: category?.color + '20' }}
                      >
                        <Users style={{ color: category?.color }} size={20} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-900">{group.name}</h3>
                        <p className="text-sm text-gray-600">{category?.name}</p>
                      </div>
                    </div>

                    {group.description && (
                      <p className="text-gray-600 text-sm mb-4">{group.description}</p>
                    )}

                    <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                      <div className="flex gap-3">
                        <span>{group.flashcardIds.length} flashcards</span>
                        <span>{group.qaIds.length} Q&A</span>
                      </div>
                      <span className="font-medium">{itemCount} total</span>
                    </div>

                    <div className="flex gap-2">
                      <div className="flex-1 text-center py-2 bg-green-50 text-green-700 rounded-lg text-sm font-medium">
                        Study
                      </div>
                      <div className="flex-1 text-center py-2 bg-purple-50 text-purple-700 rounded-lg text-sm font-medium">
                        Quiz
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default GroupTestMode;