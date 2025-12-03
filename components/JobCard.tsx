'use client';

import React from 'react';
import { Job, JobStatus } from '../types';

interface JobCardProps {
  job: Job;
  onClick: (job: Job) => void;
  onDelete: (e: React.MouseEvent, id: string) => void;
}

const statusColors = {
  [JobStatus.PENDING]: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50',
  [JobStatus.IN_PROGRESS]: 'bg-blue-500/20 text-blue-300 border-blue-500/50',
  [JobStatus.COMPLETED]: 'bg-green-500/20 text-green-300 border-green-500/50',
  [JobStatus.OVERDUE]: 'bg-red-500/20 text-red-300 border-red-500/50',
};

const JobCard: React.FC<JobCardProps> = ({ job, onClick, onDelete }) => {
  const deadlineDate = new Date(job.deadline);
  const isOverdue = new Date() > deadlineDate && job.status !== JobStatus.COMPLETED;
  
  // Dynamic status handling for display if we haven't updated the store yet
  const displayStatus = isOverdue && job.status !== JobStatus.COMPLETED ? JobStatus.OVERDUE : job.status;

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Stop bubbling to the card click
    e.nativeEvent.stopImmediatePropagation(); // Ensure it stops immediately
    onDelete(e, job.id);
  };

  return (
    <div 
      onClick={() => onClick(job)}
      className="group relative bg-slate-800 border border-slate-700 p-5 rounded-xl hover:border-indigo-500 transition-all cursor-pointer shadow-lg hover:shadow-indigo-500/10 flex flex-col h-full"
    >
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-lg font-semibold text-slate-100 group-hover:text-indigo-400 transition-colors pr-8">
          {job.title}
        </h3>
        <button 
          onClick={handleDeleteClick}
          className="absolute top-4 right-4 text-slate-600 hover:text-red-400 transition-colors p-2 z-30 rounded-full hover:bg-slate-700/50"
          title="Delete Task"
        >
          <i className="fa-solid fa-trash"></i>
        </button>
      </div>

      <div className="mb-3">
        <span className={`px-2 py-1 rounded text-xs font-bold border ${statusColors[displayStatus]}`}>
          {displayStatus.replace('_', ' ')}
        </span>
      </div>
      
      <p className="text-slate-400 text-sm mb-4 line-clamp-3 flex-grow">
        {job.description}
      </p>

      <div className="flex justify-between items-center text-xs text-slate-500 mt-auto pt-4 border-t border-slate-700/50">
        <div className="flex items-center gap-2">
          <i className="fa-regular fa-clock"></i>
          <span>Due: {deadlineDate.toLocaleDateString()}</span>
        </div>
        {job.reviews.length > 0 && (
           <div className="flex items-center gap-1 text-indigo-400">
             <i className="fa-solid fa-medal"></i>
             <span>Score: {job.reviews[0].score}</span>
           </div>
        )}
      </div>
    </div>
  );
};

export default JobCard;