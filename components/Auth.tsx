import React from 'react';
import { useAuth } from '../hooks/useAuth';

export const Auth: React.FC = () => {
  const { signInWithGoogle } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="p-10 bg-white rounded-2xl shadow-xl text-center max-w-md w-full">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Welcome!</h1>
        <p className="text-gray-500 mb-8">Sign in to create your own visual quizzes.</p>
        <button
          onClick={signInWithGoogle}
          className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg shadow-sm bg-white text-gray-700 hover:bg-gray-50 font-medium"
        >
          <img className="w-6 h-6 mr-3" src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google logo" />
          Sign in with Google
        </button>
      </div>
    </div>
  );
};
