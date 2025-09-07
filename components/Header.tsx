import React from 'react';
import { useAuth } from '../hooks/useAuth';

export const Header: React.FC = ({ onReturnDashboard }) => {
  const { user, signOut } = useAuth();

  if (!user) return null;

  return (
    <header className="fixed top-0 left-0 right-0 bg-white shadow-md z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
              <h1 className="text-xl font-bold text-violet-600">
                  <a onClick={onReturnDashboard}>Gemini Visual Quiz</a>
              </h1>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <img
                className="h-8 w-8 rounded-full"
                src={user.photoURL || undefined}
                alt="User avatar"
              />
              <span className="text-sm font-medium text-gray-700 hidden sm:block">{user.displayName}</span>
            </div>
            <button
              onClick={signOut}
              className="px-3 py-1.5 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
