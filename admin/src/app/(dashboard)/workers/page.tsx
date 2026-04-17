"use client";

import React, { useState, useMemo } from 'react';
import { 
  Search, 
  MapPin,
  Star,
  CheckCircle2,
  XCircle,
  Eye,
  User,
  Activity,
  Users,
  Trash2,
  UserPlus,
  AlertCircle
} from 'lucide-react';
import { Card } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';
import { SidePanel } from '@/components/shared/SidePanel';
import { Skeleton } from '@/components/shared/Skeleton';
import { useWorkers } from '@/hooks/useAdminData';
import { User as UserType } from '@/types';
import { cn } from '@/lib/utils';

export default function WorkersPage() {
  const { workers, loading, approveWorker, suspendWorker, deleteWorker } = useWorkers();
  const [selectedWorker, setSelectedWorker] = useState<UserType | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleViewDetails = (worker: UserType) => {
    setSelectedWorker(worker);
    setIsPanelOpen(true);
  };

  const getStatusColor = (isVerified: boolean) => {
    if (isVerified) {
      return 'text-emerald-700 bg-emerald-50';
    }
    return 'text-amber-700 bg-amber-50';
  };

  const filteredWorkers = useMemo(() => {
    if (!searchQuery) return workers;
    const q = searchQuery.toLowerCase();
    return workers.filter(w => 
      w.name?.toLowerCase().includes(q) || 
      w.phone?.toLowerCase().includes(q) ||
      w.city?.toLowerCase().includes(q) ||
      w.skills?.some(s => s.toLowerCase().includes(q))
    );
  }, [workers, searchQuery]);

  return (
    <div className="flex flex-col gap-6 pb-20 animate-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
           <h1 className="text-2xl font-heading font-bold text-text-primary">Workers</h1>
           <p className="text-sm text-text-secondary mt-1">Manage and assist platform workers.</p>
        </div>
        <Button title="Add Worker" size="md">
           <UserPlus className="w-4 h-4 mr-1" />
        </Button>
      </div>

      <Card noPadding className="border-border-divider/60 overflow-visible">
        {/* Table Header / Filters */}
        <div className="p-6 border-b border-border-divider/50 bg-bg-main/30 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative group w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light group-focus-within:text-primary-base transition-colors" />
            <input 
              type="text" 
              placeholder="Search by Name, Phone, or Skill..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full bg-white border border-border-main pl-9 pr-4 rounded-lg text-sm transition-all focus:border-primary-base shadow-sm outline-none placeholder:text-text-light"
            />
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <p className="text-sm font-medium text-text-secondary whitespace-nowrap">
               Showing <span className="text-text-primary">{filteredWorkers.length}</span> workers
            </p>
          </div>
        </div>

        {/* Scalable Table */}
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-bg-main/30 border-b border-border-divider/50">
                <th className="px-6 py-4 text-xs font-semibold text-text-secondary uppercase tracking-wider">Worker</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-secondary uppercase tracking-wider">Info</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-secondary uppercase tracking-wider">Performance</th>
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
              ) : filteredWorkers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-text-secondary text-sm">No workers found.</td>
                </tr>
              ) : (
                filteredWorkers.map((worker) => (
                  <tr key={worker.id} className="group hover:bg-bg-main/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-bg-main border border-border-main flex items-center justify-center overflow-hidden shrink-0">
                           {worker.profileImage ? (
                             <img src={worker.profileImage} alt="" className="w-full h-full object-cover" />
                           ) : worker.name ? (
                             <span className="text-sm font-medium text-text-secondary">{worker.name.charAt(0)}</span>
                           ) : (
                             <User className="w-4 h-4 text-text-light" />
                           )}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-text-primary">{worker.name || 'Anonymous User'}</span>
                          <span className="text-xs text-text-secondary">{worker.phone}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-1.5 text-sm text-text-secondary">
                           <MapPin className="w-3.5 h-3.5 text-text-light" />
                           {worker.city || 'No Location'}
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {worker.skills?.slice(0, 2).map((skill, i) => (
                            <span key={i} className="px-2 py-0.5 bg-white text-xs text-text-secondary rounded-md border border-border-main">{skill}</span>
                          ))}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                       <div className="flex flex-col">
                          <div className="flex items-center gap-1">
                             <Star className={cn("w-4 h-4", worker.rating > 4 ? 'text-amber-400 fill-amber-400' : 'text-text-light')} />
                             <span className="text-sm font-semibold text-text-primary">{worker.rating?.toFixed(1) || '0.0'}</span>
                          </div>
                          <span className="text-xs text-text-secondary mt-0.5">{worker.totalRatings || 0} Reviews</span>
                       </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold",
                        getStatusColor(worker.isVerified)
                      )}>
                        {worker.isVerified ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                        {worker.isVerified ? 'Verified' : 'Unverified'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                       <button 
                         onClick={() => handleViewDetails(worker)}
                         className="p-2 text-text-secondary hover:text-text-primary hover:bg-bg-main rounded-md transition-colors inline-block"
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

      {/* Flagship Audit SidePanel - Glassmorphism Implementation */}
      <SidePanel 
        isOpen={isPanelOpen} 
        onClose={() => setIsPanelOpen(false)}
        title="Worker Details"
      >
        {selectedWorker && (
          <div className="flex flex-col h-full bg-white">
            <div className="p-6 flex flex-col gap-6 overflow-y-auto scrollbar-hide">
              {/* Profile Header */}
              <div className="flex flex-col items-center text-center gap-4">
                 <div className="relative">
                    <div className="w-24 h-24 rounded-full bg-bg-main border border-border-main flex items-center justify-center overflow-hidden">
                       {selectedWorker.profileImage ? (
                         <img src={selectedWorker.profileImage} alt="" className="w-full h-full object-cover" />
                       ) : (
                         <User className="w-10 h-10 text-text-light" />
                       )}
                    </div>
                 </div>

                 <div className="flex flex-col gap-1 items-center">
                    <h2 className="text-xl font-heading font-bold text-text-primary">{selectedWorker.name || 'Anonymous User'}</h2>
                    <div className="flex items-center justify-center gap-2 text-sm text-text-secondary">
                       <span>{selectedWorker.phone}</span>
                       <span className="w-1 h-1 rounded-full bg-border-main" />
                       <span>{selectedWorker.city || 'No Location'}</span>
                    </div>
                 </div>

                 <div className="flex flex-wrap items-center justify-center gap-1.5 mt-2">
                    {selectedWorker.skills?.map((skill, i) => (
                       <span key={i} className="px-3 py-1 bg-bg-main border border-border-divider/50 rounded-lg text-xs font-medium text-text-secondary">{skill}</span>
                    ))}
                 </div>
              </div>

              {/* Data Grid Overlay */}
              <div className="grid grid-cols-2 gap-4">
                 <div className="p-4 rounded-lg bg-bg-main border border-border-divider/50 text-center">
                    <p className="text-xs text-text-secondary mb-1">Rating</p>
                    <div className="flex items-center justify-center gap-1">
                       <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                       <span className="text-sm font-semibold">{selectedWorker.rating?.toFixed(1) || '0.0'}</span>
                    </div>
                 </div>
                 <div className="p-4 rounded-lg bg-bg-main border border-border-divider/50 text-center">
                    <p className="text-xs text-text-secondary mb-1">Total Jobs</p>
                    <div className="flex items-center justify-center gap-1.5">
                       <Activity className="w-4 h-4 text-primary-base" />
                       <span className="text-sm font-semibold">{selectedWorker.totalRatings || 0}</span>
                    </div>
                 </div>
              </div>

              {/* Protocol Actions */}
              <div className="mt-auto space-y-3 pt-6 border-t border-border-divider">
                {!selectedWorker.isVerified && (
                  <Button 
                    title="Verify Worker" 
                    className="w-full bg-emerald-600 hover:bg-emerald-700" 
                    onClick={async () => {
                      await approveWorker(selectedWorker.id);
                      setIsPanelOpen(false);
                    }}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </Button>
                )}
                <div className="flex gap-2">
                   <Button 
                     title="Suspend" 
                     variant="outline" 
                     className="flex-1 text-amber-600 border-amber-200 hover:bg-amber-50"
                     onClick={async () => {
                       await suspendWorker(selectedWorker.id);
                       setIsPanelOpen(false);
                     }}
                   >
                     <XCircle className="w-4 h-4" />
                   </Button>
                   <Button 
                     title="Delete" 
                     variant="ghost" 
                     className="flex-1 text-text-secondary hover:text-status-error hover:bg-red-50"
                     onClick={async () => {
                       if (confirm('Are you sure you want to delete this worker?')) {
                         await deleteWorker(selectedWorker.id);
                         setIsPanelOpen(false);
                       }
                     }}
                   >
                     <Trash2 className="w-4 h-4" />
                   </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </SidePanel>
    </div>
  );
}
