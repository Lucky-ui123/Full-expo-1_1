"use client";

import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  MapPin,
  Calendar,
  Eye,
  User,
  Activity,
  History,
  Clock,
  MoreHorizontal,
  ChevronRight,
  TrendingUp,
  DollarSign,
  Briefcase,
  Hotel,
  Users,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Zap,
  ArrowUpRight,
  Plus
} from 'lucide-react';
import { Card } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';
import { SidePanel } from '@/components/shared/SidePanel';
import { Skeleton } from '@/components/shared/Skeleton';
import { useJobs } from '@/hooks/useAdminData';
import { Job as JobType } from '@/types';
import { cn } from '@/lib/utils';

export default function BookingsPage() {
  const { jobs, loading, cancelJob } = useJobs();
  const [selectedJob, setSelectedJob] = useState<JobType | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const handleViewDetails = (job: JobType) => {
    setSelectedJob(job);
    setIsPanelOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'open':
        return 'text-blue-600 bg-blue-50';
      case 'assigned':
        return 'text-indigo-600 bg-indigo-50';
      case 'in_progress':
        return 'text-amber-600 bg-amber-50';
      case 'completed':
        return 'text-emerald-600 bg-emerald-50';
      case 'cancelled':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-slate-600 bg-slate-50';
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-20 animate-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
           <h1 className="text-2xl font-heading font-bold text-text-primary">Bookings</h1>
           <p className="text-sm text-text-secondary mt-1">Monitor and manage all platform transactions and shifts.</p>
        </div>
        <div className="flex items-center gap-4">
           <div className="hidden lg:flex flex-col text-right">
              <span className="text-xs font-medium text-text-secondary">Gross Transaction Volume</span>
              <span className="text-xl font-heading font-bold text-text-primary">KES {(jobs.reduce((acc, j) => acc + j.price, 0)).toLocaleString()}</span>
           </div>
           <Button title="Export Data" size="md">
              <TrendingUp className="w-4 h-4 mr-1" />
           </Button>
        </div>
      </div>

      <Card noPadding className="overflow-visible border-border-divider/60">
        <div className="p-6 border-b border-border-divider/50 bg-bg-main/30 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative group w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light group-focus-within:text-primary-base transition-colors" />
            <input 
              type="text" 
              placeholder="Search by job ID, title or location..." 
              className="h-10 w-full bg-white border border-border-main pl-9 pr-4 rounded-lg text-sm text-text-primary placeholder:text-text-light transition-all focus:border-primary-base focus:ring-1 focus:ring-primary-base shadow-sm outline-none"
            />
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <Button title="Filter" variant="outline" size="md" className="flex-1 md:flex-none">
              <Filter className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-left border-collapse min-w-[800px]">
             <thead>
              <tr className="bg-bg-main/30 border-b border-border-divider/50">
                <th className="px-6 py-4 text-xs font-semibold text-text-secondary uppercase tracking-wider">Job Details</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-secondary uppercase tracking-wider">Location</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-secondary uppercase tracking-wider">Amount</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-secondary uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-secondary uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-divider/50">
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={5} className="px-6 py-6"><Skeleton className="h-10 w-full rounded-lg" /></td>
                  </tr>
                ))
              ) : jobs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-text-secondary text-sm">
                    No transactions or bookings found.
                  </td>
                </tr>
              ) : (
                jobs.map((job) => (
                  <tr key={job.id} className="group hover:bg-bg-main/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-bg-main border border-border-main flex items-center justify-center shrink-0">
                           <Briefcase className="w-4 h-4 text-text-secondary" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-text-primary line-clamp-1 max-w-[200px]">{job.title}</span>
                          <span className="text-xs text-text-light uppercase">{job.id.split('-')[0]}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                       <div className="flex flex-col gap-0.5">
                          <div className="flex items-center gap-1.5 text-sm text-text-primary">
                             <MapPin className="w-3.5 h-3.5 text-primary-base" />
                             {job.location}
                          </div>
                       </div>
                    </td>
                    <td className="px-6 py-4">
                       <div className="flex items-center gap-1.5 text-sm font-medium text-text-primary">
                          <DollarSign className="w-3.5 h-3.5 text-text-secondary" />
                          KES {job.price.toLocaleString()}
                       </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className={cn(
                        "inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold capitalize",
                        getStatusColor(job.status)
                      )}>
                        {job.status.replace('_', ' ')}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                       <button 
                         onClick={() => handleViewDetails(job)}
                         className="w-8 h-8 inline-flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-white border-transparent hover:border-border-divider/50 border rounded-md transition-all shadow-none hover:shadow-sm"
                       >
                         <Eye className="w-4 h-4" />
                       </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <SidePanel 
        isOpen={isPanelOpen} 
        onClose={() => setIsPanelOpen(false)}
        title="Booking Details"
      >
        {selectedJob && (
          <div className="flex flex-col h-full bg-white">
            <div className="p-6 flex flex-col gap-8">
              <div className="flex flex-col items-center text-center gap-4">
                 <div className="w-20 h-20 rounded-xl bg-bg-main flex items-center justify-center border border-border-main">
                    <Briefcase className="w-8 h-8 text-text-secondary" />
                 </div>

                 <div className="flex flex-col gap-1 items-center">
                    <h2 className="text-xl font-heading font-bold text-text-primary">{selectedJob.title}</h2>
                    <div className="flex items-center gap-2 text-sm text-text-secondary">
                       <span className="bg-bg-main px-2 py-0.5 rounded text-xs">{selectedJob.requiredSkill}</span>
                       <span>•</span>
                       <span className="uppercase text-xs">{selectedJob.id.split('-')[0]}</span>
                    </div>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="p-4 rounded-lg bg-bg-main border border-border-divider/50 text-center">
                    <p className="text-xs text-text-secondary mb-1">Value</p>
                    <div className="flex items-center justify-center gap-1.5">
                       <span className="text-sm font-semibold text-text-primary">KES {selectedJob.price.toLocaleString()}</span>
                    </div>
                 </div>
                 <div className="p-4 rounded-lg bg-bg-main border border-border-divider/50 text-center">
                    <p className="text-xs text-text-secondary mb-1">Fulfillment</p>
                    <div className="flex items-center justify-center gap-1.5">
                       <Users className="w-4 h-4 text-text-secondary" />
                       <span className="text-sm font-semibold text-text-primary">{selectedJob.currentWorkers}/{selectedJob.maxWorkers}</span>
                    </div>
                 </div>
              </div>

              <div className="flex flex-col gap-3">
                 <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-border-main">
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 bg-bg-main rounded-lg flex items-center justify-center">
                          <MapPin className="w-5 h-5 text-text-secondary" />
                       </div>
                       <div className="flex flex-col">
                          <span className="text-sm font-medium text-text-primary">{selectedJob.location}</span>
                          <span className="text-xs text-text-secondary mt-0.5">Deployment Site</span>
                       </div>
                    </div>
                 </div>
                 
                 <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-border-main">
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 bg-bg-main rounded-lg flex items-center justify-center">
                          <User className="w-5 h-5 text-text-secondary" />
                       </div>
                       <div className="flex flex-col">
                          <span className="text-sm font-medium text-text-primary capitalize">Hirer ID: {selectedJob.userId.split('-')[0]}</span>
                          <span className="text-xs text-text-secondary mt-0.5">Job Poster</span>
                       </div>
                    </div>
                 </div>
              </div>

              <div className="mt-auto space-y-3 pt-6 border-t border-border-divider pb-6">
                 {['open', 'assigned', 'in_progress'].includes(selectedJob.status.toLowerCase()) && (
                    <Button 
                       title="Cancel Booking" 
                       variant="outline" 
                       className="w-full text-status-error border-red-200 hover:bg-red-50 hover:border-red-300"
                       onClick={async () => {
                          if (confirm('Are you sure you want to cancel this booking?')) {
                             await cancelJob(selectedJob.id);
                             setIsPanelOpen(false);
                          }
                       }}
                    >
                       <XCircle className="w-4 h-4" />
                    </Button>
                 )}
              </div>
            </div>
          </div>
        )}
      </SidePanel>
    </div>
  );
}
