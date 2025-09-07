import React, { useState } from 'react';
import type { QuizData, Question, AnswerOption } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { TrashIcon } from './icons/TrashIcon';

interface QuizCreatorProps {
  onSaveQuiz: (quizData: QuizData) => Promise<void>;
  onCancel: () => void;
}

const createNewAnswer = (): AnswerOption => ({ id: crypto.randomUUID(), text: '', isCorrect: false });
const createNewQuestion = (): Question => ({
  id: crypto.randomUUID(),
  questionText: '',
  answers: [createNewAnswer(), createNewAnswer(), createNewAnswer(), createNewAnswer()],
});

export const QuizCreator: React.FC<QuizCreatorProps> = ({ onSaveQuiz, onCancel }) => {
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('Cartoonish');
  const [targetAudience, setTargetAudience] = useState('General Public');
  const [questions, setQuestions] = useState<Question[]>([createNewQuestion()]);
  const [isSaving, setIsSaving] = useState(false);

  const handleUpdateQuestionText = (qIndex: number, text: string) => {
    const newQuestions = [...questions];
    newQuestions[qIndex].questionText = text;
    setQuestions(newQuestions);
  };

  const handleUpdateAnswerText = (qIndex: number, aIndex: number, text: string) => {
    const newQuestions = [...questions];
    newQuestions[qIndex].answers[aIndex].text = text;
    setQuestions(newQuestions);
  };

  const handleSetCorrectAnswer = (qIndex: number, aIndex: number) => {
    const newQuestions = [...questions];
    newQuestions[qIndex].answers.forEach((ans, idx) => {
      ans.isCorrect = idx === aIndex;
    });
    setQuestions(newQuestions);
  };
  
  const handleAddQuestion = () => {
    setQuestions([...questions, createNewQuestion()]);
  };

  const handleRemoveQuestion = (qIndex: number) => {
    if (questions.length > 1) {
      const newQuestions = questions.filter((_, index) => index !== qIndex);
      setQuestions(newQuestions);
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    // Basic validation
    if (!topic.trim() || questions.some(q => !q.questionText.trim() || q.answers.some(a => !a.text.trim()) || !q.answers.some(a => a.isCorrect))) {
        alert("Please fill out all fields and select a correct answer for each question.");
        setIsSaving(false);
        return;
    }
    await onSaveQuiz({ topic, tone, targetAudience, questions });
    setIsSaving(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-xl p-8 space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-800">Create a Visual Quiz</h1>
          <p className="text-gray-500 mt-2">Design an engaging story with AI-powered visuals.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="topic" className="block text-sm font-medium text-gray-700 mb-1">Topic / Story Context</label>
              <input 
                id="topic" 
                type="text" 
                value={topic}
                onChange={e => setTopic(e.target.value)}
                placeholder="e.g., The Solar System"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-violet-500 focus:border-violet-500"
              />
            </div>
            <div>
              <label htmlFor="tone" className="block text-sm font-medium text-gray-700 mb-1">Visual Tone</label>
              <select
                id="tone"
                value={tone}
                onChange={e => setTone(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-violet-500 focus:border-violet-500"
              >
                <option>Cartoonish</option>
                <option>Photorealistic</option>
                <option>Fantasy Art</option>
                <option>Sci-Fi</option>
                <option>Watercolor</option>
                <option>Pixel Art</option>
              </select>
            </div>
              <div>
                  <label htmlFor="tone" className="block text-sm font-medium text-gray-700 mb-1">Target Audience</label>
                  <select
                      id="tone"
                      value={targetAudience}
                      onChange={e => setTargetAudience(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-violet-500 focus:border-violet-500"
                  >
                      <option>General Public</option>
                      <option>Kids</option>
                      <option>High School Students</option>
                      <option>University Students</option>
                      <option>Working Adults</option>
                      <option>Old Folks</option>
                  </select>
              </div>
          </div>
          <hr/>
          <div className="space-y-6">
            {questions.map((q, qIndex) => (
              <div key={q.id} className="p-6 border border-gray-200 rounded-lg bg-gray-50 relative">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Question {qIndex + 1}</h3>
                  {questions.length > 1 && (
                     <button type="button" onClick={() => handleRemoveQuestion(qIndex)} className="text-gray-400 hover:text-red-500">
                        <TrashIcon className="w-6 h-6"/>
                     </button>
                  )}
                </div>
                <textarea 
                  value={q.questionText}
                  onChange={e => handleUpdateQuestionText(qIndex, e.target.value)}
                  placeholder="e.g., Which planet is known as the Red Planet?"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-violet-500 focus:border-violet-500 mb-4"
                  rows={2}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {q.answers.map((ans, aIndex) => (
                    <div key={ans.id} className="flex items-center space-x-2">
                      <input 
                        type="radio" 
                        name={`correct-answer-${qIndex}`} 
                        checked={ans.isCorrect}
                        onChange={() => handleSetCorrectAnswer(qIndex, aIndex)}
                        required
                        className="h-5 w-5 text-violet-600 focus:ring-violet-500 border-gray-300"
                      />
                      <input 
                        type="text"
                        value={ans.text}
                        onChange={e => handleUpdateAnswerText(qIndex, aIndex, e.target.value)}
                        placeholder={`Answer ${aIndex + 1}`}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-violet-500 focus:border-violet-500"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between items-center">
             <button type="button" onClick={handleAddQuestion} className="flex items-center space-x-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-violet-700 bg-violet-100 hover:bg-violet-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500">
              <PlusIcon className="w-5 h-5" />
              <span>Add Question</span>
            </button>
            <div className="flex items-center space-x-4">
              <button type="button" onClick={onCancel} className="px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                  Cancel
              </button>
              <button type="submit" disabled={isSaving} className="px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-violet-600 hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 disabled:bg-violet-300">
                {isSaving ? 'Saving...' : 'Save Quiz'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
