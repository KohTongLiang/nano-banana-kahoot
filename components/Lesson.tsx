import React from 'react';
import type { Lesson } from '../types';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
// FIX: Updated imports to use CDN URLs to resolve compilation errors.
import ReactMarkdown from 'https://esm.sh/react-markdown@9';
import remarkGfm from 'https://esm.sh/remark-gfm@4';

interface LessonViewProps {
    lessons: Lesson[];
    currentLessonIndex: number;
    setCurrentLessonIndex: (index: number) => void;
    onExit: () => void;
}

// Define custom renderers for Markdown elements to apply Tailwind CSS classes
const markdownComponents = {
    h1: ({...props}) => <h1 className="text-3xl font-bold mt-6 mb-4" {...props} />,
    h2: ({...props}) => <h2 className="text-2xl font-bold mt-5 mb-3" {...props} />,
    p: ({...props}) => <p className="mb-4 text-lg leading-relaxed" {...props} />,
    strong: ({...props}) => <strong className="font-bold text-violet-300" {...props} />,
    ul: ({...props}) => <ul className="list-disc pl-6 mb-4 space-y-2" {...props} />,
    ol: ({...props}) => <ol className="list-decimal pl-6 mb-4 space-y-2" {...props} />,
    li: ({...props}) => <li className="text-lg" {...props} />,
    code: ({node, inline, className, children, ...props}) => {
        const match = /language-(\w+)/.exec(className || '');
        // Renders multi-line code blocks (e.g., ```python)
        if (!inline && match) {
            return (
                <div className="relative my-4">
          <pre className="bg-gray-900/80 rounded-md p-4 pt-8 text-left text-sm font-mono text-white overflow-x-auto">
            <code {...props}>{String(children).replace(/\n$/, '')}</code>
          </pre>
                    <span className="absolute top-2 right-3 text-xs text-gray-400">{match[1]}</span>
                </div>
            );
        }
        // Renders inline `code` snippets
        return (
            <code className="bg-violet-400/30 text-violet-100 rounded-md px-1.5 py-1 text-base font-mono mx-1" {...props}>
                {children}
            </code>
        );
    }
};

const LessonView: React.FC<LessonViewProps> = ({
                                                   lessons,
                                                   currentLessonIndex,
                                                   setCurrentLessonIndex,
                                                   onExit,
                                               }) => {
    const currentLesson = lessons[currentLessonIndex];
    const isFirstSlide = currentLessonIndex === 0;
    const isLastSlide = currentLessonIndex === lessons.length - 1;

    const handleNext = () => {
        if (!isLastSlide) {
            setCurrentLessonIndex(currentLessonIndex + 1);
        } else {
            onExit();
        }
    };

    const handleBack = () => {
        if (!isFirstSlide) {
            setCurrentLessonIndex(currentLessonIndex - 1);
        }
    };

    if (!currentLesson) {
        // Handle loading state gracefully
        return <div className="flex h-screen w-full items-center justify-center bg-gray-900 text-white">Loading Lesson...</div>;
    }

    return (
        <div
            className="relative w-full min-h-screen bg-cover bg-center flex flex-col justify-center items-center p-4 transition-all duration-500"
            style={{ backgroundImage: `url(${currentLesson.bgImage})` }}
        >
            <div className="absolute inset-0 bg-black opacity-70"></div>

            <button
                onClick={onExit}
                className="absolute top-6 right-6 z-20 text-white hover:text-violet-300 transition-colors"
                aria-label="Exit lesson"
            >
                <X size={32} />
            </button>

            {/* Main Content Area */}
            <div
                key={currentLessonIndex} // Add key to re-trigger animation on change
                className="relative z-10 w-full max-w-4xl h-[70vh] bg-black/30 rounded-lg p-6 md:p-10 overflow-y-auto text-left text-white animate-fade-in"
            >
                <ReactMarkdown
                    components={markdownComponents}
                    remarkPlugins={[remarkGfm]}
                >
                    {currentLesson.lessonNodes}
                </ReactMarkdown>
            </div>

            {/* Navigation Controls */}
            <div className="absolute bottom-10 z-10 flex items-center justify-center gap-6 text-white w-full px-4">
                <button
                    onClick={handleBack}
                    disabled={isFirstSlide}
                    className="p-3 bg-white/20 rounded-full hover:bg-white/30 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                    aria-label="Previous slide"
                >
                    <ArrowLeft size={24} />
                </button>
                <span className="text-lg font-medium">
          {currentLessonIndex + 1} / {lessons.length}
        </span>
                <button
                    onClick={handleNext}
                    className="p-3 bg-violet-600 rounded-full hover:bg-violet-500 transition-all"
                    aria-label={isLastSlide ? 'Finish lesson' : 'Next slide'}
                >
                    <ArrowRight size={24} />
                </button>
            </div>
        </div>
    );
};

export default LessonView;

