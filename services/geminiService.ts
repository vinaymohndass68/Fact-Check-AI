
import { GoogleGenAI, Chat } from "@google/genai";
import type { UrlAnalysisResult, Verdict, Source, ImageAnalysisResult, ImageVerdict, TextAnalysisResult, TextVerdict, VideoAnalysisResult } from '../types';

// Custom error classes
export class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

export class ApiKeyError extends ApiError {
  constructor(message: string) {
    super(message);
    this.name = 'ApiKeyError';
  }
}

export class ParsingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ParsingError';
  }
}

const handleGeminiError = (error: unknown): Error => {
  if (error instanceof ParsingError) {
    return error;
  }
  if (error instanceof SyntaxError) {
    return new ParsingError("Failed to parse the AI's JSON response.");
  }

  if (error instanceof Error) {
    const lowerCaseMessage = error.message.toLowerCase();

    if (lowerCaseMessage.includes('api key not valid')) {
      return new ApiKeyError("The provided API key is not valid. Please check your configuration.");
    }
    if (lowerCaseMessage.includes('rate limit')) {
      return new ApiError("You've exceeded the request limit for the AI service. Please wait a moment before trying again.");
    }
    if (lowerCaseMessage.includes('prompt was blocked')) {
      return new ApiError("The request was blocked for safety reasons. Please adjust your input and try again.");
    }
     if (lowerCaseMessage.includes('invalid argument')) {
      return new ApiError("The request was invalid. This may be due to the format of the content provided.");
    }
    if (error.constructor.name === 'TypeError' || lowerCaseMessage.includes('network') || lowerCaseMessage.includes('fetch')) {
      return new ApiError("Could not connect to the analysis service. Please check your internet connection and try again.");
    }
  }

  console.error("Unhandled Gemini API Error:", error);
  return new ApiError("An unexpected error occurred while communicating with the AI. Please try again later.");
};

export const createChatSession = (context: string): Chat => {
  if (!process.env.API_KEY) {
    throw new ApiKeyError("API_KEY environment variable not set.");
  }
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: `You are a helpful fact-checking assistant. You have just analyzed content and provided a verdict. 
      The user will ask follow-up questions. Use the following analysis context to answer:
      
      ${context}
      
      Answer concisely and accurately. If you need to search for more info, you can do so.`,
      tools: [{googleSearch: {}}],
    }
  });
};

export const analyzeUrl = async (url: string): Promise<UrlAnalysisResult> => {
  if (!process.env.API_KEY) {
    throw new ApiKeyError("API_KEY environment variable not set.");
  }
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    You are a highly sophisticated AI fact-checker. Your task is to analyze the content of the article at the provided URL and determine its authenticity. Use your search capabilities to find corroborating evidence and evaluate the source's reputation.

    URL to analyze: ${url}

    After your analysis, provide your response in the following strict format, and nothing else:
    VERDICT: [Either "Genuine", "Fake", or "Inconclusive"]
    REASONING: [A detailed, step-by-step explanation for your conclusion in markdown format. Consider the source's reputation, supporting evidence from other reputable sources, the tone of the article, and any logical fallacies or signs of misinformation.]
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{googleSearch: {}}],
      },
    });

    const text = response.text;
    
    const verdictMatch = text.match(/^VERDICT:\s*(Genuine|Fake|Inconclusive)/im);
    const reasoningMatch = text.match(/REASONING:\s*([\s\S]*)/im);

    if (!verdictMatch || !reasoningMatch) {
      throw new ParsingError("Failed to parse the AI's response. The format was unexpected.");
    }

    const verdict = verdictMatch[1] as Verdict;
    const reasoning = reasoningMatch[1].trim();
    
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources: Source[] = [];
    if (groundingChunks) {
        for (const chunk of groundingChunks) {
            if (chunk.web) {
                sources.push({
                    title: chunk.web.title,
                    uri: chunk.web.uri,
                });
            }
        }
    }

    return { type: 'url', verdict, reasoning, sources };

  } catch (error) {
    throw handleGeminiError(error);
  }
};

export const analyzeVideoFile = async (base64Data: string, mimeType: string): Promise<VideoAnalysisResult> => {
  if (!process.env.API_KEY) {
    throw new ApiKeyError("API_KEY environment variable not set.");
  }
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    You are a highly sophisticated AI fact-checker. Your task is to analyze the content of the provided video file to determine if it presents genuine events or is misleading/fake.
    Analyze the video frames and any available audio context to form your conclusion. Search is not available for this file, so base your analysis on the visual content provided.

    After your analysis, provide your response in the following strict format, and nothing else:
    VERDICT: [Either "Genuine", "Fake", or "Inconclusive"]
    REASONING: [A detailed, step-by-step explanation for your conclusion in markdown format, based on the visual evidence in the video.]
  `;

  try {
    const videoPart = {
      inlineData: {
        mimeType: mimeType,
        data: base64Data,
      },
    };

    const textPart = {
      text: prompt,
    };

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: [videoPart, textPart] },
    });

    const text = response.text;
    
    const verdictMatch = text.match(/^VERDICT:\s*(Genuine|Fake|Inconclusive)/im);
    const reasoningMatch = text.match(/REASONING:\s*([\s\S]*)/im);

    if (!verdictMatch || !reasoningMatch) {
      throw new ParsingError("Failed to parse the AI's response. The format was unexpected.");
    }

    const verdict = verdictMatch[1] as Verdict;
    const reasoning = reasoningMatch[1].trim();
    
    // No sources are available for file uploads
    const sources: Source[] = [];

    return { type: 'video', verdict, reasoning, sources };

  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes('request payload size')) {
      throw new ApiError("The uploaded video file is too large. Please try a smaller file.");
    }
    throw handleGeminiError(error);
  }
};

export const analyzeVideoUrl = async (url: string): Promise<VideoAnalysisResult> => {
  if (!process.env.API_KEY) {
    throw new ApiKeyError("API_KEY environment variable not set.");
  }
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    You are a highly sophisticated AI fact-checker. Your task is to analyze the content and context of the video at the provided URL to determine if it presents genuine events or is misleading/fake.
    IMPORTANT: You cannot "watch" the video directly. Instead, you must use your search capabilities to find information, transcripts, professional analysis, and reports about this specific video from other sources. Look for corroborating evidence from reputable news sources and fact-checking organizations.

    Video URL to analyze: ${url}

    After your analysis, provide your response in the following strict format, and nothing else:
    VERDICT: [Either "Genuine", "Fake", or "Inconclusive"]
    REASONING: [A detailed, step-by-step explanation for your conclusion in markdown format. Base your reasoning on the external information you found about the video, not on an assumed viewing of the video itself.]
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{googleSearch: {}}],
      },
    });

    const text = response.text;
    
    const verdictMatch = text.match(/^VERDICT:\s*(Genuine|Fake|Inconclusive)/im);
    const reasoningMatch = text.match(/REASONING:\s*([\s\S]*)/im);

    if (!verdictMatch || !reasoningMatch) {
      throw new ParsingError("Failed to parse the AI's response. The format was unexpected.");
    }

    const verdict = verdictMatch[1] as Verdict;
    const reasoning = reasoningMatch[1].trim();
    
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources: Source[] = [];
    if (groundingChunks) {
        for (const chunk of groundingChunks) {
            if (chunk.web) {
                sources.push({
                    title: chunk.web.title,
                    uri: chunk.web.uri,
                });
            }
        }
    }

    return { type: 'video', verdict, reasoning, sources };

  } catch (error) {
    throw handleGeminiError(error);
  }
};

export const analyzeText = async (textToAnalyze: string): Promise<TextAnalysisResult> => {
  if (!process.env.API_KEY) {
    throw new ApiKeyError("API_KEY environment variable not set.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    You are a highly sophisticated AI fact-checker and research assistant. Your task is to analyze the provided text.

    - If the text is a statement, claim, or article snippet, determine its authenticity.
    - If the text is a question, provide a factual, well-researched answer.

    Use your search capabilities to find reliable sources to support your conclusion or answer.

    Text to analyze:
    ---
    ${textToAnalyze}
    ---

    After your analysis, provide your response in the following strict format, and nothing else:
    VERDICT: [For a claim, one of "Genuine", "Fake", or "Inconclusive". For a question, use "Answer".]
    REASONING: [A detailed, step-by-step explanation for your conclusion, or the answer to the question. Use markdown format.]
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{googleSearch: {}}],
      },
    });

    const text = response.text;
    
    const verdictMatch = text.match(/^VERDICT:\s*(Genuine|Fake|Inconclusive|Answer)/im);
    const reasoningMatch = text.match(/REASONING:\s*([\s\S]*)/im);

    if (!verdictMatch || !reasoningMatch) {
      throw new ParsingError("Failed to parse the AI's response. The format was unexpected.");
    }

    const verdict = verdictMatch[1] as TextVerdict;
    const reasoning = reasoningMatch[1].trim();
    
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources: Source[] = [];
    if (groundingChunks) {
        for (const chunk of groundingChunks) {
            if (chunk.web) {
                sources.push({
                    title: chunk.web.title,
                    uri: chunk.web.uri,
                });
            }
        }
    }

    return { type: 'text', verdict, reasoning, sources };

  } catch (error) {
    throw handleGeminiError(error);
  }
};


export const analyzeImage = async (base64Data: string, mimeType: string, additionalText?: string): Promise<ImageAnalysisResult> => {
  if (!process.env.API_KEY) {
    throw new ApiKeyError("API_KEY environment variable not set.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const textContext = additionalText 
    ? `\nCONTEXT TEXT ACCOMPANYING IMAGE: \n"${additionalText}"\n\nPlease evaluate if the image supports or contradicts this text, or if the text misrepresents the image.`
    : '';

  const prompt = `
    You are an expert digital image forensics analyst. Your task is to analyze the provided image to determine if it is original or has been manipulated/morphed. Use your search capabilities to perform a reverse image search.
    ${textContext}

    1.  **Verdict**: Is the image original or has it been morphed/edited?
    2.  **Reasoning**: Provide a highly detailed and comprehensive explanation for your verdict.
        - **Visual Forensics**: Analyze lighting, shadows, reflections, and edges for inconsistencies. Check for compression artifacts or digital noise patterns that suggest editing.
        - **Contextual Search**: Use reverse image search to find earlier versions or the original source. Compare the context in which the image appears (e.g., reputable news vs. social media rumors).
        - **Conclusion**: Synthesize the visual and contextual evidence to justify your verdict.
    3.  **History**: If the image is found online, state where and approximately when it was first seen.
    4.  **Source URL**: If the image is found online (whether it's the original or a morphed version), provide a direct URL to where it was found. If the image is determined to be morphed, this URL should point to the original, unaltered image if possible.

    Provide your response as a single, clean JSON object, and nothing else. Do not wrap it in markdown backticks.
    The JSON object must follow this structure:
    {
      "verdict": "[Either 'Original', 'Morphed', or 'Inconclusive']",
      "reasoning": "[Your detailed analysis here. Use plain text with newlines to separate paragraphs and points.]",
      "firstSeen": "[e.g., 'First seen on Example News on January 5, 2023' or 'Not found online.']",
      "originalImageUrl": "[URL to the found image source. For morphed images, this should be the URL to the original. Provide null if not applicable or not found]"
    }
  `;

  try {
    const imagePart = {
      inlineData: {
        mimeType: mimeType,
        data: base64Data,
      },
    };

    const textPart = {
      text: prompt,
    };

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: [imagePart, textPart] },
    });

    const text = response.text;
    
    const jsonString = text.replace(/^`{3}json\s*|`{3}\s*$/g, '').trim();

    const parsed = JSON.parse(jsonString);

    if (!parsed.verdict || !parsed.reasoning) {
        throw new ParsingError("AI response is missing required fields 'verdict' or 'reasoning'.");
    }

    return {
      type: 'image',
      verdict: parsed.verdict as ImageVerdict,
      reasoning: parsed.reasoning,
      firstSeen: parsed.firstSeen,
      originalImageUrl: parsed.originalImageUrl,
    };

  } catch (error) {
    throw handleGeminiError(error);
  }
};
