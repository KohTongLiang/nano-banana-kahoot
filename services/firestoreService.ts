// FIX: Removed v9 firestore imports and replaced with v8 compatible logic.
import { db } from '../firebase/config';
import type { QuizData } from '../types';
// FIX: Import firebase to use v9 compat features like serverTimestamp.
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';

// FIX: Use v8 syntax to get collection references.
const quizzesCollection = db.collection('quizzes');
const usersCollection = db.collection('users'); // NEW: Add a reference to the users collection

export const addQuiz = async (userId: string, quizData: Omit<QuizData, 'id' | 'userId'>) => {
  try {
    // --- NEW LOGIC START ---
    // Get a reference to the specific user's document using their UID.
    const userDocRef = usersCollection.doc(userId);

    // Use .set() with { merge: true } to create the user document if it doesn't exist.
    // This is an "upsert" operation.
    // - If the doc doesn't exist, it's created with `createdAt`.
    // - If it exists, it only updates the `lastActivity` field, leaving `createdAt` untouched.
    await userDocRef.set({
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      lastActivity: firebase.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    // --- NEW LOGIC END ---

    // FIX: Use v8 syntax for adding a document and getting a server timestamp.
    await quizzesCollection.add({
      ...quizData,
      userId: userId,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
  } catch (error) {
    console.error("Error adding document: ", error);
    throw new Error("Could not save the quiz.");
  }
};

export const getUserQuizzes = async (userId: string): Promise<QuizData[]> => {
  try {
    // FIX: Use v8 syntax for querying documents.
    const q = quizzesCollection.where('userId', '==', userId).orderBy('createdAt', 'desc');
    const querySnapshot = await q.get();
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as QuizData));
  } catch (error) {
    console.error("Error getting documents: ", error);
    throw new Error("Could not fetch quizzes.");
  }
};

export const deleteQuiz = async (quizId: string): Promise<void> => {
    try {
        // FIX: Use v8 syntax for deleting a document.
        const quizDocRef = db.collection('quizzes').doc(quizId);
        await quizDocRef.delete();
    } catch (error) {
        console.error("Error deleting document: ", error);
        throw new Error("Could not delete the quiz.");
    }
}