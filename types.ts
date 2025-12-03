export enum JobStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  OVERDUE = 'OVERDUE',
}

export interface ReviewResult {
  score: number;
  markdownFeedback: string;
  summary: string;
  timestamp: string;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  deadline: string; // ISO Date string
  status: JobStatus;
  repoUrl?: string;
  submittedCode?: string;
  reviews: ReviewResult[];
  createdAt: string;
}

export interface CreateJobDto {
  title: string;
  description: string;
  deadline: string;
}