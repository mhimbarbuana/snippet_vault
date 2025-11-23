import { GoogleGenAI } from "@google/genai";
import { ProgrammingLanguage } from "../types";

// Initialize the client strictly as per instructions
// Using the recommended pattern: new GoogleGenAI({ apiKey: ... })
const getAIClient = () => {
  // Read process.env.API_KEY dynamically to support key switching via window.aistudio
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please set process.env.API_KEY.");
  }
  return new GoogleGenAI({ apiKey });
};

const cleanCodeResponse = (text: string): string => {
  if (!text) return '';
  // Remove starting markdown code block syntax (e.g., ```javascript or ```)
  let cleaned = text.replace(/^```[\w-]*\n?/i, '');
  // Remove ending markdown code block syntax
  cleaned = cleaned.replace(/```\s*$/i, '');
  return cleaned.trim();
};

export const generateCode = async (prompt: string, language: string): Promise<string> => {
  try {
    const ai = getAIClient();
    const fullPrompt = `Generate a code snippet in ${language} for the following requirement. Provide ONLY the code without markdown formatting or backticks if possible, or minimally wrapped.\n\nRequirement: ${prompt}`;
    
    // Using gemini-3-pro-preview for complex generation tasks
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: fullPrompt,
    });
    
    return cleanCodeResponse(response.text || '');
  } catch (error) {
    console.error("AI Generate Error:", error);
    throw new Error("Failed to generate code.");
  }
};

export const explainCode = async (code: string): Promise<string> => {
  try {
    const ai = getAIClient();
    // Using flash for faster explanations
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Explain the following code snippet concisely for a developer audience:\n\n${code}`,
    });
    return response.text || "No explanation returned.";
  } catch (error) {
    console.error("AI Explain Error:", error);
    throw new Error("Failed to explain code.");
  }
};

export const refactorCode = async (code: string): Promise<string> => {
  try {
    const ai = getAIClient();
    const fullPrompt = `Refactor the following code to be cleaner, more efficient, and follow best practices. Return ONLY the refactored code without explanation or markdown formatting.\n\n${code}`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: fullPrompt,
    });

    return cleanCodeResponse(response.text || '');
  } catch (error) {
    console.error("AI Refactor Error:", error);
    throw new Error("Failed to refactor code.");
  }
};

export const translateCode = async (code: string, targetLang: string): Promise<string> => {
  try {
    const ai = getAIClient();
    const fullPrompt = `Convert the following code to ${targetLang}. Return ONLY the converted code without markdown formatting.\n\n${code}`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: fullPrompt,
    });

    return cleanCodeResponse(response.text || '');
  } catch (error) {
    console.error("AI Translate Error:", error);
    throw new Error("Failed to translate code.");
  }
};

export const generateDocs = async (code: string): Promise<string> => {
  try {
    const ai = getAIClient();
    const fullPrompt = `Add comprehensive documentation comments (docstrings) to the following code. Return ONLY the code with the documentation added, without markdown formatting.\n\n${code}`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: fullPrompt,
    });

    return cleanCodeResponse(response.text || '');
  } catch (error) {
    console.error("AI Docs Error:", error);
    throw new Error("Failed to generate documentation.");
  }
};