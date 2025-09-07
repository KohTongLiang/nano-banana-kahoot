import React, { useState, useEffect, useCallback } from 'react';
import { QuizCreator } from './components/QuizCreator';
import { QuizView } from './components/QuizView';
import { LoadingSpinner } from './components/LoadingSpinner';
import type { QuizData, QuestionVisuals, Lesson as LessonType } from './types'; // Import Lesson type
import { generateLessons, generateQuestionVisuals } from './services/geminiService';
import { useAuth } from './hooks/useAuth';
import { Auth } from './components/Auth';
import { Dashboard } from './components/Dashboard';
import { addQuiz, deleteQuiz, getUserQuizzes } from './services/firestoreService';
import { Header } from './components/Header';
import { ScoreDisplay } from './components/ScoreDisplay';
import Lesson from './components/Lesson'; // Assuming Lesson.tsx exports a default component

enum AppState {
    AUTHENTICATING,
    AUTH_REQUIRED,
    DASHBOARD,
    CREATING,
    GENERATING,
    GENERATING_LESSONS,
    PLAYING,
    SCORE_SCREEN,
    ERROR,
    LEARNING
}

const App: React.FC = () => {
    const [appState, setAppState] = useState<AppState>(AppState.AUTHENTICATING);
    const [quizData, setQuizData] = useState<QuizData | null>(null);
    const [visuals, setVisuals] = useState<QuestionVisuals[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [userQuizzes, setUserQuizzes] = useState<QuizData[]>([]);
    const [score, setScore] = useState(0);
    const [lessons, setLessons] = useState<LessonType[]>([]); // FIX: Corrected state type
    const [currentLessonIndex, setCurrentLessonIndex] = useState(0);

    const auth = useAuth();

    useEffect(() => {
        if (auth.loading) {
            setAppState(AppState.AUTHENTICATING);
        } else if (auth.user) {
            setAppState(AppState.DASHBOARD);
        } else {
            setAppState(AppState.AUTH_REQUIRED);
        }
    }, [auth.user, auth.loading]);

    const fetchQuizzes = useCallback(async () => {
        if (auth.user) {
            const quizzes = await getUserQuizzes(auth.user.uid);
            setUserQuizzes(quizzes);
        }
    }, [auth.user]);

    useEffect(() => {
        if (appState === AppState.DASHBOARD) {
            fetchQuizzes();
        }
    }, [appState, fetchQuizzes]);

    const handleSaveQuiz = useCallback(async (data: Omit<QuizData, 'id' | 'userId'>) => {
        if (!auth.user) return;
        setAppState(AppState.DASHBOARD);
        console.log("Saving quiz:", data);
        await addQuiz(auth.user.uid, data);
        await fetchQuizzes();
    }, [auth.user, fetchQuizzes]);

    const handleDeleteQuiz = useCallback(async (quizId: string) => {
        await deleteQuiz(quizId);
        await fetchQuizzes();
    }, [fetchQuizzes]);

    const handlePlayQuiz = useCallback((data: QuizData) => {
        setQuizData(data);
        setCurrentQuestionIndex(0);
        setVisuals([]);
        setScore(0);
        setAppState(AppState.GENERATING);
    }, []);

    // REFACTORED: This is now a simple state setter, just like handlePlayQuiz.
    const handleLearnTopic = useCallback((data: QuizData) => {
        setQuizData(data);
        setCurrentLessonIndex(0);
        setLessons([]); // Clear old lessons before generating new ones
        setAppState(AppState.GENERATING_LESSONS);
    }, []);

    const generateVisualsForCurrentQuestion = useCallback(async () => {
        if (!quizData) return;
        try {
            const currentQuestion = quizData.questions[currentQuestionIndex];
            if (visuals.some(v => v.questionId === currentQuestion.id)) {
                setAppState(AppState.PLAYING);
                return;
            }
            const newVisuals = await generateQuestionVisuals(quizData.topic, quizData.tone, currentQuestion);
            setVisuals(prev => [...prev, newVisuals]);
            setAppState(AppState.PLAYING);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
            setError(errorMessage);
            setAppState(AppState.ERROR);
        }
    }, [quizData, currentQuestionIndex, visuals]);

    // NEW: Dedicated async function for generating lessons.
    const generateAllLessons = useCallback(async () => {
        if (!quizData) return;
        try {
            const { lessons: slideDecks } = await generateLessons(quizData.topic, quizData.tone, quizData.targetAudience, quizData.questions);
            setLessons(slideDecks);
            setAppState(AppState.LEARNING);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
            setError(errorMessage);
            setAppState(AppState.ERROR);
        }
    }, [quizData]);

    useEffect(() => {
        if (appState === AppState.GENERATING) {
            generateVisualsForCurrentQuestion();
        }
    }, [appState, generateVisualsForCurrentQuestion]);

    // NEW: useEffect hook to trigger lesson generation.
    useEffect(() => {
        if (appState === AppState.GENERATING_LESSONS) {
            generateAllLessons();
        }
    }, [appState, generateAllLessons]);

    const handleAnswerSelected = (isCorrect: boolean) => {
        if (isCorrect) {
            setScore(prevScore => prevScore + 1000);
        }
    };

    const handleContinue = () => {
        if (quizData && currentQuestionIndex < quizData.questions.length - 1) {
            const nextIndex = currentQuestionIndex + 1;
            setCurrentQuestionIndex(nextIndex);
            setAppState(AppState.GENERATING);
        } else {
            setAppState(AppState.SCORE_SCREEN);
        }
    };

    const handleRestart = () => {
        setAppState(AppState.DASHBOARD);
        setQuizData(null);
        setVisuals([]);
        setCurrentQuestionIndex(0);
        setError(null);
        setScore(0);
        setLessons([]);
    };

    const renderContent = () => {
        switch (appState) {
            case AppState.AUTHENTICATING:
                return <LoadingSpinner message="Authenticating..." />;
            case AppState.AUTH_REQUIRED:
                return <Auth />;
            case AppState.DASHBOARD:
                return <Dashboard
                    quizzes={userQuizzes}
                    onCreateNew={() => setAppState(AppState.CREATING)}
                    onPlay={handlePlayQuiz}
                    onLearn={handleLearnTopic}
                    onDelete={handleDeleteQuiz}
                />;
            case AppState.CREATING:
                return <QuizCreator onSaveQuiz={handleSaveQuiz} onCancel={() => setAppState(AppState.DASHBOARD)} />;
            case AppState.GENERATING_LESSONS:
            case AppState.GENERATING:
                const message = appState === AppState.GENERATING_LESSONS ? "Generating your lesson..." : "Generating your visual story...";
                return <LoadingSpinner message={message} />;
            case AppState.LEARNING:
                if (lessons.length === 0) {
                    return <LoadingSpinner message="Loading lessons..." />;
                }
                return (<Lesson
                    lessons={lessons}
                    currentLessonIndex={currentLessonIndex} // FIX: Corrected prop name
                    setCurrentLessonIndex={setCurrentLessonIndex} // FIX: Corrected prop name
                    onExit={() => setAppState(AppState.DASHBOARD)}
                />);
            case AppState.PLAYING:
                const currentQuestion = quizData?.questions[currentQuestionIndex];
                const currentVisuals = visuals.find(v => v.questionId === currentQuestion?.id);
                if (!currentQuestion || !currentVisuals) {
                    setError("Something went wrong loading the question visuals.");
                    setAppState(AppState.ERROR);
                    return null;
                }
                return (
                    <QuizView
                        question={currentQuestion}
                        visuals={currentVisuals}
                        onAnswerSelected={handleAnswerSelected}
                        onContinue={handleContinue}
                        isLastQuestion={currentQuestionIndex === (quizData?.questions.length ?? 0) - 1}
                        questionNumber={currentQuestionIndex + 1}
                        totalQuestions={quizData?.questions.length ?? 0}
                        score={score}
                    />
                );
            case AppState.SCORE_SCREEN:
                return <ScoreDisplay score={score} totalQuestions={quizData?.questions.length ?? 0} onPlayAgain={handleRestart} />;
            case AppState.ERROR:
                return (
                    <div className="w-full min-h-screen bg-gray-100 flex flex-col justify-center items-center p-4">
                        <div className="bg-white p-8 rounded-lg shadow-md text-center max-w-md">
                            <h2 className="text-2xl font-bold text-red-600 mb-4">An Error Occurred</h2>
                            <p className="text-gray-700 mb-6">{error}</p>
                            <button onClick={handleRestart} className="px-6 py-2 bg-violet-600 text-white rounded-md hover:bg-violet-700">
                                Back to Dashboard
                            </button>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    const showHeader = auth.user && ![AppState.PLAYING, AppState.GENERATING, AppState.GENERATING_LESSONS, AppState.SCORE_SCREEN, AppState.LEARNING].includes(appState);

    return (
        <div className="antialiased text-slate-800 bg-gray-100 min-h-screen">
            {showHeader && <Header onReturnDashboard={() => setAppState(AppState.DASHBOARD)} />}
            <main className={showHeader ? 'pt-16' : ''}>
                {renderContent()}
            </main>
        </div>
    );
};

export default App;