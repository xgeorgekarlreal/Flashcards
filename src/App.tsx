import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  HelpCircle, 
  Plus, 
  Search, 
  Filter, 
  Play, 
  Trophy, 
  Edit, 
  Trash2,
  Tag,
  Brain,
  Target,
  Folder,
  Users
} from 'lucide-react';
import { 
  Flashcard, 
  QA, 
  getFlashcards, 
  getQAs, 
  deleteFlashcard, 
  deleteQA 
} from './utils/database';
import FlashcardForm from './components/FlashcardForm';
import QAForm from './components/QAForm';
import StudyMode from './components/StudyMode';
import QuizMode from './components/QuizMode';
import CategoryManager from './components/CategoryManager';
import GroupTestMode from './components/GroupTestMode';

type ViewMode = 'library' | 'study' | 'quiz' | 'categories' | 'groups';
type ContentType = 'flashcards' | 'qa';

function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('library');
  const [contentType, setContentType] = useState<ContentType>('flashcards');
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [qas, setQAs] = useState<QA[]>([]);
  const [filteredItems, setFilteredItems] = useState<(Flashcard | QA)[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Flashcard | QA | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');

  // Load data on component mount
  useEffect(() => {
    loadFlashcards();
    loadQAs();
  }, []);

  // Filter items when search/filter changes
  useEffect(() => {
    applyFilters();
  }, [flashcards, qas, contentType, searchTerm, selectedCategory, selectedDifficulty]);

  const loadFlashcards = () => {
    const result = getFlashcards();
    if (result.success) {
      setFlashcards(result.data);
    }
  };

  const loadQAs = () => {
    const result = getQAs();
    if (result.success) {
      setQAs(result.data);
    }
  };

  const applyFilters = () => {
    const items = contentType === 'flashcards' ? flashcards : qas;
    let filtered = [...items];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(item => {
        const isFlashcard = 'frontText' in item;
        if (isFlashcard) {
          const card = item as Flashcard;
          return card.frontText.toLowerCase().includes(searchTerm.toLowerCase()) ||
                 card.backText.toLowerCase().includes(searchTerm.toLowerCase()) ||
                 card.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                 card.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
        } else {
          const qa = item as QA;
          return qa.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                 qa.answer.toLowerCase().includes(searchTerm.toLowerCase()) ||
                 qa.category.toLowerCase().includes(searchTerm.toLowerCase());
        }
      });
    }

    // Category filter
    if (selectedCategory) {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }

    // Difficulty filter (for QAs)
    if (selectedDifficulty && contentType === 'qa') {
      filtered = filtered.filter(item => (item as QA).difficulty === selectedDifficulty);
    }

    setFilteredItems(filtered);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      if (contentType === 'flashcards') {
        const result = deleteFlashcard(id);
        if (result.success) {
          loadFlashcards();
        }
      } else {
        const result = deleteQA(id);
        if (result.success) {
          loadQAs();
        }
      }
    }
  };

  const handleFormSave = () => {
    setShowForm(false);
    setEditingItem(null);
    loadFlashcards();
    loadQAs();
  };

  const getCategories = () => {
    const items = contentType === 'flashcards' ? flashcards : qas;
    return [...new Set(items.map(item => item.category))].sort();
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'hard': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (viewMode === 'study') {
    return (
      <StudyMode
        items={filteredItems}
        type={contentType === 'flashcards' ? 'flashcard' : 'qa'}
        onBack={() => setViewMode('library')}
      />
    );
  }

  if (viewMode === 'quiz') {
    return (
      <QuizMode
        items={filteredItems}
        type={contentType === 'flashcards' ? 'flashcard' : 'qa'}
        onBack={() => setViewMode('library')}
      />
    );
  }

  if (viewMode === 'categories') {
    return <CategoryManager onBack={() => setViewMode('library')} />;
  }

  if (viewMode === 'groups') {
    return <GroupTestMode onBack={() => setViewMode('library')} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Brain className="text-blue-600" size={32} />
              <h1 className="text-2xl font-bold text-gray-900">StudyCards</h1>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setContentType('flashcards')}
                  className={`px-4 py-2 rounded-md transition-colors ${
                    contentType === 'flashcards'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <BookOpen size={16} className="inline mr-2" />
                  Flashcards
                </button>
                <button
                  onClick={() => setContentType('qa')}
                  className={`px-4 py-2 rounded-md transition-colors ${
                    contentType === 'qa'
                      ? 'bg-white text-purple-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <HelpCircle size={16} className="inline mr-2" />
                  Q&A
                </button>
              </div>
              
              <div className="flex gap-2">
                <button
                  onClick={() => setViewMode('categories')}
                  className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-2"
                >
                  <Folder size={16} />
                  Categories
                </button>
                <button
                  onClick={() => setViewMode('groups')}
                  className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
                >
                  <Users size={16} />
                  Group Tests
                </button>
              </div>
              
              <button
                onClick={() => setShowForm(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <Plus size={16} />
                Create New
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Categories</option>
              {getCategories().map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>

            {contentType === 'qa' && (
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              >
                <option value="">All Difficulties</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        {filteredItems.length > 0 && (
          <div className="flex gap-4 mb-8">
            <button
              onClick={() => setViewMode('study')}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Play size={20} />
              Start Studying ({filteredItems.length} items)
            </button>
            <button
              onClick={() => setViewMode('quiz')}
              className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Trophy size={20} />
              Take Quiz ({filteredItems.length} items)
            </button>
          </div>
        )}

        {/* Content Grid */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-12">
            <div className="mb-4">
              {contentType === 'flashcards' ? <BookOpen size={48} /> : <HelpCircle size={48} />}
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No {contentType === 'flashcards' ? 'flashcards' : 'Q&A pairs'} found
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || selectedCategory || selectedDifficulty
                ? 'Try adjusting your filters or search term.'
                : `Create your first ${contentType === 'flashcards' ? 'flashcard' : 'Q&A pair'} to get started!`
              }
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Create New {contentType === 'flashcards' ? 'Flashcard' : 'Q&A'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => {
              const isFlashcard = 'frontText' in item;
              return (
                <div key={item.id} className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow">
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <div className="text-sm text-gray-500 mb-2">
                          {isFlashcard ? 'Front' : 'Question'}
                        </div>
                        <div className="text-lg font-medium text-gray-900 mb-3">
                          {isFlashcard ? (item as Flashcard).frontText : (item as QA).question}
                        </div>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => {
                            setEditingItem(item);
                            setShowForm(true);
                          }}
                          className="text-gray-400 hover:text-blue-600 transition-colors"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="text-gray-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="text-sm text-gray-500 mb-3">
                      {isFlashcard ? 'Back' : 'Answer'}
                    </div>
                    <div className="text-gray-700 mb-4 line-clamp-3">
                      {isFlashcard ? (item as Flashcard).backText : (item as QA).answer}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-sm">
                          {item.category}
                        </span>
                        {!isFlashcard && (
                          <span className={`px-2 py-1 rounded text-sm ${getDifficultyColor((item as QA).difficulty)}`}>
                            {(item as QA).difficulty}
                          </span>
                        )}
                      </div>
                      
                      {isFlashcard && (item as Flashcard).tags.length > 0 && (
                        <div className="flex items-center gap-1">
                          <Tag size={12} className="text-gray-400" />
                          <span className="text-xs text-gray-500">
                            {(item as Flashcard).tags.length} tags
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Forms */}
      {showForm && (
        contentType === 'flashcards' ? (
          <FlashcardForm
            flashcard={editingItem as Flashcard}
            onSave={handleFormSave}
            onCancel={() => {
              setShowForm(false);
              setEditingItem(null);
            }}
          />
        ) : (
          <QAForm
            qa={editingItem as QA}
            onSave={handleFormSave}
            onCancel={() => {
              setShowForm(false);
              setEditingItem(null);
            }}
          />
        )
      )}
    </div>
  );
}

export default App;