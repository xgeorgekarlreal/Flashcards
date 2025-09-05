import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, ArrowLeft, Trophy, Target } from 'lucide-react';
import { Flashcard, QA, saveUserProgress } from '../utils/database';

interface QuizModeProps {
  items: (Flashcard | QA)[];
  type: 'flashcard' | 'qa';
  onBack: () => void;
}

interface QuizQuestion {
  id: string;
  question: string;
  correctAnswer: string;
  options: string[];
  correctIndex: number;
}

const QuizMode: React.FC<QuizModeProps> = ({ items, type, onBack }) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizComplete, setQuizComplete] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(30);
  const [timerActive, setTimerActive] = useState(true);

  // Generate quiz questions
  useEffect(() => {
    if (items.length === 0) return;

    const quizQuestions: QuizQuestion[] = items.map((item) => {
      const isFlashcard = 'frontText' in item;
      const question = isFlashcard ? (item as Flashcard).frontText : (item as QA).question;
      const correctAnswer = isFlashcard ? (item as Flashcard).backText : (item as QA).answer;
      
      // Generate dummy options for multiple choice
      const options = [correctAnswer];
      const dummyOptions = [
        'Option A', 'Option B', 'Option C', 'Alternative Answer',
        'Another Option', 'Different Answer', 'Sample Response'
      ];
      
      // Add random dummy options
      while (options.length < 4) {
        const randomOption = dummyOptions[Math.floor(Math.random() * dummyOptions.length)];
        if (!options.includes(randomOption)) {
          options.push(randomOption);
        }
      }

      // Shuffle options
      const shuffledOptions = [...options].sort(() => Math.random() - 0.5);
      const correctIndex = shuffledOptions.indexOf(correctAnswer);

      return {
        id: item.id,
        question,
        correctAnswer,
        options: shuffledOptions,
        correctIndex
      };
    });

    setQuestions(quizQuestions.sort(() => Math.random() - 0.5)); // Shuffle questions
  }, [items, type]);

  // Timer effect
  useEffect(() => {
    if (!timerActive || isAnswered || quizComplete) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          handleTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timerActive, isAnswered, quizComplete, currentIndex]);

  const handleTimeUp = () => {
    setIsAnswered(true);
    setTimerActive(false);
    // Auto-progress after showing result
    setTimeout(handleNext, 2000);
  };

  const handleAnswerSelect = (index: number) => {
    if (isAnswered) return;

    setSelectedAnswer(index);
    setIsAnswered(true);
    setTimerActive(false);

    const isCorrect = index === questions[currentIndex].correctIndex;
    if (isCorrect) {
      setScore(score + 1);
    }

    // Save progress
    saveUserProgress('default-user', questions[currentIndex].id, isCorrect);

    // Auto-progress after a delay
    setTimeout(handleNext, 2000);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
      setTimeRemaining(30);
      setTimerActive(true);
    } else {
      setQuizComplete(true);
    }
  };

  const restartQuiz = () => {
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setScore(0);
    setQuizComplete(false);
    setTimeRemaining(30);
    setTimerActive(true);
  };

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 p-4">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={onBack}
            className="mb-6 flex items-center gap-2 text-purple-600 hover:text-purple-800 transition-colors"
          >
            <ArrowLeft size={20} />
            Back to Library
          </button>
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">No items for quiz</h2>
            <p className="text-gray-600">Create some flashcards or Q&A pairs to start a quiz!</p>
          </div>
        </div>
      </div>
    );
  }

  if (quizComplete) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 p-4">
        <div className="max-w-2xl mx-auto text-center py-12">
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
            <Trophy className="mx-auto mb-6 text-yellow-500" size={80} />
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Quiz Complete!</h2>
            
            <div className="mb-6">
              <div className="text-6xl font-bold text-purple-600 mb-2">{percentage}%</div>
              <div className="text-gray-600">
                {score} out of {questions.length} correct
              </div>
            </div>

            <div className="mb-8">
              {percentage >= 90 && (
                <div className="text-green-600 font-semibold">Excellent work! 🎉</div>
              )}
              {percentage >= 70 && percentage < 90 && (
                <div className="text-blue-600 font-semibold">Good job! 👍</div>
              )}
              {percentage >= 50 && percentage < 70 && (
                <div className="text-yellow-600 font-semibold">Not bad, keep practicing! 💪</div>
              )}
              {percentage < 50 && (
                <div className="text-red-600 font-semibold">Keep studying! 📚</div>
              )}
            </div>

            <div className="flex gap-4 justify-center">
              <button
                onClick={restartQuiz}
                className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                Try Again
              </button>
              <button
                onClick={onBack}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Back to Library
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-purple-600 hover:text-purple-800 transition-colors"
          >
            <ArrowLeft size={20} />
            Back to Library
          </button>
          
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Quiz Mode</h1>
            <div className="text-sm text-gray-600">
              Question {currentIndex + 1} of {questions.length}
            </div>
          </div>

          <div className="text-right">
            <div className="flex items-center gap-2 text-purple-600 mb-2">
              <Target size={16} />
              <span className="font-semibold">{score}/{questions.length}</span>
            </div>
            <div className={`text-sm font-semibold ${
              timeRemaining <= 10 ? 'text-red-600' : 'text-gray-600'
            }`}>
              {timeRemaining}s
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2 mb-8">
          <div
            className="bg-purple-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>

        {/* Timer Bar */}
        <div className="w-full bg-gray-200 rounded-full h-1 mb-8">
          <div
            className={`h-1 rounded-full transition-all duration-1000 ${
              timeRemaining <= 10 ? 'bg-red-500' : 'bg-green-500'
            }`}
            style={{ width: `${(timeRemaining / 30) * 100}%` }}
          />
        </div>

        {/* Question */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <div className="text-lg text-gray-600 mb-4">Question</div>
          <div className="text-xl mb-8 leading-relaxed">
            {currentQuestion.question}
          </div>

          {/* Answer Options */}
          <div className="grid gap-4">
            {currentQuestion.options.map((option, index) => {
              let buttonClass = "w-full p-4 text-left border-2 rounded-lg transition-all ";
              
              if (isAnswered) {
                if (index === currentQuestion.correctIndex) {
                  buttonClass += "border-green-500 bg-green-50 text-green-800";
                } else if (index === selectedAnswer) {
                  buttonClass += "border-red-500 bg-red-50 text-red-800";
                } else {
                  buttonClass += "border-gray-200 text-gray-500";
                }
              } else {
                buttonClass += "border-gray-300 hover:border-purple-400 hover:bg-purple-50 cursor-pointer";
              }

              return (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(index)}
                  disabled={isAnswered}
                  className={buttonClass}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full border-2 border-current flex items-center justify-center text-sm font-bold">
                      {String.fromCharCode(65 + index)}
                    </div>
                    <div>{option}</div>
                    {isAnswered && index === currentQuestion.correctIndex && (
                      <CheckCircle className="ml-auto text-green-600" size={20} />
                    )}
                    {isAnswered && index === selectedAnswer && index !== currentQuestion.correctIndex && (
                      <XCircle className="ml-auto text-red-600" size={20} />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="mt-6 text-center">
              {selectedAnswer === currentQuestion.correctIndex ? (
                <div className="text-green-600 font-semibold">Correct! 🎉</div>
              ) : (
                <div className="text-red-600 font-semibold">
                  Incorrect. The correct answer was: {currentQuestion.correctAnswer}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuizMode;