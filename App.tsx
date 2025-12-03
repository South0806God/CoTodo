'use client';

import React, { useEffect, useState } from 'react';
import { Job, CreateJobDto, JobStatus } from './types';
import { getJobs, createJob, checkOverdueJobs, deleteJob } from './services/storageService';
import JobCard from './components/JobCard';
import CreateJobModal from './components/CreateJobModal';
import AIImportModal from './components/AIImportModal';
import JobDetail from './components/JobDetail';
import DeleteConfirmModal from './components/DeleteConfirmModal';

function App() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  
  // Delete State
  const [jobToDelete, setJobToDelete] = useState<string | null>(null);
  
  const [filterStatus, setFilterStatus] = useState<JobStatus | 'ALL'>('ALL');

  // Initial Load
  useEffect(() => {
    // Check for overdue items on load
    checkOverdueJobs();
    const loadedJobs = getJobs();
    setJobs(loadedJobs);
  }, []);

  const handleCreateJob = (dto: CreateJobDto) => {
    const newJob = createJob(dto);
    setJobs(prev => [newJob, ...prev]);
  };

  const handleAIImport = (dtos: CreateJobDto[]) => {
    // Create multiple jobs
    let currentJobs = [...jobs];
    const newJobs: Job[] = [];
    dtos.forEach(dto => {
       const j = createJob(dto);
       newJobs.push(j);
    });
    
    // Refresh fully from storage to ensure consistency
    setJobs(getJobs());
  };

  const handleUpdateJobs = (updatedList: Job[]) => {
    setJobs(updatedList);
    // Also update selected job ref if it exists in the list
    if (selectedJob) {
        const updatedSelected = updatedList.find(j => j.id === selectedJob.id);
        if (updatedSelected) setSelectedJob(updatedSelected);
    }
  };

  const onRequestDelete = (e: React.MouseEvent, id: string) => {
    // Just set state to open modal
    setJobToDelete(id);
  };

  const confirmDelete = () => {
    if (jobToDelete) {
        const updatedList = deleteJob(jobToDelete);
        setJobs(updatedList);
        if (selectedJob && selectedJob.id === jobToDelete) {
            setSelectedJob(null);
        }
        setJobToDelete(null);
    }
  };

  const getFilteredJobs = () => {
    if (filterStatus === 'ALL') return jobs;
    return jobs.filter(j => j.status === filterStatus);
  };

  const displayedJobs = getFilteredJobs();

  // Helper to get counts
  const getCount = (status: JobStatus) => jobs.filter(j => j.status === status).length;

  return (
    <div className="min-h-screen font-sans selection:bg-indigo-500 selection:text-white">
      {/* Navbar */}
      <nav className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="bg-indigo-600 w-8 h-8 rounded flex items-center justify-center text-white font-bold">
               C
             </div>
             <span className="text-xl font-bold tracking-tight text-white">CodeDojo</span>
          </div>
          <div className="flex items-center gap-4">
             <a href="https://ai.google.dev/" target="_blank" rel="noreferrer" className="text-xs text-slate-500 hover:text-indigo-400 transition-colors">
               Powered by Gemini
             </a>
             <div className="h-8 w-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400">
               <i className="fa-solid fa-user"></i>
             </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {selectedJob ? (
          <JobDetail 
            job={selectedJob} 
            onBack={() => setSelectedJob(null)}
            onUpdate={handleUpdateJobs}
          />
        ) : (
          <div className="animate-fade-in">
             <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
               <div>
                 <h1 className="text-3xl font-bold text-white mb-2">Job Board</h1>
                 <p className="text-slate-400">Manage your coding tasks and get AI feedback.</p>
               </div>
               <div className="flex gap-3 w-full md:w-auto">
                 <button 
                   onClick={() => setIsAIModalOpen(true)}
                   className="flex-1 md:flex-none bg-gradient-to-r from-indigo-900 to-slate-800 hover:from-indigo-800 hover:to-slate-700 border border-indigo-500/30 text-indigo-100 px-4 py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                 >
                   <i className="fa-solid fa-wand-magic-sparkles"></i> Magic Import
                 </button>
                 <button 
                   onClick={() => setIsModalOpen(true)}
                   className="flex-1 md:flex-none bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg font-medium transition-all shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2"
                 >
                   <i className="fa-solid fa-plus"></i> New Task
                 </button>
               </div>
             </div>

             {/* Filter Tabs / Stats Row */}
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <button 
                    onClick={() => setFilterStatus(JobStatus.PENDING)}
                    className={`p-4 rounded-lg border transition-all text-left group
                        ${filterStatus === JobStatus.PENDING 
                            ? 'bg-yellow-500/20 border-yellow-500/50 ring-2 ring-yellow-500/50 shadow-lg shadow-yellow-500/10' 
                            : 'bg-slate-800 border-slate-700 hover:border-yellow-500/30 opacity-70 hover:opacity-100'}
                    `}
                >
                    <span className={`text-xs uppercase font-bold transition-colors ${filterStatus === JobStatus.PENDING ? 'text-yellow-300' : 'text-slate-400 group-hover:text-yellow-300'}`}>Pending</span>
                    <div className={`text-2xl font-bold mt-1 ${filterStatus === JobStatus.PENDING ? 'text-white' : 'text-slate-300'}`}>
                        {getCount(JobStatus.PENDING)}
                    </div>
                </button>

                <button 
                    onClick={() => setFilterStatus(JobStatus.IN_PROGRESS)}
                    className={`p-4 rounded-lg border transition-all text-left group
                        ${filterStatus === JobStatus.IN_PROGRESS 
                            ? 'bg-blue-500/20 border-blue-500/50 ring-2 ring-blue-500/50 shadow-lg shadow-blue-500/10' 
                            : 'bg-slate-800 border-slate-700 hover:border-blue-500/30 opacity-70 hover:opacity-100'}
                    `}
                >
                    <span className={`text-xs uppercase font-bold transition-colors ${filterStatus === JobStatus.IN_PROGRESS ? 'text-blue-300' : 'text-slate-400 group-hover:text-blue-300'}`}>In Progress</span>
                    <div className={`text-2xl font-bold mt-1 ${filterStatus === JobStatus.IN_PROGRESS ? 'text-white' : 'text-slate-300'}`}>
                        {getCount(JobStatus.IN_PROGRESS)}
                    </div>
                </button>

                <button 
                    onClick={() => setFilterStatus(JobStatus.COMPLETED)}
                    className={`p-4 rounded-lg border transition-all text-left group
                        ${filterStatus === JobStatus.COMPLETED 
                            ? 'bg-green-500/20 border-green-500/50 ring-2 ring-green-500/50 shadow-lg shadow-green-500/10' 
                            : 'bg-slate-800 border-slate-700 hover:border-green-500/30 opacity-70 hover:opacity-100'}
                    `}
                >
                    <span className={`text-xs uppercase font-bold transition-colors ${filterStatus === JobStatus.COMPLETED ? 'text-green-300' : 'text-slate-400 group-hover:text-green-300'}`}>Completed</span>
                    <div className={`text-2xl font-bold mt-1 ${filterStatus === JobStatus.COMPLETED ? 'text-white' : 'text-slate-300'}`}>
                        {getCount(JobStatus.COMPLETED)}
                    </div>
                </button>

                <button 
                    onClick={() => setFilterStatus(JobStatus.OVERDUE)}
                    className={`p-4 rounded-lg border transition-all text-left group
                        ${filterStatus === JobStatus.OVERDUE 
                            ? 'bg-red-500/20 border-red-500/50 ring-2 ring-red-500/50 shadow-lg shadow-red-500/10' 
                            : 'bg-slate-800 border-slate-700 hover:border-red-500/30 opacity-70 hover:opacity-100'}
                    `}
                >
                    <span className={`text-xs uppercase font-bold transition-colors ${filterStatus === JobStatus.OVERDUE ? 'text-red-300' : 'text-slate-400 group-hover:text-red-300'}`}>Overdue</span>
                    <div className={`text-2xl font-bold mt-1 ${filterStatus === JobStatus.OVERDUE ? 'text-white' : 'text-slate-300'}`}>
                        {getCount(JobStatus.OVERDUE)}
                    </div>
                </button>
             </div>

             <div className="mb-4 flex items-center gap-2">
                 <h2 className="text-xl font-semibold text-white">
                     {filterStatus === 'ALL' ? 'All Tasks' : `${filterStatus.replace('_', ' ')} Tasks`}
                 </h2>
                 {filterStatus !== 'ALL' && (
                     <button onClick={() => setFilterStatus('ALL')} className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 px-2 py-1 rounded transition-colors">
                         View All
                     </button>
                 )}
             </div>

             {displayedJobs.length === 0 ? (
               <div className="text-center py-20 bg-slate-800/50 rounded-xl border border-dashed border-slate-700 animate-fade-in">
                 <div className="text-6xl mb-4 text-slate-600">
                   <i className="fa-solid fa-list-check"></i>
                 </div>
                 <h3 className="text-xl text-white font-semibold">No tasks found</h3>
                 <p className="text-slate-400 mt-2 max-w-sm mx-auto">
                    {filterStatus === 'ALL' 
                        ? "Create a new coding challenge for yourself to get started." 
                        : `You have no tasks marked as ${filterStatus.replace('_', ' ').toLowerCase()}.`}
                 </p>
               </div>
             ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
                 {displayedJobs.map(job => (
                   <JobCard key={job.id} job={job} onClick={setSelectedJob} onDelete={onRequestDelete} />
                 ))}
               </div>
             )}
          </div>
        )}
      </main>

      <CreateJobModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={handleCreateJob} 
      />

      <AIImportModal
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
        onImport={handleAIImport}
      />

      <DeleteConfirmModal
        isOpen={!!jobToDelete}
        onClose={() => setJobToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

export default App;