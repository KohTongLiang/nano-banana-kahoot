export interface AnswerOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface Question {
  id: string;
  questionText: string;
  answers: AnswerOption[];
}

export interface QuizData {
  id?: string; // Added for Firestore document ID
  userId?: string; // Added to associate with a user
  topic: string;
  tone: string;
  targetAudience: string;
  questions: Question[];
}

export interface QuestionVisuals {
  questionId: string;
  backgroundImage: string;
  answerIcons: { answerId: string; icon: string }[];
}

export type Lesson = {
    lessonNodes: string,
    bgImage: string
}
