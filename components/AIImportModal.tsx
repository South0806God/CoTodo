'use client';

import React, { useState } from 'react';
import { CreateJobDto } from '../types';
import { parseTasksFromText } from '../services/geminiService';

interface AIImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (jobs: CreateJobDto[]) => void;
}

const AIImportModal: React.FC<AIImportModalProps> = ({ isOpen, onClose, onImport }) => {
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleImport = async () => {
    if (!text.trim()) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const tasks = await parseTasksFromText(text);
      onImport(tasks);
      setText('');
      onClose();
    } catch (err: any) {
      setError("Failed to parse tasks. Please try again or check your API key.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-800 w-full max-w-2xl rounded-xl border border-slate-700 shadow-2xl animate-fade-in-up">
        <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-gradient-to-r from-slate-800 to-indigo-900/20 rounded-t-xl">
          <div className="flex items-center gap-2 text-indigo-400">
            <i className="fa-solid fa-wand-magic-sparkles"></i>
            <h2 className="text-xl font-bold text-white">Magic Import</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <i className="fa-solid fa-xmark text-lg"></i>
          </button>
        </div>
        
        <div className="p-6 space-y-4">
          <p className="text-sm text-slate-400">
            Paste your homework assignments, meeting notes, or chat logs below. AI will automatically extract tasks and create them for you.
          </p>
          
          <textarea 
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder={`Example:
Task 1: Build a React Timer
Create a timer that counts down from 60 seconds...

Task 2: API Integration
Fetch data from jsonplaceholder...`}
            className="w-full bg-slate-900 border border-slate-600 rounded-lg p-4 text-white font-mono text-sm focus:border-indigo-500 focus:outline-none min-h-[300px] resize-none"
          />

          {error && (
            <div className="text-red-400 text-sm bg-red-400/10 p-3 rounded border border-red-400/20">
              <i className="fa-solid fa-triangle-exclamation mr-2"></i>{error}
            </div>
          )}

          <div className="flex justify-end gap-3 mt-6">
            <button 
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 rounded text-slate-300 hover:bg-slate-700 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button 
              onClick={handleImport}
              disabled={isLoading || !text.trim()}
              className="px-6 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-500/20 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <i className="fa-solid fa-circle-notch fa-spin"></i> Analyzing...
                </>
              ) : (
                <>
                  <i className="fa-solid fa-bolt"></i> Generate Tasks
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIImportModal;