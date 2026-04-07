import React from 'react';

interface TextInputFormProps {
  text: string;
  setText: (text: string) => void;
  handleSubmit: (event: React.FormEvent) => void;
  isLoading: boolean;
}

export const TextInputForm: React.FC<TextInputFormProps> = ({ text, setText, handleSubmit, isLoading }) => {
  const isButtonDisabled = isLoading || text.length < 50;
  
  return (
    <form onSubmit={handleSubmit} className="mb-8">
      <div className="flex flex-col items-center gap-3 bg-slate-800/50 p-3 rounded-lg border border-slate-700 shadow-lg">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Enter a question or text to analyze..."
          className="w-full h-40 px-4 py-3 bg-slate-800 text-slate-200 border border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 transition-shadow duration-200 resize-y"
          required
          disabled={isLoading}
          minLength={50}
          aria-label="Text to analyze"
        />
        <button
          type="submit"
          disabled={isButtonDisabled}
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
            'Analyze Text'
          )}
        </button>
      </div>
       {text.length > 0 && text.length < 50 && (
          <p className="text-xs text-yellow-400 mt-2 text-center" role="alert">
            Please enter at least 50 characters for a meaningful analysis.
          </p>
       )}
    </form>
  );
};