
import React, { useState, useEffect } from 'react';
import type { AnalysisResult, AppError, UrlAnalysisResult, ImageAnalysisResult, TextAnalysisResult, VideoAnalysisResult, Verdict, ImageVerdict, TextVerdict, Source } from '../types';
import { CheckIcon } from './icons/CheckIcon';
import { XIcon } from './icons/XIcon';
import { InfoIcon } from './icons/InfoIcon';
import { LoaderIcon } from './icons/LoaderIcon';
import { ErrorIcon } from './icons/ErrorIcon';
import { ImageComparator } from './ImageComparator';
import { DownloadIcon } from './icons/DownloadIcon';
import { ShareIcon } from './icons/ShareIcon';
import { PdfIcon } from './icons/PdfIcon';
import { CopyIcon } from './icons/CopyIcon';
import { QuoteIcon } from './icons/QuoteIcon';
import { ChatInterface } from './ChatInterface';

declare global {
  interface Window {
    jspdf: any;
  }
}

interface ResultDisplayProps {
  isLoading: boolean;
  analysisResult: AnalysisResult | null;
  error: AppError | null;
  onRetry: () => void;
  mode: 'url' | 'image' | 'text' | 'video';
  imagePreview: string | null;
  submittedUrl: string;
  submittedText: string;
}

const TEXT_URL_LOADING_MESSAGES = [
  'Analyzing content...',
  'Cross-referencing sources...',
  'Checking for bias...',
  'Compiling report...',
];

const VIDEO_LOADING_MESSAGES = [
  'Analyzing video context...',
  'Searching for reports and analysis...',
  'Evaluating public discourse...',
  'Compiling verdict...',
];

const IMAGE_LOADING_MESSAGES = [
  'Evaluating image integrity...',
  'Scanning for manipulation...',
  'Performing reverse image search...',
  'Finalizing verdict...',
];

const getVerdictStyles = (verdict: Verdict | ImageVerdict | TextVerdict) => {
  switch (verdict) {
    case 'Genuine':
    case 'Original':
      return {
        bgColor: 'bg-green-500/10',
        borderColor: 'border-green-500/50',
        textColor: 'text-green-400',
        icon: <CheckIcon className="h-8 w-8" />
      };
    case 'Fake':
    case 'Morphed':
      return {
        bgColor: 'bg-red-500/10',
        borderColor: 'border-red-500/50',
        textColor: 'text-red-400',
        icon: <XIcon className="h-8 w-8" />
      };
    case 'Answer':
      return {
        bgColor: 'bg-sky-500/10',
        borderColor: 'border-sky-500/50',
        textColor: 'text-sky-400',
        icon: <InfoIcon className="h-8 w-8" />
      };
    case 'Inconclusive':
    default:
      return {
        bgColor: 'bg-yellow-500/10',
        borderColor: 'border-yellow-500/50',
        textColor: 'text-yellow-400',
        icon: <InfoIcon className="h-8 w-8" />
      };
  }
};

const CopyButton: React.FC<{ text: string }> = ({ text }) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-slate-400 hover:text-sky-400 hover:bg-slate-800/50 rounded transition-all duration-200"
      title="Copy reasoning to clipboard"
    >
      {isCopied ? (
        <>
          <CheckIcon className="w-3.5 h-3.5" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <CopyIcon className="w-3.5 h-3.5" />
          <span>Copy</span>
        </>
      )}
    </button>
  );
};

const CitationViewer: React.FC<{ sources: Source[] }> = ({ sources }) => {
  const [format, setFormat] = useState<'APA' | 'MLA'>('APA');
  const [copyStatus, setCopyStatus] = useState('Copy');
  
  const generateCitations = () => {
    const today = new Date();
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const month = months[today.getMonth()];
    const day = today.getDate();
    const year = today.getFullYear();
    
    return sources.map(source => {
      const title = source.title ? source.title.trim() : 'Untitled Source';
      const url = source.uri;
      
      if (format === 'APA') {
         return `${title}. (n.d.). Retrieved ${month} ${day}, ${year}, from ${url}`;
      } else {
         const mlaMonth = month.length > 4 ? month.substring(0, 3) + "." : month;
         return `"${title}." ${url}. Accessed ${day} ${mlaMonth} ${year}.`;
      }
    }).join('\n\n');
  };

  const text = generateCitations();

  const handleCopy = async () => {
    try {
        await navigator.clipboard.writeText(text);
        setCopyStatus('Copied!');
        setTimeout(() => setCopyStatus('Copy'), 2000);
    } catch (err) {
        console.error("Failed to copy", err);
    }
  }

  return (
    <div className="bg-slate-800/80 p-4 rounded-md mb-4 border border-slate-700 animate-fade-in relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3 gap-3">
        <h4 className="text-sm font-semibold text-slate-300">Formatted Citations</h4>
        <div className="flex items-center gap-2">
            <div className="flex bg-slate-700 rounded p-1">
                <button 
                    onClick={() => setFormat('APA')}
                    className={`px-3 py-1 rounded text-xs font-medium transition-colors ${format === 'APA' ? 'bg-sky-600 text-white' : 'text-slate-300 hover:text-white'}`}
                >
                    APA
                </button>
                <button 
                    onClick={() => setFormat('MLA')}
                    className={`px-3 py-1 rounded text-xs font-medium transition-colors ${format === 'MLA' ? 'bg-sky-600 text-white' : 'text-slate-300 hover:text-white'}`}
                >
                    MLA
                </button>
            </div>
            <button 
                onClick={handleCopy}
                className="px-3 py-1.5 text-xs font-medium bg-slate-600 hover:bg-slate-500 text-white rounded transition-colors flex items-center gap-1"
            >
                {copyStatus === 'Copied!' ? <CheckIcon className="w-3 h-3"/> : <CopyIcon className="w-3 h-3"/>}
                {copyStatus}
            </button>
        </div>
      </div>
      <textarea 
        readOnly 
        value={text} 
        className="w-full h-32 bg-slate-900 border border-slate-700 rounded p-2 text-sm text-slate-300 focus:outline-none resize-y font-mono"
        onClick={(e) => (e.target as HTMLTextAreaElement).select()}
      />
    </div>
  );
}

interface ActionButtonsProps {
  result: AnalysisResult;
  submittedUrl: string;
}

const ActionButtons: React.FC<ActionButtonsProps> = ({ result, submittedUrl }) => {
  const [copyStatus, setCopyStatus] = useState('Copy Analysis');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const handleSave = () => {
    const jsonString = JSON.stringify(result, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fact-check-analysis-${result.type}-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSavePdf = async () => {
    if (isGeneratingPdf) return;
    if (typeof window.jspdf === 'undefined') {
      alert("PDF generation library is not available. Please try refreshing the page.");
      return;
    }

    setIsGeneratingPdf(true);
    try {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
      const margin = 20;
      const pageWidth = doc.internal.pageSize.getWidth();
      const usableWidth = pageWidth - margin * 2;
      let cursorY = margin;

      const checkNewPage = (neededHeight: number) => {
        if (cursorY + neededHeight > doc.internal.pageSize.getHeight() - margin) {
          doc.addPage();
          cursorY = margin;
          return true;
        }
        return false;
      };

      // Header Brand
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, pageWidth, 45, 'F');
      doc.setTextColor(56, 189, 248); // sky-400
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.text('FACT-CHECK AI', margin, 20);
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text('Automated Credibility & Verification Report', margin, 27);
      
      // Source Link in Header
      if (submittedUrl) {
          doc.setFontSize(8);
          doc.setTextColor(203, 213, 225);
          doc.text('Analyzed Source:', margin, 34);
          doc.setTextColor(56, 189, 248);
          const truncatedUrl = submittedUrl.length > 90 ? submittedUrl.substring(0, 87) + '...' : submittedUrl;
          doc.textWithLink(truncatedUrl, margin + 25, 34, { url: submittedUrl });
      }

      doc.setDrawColor(56, 189, 248);
      doc.setLineWidth(0.5);
      doc.line(margin, 38, pageWidth - margin, 38);
      
      cursorY = 60;

      // Verdict Section
      doc.setTextColor(51, 65, 85); // slate-700
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('ANALYSIS VERDICT:', margin, cursorY);
      
      const verdict = result.verdict;
      let vR=100, vG=100, vB=100;
      if (verdict === 'Genuine' || verdict === 'Original') { vR=34; vG=197; vB=94; }
      else if (verdict === 'Fake' || verdict === 'Morphed') { vR=239; vG=68; vB=68; }
      else if (verdict === 'Answer') { vR=14; vG=165; vB=233; }
      else { vR=234; vG=179; vB=8; }

      doc.setFillColor(vR, vG, vB);
      doc.roundedRect(margin + 42, cursorY - 5, 40, 7, 1, 1, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(9);
      doc.text(verdict.toUpperCase(), margin + 62, cursorY - 0.5, { align: 'center' });

      cursorY += 15;

      // Reasoning Title
      doc.setTextColor(51, 65, 85);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Detailed Reasoning', margin, cursorY);
      cursorY += 10;

      // Proper formatting for reasoning
      const reasoningText = result.reasoning || '';
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(30, 41, 59);

      const paragraphs = reasoningText.split('\n');
      paragraphs.forEach(para => {
        if (!para.trim()) {
            cursorY += 4;
            return;
        }

        let xOffset = margin;
        let isBullet = false;
        let cleanPara = para.trim();
        if (cleanPara.startsWith('- ') || cleanPara.startsWith('* ')) {
            isBullet = true;
            doc.setFont('helvetica', 'bold');
            doc.text('•', margin, cursorY);
            xOffset = margin + 5;
            cleanPara = cleanPara.substring(2);
        }

        const wrappedLines = doc.splitTextToSize(cleanPara, usableWidth - (xOffset - margin));
        wrappedLines.forEach((line: string) => {
            checkNewPage(8);
            
            const lineParts = line.split(/(\*\*.*?\*\*)/);
            let currentX = xOffset;
            
            lineParts.forEach(part => {
                if (part.startsWith('**') && part.endsWith('**')) {
                    doc.setFont('helvetica', 'bold');
                    const cleanPart = part.substring(2, part.length - 2);
                    doc.text(cleanPart, currentX, cursorY);
                    currentX += doc.getTextWidth(cleanPart);
                } else {
                    doc.setFont('helvetica', 'normal');
                    doc.text(part, currentX, cursorY);
                    currentX += doc.getTextWidth(part);
                }
            });
            
            cursorY += 6;
        });
        cursorY += 2;
      });

      // Sources Section
      if ((result.type === 'url' || result.type === 'text' || result.type === 'video') && result.sources?.length) {
        cursorY += 5;
        checkNewPage(30);
        doc.setDrawColor(203, 213, 225);
        doc.line(margin, cursorY, pageWidth - margin, cursorY);
        cursorY += 10;
        
        doc.setTextColor(51, 65, 85);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('Sources & Citations', margin, cursorY);
        cursorY += 10;

        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        result.sources.forEach((source, idx) => {
            checkNewPage(20);
            doc.setTextColor(30, 41, 59);
            const title = `${idx + 1}. ${source.title || 'Untitled Source'}`;
            const wrappedTitle = doc.splitTextToSize(title, usableWidth);
            
            // Loop through wrapped title lines
            wrappedTitle.forEach((line: string) => {
              doc.text(line, margin, cursorY);
              cursorY += 5;
            });
            
            doc.setTextColor(14, 165, 233);
            const wrappedUri = doc.splitTextToSize(source.uri, usableWidth - 5);
            
            // Fix: Iterating over array to prevent textWithLink receiving an object
            wrappedUri.forEach((line: string) => {
              checkNewPage(8);
              doc.textWithLink(line, margin + 5, cursorY, { url: source.uri });
              cursorY += 5;
            });
            cursorY += 4;
        });
      }

      // Footer
      const totalPages = doc.internal.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(`Report generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()} • Page ${i} of ${totalPages}`, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
      }

      doc.save(`FactCheckReport-${result.type.toUpperCase()}-${Date.now()}.pdf`);
    } catch (e) {
      console.error("Failed to generate PDF:", e);
      alert("An error occurred while creating the PDF report.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleShare = async () => {
    const shareableUrl = 
      (result.type === 'url' || result.type === 'video') ? submittedUrl :
      (result.type === 'image' && result.originalImageUrl) ? result.originalImageUrl : null;

    const title = 'Fact-Check AI Analysis';
    const text = `I analyzed this content with Fact-Check AI. Here's the result.`;

    if (navigator.share && shareableUrl) {
      try {
        await navigator.share({
          title,
          text,
          url: shareableUrl,
        });
      } catch (err) {
        console.error("Couldn't share using Web Share API:", err);
      }
    } else {
      let contentToCopy = `FACT-CHECK AI ANALYSIS REPORT\n`;
      contentToCopy += `-----------------------------\n`;
      contentToCopy += `Verdict: ${result.verdict.toUpperCase()}\n`;
      if (submittedUrl) contentToCopy += `Source: ${submittedUrl}\n`;
      contentToCopy += `\nReasoning:\n${result.reasoning}\n`;
      
      if (result.type === 'image' && result.originalImageUrl) {
        contentToCopy += `\nIdentified Original Source: ${result.originalImageUrl}\n`;
      } else if (result.type !== 'image' && result.sources?.length) {
        contentToCopy += `\nSources:\n` + result.sources.map(s => `- ${s.title} (${s.uri})`).join('\n');
      }

      try {
        await navigator.clipboard.writeText(contentToCopy);
        setCopyStatus('Copied to Clipboard!');
        setTimeout(() => setCopyStatus('Copy Analysis'), 2000);
      } catch (err) {
        console.error('Failed to copy text: ', err);
      }
    }
  };

  const shareButtonText = (navigator.share && (
    (result.type === 'url' || result.type === 'video') ? submittedUrl :
    (result.type === 'image' && result.originalImageUrl)
  )) ? 'Share Report' : copyStatus;


  return (
    <div className="mt-8 pt-6 border-t border-slate-700 flex flex-col sm:flex-row items-center justify-center gap-4">
       <button
        onClick={handleShare}
        className="px-5 py-2.5 w-full sm:w-auto font-semibold text-white bg-slate-700 hover:bg-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-sky-500 transition-all duration-200 flex items-center justify-center gap-2 text-sm"
        aria-label="Share or copy analysis result"
      >
        <ShareIcon className="h-5 w-5" />
        {shareButtonText}
      </button>
      <button
        onClick={handleSavePdf}
        disabled={isGeneratingPdf}
        className="px-5 py-2.5 w-full sm:w-auto font-semibold text-white bg-slate-700 hover:bg-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-sky-500 transition-colors duration-200 flex items-center justify-center gap-2 text-sm disabled:bg-slate-600 disabled:cursor-wait"
        aria-label="Save analysis result as a PDF file"
      >
        {isGeneratingPdf ? (
            <>
              <LoaderIcon className="h-5 w-5 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <PdfIcon className="h-5 w-5" />
              Professional PDF
            </>
          )}
      </button>
      <button
        onClick={handleSave}
        className="px-5 py-2.5 w-full sm:w-auto font-semibold text-white bg-slate-700 hover:bg-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-sky-500 transition-colors duration-200 flex items-center justify-center gap-2 text-sm"
        aria-label="Save analysis result as a JSON file"
      >
        <DownloadIcon className="h-5 w-5" />
        Raw JSON
      </button>
    </div>
  );
};


const TextualResult: React.FC<{ result: UrlAnalysisResult | TextAnalysisResult | VideoAnalysisResult; submittedUrl: string }> = ({ result, submittedUrl }) => {
  const { verdict, reasoning, sources } = result;
  const styles = getVerdictStyles(verdict);
  const [showCitations, setShowCitations] = useState(false);
  
  const title = verdict === 'Answer' ? 'Factual Answer' : verdict;

  const chatContext = `Analysis Type: ${result.type}\nContent Source: ${submittedUrl || 'Provided Text'}\nVerdict: ${verdict}\nReasoning: ${reasoning}\nSources: ${sources.map(s => s.title).join(', ')}`;

  return (
    <div className={`p-6 rounded-lg border ${styles.borderColor} ${styles.bgColor} transition-all duration-500 animate-fade-in`}>
      <div className="flex items-center gap-4 mb-4">
        <div className={styles.textColor}>{styles.icon}</div>
        <h2 className={`text-3xl font-bold ${styles.textColor}`}>{title}</h2>
      </div>

      {submittedUrl && (
          <div className="mb-6 p-3 bg-slate-900/40 rounded-lg border border-slate-700/50 flex items-center gap-3">
              <div className="p-2 bg-slate-800 rounded text-slate-400">
                  <PdfIcon className="w-5 h-5 rotate-180" />
              </div>
              <div className="flex-1 overflow-hidden">
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Source Content</p>
                  <a 
                    href={submittedUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-sky-400 hover:text-sky-300 transition-colors text-sm font-medium block truncate"
                  >
                    {submittedUrl}
                  </a>
              </div>
          </div>
      )}

      <div className="prose prose-invert prose-p:text-slate-300 prose-headings:text-slate-100 max-w-none">
        <div className="flex items-center justify-between border-b border-slate-700 pb-2 mb-3">
          <h3 className="font-semibold text-xl m-0">Reasoning</h3>
          <CopyButton text={reasoning} />
        </div>
        <div className="whitespace-pre-wrap break-words text-slate-300 leading-relaxed font-mono text-sm bg-slate-900/30 p-4 rounded-lg border border-slate-700/50 shadow-inner">
          {reasoning}
        </div>
      </div>

      {sources && sources.length > 0 && (
        <div className="mt-6">
          <div className="flex items-center justify-between border-b border-slate-700 pb-2 mb-3">
             <h3 className="font-semibold text-xl text-slate-100 m-0">Sources Consulted</h3>
             <button 
                onClick={() => setShowCitations(!showCitations)}
                className="flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300 transition-colors"
             >
                <QuoteIcon className="w-4 h-4" />
                {showCitations ? 'Hide Citations' : 'Get Citations'}
             </button>
          </div>
          
          {showCitations && <CitationViewer sources={sources} />}

          <ul className="space-y-2 list-none p-0">
            {sources.map((source, index) => (
              <li key={index} className="bg-slate-800/50 p-3 rounded-md border border-transparent hover:border-slate-600 transition-colors">
                <a
                  href={source.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sky-400 hover:text-sky-300 hover:underline transition-colors break-all block"
                >
                  {source.title || source.uri}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      <ActionButtons result={result} submittedUrl={submittedUrl} />
      <ChatInterface context={chatContext} />
    </div>
  );
};

const ImageResult: React.FC<{ result: ImageAnalysisResult; uploadedImage: string | null; submittedUrl: string }> = ({ result, uploadedImage, submittedUrl }) => {
    const { verdict, reasoning, firstSeen, originalImageUrl } = result;
    const styles = getVerdictStyles(verdict);

    const chatContext = `Analysis Type: Image Analysis\nVerdict: ${verdict}\nReasoning: ${reasoning}\nFirst Seen: ${firstSeen || 'N/A'}\nOriginal URL: ${originalImageUrl || 'N/A'}`;

    const renderOriginalUrl = (url: string) => (
      <div className="mt-4">
        <p className="text-sm text-slate-400 font-semibold mb-2 text-center">Source Link:</p>
        <div className="bg-slate-900/50 p-3 rounded-md text-center border border-slate-700">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-400 hover:text-sky-300 hover:underline transition-colors break-all text-xs sm:text-sm font-medium"
            title="Open image source in a new tab"
          >
            {url}
          </a>
        </div>
      </div>
    );

    return (
    <div className={`p-6 rounded-lg border ${styles.borderColor} ${styles.bgColor} transition-all duration-500 animate-fade-in`}>
        <div className="flex items-center gap-4 mb-4">
            <div className={styles.textColor}>{styles.icon}</div>
            <h2 className={`text-3xl font-bold ${styles.textColor}`}>{verdict}</h2>
        </div>
        
        <div className="prose prose-invert prose-p:text-slate-300 prose-headings:text-slate-100 max-w-none">
            <div className="flex items-center justify-between border-b border-slate-700 pb-2 mb-3">
              <h3 className="font-semibold text-xl m-0">Reasoning</h3>
              <CopyButton text={reasoning} />
            </div>
            <div className="whitespace-pre-wrap break-words text-slate-300 leading-relaxed font-mono text-sm bg-slate-900/30 p-4 rounded-lg border border-slate-700/50 shadow-inner">
                {reasoning}
            </div>
        </div>

        {firstSeen && (
             <div className="mt-6">
                <h3 className="font-semibold text-xl border-b border-slate-700 pb-2 mb-3 text-slate-100">Image History</h3>
                <p className="text-slate-300 bg-slate-800/30 p-4 rounded-lg border border-slate-700/50">{firstSeen}</p>
            </div>
        )}

        {verdict === 'Morphed' && originalImageUrl && uploadedImage ? (
          <>
            <ImageComparator uploadedImage={uploadedImage} originalImage={originalImageUrl} />
            {renderOriginalUrl(originalImageUrl)}
          </>
        ) : originalImageUrl ? (
            <div className="mt-6">
                <h3 className="font-semibold text-xl border-b border-slate-700 pb-2 mb-3 text-slate-100">
                    {verdict === 'Original' ? 'Found Instance' : 'Identified Original'}
                </h3>
                <div className="mt-3 flex justify-center">
                  <div className="p-2 bg-slate-800/50 rounded-md border border-slate-700">
                    <img src={originalImageUrl} alt="Identified version of the image" className="max-w-full max-h-[60vh] sm:max-w-md rounded shadow-xl" />
                  </div>
                </div>
                 <p className="text-xs text-slate-500 mt-3 text-center">
                    {verdict === 'Original'
                        ? 'The AI located your image at the following digital source.'
                        : 'This version of the image was identified as the potential original source.'
                    }
                 </p>
                 {renderOriginalUrl(originalImageUrl)}
            </div>
        ): null}
        <ActionButtons result={result} submittedUrl={submittedUrl || originalImageUrl || ''} />
        <ChatInterface context={chatContext} />
    </div>
    );
};


export const ResultDisplay: React.FC<ResultDisplayProps> = ({ isLoading, analysisResult, error, onRetry, mode, imagePreview, submittedUrl }) => {
  const [loadingMessage, setLoadingMessage] = useState('');

  useEffect(() => {
    if (isLoading) {
      const getMessages = () => {
        switch (mode) {
          case 'image':
            return IMAGE_LOADING_MESSAGES;
          case 'video':
            return VIDEO_LOADING_MESSAGES;
          case 'url':
          case 'text':
          default:
            return TEXT_URL_LOADING_MESSAGES;
        }
      };
      const messages = getMessages();
      let index = 0;
      setLoadingMessage(messages[index]);
      
      const interval = setInterval(() => {
        index = (index + 1) % messages.length;
        setLoadingMessage(messages[index]);
      }, 2000);

      return () => clearInterval(interval);
    }
  }, [isLoading, mode]);
  
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-slate-800/50 rounded-lg border border-slate-700 min-h-[120px]">
        <LoaderIcon className="h-12 w-12 text-sky-500 mb-4" />
        <p key={loadingMessage} className="text-lg text-slate-300 animate-fade-in">
            {loadingMessage}
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-900/50 border border-red-700 rounded-lg text-center animate-fade-in">
        <div className="flex justify-center mb-4">
          <ErrorIcon className="h-12 w-12 text-red-400" />
        </div>
        <h3 className="text-xl font-semibold text-red-300 mb-2">{error.type}</h3>
        <p className="text-red-300/90 mb-6">{error.message}</p>
        <button
          onClick={onRetry}
          className="px-6 py-2 font-semibold text-white bg-sky-600 rounded-md hover:bg-sky-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-sky-500 transition-colors duration-200"
        >
          Try Again
        </button>
        {error.id && (
          <p className="text-xs text-slate-400 mt-6">
            If the problem persists, please report this error ID: <strong className="font-mono text-slate-300">{error.id}</strong>
          </p>
        )}
      </div>
    );
  }

  if (!analysisResult) {
    return (
      <div className="text-center p-8 bg-slate-800/50 rounded-lg border-2 border-dashed border-slate-700">
        <p className="text-slate-400">Results will be displayed here.</p>
      </div>
    );
  }

  if (analysisResult.type === 'url' || analysisResult.type === 'text' || analysisResult.type === 'video') {
    return <TextualResult result={analysisResult} submittedUrl={submittedUrl} />;
  }
  
  if (analysisResult.type === 'image') {
    return <ImageResult result={analysisResult} uploadedImage={imagePreview} submittedUrl={submittedUrl} />;
  }

  return null;
};
