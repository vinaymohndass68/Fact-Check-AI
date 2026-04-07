import React, { useRef, useState } from 'react';
import { UploadIcon } from './icons/UploadIcon';

interface VideoInputFormProps {
  url: string;
  setUrl: (url: string) => void;
  handleSubmit: (event: React.FormEvent) => void;
  isLoading: boolean;
  onVideoChange: (file: File) => void;
  videoPreview: string | null;
  videoFile: File | null;
}

export const VideoInputForm: React.FC<VideoInputFormProps> = ({ url, setUrl, handleSubmit, isLoading, onVideoChange, videoPreview, videoFile }) => {
  const [inputMethod, setInputMethod] = useState<'upload' | 'url'>('upload');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (files: FileList | null) => {
    if (files && files.length > 0) {
      onVideoChange(files[0]);
      // If a file is selected, ensure we are in the upload view
      if (inputMethod !== 'upload') {
        setInputMethod('upload');
      }
    }
  };

  const handleDragEnter = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); };
  const handleDragLeave = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); };
  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  };

  const onAreaClick = () => { fileInputRef.current?.click(); };

  // Determine if the submit button should be disabled
  const isSubmitDisabled = isLoading || (inputMethod === 'upload' && !videoFile) || (inputMethod === 'url' && !url);

  return (
    <form onSubmit={handleSubmit} className="mb-8">
      {inputMethod === 'upload' ? (
        <div className="flex flex-col items-center gap-4">
          <div
            onClick={onAreaClick}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            className={`w-full h-64 flex flex-col items-center justify-center p-2 rounded-lg border-2 border-dashed transition-colors duration-200 cursor-pointer ${isDragging ? 'border-sky-500 bg-sky-900/50' : 'border-slate-700 bg-slate-800/50 hover:border-slate-500'}`}
            role="button"
            aria-label="Video upload area"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => handleFileChange(e.target.files)}
              className="hidden"
              accept="video/mp4,video/webm,video/quicktime"
              disabled={isLoading}
            />
            {videoPreview ? (
              <video src={videoPreview} controls className="max-h-full max-w-full object-contain rounded-md" />
            ) : (
              <div className="text-center text-slate-400 pointer-events-none">
                <UploadIcon className="h-12 w-12 mx-auto mb-2" />
                <p className="font-semibold">Drag & drop a video here</p>
                <p className="text-sm">or click to select a file</p>
              </div>
            )}
          </div>
          <p className="text-sm text-slate-400">
            Or, <button type="button" onClick={() => setInputMethod('url')} className="text-sky-400 hover:underline focus:outline-none">analyze a video from a URL</button>.
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 bg-slate-800/50 p-3 rounded-lg border border-slate-700 shadow-lg">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://youtube.com/watch?v=..."
            className="w-full px-4 py-3 bg-slate-800 text-slate-200 border border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 transition-shadow duration-200"
            required
            disabled={isLoading}
          />
           <p className="text-sm text-slate-400 -mt-1">
            Or, <button type="button" onClick={() => setInputMethod('upload')} className="text-sky-400 hover:underline focus:outline-none">upload a video file instead</button>.
          </p>
        </div>
      )}

      <div className="flex justify-center mt-4">
        <button
          type="submit"
          disabled={isSubmitDisabled}
          className="w-full sm:w-auto px-6 py-3 font-semibold text-white bg-sky-600 rounded-md hover:bg-sky-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-sky-500 transition-colors duration-200 disabled:bg-slate-600 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Analyzing...
            </>
          ) : (
            'Analyze Video'
          )}
        </button>
      </div>
    </form>
  );
};
