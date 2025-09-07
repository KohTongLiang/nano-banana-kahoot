
import { GoogleGenAI } from "@google/genai";
import {Lesson, Question} from '../types';

if (!import.meta.env.VITE_GEMINI_API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

const generateImage = async (prompt: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image-preview',
    contents: prompt,
  });

  for (const part of response.candidates[0].content.parts) {
      if (part.text) {
          console.log(part.text);
      } else if (part.inlineData) {
          const imageData = part.inlineData.data;
          return `data:image/jpeg;base64,${imageData}`;
      }
  }
};

const generateTextReply = async (prompt: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
  });

  return response.text
}

export const generateQuestionVisuals = async (
  topic: string,
  tone: string,
  question: Question
) => {
  try {
    const bgPrompt = `A visually stunning, wide-angle background image for a story about "${topic}". The style should be ${tone}. The scene should evoke the feeling of the question: "${question.questionText}"`;
    const backgroundImagePromise = generateImage(bgPrompt);

    const iconPromises = question.answers.map(answer => {
      const iconPrompt = `A simple, clean, circular icon contextualising "${answer.text}". Style: ${tone}. White background. Centered object.`;
      return generateImage(iconPrompt).then(icon => ({ answerId: answer.id, icon }));
    });

    const [backgroundImage, answerIcons] = await Promise.all([
      backgroundImagePromise,
      Promise.all(iconPromises),
    ]);

    return {
      questionId: question.id,
      backgroundImage,
      answerIcons,
    };
  } catch (error) {
    console.error("Error generating visuals:", error);
    throw new Error("Failed to generate visuals. Please check your API key and try again.");
  }
};


export const generateLessons = async (
    topic: string,
    tone: string,
    targetAudience: string,
    questions: Question[] // Renamed from question to questions for clarity
): Promise<{ lessons: Lesson[] }> => { // Added return type for better type safety
    try {
        console.log("Generating lessons for topic:", topic);
        // Use .map() to create an array of Promises. Each promise in the array
        // will resolve to a complete lesson slide object.
        const lessonPromises = questions.map(async (question) => {
            console.log("Generating lesson for question:", question.questionText);
            // Define the prompts for the current question
            const bgPrompt = `A visual wide-angle background image for a story about the topic of "${topic}". The visual style and tone should be ${tone}. Cater to target audience of ${targetAudience}. The scene should evoke the feeling of the question: "${question.questionText}"`;
            const lessonPrompt = `Generate a summary of the topic "${topic}", specifically about "${question.questionText}. It should be understandable by audience of ${targetAudience}". You are addressing the target audience directly.`;

            // Start both async operations
            const backgroundImagePromise = generateImage(bgPrompt);
            const lessonNodesPromise = generateTextReply(lessonPrompt);

            // Correctly await the results from the promises in parallel
            const [backgroundImage, lessonContent] = await Promise.all([
                backgroundImagePromise,
                lessonNodesPromise,
            ]);

            // Return the fully constructed lesson object for this slide
            return {
                lessonNodes: lessonContent,
                bgImage: backgroundImage,
            };
        });

        // Promise.all will wait for every promise in the lessonPromises array to resolve.
        // The result will be an array of the resolved values (our lesson objects).
        const lessons = await Promise.all(lessonPromises);

        return {
            lessons, // Using ES6 shorthand
        };

    } catch (error) {
        console.error("Error generating lessons:", error);
        throw new Error("Failed to generate lessons. Please check your API key and try again.");
    }
};