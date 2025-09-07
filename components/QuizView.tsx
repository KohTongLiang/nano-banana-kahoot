import React, { useState } from 'react';
import type { Question, QuestionVisuals } from '../types';

interface QuizViewProps {
  question: Question;
  visuals: QuestionVisuals;
  onAnswerSelected: (isCorrect: boolean) => void;
  onContinue: () => void;
  isLastQuestion: boolean;
  questionNumber: number;
  totalQuestions: number;
  score: number;
}

const answerColors = [
  'bg-red-500 hover:bg-red-600',
  'bg-blue-500 hover:bg-blue-600',
  'bg-yellow-500 hover:bg-yellow-600',
  'bg-green-500 hover:bg-green-600',
];

export const QuizView: React.FC<QuizViewProps> = ({ 
    question, visuals, onAnswerSelected, onContinue, isLastQuestion, questionNumber, totalQuestions, score
}) => {
  const [selectedAnswerId, setSelectedAnswerId] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  const handleAnswerClick = (answer: typeof question.answers[0]) => {
    if (isAnswered) {
        setSelectedAnswerId(null);
        setIsAnswered(false);
        return;
    }

    setSelectedAnswerId(answer.id);
    setIsAnswered(true);
    onAnswerSelected(answer.isCorrect);
  };

  const getButtonClass = (answerId: string) => {
    if (!isAnswered) return '';
    if (selectedAnswerId === answerId) return 'ring-4 ring-offset-2 ring-red-400 scale-105';
    return 'opacity-50';
  };
  
  return (
    <div 
      className="w-full min-h-screen bg-cover bg-center flex flex-col justify-between p-4 sm:p-8 text-white transition-all duration-500"
      style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url(${visuals.backgroundImage})` }}
    >
      <header className="w-full flex justify-between items-center text-lg font-semibold">
        <div className="bg-black/50 px-4 py-2 rounded-lg">
          Score: {score}
        </div>
        <div className="bg-black/50 px-4 py-2 rounded-lg">
          {questionNumber} / {totalQuestions}
        </div>
      </header>

      <main className="flex-grow flex flex-col items-center justify-center space-y-8 w-full max-w-5xl mx-auto">
        <div className="w-full bg-black/60 p-6 rounded-2xl shadow-lg backdrop-blur-sm text-center">
            <h1 className="text-2xl md:text-4xl font-bold">{question.questionText}</h1>
        </div>
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
          {question.answers.map((answer, index) => {
            const icon = visuals.answerIcons.find(i => i.answerId === answer.id)?.icon;
            const buttonClass = getButtonClass(answer.id);

            return (
              <button
                key={answer.id}
                onClick={() => handleAnswerClick(answer)}
                className={`flex items-center p-4 rounded-lg shadow-md transition-all duration-300 transform ${answerColors[index % 4]} ${buttonClass}`}
              >
                {icon && <img src={icon} alt="icon" className="w-16 h-16 rounded-md mr-4 object-cover bg-white"/>}
                <span className="flex-1 text-left text-xl font-semibold">{answer.text}</span>
              </button>
            );
          })}
        </div>
      </main>

      <footer className="w-full flex justify-end items-center h-20">
        {isAnswered && (
            <button onClick={onContinue} className="px-8 py-3 bg-violet-600 hover:bg-violet-700 rounded-lg text-xl font-bold transition-transform transform hover:scale-105 shadow-lg">
              {isLastQuestion ? 'Finish Quiz' : 'Next Question'}
            </button>
        )}
      </footer>
    </div>
  );
};
