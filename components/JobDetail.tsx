'use client';

import React, { useState } from 'react';
import { Job, JobStatus, ReviewResult } from '../types';
import { reviewCode } from '../services/geminiService';
import { addReviewToJob, updateJobDescription, saveJobDraft } from '../services/storageService';
import { RadialBarChart, RadialBar, Legend, ResponsiveContainer, Tooltip } from 'recharts';
import ReactMarkdown from 'react-markdown';

interface JobDetailProps {
  job: Job;
  onBack: () => void;
  onUpdate: (updatedJobs: Job[]) => void;
}

const JobDetail: React.FC<JobDetailProps> = ({ job, onBack, onUpdate }) => {
  const [code, setCode] = useState(job.submittedCode || '');
  const [repoUrl, setRepoUrl] = useState(job.repoUrl || '');
  const [isReviewing, setIsReviewing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Edit Description State
  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [descValue, setDescValue] = useState(job.description);
  
  // Use the latest review if available
  const [currentReview, setCurrentReview] = useState<ReviewResult | null>(job.reviews.length > 0 ? job.reviews[0] : null);

  const handleSubmit = async () => {
    if (!code.trim() && !repoUrl.trim()) {
      setError("Please provide either code snippet or a repository URL.");
      return;
    }
    
    setIsReviewing(true);
    setError(null);

    try {
      const result = await reviewCode(job.description, code, repoUrl);
      setCurrentReview(result);
      
      const updatedJobs = addReviewToJob(job.id, code, repoUrl, result);
      onUpdate(updatedJobs);
    } catch (err: any) {
      setError(err.message || "Something went wrong during review.");
    } finally {
      setIsReviewing(false);
    }
  };

  const handleSaveDraft = () => {
    setIsSaving(true);
    try {
        const updatedJobs = saveJobDraft(job.id, code, repoUrl);
        onUpdate(updatedJobs);
        // Visual feedback could be added here
        setTimeout(() => setIsSaving(false), 500);
    } catch (e) {
        console.error(e);
        setIsSaving(false);
    }
  };

  const handleUpdateDescription = () => {
    const updatedJobs = updateJobDescription(job.id, descValue);
    onUpdate(updatedJobs);
    setIsEditingDesc(false);
  };

  const scoreData = currentReview ? [
    { name: 'Max', value: 100, fill: 'transparent' },
    { name: 'Score', value: currentReview.score, fill: currentReview.score >= 60 ? '#10b981' : '#ef4444' }
  ] : [];

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header Navigation */}
      <button 
        onClick={onBack}
        className="text-slate-400 hover:text-white flex items-center gap-2 mb-4 text-sm font-medium transition-colors"
      >
        <i className="fa-solid fa-arrow-left"></i> Back to Board
      </button>

      {/* Title Section */}
      <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-sm">
        <div className="flex justify-between items-start">
            <div>
                <h1 className="text-2xl font-bold text-white mb-2">{job.title}</h1>
                <div className="flex items-center gap-4 text-sm text-slate-400">
                    <span className={`px-2 py-0.5 rounded border text-xs ${job.status === JobStatus.COMPLETED ? 'border-green-500 text-green-400' : 'border-slate-600'}`}>
                        {job.status}
                    </span>
                    <span><i className="fa-regular fa-calendar mr-1"></i> Due: {new Date(job.deadline).toLocaleDateString()}</span>
                </div>
            </div>
             {currentReview && (
                <div className="hidden md:block h-24 w-24 relative">
                   {/* Mini Score Badge for Desktop */}
                    <div className={`absolute inset-0 flex items-center justify-center rounded-full border-4 font-bold text-xl ${currentReview.score >= 60 ? 'border-green-500 text-green-400' : 'border-red-500 text-red-400'}`}>
                        {currentReview.score}
                    </div>
                </div>
            )}
        </div>
        
        <div className="mt-6">
             <div className="flex justify-between items-end mb-2">
                <h3 className="text-indigo-400 font-semibold">Task Requirements</h3>
                {job.status === JobStatus.PENDING && !isEditingDesc && (
                    <button 
                        onClick={() => setIsEditingDesc(true)}
                        className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
                    >
                        <i className="fa-solid fa-pen"></i> Edit Description
                    </button>
                )}
             </div>

             {isEditingDesc ? (
                <div className="animate-fade-in">
                    <textarea 
                        value={descValue}
                        onChange={(e) => setDescValue(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-600 rounded p-4 text-white text-sm focus:border-indigo-500 focus:outline-none min-h-[150px]"
                    />
                    <div className="flex justify-end gap-2 mt-2">
                        <button 
                            onClick={() => {
                                setIsEditingDesc(false);
                                setDescValue(job.description);
                            }}
                            className="px-3 py-1.5 text-xs rounded text-slate-300 hover:bg-slate-700"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={handleUpdateDescription}
                            className="px-3 py-1.5 text-xs bg-indigo-600 text-white rounded hover:bg-indigo-500"
                        >
                            Save Changes
                        </button>
                    </div>
                </div>
             ) : (
                <div className="prose prose-invert max-w-none prose-sm bg-slate-900/50 p-4 rounded-lg border border-slate-700/50">
                    <ReactMarkdown>{job.description}</ReactMarkdown>
                </div>
             )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Submission Panel */}
        <div className="flex flex-col gap-6">
           <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex flex-col h-full">
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                    <i className="fa-solid fa-code"></i> Workspace
                </h2>
                
                <div className="mb-4">
                    <label className="block text-xs font-medium text-slate-400 mb-1">Repository URL (Optional)</label>
                    <input 
                        type="text" 
                        value={repoUrl}
                        onChange={(e) => setRepoUrl(e.target.value)}
                        placeholder="https://github.com/username/repo"
                        className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white text-sm focus:border-indigo-500 focus:outline-none"
                    />
                </div>

                <div className="flex-1 flex flex-col">
                    <label className="block text-xs font-medium text-slate-400 mb-1">Code Snippet</label>
                    <textarea 
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder="// Paste your solution code here..."
                        className="flex-1 w-full bg-slate-900 border border-slate-600 rounded p-4 font-mono text-sm text-slate-300 focus:border-indigo-500 focus:outline-none min-h-[300px] resize-none"
                    />
                </div>

                {error && (
                    <div className="mt-4 p-3 bg-red-500/10 border border-red-500/50 rounded text-red-300 text-sm">
                        <i className="fa-solid fa-circle-exclamation mr-2"></i>{error}
                    </div>
                )}

                <div className="flex gap-3 mt-4">
                    <button 
                        onClick={handleSaveDraft}
                        disabled={isSaving || isReviewing}
                        className="flex-1 py-3 rounded-lg font-bold text-slate-300 border border-slate-600 hover:bg-slate-700 transition-all flex justify-center items-center gap-2"
                    >
                        {isSaving ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-regular fa-floppy-disk"></i>}
                        Save Draft
                    </button>

                    <button 
                        onClick={handleSubmit}
                        disabled={isReviewing}
                        className={`flex-[2] py-3 rounded-lg font-bold text-white transition-all flex justify-center items-center gap-2
                            ${isReviewing ? 'bg-slate-600 cursor-wait' : 'bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/20'}
                        `}
                    >
                        {isReviewing ? (
                            <>
                                <i className="fa-solid fa-circle-notch fa-spin"></i> Reviewing...
                            </>
                        ) : (
                            <>
                                <i className="fa-solid fa-paper-plane"></i> Submit & Review
                            </>
                        )}
                    </button>
                </div>
           </div>
        </div>

        {/* AI Feedback Panel */}
        <div className="flex flex-col gap-6">
            {currentReview ? (
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 h-full animate-fade-in">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                            <i className="fa-solid fa-robot"></i> AI Mentor Feedback
                        </h2>
                        <span className="text-xs text-slate-500">
                            {new Date(currentReview.timestamp).toLocaleString()}
                        </span>
                    </div>

                    {/* Score Chart */}
                    <div className="h-48 w-full relative -ml-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadialBarChart 
                                innerRadius="70%" 
                                outerRadius="100%" 
                                barSize={20} 
                                data={scoreData} 
                                startAngle={180} 
                                endAngle={0}
                            >
                                <RadialBar background dataKey="value" />
                                <Legend iconSize={10} layout="vertical" verticalAlign="middle" wrapperStyle={{right: 0}} />
                                <Tooltip />
                            </RadialBarChart>
                        </ResponsiveContainer>
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center mt-4">
                             <div className="text-4xl font-bold text-white">{currentReview.score}</div>
                             <div className="text-xs text-slate-400">SCORE</div>
                        </div>
                    </div>

                    <div className="p-4 bg-slate-900 rounded-lg border border-slate-700 mb-6 italic text-slate-300">
                        <i className="fa-solid fa-quote-left mr-2 text-indigo-500"></i>
                        {currentReview.summary}
                    </div>

                    <div className="prose prose-invert prose-sm max-w-none">
                         <ReactMarkdown>{currentReview.markdownFeedback}</ReactMarkdown>
                    </div>
                </div>
            ) : (
                <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700/50 border-dashed h-full flex flex-col items-center justify-center text-slate-500">
                    <i className="fa-solid fa-code-branch text-4xl mb-4 opacity-50"></i>
                    <p className="mb-2">Submit your code to receive AI feedback.</p>
                    <p className="text-xs opacity-70">Use "Save Draft" to keep your progress without reviewing.</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default JobDetail;