import { Job, JobStatus, CreateJobDto, ReviewResult } from '../types';

const STORAGE_KEY = 'codedojo_jobs_v1';

export const getJobs = (): Job[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Failed to load jobs", e);
    return [];
  }
};

export const saveJobs = (jobs: Job[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
};

export const createJob = (dto: CreateJobDto): Job => {
  const jobs = getJobs();
  const newJob: Job = {
    id: crypto.randomUUID(),
    title: dto.title,
    description: dto.description,
    deadline: dto.deadline,
    status: JobStatus.PENDING,
    reviews: [],
    createdAt: new Date().toISOString(),
  };
  saveJobs([newJob, ...jobs]);
  return newJob;
};

export const updateJobStatus = (id: string, status: JobStatus) => {
  const jobs = getJobs();
  const updated = jobs.map(j => j.id === id ? { ...j, status } : j);
  saveJobs(updated);
  return updated;
};

export const addReviewToJob = (id: string, code: string, repoUrl: string | undefined, review: ReviewResult): Job[] => {
  const jobs = getJobs();
  const updated = jobs.map(j => {
    if (j.id === id) {
      // Determine if completed based on score
      const isPass = review.score >= 60;
      return {
        ...j,
        submittedCode: code,
        repoUrl: repoUrl,
        status: isPass ? JobStatus.COMPLETED : JobStatus.IN_PROGRESS,
        reviews: [review, ...j.reviews]
      };
    }
    return j;
  });
  saveJobs(updated);
  return updated;
};

export const checkOverdueJobs = (): Job[] => {
  const jobs = getJobs();
  const now = new Date();
  let changed = false;
  const updated = jobs.map(j => {
    if (j.status === JobStatus.PENDING || j.status === JobStatus.IN_PROGRESS) {
      const deadline = new Date(j.deadline);
      if (now > deadline) {
        changed = true;
        return { ...j, status: JobStatus.OVERDUE };
      }
    }
    return j;
  });
  
  if (changed) {
    saveJobs(updated);
  }
  return updated;
};

export const deleteJob = (id: string): Job[] => {
  const jobs = getJobs();
  const filtered = jobs.filter(j => j.id !== id);
  saveJobs(filtered);
  return filtered;
};

export const updateJobDescription = (id: string, description: string): Job[] => {
  const jobs = getJobs();
  const updated = jobs.map(j => j.id === id ? { ...j, description } : j);
  saveJobs(updated);
  return updated;
};

export const saveJobDraft = (id: string, code: string, repoUrl: string | undefined): Job[] => {
  const jobs = getJobs();
  const updated = jobs.map(j => j.id === id ? { ...j, submittedCode: code, repoUrl } : j);
  saveJobs(updated);
  return updated;
};
