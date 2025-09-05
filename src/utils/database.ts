// Mock database using localStorage with custom functions
export interface Flashcard {
  id: string;
  frontText: string;
  backText: string;
  category: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface QA {
  id: string;
  question: string;
  answer: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  createdAt: string;
  updatedAt: string;
}

export interface UserProgress {
  id: string;
  userId: string;
  cardId: string;
  cardType: 'flashcard' | 'qa';
  correct: boolean;
  timestamp: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface Group {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  flashcardIds: string[];
  qaIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface DatabaseResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
}

// Storage keys
const FLASHCARDS_KEY = 'flashcards';
const QA_KEY = 'qa_pairs';
const PROGRESS_KEY = 'user_progress';
const CATEGORIES_KEY = 'categories';
const GROUPS_KEY = 'groups';

// Utility functions
const generateId = (): string => {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
};

const getStorageData = <T>(key: string): T[] => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error(`Error reading from storage: ${error}`);
    return [];
  }
};

const setStorageData = <T>(key: string, data: T[]): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error writing to storage: ${error}`);
  }
};

// Flashcard functions
export const createFlashcard = (
  frontText: string,
  backText: string,
  category: string,
  tags: string[]
): DatabaseResponse<Flashcard> => {
  try {
    if (!frontText.trim() || !backText.trim()) {
      return {
        success: false,
        message: 'Front text and back text are required',
        data: null
      };
    }

    const flashcards = getStorageData<Flashcard>(FLASHCARDS_KEY);
    const newFlashcard: Flashcard = {
      id: generateId(),
      frontText: frontText.trim(),
      backText: backText.trim(),
      category: category.trim() || 'General',
      tags: tags.map(tag => tag.trim()).filter(tag => tag.length > 0),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    flashcards.push(newFlashcard);
    setStorageData(FLASHCARDS_KEY, flashcards);

    return {
      success: true,
      message: 'Flashcard created successfully',
      data: newFlashcard
    };
  } catch (error) {
    return {
      success: false,
      message: `Error creating flashcard: ${error}`,
      data: null
    };
  }
};

export const getFlashcards = (filters?: {
  category?: string;
  tags?: string[];
  search?: string;
}): DatabaseResponse<Flashcard[]> => {
  try {
    let flashcards = getStorageData<Flashcard>(FLASHCARDS_KEY);

    if (filters) {
      if (filters.category) {
        flashcards = flashcards.filter(card => 
          card.category.toLowerCase() === filters.category!.toLowerCase()
        );
      }

      if (filters.tags && filters.tags.length > 0) {
        flashcards = flashcards.filter(card =>
          filters.tags!.some(tag =>
            card.tags.some(cardTag =>
              cardTag.toLowerCase().includes(tag.toLowerCase())
            )
          )
        );
      }

      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        flashcards = flashcards.filter(card =>
          card.frontText.toLowerCase().includes(searchTerm) ||
          card.backText.toLowerCase().includes(searchTerm) ||
          card.category.toLowerCase().includes(searchTerm) ||
          card.tags.some(tag => tag.toLowerCase().includes(searchTerm))
        );
      }
    }

    return {
      success: true,
      message: 'Flashcards retrieved successfully',
      data: flashcards
    };
  } catch (error) {
    return {
      success: false,
      message: `Error retrieving flashcards: ${error}`,
      data: []
    };
  }
};

export const updateFlashcard = (
  id: string,
  updates: Partial<Omit<Flashcard, 'id' | 'createdAt' | 'updatedAt'>>
): DatabaseResponse<Flashcard> => {
  try {
    const flashcards = getStorageData<Flashcard>(FLASHCARDS_KEY);
    const index = flashcards.findIndex(card => card.id === id);

    if (index === -1) {
      return {
        success: false,
        message: 'Flashcard not found',
        data: null
      };
    }

    const updatedFlashcard = {
      ...flashcards[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };

    flashcards[index] = updatedFlashcard;
    setStorageData(FLASHCARDS_KEY, flashcards);

    return {
      success: true,
      message: 'Flashcard updated successfully',
      data: updatedFlashcard
    };
  } catch (error) {
    return {
      success: false,
      message: `Error updating flashcard: ${error}`,
      data: null
    };
  }
};

export const deleteFlashcard = (id: string): DatabaseResponse<boolean> => {
  try {
    const flashcards = getStorageData<Flashcard>(FLASHCARDS_KEY);
    const index = flashcards.findIndex(card => card.id === id);

    if (index === -1) {
      return {
        success: false,
        message: 'Flashcard not found',
        data: false
      };
    }

    flashcards.splice(index, 1);
    setStorageData(FLASHCARDS_KEY, flashcards);

    return {
      success: true,
      message: 'Flashcard deleted successfully',
      data: true
    };
  } catch (error) {
    return {
      success: false,
      message: `Error deleting flashcard: ${error}`,
      data: false
    };
  }
};

// Q&A functions
export const createQA = (
  question: string,
  answer: string,
  category: string,
  difficulty: 'easy' | 'medium' | 'hard'
): DatabaseResponse<QA> => {
  try {
    if (!question.trim() || !answer.trim()) {
      return {
        success: false,
        message: 'Question and answer are required',
        data: null
      };
    }

    const qas = getStorageData<QA>(QA_KEY);
    const newQA: QA = {
      id: generateId(),
      question: question.trim(),
      answer: answer.trim(),
      category: category.trim() || 'General',
      difficulty,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    qas.push(newQA);
    setStorageData(QA_KEY, qas);

    return {
      success: true,
      message: 'Q&A created successfully',
      data: newQA
    };
  } catch (error) {
    return {
      success: false,
      message: `Error creating Q&A: ${error}`,
      data: null
    };
  }
};

export const getQAs = (filters?: {
  category?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  search?: string;
}): DatabaseResponse<QA[]> => {
  try {
    let qas = getStorageData<QA>(QA_KEY);

    if (filters) {
      if (filters.category) {
        qas = qas.filter(qa => 
          qa.category.toLowerCase() === filters.category!.toLowerCase()
        );
      }

      if (filters.difficulty) {
        qas = qas.filter(qa => qa.difficulty === filters.difficulty);
      }

      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        qas = qas.filter(qa =>
          qa.question.toLowerCase().includes(searchTerm) ||
          qa.answer.toLowerCase().includes(searchTerm) ||
          qa.category.toLowerCase().includes(searchTerm)
        );
      }
    }

    return {
      success: true,
      message: 'Q&As retrieved successfully',
      data: qas
    };
  } catch (error) {
    return {
      success: false,
      message: `Error retrieving Q&As: ${error}`,
      data: []
    };
  }
};

export const updateQA = (
  id: string,
  updates: Partial<Omit<QA, 'id' | 'createdAt' | 'updatedAt'>>
): DatabaseResponse<QA> => {
  try {
    const qas = getStorageData<QA>(QA_KEY);
    const index = qas.findIndex(qa => qa.id === id);

    if (index === -1) {
      return {
        success: false,
        message: 'Q&A not found',
        data: null
      };
    }

    const updatedQA = {
      ...qas[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };

    qas[index] = updatedQA;
    setStorageData(QA_KEY, qas);

    return {
      success: true,
      message: 'Q&A updated successfully',
      data: updatedQA
    };
  } catch (error) {
    return {
      success: false,
      message: `Error updating Q&A: ${error}`,
      data: null
    };
  }
};

export const deleteQA = (id: string): DatabaseResponse<boolean> => {
  try {
    const qas = getStorageData<QA>(QA_KEY);
    const index = qas.findIndex(qa => qa.id === id);

    if (index === -1) {
      return {
        success: false,
        message: 'Q&A not found',
        data: false
      };
    }

    qas.splice(index, 1);
    setStorageData(QA_KEY, qas);

    return {
      success: true,
      message: 'Q&A deleted successfully',
      data: true
    };
  } catch (error) {
    return {
      success: false,
      message: `Error deleting Q&A: ${error}`,
      data: false
    };
  }
};

// Progress tracking
export const saveUserProgress = (
  userId: string,
  cardId: string,
  correct: boolean
): DatabaseResponse<UserProgress> => {
  try {
    const progress = getStorageData<UserProgress>(PROGRESS_KEY);
    const newProgress: UserProgress = {
      id: generateId(),
      userId,
      cardId,
      cardType: 'flashcard', // Default, can be enhanced
      correct,
      timestamp: new Date().toISOString()
    };

    progress.push(newProgress);
    setStorageData(PROGRESS_KEY, progress);

    return {
      success: true,
      message: 'Progress saved successfully',
      data: newProgress
    };
  } catch (error) {
    return {
      success: false,
      message: `Error saving progress: ${error}`,
      data: null
    };
  }
};

export const getUserProgress = (userId: string): DatabaseResponse<UserProgress[]> => {
  try {
    const progress = getStorageData<UserProgress>(PROGRESS_KEY);
    const userProgress = progress.filter(p => p.userId === userId);

    return {
      success: true,
      message: 'Progress retrieved successfully',
      data: userProgress
    };
  } catch (error) {
    return {
      success: false,
      message: `Error retrieving progress: ${error}`,
      data: []
    };
  }
};

// Category functions
export const createCategory = (
  name: string,
  description: string,
  color: string
): DatabaseResponse<Category> => {
  try {
    if (!name.trim()) {
      return {
        success: false,
        message: 'Category name is required',
        data: null
      };
    }

    const categories = getStorageData<Category>(CATEGORIES_KEY);
    
    // Check if category already exists
    if (categories.some(cat => cat.name.toLowerCase() === name.toLowerCase())) {
      return {
        success: false,
        message: 'Category already exists',
        data: null
      };
    }

    const newCategory: Category = {
      id: generateId(),
      name: name.trim(),
      description: description.trim(),
      color: color || '#3B82F6',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    categories.push(newCategory);
    setStorageData(CATEGORIES_KEY, categories);

    return {
      success: true,
      message: 'Category created successfully',
      data: newCategory
    };
  } catch (error) {
    return {
      success: false,
      message: `Error creating category: ${error}`,
      data: null
    };
  }
};

export const getCategories = (): DatabaseResponse<Category[]> => {
  try {
    const categories = getStorageData<Category>(CATEGORIES_KEY);
    return {
      success: true,
      message: 'Categories retrieved successfully',
      data: categories
    };
  } catch (error) {
    return {
      success: false,
      message: `Error retrieving categories: ${error}`,
      data: []
    };
  }
};

export const updateCategory = (
  id: string,
  updates: Partial<Omit<Category, 'id' | 'createdAt' | 'updatedAt'>>
): DatabaseResponse<Category> => {
  try {
    const categories = getStorageData<Category>(CATEGORIES_KEY);
    const index = categories.findIndex(cat => cat.id === id);

    if (index === -1) {
      return {
        success: false,
        message: 'Category not found',
        data: null
      };
    }

    const updatedCategory = {
      ...categories[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };

    categories[index] = updatedCategory;
    setStorageData(CATEGORIES_KEY, categories);

    return {
      success: true,
      message: 'Category updated successfully',
      data: updatedCategory
    };
  } catch (error) {
    return {
      success: false,
      message: `Error updating category: ${error}`,
      data: null
    };
  }
};

export const deleteCategory = (id: string): DatabaseResponse<boolean> => {
  try {
    const categories = getStorageData<Category>(CATEGORIES_KEY);
    const index = categories.findIndex(cat => cat.id === id);

    if (index === -1) {
      return {
        success: false,
        message: 'Category not found',
        data: false
      };
    }

    categories.splice(index, 1);
    setStorageData(CATEGORIES_KEY, categories);

    return {
      success: true,
      message: 'Category deleted successfully',
      data: true
    };
  } catch (error) {
    return {
      success: false,
      message: `Error deleting category: ${error}`,
      data: false
    };
  }
};

// Group functions
export const createGroup = (
  name: string,
  description: string,
  categoryId: string,
  flashcardIds: string[] = [],
  qaIds: string[] = []
): DatabaseResponse<Group> => {
  try {
    if (!name.trim()) {
      return {
        success: false,
        message: 'Group name is required',
        data: null
      };
    }

    const groups = getStorageData<Group>(GROUPS_KEY);
    const newGroup: Group = {
      id: generateId(),
      name: name.trim(),
      description: description.trim(),
      categoryId,
      flashcardIds,
      qaIds,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    groups.push(newGroup);
    setStorageData(GROUPS_KEY, groups);

    return {
      success: true,
      message: 'Group created successfully',
      data: newGroup
    };
  } catch (error) {
    return {
      success: false,
      message: `Error creating group: ${error}`,
      data: null
    };
  }
};

export const getGroups = (categoryId?: string): DatabaseResponse<Group[]> => {
  try {
    let groups = getStorageData<Group>(GROUPS_KEY);
    
    if (categoryId) {
      groups = groups.filter(group => group.categoryId === categoryId);
    }

    return {
      success: true,
      message: 'Groups retrieved successfully',
      data: groups
    };
  } catch (error) {
    return {
      success: false,
      message: `Error retrieving groups: ${error}`,
      data: []
    };
  }
};

export const updateGroup = (
  id: string,
  updates: Partial<Omit<Group, 'id' | 'createdAt' | 'updatedAt'>>
): DatabaseResponse<Group> => {
  try {
    const groups = getStorageData<Group>(GROUPS_KEY);
    const index = groups.findIndex(group => group.id === id);

    if (index === -1) {
      return {
        success: false,
        message: 'Group not found',
        data: null
      };
    }

    const updatedGroup = {
      ...groups[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };

    groups[index] = updatedGroup;
    setStorageData(GROUPS_KEY, groups);

    return {
      success: true,
      message: 'Group updated successfully',
      data: updatedGroup
    };
  } catch (error) {
    return {
      success: false,
      message: `Error updating group: ${error}`,
      data: null
    };
  }
};

export const deleteGroup = (id: string): DatabaseResponse<boolean> => {
  try {
    const groups = getStorageData<Group>(GROUPS_KEY);
    const index = groups.findIndex(group => group.id === id);

    if (index === -1) {
      return {
        success: false,
        message: 'Group not found',
        data: false
      };
    }

    groups.splice(index, 1);
    setStorageData(GROUPS_KEY, groups);

    return {
      success: true,
      message: 'Group deleted successfully',
      data: true
    };
  } catch (error) {
    return {
      success: false,
      message: `Error deleting group: ${error}`,
      data: false
    };
  }
};

export const getGroupItems = (groupId: string): DatabaseResponse<{flashcards: Flashcard[], qas: QA[]}> => {
  try {
    const groups = getStorageData<Group>(GROUPS_KEY);
    const group = groups.find(g => g.id === groupId);
    
    if (!group) {
      return {
        success: false,
        message: 'Group not found',
        data: { flashcards: [], qas: [] }
      };
    }

    const flashcards = getStorageData<Flashcard>(FLASHCARDS_KEY);
    const qas = getStorageData<QA>(QA_KEY);

    const groupFlashcards = flashcards.filter(card => group.flashcardIds.includes(card.id));
    const groupQAs = qas.filter(qa => group.qaIds.includes(qa.id));

    return {
      success: true,
      message: 'Group items retrieved successfully',
      data: { flashcards: groupFlashcards, qas: groupQAs }
    };
  } catch (error) {
    return {
      success: false,
      message: `Error retrieving group items: ${error}`,
      data: { flashcards: [], qas: [] }
    };
  }
};