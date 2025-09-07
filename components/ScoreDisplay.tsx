import React from 'react';

interface ScoreDisplayProps {
  score: number;
  totalQuestions: number;
  onPlayAgain: () => void;
}

export const ScoreDisplay: React.FC<ScoreDisplayProps> = ({ score, totalQuestions, onPlayAgain }) => {
  const maxScore = totalQuestions * 1000;
  const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;

  return (
    <div className="w-full min-h-screen bg-gray-100 flex flex-col justify-center items-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md w-full">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Quiz Complete!</h2>
        <p className="text-gray-500 mb-6">Here's how you did:</p>
        
        <div className="my-8">
            <p className="text-6xl font-bold text-violet-600">{score}</p>
            <p className="text-gray-600">out of {maxScore} points</p>
        </div>

        <div className="w-full bg-gray-200 rounded-full h-4 mb-2">
            <div className="bg-green-500 h-4 rounded-full" style={{ width: `${percentage}%` }}></div>
        </div>
        <p className="text-lg font-semibold text-gray-700 mb-8">{percentage}% correct</p>

        <button 
            onClick={onPlayAgain} 
            className="w-full px-8 py-3 bg-violet-600 hover:bg-violet-700 rounded-lg text-xl font-bold text-white transition-transform transform hover:scale-105 shadow-lg"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
};
