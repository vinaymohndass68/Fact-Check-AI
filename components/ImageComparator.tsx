import React, { useState } from 'react';

interface ImageComparatorProps {
  uploadedImage: string;
  originalImage: string;
}

export const ImageComparator: React.FC<ImageComparatorProps> = ({ uploadedImage, originalImage }) => {
  const [mode, setMode] = useState<'slider' | 'side'>('slider');
  const [sliderPosition, setSliderPosition] = useState(50);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSliderPosition(Number(e.target.value));
  };

  const baseButtonClasses = "px-4 py-2 text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-sky-500 transition-colors";
  const activeButtonClasses = "bg-sky-600 text-white";
  const inactiveButtonClasses = "bg-slate-700 text-slate-300 hover:bg-slate-600";

  return (
    <div className="mt-6">
      <h3 className="font-semibold text-xl border-b border-slate-700 pb-2 mb-4 text-slate-100">Image Comparison</h3>
      <div className="flex justify-center gap-2 mb-4">
        <button onClick={() => setMode('slider')} className={`${baseButtonClasses} ${mode === 'slider' ? activeButtonClasses : inactiveButtonClasses}`}>Slider</button>
        <button onClick={() => setMode('side')} className={`${baseButtonClasses} ${mode === 'side' ? activeButtonClasses : inactiveButtonClasses}`}>Side-by-Side</button>
      </div>

      {mode === 'slider' && (
        <div className="relative w-full max-w-lg mx-auto aspect-video select-none group">
          {/* Original Image (Bottom Layer) */}
          <img src={originalImage} alt="Original" className="absolute top-0 left-0 w-full h-full object-contain rounded-md" />
          {/* Uploaded Image (Top Layer) */}
          <img
            src={uploadedImage}
            alt="Uploaded"
            className="absolute top-0 left-0 w-full h-full object-contain rounded-md"
            style={{ clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)` }}
          />
          {/* Slider Handle */}
          <div
            className="absolute top-0 bottom-0 w-1 bg-white/50 cursor-ew-resize group-hover:bg-white transition-colors"
            style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -left-4 w-9 h-9 rounded-full bg-white/50 group-hover:bg-white transition-colors flex items-center justify-center shadow-lg">
              <svg className="w-5 h-5 text-slate-800" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M8 9l4-4 4 4m0 6l-4 4-4-4"></path></svg>
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={sliderPosition}
            onChange={handleSliderChange}
            className="absolute top-0 left-0 w-full h-full opacity-0 cursor-ew-resize"
            aria-label="Image comparison slider"
          />
        </div>
      )}
      
      {mode === 'side' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <h4 className="font-semibold text-slate-300 mb-2 text-center">Your Image</h4>
            <div className="aspect-square w-full bg-slate-800/50 rounded-md flex items-center justify-center p-2">
              <img src={uploadedImage} alt="Uploaded" className="max-w-full max-h-full object-contain rounded-sm" />
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-slate-300 mb-2 text-center">Original Image</h4>
            <div className="aspect-square w-full bg-slate-800/50 rounded-md flex items-center justify-center p-2">
              <img src={originalImage} alt="Original" className="max-w-full max-h-full object-contain rounded-sm" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};