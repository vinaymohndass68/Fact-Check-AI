
import React, { useRef, useState } from 'react';
import { UploadIcon } from './icons/UploadIcon';

interface ImageInputFormProps {
  onImageChange: (file: File) => void;
  imagePreview: string | null;
  imageText: string;
  setImageText: (text: string) => void;
  handleSubmit: (event: React.FormEvent) => void;
  isLoading: boolean;
  imageFile: File | null;
}

export const ImageInputForm: React.FC<ImageInputFormProps> = ({ 
  onImageChange, 
  imagePreview, 
  imageText, 
  setImageText, 
  handleSubmit, 
  isLoading, 
  imageFile 
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (files: FileList | null) => {
    if (files && files.length > 0) {
      onImageChange(files[0]);
    }
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  };

  const onAreaClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <form onSubmit={handleSubmit} className="mb-8">
      <div className="flex flex-col items-center gap-6">
        <div
          onClick={onAreaClick}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          className={`w-full h-64 flex flex-col items-center justify-center p-4 rounded-lg border-2 border-dashed transition-colors duration-200 cursor-pointer ${isDragging ? 'border-sky-500 bg-sky-900/50' : 'border-slate-700 bg-slate-800/50 hover:border-slate-500'}`}
          role="button"
          aria-label="Image upload area"
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => handleFileChange(e.target.files)}
            className="hidden"
            accept="image/png, image/jpeg, image/webp"
            disabled={isLoading}
          />
          {imagePreview ? (
            <img src={imagePreview} alt="Image preview" className="max-h-full max-w-full object-contain rounded-md" />
          ) : (
            <div className="text-center text-slate-400 pointer-events-none">
              <UploadIcon className="h-12 w-12 mx-auto mb-2" />
              <p className="font-semibold">Drag & drop an image here</p>
              <p className="text-sm">or click to select a file</p>
            </div>
          )}
        </div>

        <div className="w-full">
          <label className="block text-slate-400 text-sm font-medium mb-2" htmlFor="image-accompanying-text">
            Accompanying Text (Optional)
          </label>
          <textarea
            id="image-accompanying-text"
            value={imageText}
            onChange={(e) => setImageText(e.target.value)}
            placeholder="Paste any text or claims that accompanied this image (e.g., from a social media post)..."
            className="w-full h-24 px-4 py-3 bg-slate-800 text-slate-200 border border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 transition-shadow duration-200 resize-none"
            disabled={isLoading}
            aria-label="Optional text accompanying the image"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading || !imageFile}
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
            'Analyze Image'
          )}
        </button>
      </div>
    </form>
  );
};
