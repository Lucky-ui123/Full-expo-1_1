export type UserRole = 'WORKER' | 'CUSTOMER';
export type JobStatus = 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type VerificationState = 'Verified' | 'Unverified';
export type VerificationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface User {
  id: string;
  phone: string;
  role: UserRole;
  name?: string;
  email?: string;
  city?: string;
  skills: string[];
  isAvailable: boolean;
  rating: number;
  totalRatings: number;
  profileImage?: string;
  isVerified: boolean;
  verificationStatus: VerificationStatus;
  verificationReason?: string;
  verifiedAt?: string;
  profileCompleted: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    jobs: number;
    applications: number;
  };
}

export interface Job {
  id: string;
  userId: string;
  user: Partial<User>;
  title: string;
  description?: string;
  requiredSkill: string;
  status: JobStatus;
  location: string;
  price: number;
  maxWorkers: number;
  currentWorkers: number;
  createdAt: string;
  updatedAt: string;
  applications?: JobApplication[];
}

export interface JobApplication {
  id: string;
  jobId: string;
  workerId: string;
  worker: Partial<User>;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'STARTED' | 'COMPLETED';
  startTime?: string;
  endTime?: string;
  createdAt: string;
}

export interface Stats {
  totalWorkers: number;
  totalCustomers: number;
  totalHotels: number;
  totalBookings: number;
  activeJobs: number;
}

export interface APIResponse<T> {
  status: 'success' | 'error';
  results?: number;
  data: T;
  message?: string;
}
