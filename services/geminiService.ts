import { GoogleGenAI, Type } from "@google/genai";
import { Message } from "../types";

// Use a fallback key to prevent crashes during development or when environment variables are missing
const apiKey = process.env.API_KEY || 'dummy_key_to_prevent_crash';
const ai = new GoogleGenAI({ apiKey });

export const geminiService = {
  async suggestReply(messages: Message[]): Promise<string[]> {
    const conversation = messages
      .slice(-5)
      .map(m => `${m.isMe ? 'Me' : 'Customer'}: ${m.text || '[Audio Message]'}`)
      .join('\n');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `You are a helpful customer support agent. Based on the following WhatsApp conversation, suggest 3 concise, professional, and friendly replies.
        
        Conversation:
        ${conversation}
        
        Return only the suggested replies in a JSON list format.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.STRING,
            }
          }
        }
      });

      return JSON.parse(response.text || '[]');
    } catch (error) {
      console.error("Gemini Suggestion Error:", error);
      return ["How can I help you today?", "I will check that for you right away.", "Thank you for contacting us!"];
    }
  },

  async transcribeAudio(audioBase64: string): Promise<string> {
    try {
      // Fix: Follow guidelines for multi-modal contents structure using parts.
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: 'audio/ogg',
                data: audioBase64
              }
            },
            { text: "Transcribe this audio message exactly. If there is no speech, return an empty string." }
          ]
        }
      });
      return response.text || "";
    } catch (e) {
      console.error("Transcription error", e);
      return "[Transcription Failed]";
    }
  },

  async summarizeChat(messages: Message[]): Promise<string> {
    const chatText = messages.map(m => `${m.senderName}: ${m.text || '[Audio]'}`).join('\n');
    
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Summarize this customer support conversation into a short paragraph highlighting the main issue and current status:
        
        ${chatText}`,
        config: {
          thinkingConfig: { thinkingBudget: 0 }
        }
      });

      return response.text || "Summary unavailable.";
    } catch (error) {
      console.error("Gemini Summary Error:", error);
      return "Could not generate summary.";
    }
  },

  async analyzeSentiment(messages: Message[]): Promise<'positive' | 'neutral' | 'negative'> {
    const text = messages.slice(-5).map(m => m.text).filter(Boolean).join(' ');
    if (!text) return 'neutral';

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analyze the sentiment of this text and return exactly one word: "positive", "neutral", or "negative".
        Text: ${text}`,
      });
      // Fix: Ensure robust property access for response.text.
      const result = (response.text || '').trim().toLowerCase();
      if (['positive', 'neutral', 'negative'].includes(result)) {
        return result as 'positive' | 'neutral' | 'negative';
      }
      return 'neutral';
    } catch {
      return 'neutral';
    }
  },

  async polishMessage(text: string, tone: string = 'professional'): Promise<string> {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Improve this message to be ${tone} and clear, but keep it appropriate for WhatsApp: "${text}"`,
      });
      return (response.text || '').trim();
    } catch {
      return text;
    }
  },

  async translateMessage(text: string): Promise<string> {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Translate this message to English. If it's already in English, just return the original text. Message: "${text}"`,
      });
      return (response.text || '').trim();
    } catch {
      return text;
    }
  },

  async detectIntent(text: string): Promise<string> {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Categorize the intent of this message as one of: "billing", "support", "sales", or "general". Message: "${text}"`,
      });
      return (response.text || '').trim().toLowerCase();
    } catch {
      return 'general';
    }
  }
};