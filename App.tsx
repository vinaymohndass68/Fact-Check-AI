
import React, { useState, useCallback } from 'react';
import { UrlInputForm } from './components/UrlInputForm';
import { ImageInputForm } from './components/ImageInputForm';
import { TextInputForm } from './components/TextInputForm';
import { VideoInputForm } from './components/VideoInputForm';
import { InputModeToggle } from './components/InputModeToggle';
import { ResultDisplay } from './components/ResultDisplay';
import { analyzeUrl, analyzeImage, analyzeText, analyzeVideoUrl, analyzeVideoFile } from './services/geminiService';
import type { AnalysisResult, AppError } from './types';

// Fix: Moved fileToBase64 outside the component as it's a pure helper function.
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // remove "data:*/*;base64," prefix
      resolve(result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });
}

const App: React.FC = () => {
  // Common state
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<AppError | null>(null);
  
  // Mode-specific state
  const [mode, setMode] = useState<'url' | 'image' | 'text' | 'video'>('url');
  const [url, setUrl] = useState<string>('');
  const [submittedUrl, setSubmittedUrl] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageText, setImageText] = useState<string>('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [text, setText] = useState<string>('');
  const [submittedText, setSubmittedText] = useState<string>('');

  // Fix: Wrapped handleError in useCallback for stability.
  const handleError = useCallback((err: unknown) => {
    const errorId = `err-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    if (err instanceof Error) {
      switch (err.name) {
        case 'ParsingError':
          setError({ type: 'Parsing Error', message: 'The AI returned an unreadable response. This might be a temporary issue. Please try again.', id: errorId });
          break;
        case 'ApiKeyError':
          setError({ type: 'API Error', message: 'There is an issue with the application configuration. Please contact support.', id: errorId });
          break;
        case 'ApiError':
          setError({ type: 'API Error', message: err.message || 'Could not connect to the analysis service. Please check your internet connection and try again.', id: errorId });
          break;
        default:
          setError({ type: 'Unknown', message: 'An unexpected error occurred. Please try again.', id: errorId });
          break;
      }
    } else {
      setError({ type: 'Unknown', message: 'An unknown error occurred. Please try again.', id: errorId });
    }
  }, []);

  // Fix: Added handleError to the dependency array.
  const performUrlAnalysis = useCallback(async (analysisUrl: string) => {
    setIsLoading(true);
    setAnalysisResult(null);
    setError(null);
    try {
      const result = await analyzeUrl(analysisUrl);
      setAnalysisResult(result);
    } catch (err) {
      handleError(err);
    } finally {
      setIsLoading(false);
    }
  }, [handleError]);
  
  // Fix: Added handleError to the dependency array.
  const performVideoAnalysis = useCallback(async (videoUrl: string) => {
    setIsLoading(true);
    setAnalysisResult(null);
    setError(null);
    try {
      const result = await analyzeVideoUrl(videoUrl);
      setAnalysisResult(result);
    } catch (err) {
      handleError(err);
    } finally {
      setIsLoading(false);
    }
  }, [handleError]);

  // Fix: Added handleError to the dependency array.
  const performVideoFileAnalysis = useCallback(async (file: File) => {
    setIsLoading(true);
    setAnalysisResult(null);
    setError(null);
    try {
      const base64Data = await fileToBase64(file);
      const result = await analyzeVideoFile(base64Data, file.type);
      setAnalysisResult(result);
    } catch (err) {
      handleError(err);
    } finally {
      setIsLoading(false);
    }
  }, [handleError]);

  // Fix: Added handleError to the dependency array.
  const performImageAnalysis = useCallback(async (file: File, additionalText?: string) => {
    setIsLoading(true);
    setAnalysisResult(null);
    setError(null);
    try {
      const base64Data = await fileToBase64(file);
      const result = await analyzeImage(base64Data, file.type, additionalText);
      setAnalysisResult(result);
    } catch (err) {
      handleError(err);
    } finally {
      setIsLoading(false);
    }
  }, [handleError]);
  
  // Fix: Added handleError to the dependency array.
  const performTextAnalysis = useCallback(async (textToAnalyze: string) => {
    setIsLoading(true);
    setAnalysisResult(null);
    setError(null);
    try {
      const result = await analyzeText(textToAnalyze);
      setAnalysisResult(result);
    } catch (err) {
      handleError(err);
    } finally {
      setIsLoading(false);
    }
  }, [handleError]);


  const handleUrlSubmit = useCallback(async (event: React.FormEvent) => {
    event.preventDefault();
    if (!url || isLoading) return;

    try {
      new URL(url);
    } catch (_) {
      const errorId = `err-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      setError({ type: 'Invalid URL', message: 'The URL format is invalid. Please enter a complete and valid URL.', id: errorId });
      return;
    }
    
    setSubmittedUrl(url);
    performUrlAnalysis(url);
  }, [url, isLoading, performUrlAnalysis]);
  
  const handleVideoSubmit = useCallback(async (event: React.FormEvent) => {
    event.preventDefault();

    if (videoFile) {
        if (isLoading) return;
        setSubmittedUrl(''); // Clear submitted url if we are using a file
        performVideoFileAnalysis(videoFile);
        return;
    }
    
    if (!url || isLoading) return;
    try {
        new URL(url);
    } catch (_) {
        const errorId = `err-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
        setError({ type: 'Invalid URL', message: 'The URL format is invalid. Please enter a complete and valid URL.', id: errorId });
        return;
    }
    setSubmittedUrl(url);
    setVideoFile(null); // Clear file if switching to URL
    if(videoPreview) URL.revokeObjectURL(videoPreview);
    setVideoPreview(null);
    performVideoAnalysis(url);
  }, [url, isLoading, videoFile, videoPreview, performVideoAnalysis, performVideoFileAnalysis]);

  const handleImageSubmit = useCallback(async (event: React.FormEvent) => {
    event.preventDefault();
    if (!imageFile || isLoading) return;
    performImageAnalysis(imageFile, imageText);
  }, [imageFile, imageText, isLoading, performImageAnalysis]);

  const handleTextSubmit = useCallback(async (event: React.FormEvent) => {
    event.preventDefault();
    if (!text || text.length < 50 || isLoading) return;
    setSubmittedText(text);
    performTextAnalysis(text);
  }, [text, isLoading, performTextAnalysis]);

  const handleImageChange = useCallback((file: File) => {
    setImageFile(file);
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImagePreview(URL.createObjectURL(file));
  }, [imagePreview]);

  const handleVideoChange = useCallback((file: File) => {
    setVideoFile(file);
    if (videoPreview) {
      URL.revokeObjectURL(videoPreview);
    }
    setVideoPreview(URL.createObjectURL(file));
    setUrl(''); // Clear URL if a file is selected
  }, [videoPreview]);

  const handleModeChange = useCallback(() => {
    // Reset state when mode changes
    setUrl('');
    setSubmittedUrl('');
    setImageFile(null);
    setImageText('');
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(null);
    setVideoFile(null);
    if (videoPreview) URL.revokeObjectURL(videoPreview);
    setVideoPreview(null);
    setText('');
    setSubmittedText('');
    setAnalysisResult(null);
    setError(null);
  }, [imagePreview, videoPreview]);

  const handleRetry = useCallback(() => {
    if (isLoading) return;

    if (mode === 'url' && submittedUrl) {
      performUrlAnalysis(submittedUrl);
    } else if (mode === 'video') {
        if (videoFile) {
            performVideoFileAnalysis(videoFile);
        } else if (submittedUrl) {
            performVideoAnalysis(submittedUrl);
        }
    } else if (mode === 'image' && imageFile) {
      performImageAnalysis(imageFile, imageText);
    } else if (mode === 'text' && submittedText) {
      performTextAnalysis(submittedText);
    }
  }, [isLoading, mode, submittedUrl, imageFile, imageText, videoFile, submittedText, performUrlAnalysis, performVideoAnalysis, performVideoFileAnalysis, performImageAnalysis, performTextAnalysis]);


  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans flex flex-col items-center p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-3xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-sky-400 to-blue-500 mb-2">
            Fact-Check AI
          </h1>
          <p className="text-slate-400 text-lg">
            Enter an article URL, video link, image, or text to verify its authenticity.
          </p>
        </header>

        <main>
          <InputModeToggle mode={mode} setMode={setMode} onModeChange={handleModeChange} />
          {mode === 'url' && (
            <UrlInputForm
              url={url}
              setUrl={setUrl}
              handleSubmit={handleUrlSubmit}
              isLoading={isLoading}
            />
          )}
          {mode === 'video' && (
            <VideoInputForm
              url={url}
              setUrl={setUrl}
              handleSubmit={handleVideoSubmit}
              isLoading={isLoading}
              onVideoChange={handleVideoChange}
              videoPreview={videoPreview}
              videoFile={videoFile}
            />
          )}
          {mode === 'image' && (
             <ImageInputForm
                onImageChange={handleImageChange}
                imagePreview={imagePreview}
                imageText={imageText}
                setImageText={setImageText}
                handleSubmit={handleImageSubmit}
                isLoading={isLoading}
                imageFile={imageFile}
              />
          )}
          {mode === 'text' && (
            <TextInputForm
              text={text}
              setText={setText}
              handleSubmit={handleTextSubmit}
              isLoading={isLoading}
            />
          )}

          <ResultDisplay
            isLoading={isLoading}
            analysisResult={analysisResult}
            error={error}
            onRetry={handleRetry}
            mode={mode}
            imagePreview={imagePreview}
            submittedUrl={submittedUrl}
            submittedText={submittedText}
          />
        </main>
        
        <footer className="text-center mt-12 text-slate-500 text-sm">
          <p>Powered by Google's Gemini API. For informational purposes only.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
