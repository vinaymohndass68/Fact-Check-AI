import React from 'react';

interface InputModeToggleProps {
  mode: 'url' | 'image' | 'text' | 'video';
  setMode: (mode: 'url' | 'image' | 'text' | 'video') => void;
  onModeChange: () => void;
}

export const InputModeToggle: React.FC<InputModeToggleProps> = ({ mode, setMode, onModeChange }) => {
  const handleSetMode = (newMode: 'url' | 'image' | 'text' | 'video') => {
    if (mode !== newMode) {
      setMode(newMode);
      onModeChange();
    }
  };

  const baseClasses = "w-full sm:w-1/4 text-center px-4 py-2.5 rounded-md font-semibold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 focus:ring-offset-slate-900 text-sm";
  const activeClasses = "bg-sky-600 text-white shadow-md";
  const inactiveClasses = "bg-slate-800 text-slate-300 hover:bg-slate-700";

  return (
    <div className="flex w-full max-w-xl mx-auto bg-slate-800/50 p-1.5 rounded-lg border border-slate-700 mb-8">
      <button
        onClick={() => handleSetMode('url')}
        className={`${baseClasses} ${mode === 'url' ? activeClasses : inactiveClasses}`}
        aria-pressed={mode === 'url'}
      >
        Analyze URL
      </button>
      <button
        onClick={() => handleSetMode('video')}
        className={`${baseClasses} ${mode === 'video' ? activeClasses : inactiveClasses}`}
        aria-pressed={mode === 'video'}
      >
        Analyze Video
      </button>
      <button
        onClick={() => handleSetMode('image')}
        className={`${baseClasses} ${mode === 'image' ? activeClasses : inactiveClasses}`}
        aria-pressed={mode === 'image'}
      >
        Analyze Image
      </button>
      <button
        onClick={() => handleSetMode('text')}
        className={`${baseClasses} ${mode === 'text' ? activeClasses : inactiveClasses}`}
        aria-pressed={mode === 'text'}
      >
        Analyze Text
      </button>
    </div>
  );
};