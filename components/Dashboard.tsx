import React from 'react';
import type { QuizData } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { TrashIcon } from './icons/TrashIcon';

interface DashboardProps {
  quizzes: QuizData[];
  onCreateNew: () => void;
  onPlay: (quiz: QuizData) => void;
  onLearn: (quiz: QuizData) => void;
  onDelete: (quizId: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ quizzes, onCreateNew, onPlay, onLearn, onDelete }) => {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Quizzes</h1>
          <button
            onClick={onCreateNew}
            className="flex items-center space-x-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-violet-600 hover:bg-violet-700"
          >
            <PlusIcon className="w-5 h-5" />
            <span>Create New Quiz</span>
          </button>
        </div>
        
        {quizzes.length === 0 ? (
          <div className="text-center bg-white p-12 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-gray-700">No quizzes yet!</h2>
            <p className="text-gray-500 mt-2">Click "Create New Quiz" to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {quizzes.map((quiz) => (
              <div key={quiz.id} className="bg-white rounded-lg shadow-md p-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-800 truncate">{quiz.topic}</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {quiz.questions.length} Question{quiz.questions.length !== 1 && 's'}
                  </p>
                  <span className="inline-block bg-violet-100 text-violet-700 text-xs font-semibold mt-2 px-2.5 py-0.5 rounded-full">{quiz.tone}</span>
                </div>
                <div className="mt-6 flex justify-between items-center">
                    <div>
                        <button
                            onClick={() => onPlay(quiz)}
                            className="mx-2 px-4 py-2 text-sm font-medium text-white bg-green-500 hover:bg-green-600 rounded-md shadow-sm"
                        >
                            Play
                        </button>
                        <button
                            onClick={() => onLearn(quiz)}
                            className="mx-2 px-4 py-2 text-sm font-medium text-white bg-green-500 hover:bg-green-600 rounded-md shadow-sm"
                        >
                            Learn
                        </button>
                    </div>
                  <button
                    onClick={() => {
                        if (window.confirm('Are you sure you want to delete this quiz?')) {
                            onDelete(quiz.id!);
                        }
                    }}
                    className="p-2 text-gray-400 hover:text-red-500 rounded-full"
                    aria-label="Delete quiz"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
