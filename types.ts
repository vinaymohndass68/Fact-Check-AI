export type Verdict = "Genuine" | "Fake" | "Inconclusive";
export type TextVerdict = Verdict | "Answer";

export interface Source {
  title: string;
  uri: string;
}

export interface UrlAnalysisResult {
  type: 'url';
  verdict: Verdict;
  reasoning: string;
  sources: Source[];
}

export interface TextAnalysisResult {
  type: 'text';
  verdict: TextVerdict;
  reasoning: string;
  sources: Source[];
}

export interface VideoAnalysisResult {
  type: 'video';
  verdict: Verdict;
  reasoning: string;
  sources: Source[];
}

export type ImageVerdict = "Original" | "Morphed" | "Inconclusive";

export interface ImageAnalysisResult {
  type: 'image';
  verdict: ImageVerdict;
  reasoning: string;
  firstSeen?: string;
  originalImageUrl?: string | null;
}

export type AnalysisResult = UrlAnalysisResult | ImageAnalysisResult | TextAnalysisResult | VideoAnalysisResult;


export type ErrorType = "Invalid URL" | "API Error" | "Parsing Error" | "Unknown";

export interface AppError {
  type: ErrorType;
  message: string;
  id?: string;
}