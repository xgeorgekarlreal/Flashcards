import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, CheckCircle, XCircle, ArrowLeft } from 'lucide-react';
import { Flashcard, QA, saveUserProgress } from '../utils/database';

interface StudyModeProps {
  items: (Flashcard | QA)[];
  type: 'flashcard' | 'qa';
  onBack: () => void;
}

const StudyMode: React.FC<StudyModeProps> = ({ items, type, onBack }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [score, setScore] = useState({ correct: 0, incorrect: 0 });

  const currentItem = items[currentIndex];

  useEffect(() => {
    setIsFlipped(false);
    setShowAnswer(false);
  }, [currentIndex]);

  const handleNext = () => {
    if (currentIndex < items.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleFlip = () => {
    if (type === 'flashcard') {
      setIsFlipped(!isFlipped);
    } else {
      setShowAnswer(!showAnswer);
    }
  };

  const handleAnswer = (correct: boolean) => {
    const newScore = {
      correct: score.correct + (correct ? 1 : 0),
      incorrect: score.incorrect + (correct ? 0 : 1)
    };
    setScore(newScore);

    // Save progress
    saveUserProgress('default-user', currentItem.id, correct);

    // Auto-advance after a brief delay
    setTimeout(() => {
      if (currentIndex < items.length - 1) {
        handleNext();
      }
    }, 1000);
  };

  const resetFlip = () => {
    setIsFlipped(false);
    setShowAnswer(false);
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={onBack}
            className="mb-6 flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors"
          >
            <ArrowLeft size={20} />
            Back to Library
          </button>
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">No items to study</h2>
            <p className="text-gray-600">Create some flashcards or Q&A pairs to start studying!</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors"
          >
            <ArrowLeft size={20} />
            Back to Library
          </button>
          
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Study Mode</h1>
            <div className="text-sm text-gray-600">
              {currentIndex + 1} of {items.length}
            </div>
          </div>

          <div className="text-right">
            <div className="text-sm text-gray-600 mb-1">Score</div>
            <div className="flex gap-4">
              <span className="text-green-600 font-semibold">✓ {score.correct}</span>
              <span className="text-red-600 font-semibold">✗ {score.incorrect}</span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2 mb-8">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / items.length) * 100}%` }}
          />
        </div>

        {/* Study Card */}
        <div className="relative mb-8">
          {type === 'flashcard' ? (
            <div className="relative h-80 perspective-1000">
              <div
                className={`relative w-full h-full transition-transform duration-700 preserve-3d cursor-pointer ${
                  isFlipped ? 'rotate-y-180' : ''
                }`}
                onClick={handleFlip}
              >
                {/* Front */}
                <div className="absolute inset-0 w-full h-full backface-hidden">
                  <div className="bg-white rounded-xl shadow-lg p-8 h-full flex flex-col justify-center items-center">
                    <div className="text-lg text-gray-600 mb-4">Front</div>
                    <div className="text-xl text-center leading-relaxed">
                      {(currentItem as Flashcard).frontText}
                    </div>
                    <div className="mt-6 text-sm text-gray-500">Click to flip</div>
                  </div>
                </div>

                {/* Back */}
                <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180">
                  <div className="bg-blue-600 text-white rounded-xl shadow-lg p-8 h-full flex flex-col justify-center items-center">
                    <div className="text-lg text-blue-200 mb-4">Back</div>
                    <div className="text-xl text-center leading-relaxed">
                      {(currentItem as Flashcard).backText}
                    </div>
                    <div className="mt-6 text-sm text-blue-200">Click to flip</div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="text-lg text-gray-600 mb-4">Question</div>
              <div className="text-xl mb-6 leading-relaxed">
                {(currentItem as QA).question}
              </div>
              
              {showAnswer ? (
                <div className="border-t pt-6">
                  <div className="text-lg text-green-600 mb-4">Answer</div>
                  <div className="text-lg leading-relaxed">
                    {(currentItem as QA).answer}
                  </div>
                </div>
              ) : (
                <button
                  onClick={handleFlip}
                  className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Show Answer
                </button>
              )}
            </div>
          )}
        </div>

        {/* Answer Buttons (shown after revealing answer) */}
        {((type === 'flashcard' && isFlipped) || (type === 'qa' && showAnswer)) && (
          <div className="flex gap-4 justify-center mb-8">
            <button
              onClick={() => handleAnswer(false)}
              className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <XCircle size={20} />
              Incorrect
            </button>
            <button
              onClick={() => handleAnswer(true)}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <CheckCircle size={20} />
              Correct
            </button>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <button
            onClick={handlePrevious}
            disabled={currentIndex === 0}
            className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 rounded-lg shadow hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={20} />
            Previous
          </button>

          <button
            onClick={resetFlip}
            className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            <RotateCcw size={20} />
            Reset
          </button>

          <button
            onClick={handleNext}
            disabled={currentIndex === items.length - 1}
            className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 rounded-lg shadow hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <style jsx>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .preserve-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
      `}</style>
    </div>
  );
};

export default StudyMode;