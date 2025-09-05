import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Folder, Users, ArrowLeft } from 'lucide-react';
import { Category, Group, getCategories, getGroups, deleteCategory, deleteGroup } from '../utils/database';
import CategoryForm from './CategoryForm';
import GroupForm from './GroupForm';

interface CategoryManagerProps {
  onBack: () => void;
}

const CategoryManager: React.FC<CategoryManagerProps> = ({ onBack }) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const categoriesResult = getCategories();
    if (categoriesResult.success) {
      setCategories(categoriesResult.data);
    }

    const groupsResult = getGroups();
    if (groupsResult.success) {
      setGroups(groupsResult.data);
    }
  };

  const handleDeleteCategory = (id: string) => {
    if (window.confirm('Are you sure you want to delete this category? This will also delete all associated groups.')) {
      const result = deleteCategory(id);
      if (result.success) {
        // Also delete associated groups
        const categoryGroups = groups.filter(group => group.categoryId === id);
        categoryGroups.forEach(group => deleteGroup(group.id));
        loadData();
      }
    }
  };

  const handleDeleteGroup = (id: string) => {
    if (window.confirm('Are you sure you want to delete this group?')) {
      const result = deleteGroup(id);
      if (result.success) {
        loadData();
      }
    }
  };

  const handleFormSave = () => {
    setShowCategoryForm(false);
    setShowGroupForm(false);
    setEditingCategory(null);
    setEditingGroup(null);
    loadData();
  };

  const getCategoryGroups = (categoryId: string) => {
    return groups.filter(group => group.categoryId === categoryId);
  };

  const getGroupItemCount = (group: Group) => {
    return group.flashcardIds.length + group.qaIds.length;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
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
              <Folder className="text-blue-600" size={24} />
              <h1 className="text-2xl font-bold text-gray-900">Categories & Groups</h1>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowCategoryForm(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <Plus size={16} />
                New Category
              </button>
              <button
                onClick={() => setShowGroupForm(true)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
              >
                <Plus size={16} />
                New Group
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {categories.length === 0 ? (
          <div className="text-center py-12">
            <Folder className="mx-auto mb-4 text-gray-400" size={48} />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No categories yet</h3>
            <p className="text-gray-600 mb-6">
              Create categories to organize your flashcards and Q&A pairs into groups.
            </p>
            <button
              onClick={() => setShowCategoryForm(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Create Your First Category
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {categories.map(category => {
              const categoryGroups = getCategoryGroups(category.id);
              return (
                <div key={category.id} className="bg-white rounded-xl shadow-sm border">
                  {/* Category Header */}
                  <div className="p-6 border-b" style={{ borderLeftColor: category.color, borderLeftWidth: '4px' }}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div
                          className="w-12 h-12 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: category.color + '20' }}
                        >
                          <Folder style={{ color: category.color }} size={24} />
                        </div>
                        <div>
                          <h2 className="text-xl font-bold text-gray-900">{category.name}</h2>
                          {category.description && (
                            <p className="text-gray-600 mt-1">{category.description}</p>
                          )}
                          <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                            <span>{categoryGroups.length} groups</span>
                            <span>
                              {categoryGroups.reduce((total, group) => total + getGroupItemCount(group), 0)} items
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditingCategory(category);
                            setShowCategoryForm(true);
                          }}
                          className="text-gray-400 hover:text-blue-600 transition-colors"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(category.id)}
                          className="text-gray-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Groups */}
                  <div className="p-6">
                    {categoryGroups.length === 0 ? (
                      <div className="text-center py-8">
                        <Users className="mx-auto mb-3 text-gray-400" size={32} />
                        <p className="text-gray-600 mb-4">No groups in this category yet</p>
                        <button
                          onClick={() => {
                            setSelectedCategoryId(category.id);
                            setShowGroupForm(true);
                          }}
                          className="text-blue-600 hover:text-blue-800 transition-colors"
                        >
                          Create a group
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {categoryGroups.map(group => (
                          <div
                            key={group.id}
                            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                          >
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <Users style={{ color: category.color }} size={16} />
                                <h3 className="font-semibold text-gray-900">{group.name}</h3>
                              </div>
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => {
                                    setEditingGroup(group);
                                    setShowGroupForm(true);
                                  }}
                                  className="text-gray-400 hover:text-blue-600 transition-colors"
                                >
                                  <Edit size={14} />
                                </button>
                                <button
                                  onClick={() => handleDeleteGroup(group.id)}
                                  className="text-gray-400 hover:text-red-600 transition-colors"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                            
                            {group.description && (
                              <p className="text-gray-600 text-sm mb-3">{group.description}</p>
                            )}
                            
                            <div className="flex items-center justify-between text-sm text-gray-500">
                              <div className="flex gap-3">
                                <span>{group.flashcardIds.length} flashcards</span>
                                <span>{group.qaIds.length} Q&A</span>
                              </div>
                              <span className="font-medium">{getGroupItemCount(group)} total</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Forms */}
      {showCategoryForm && (
        <CategoryForm
          category={editingCategory}
          onSave={handleFormSave}
          onCancel={() => {
            setShowCategoryForm(false);
            setEditingCategory(null);
          }}
        />
      )}

      {showGroupForm && (
        <GroupForm
          group={editingGroup}
          onSave={handleFormSave}
          onCancel={() => {
            setShowGroupForm(false);
            setEditingGroup(null);
            setSelectedCategoryId('');
          }}
        />
      )}
    </div>
  );
};

export default CategoryManager;