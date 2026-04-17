"use client";

import React from 'react';
import { 
  Users, 
  UserCheck, 
  Building2, 
  CalendarCheck, 
  Activity,
  ArrowUpRight,
  History,
  ShieldCheck,
  TrendingUp,
  Cpu,
  Fingerprint
} from 'lucide-react';
import { Card } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';
import { useStats, useJobs } from '@/hooks/useAdminData';

export default function DashboardPage() {
  const { stats, loading } = useStats();
  const { jobs, loading: jobsLoading } = useJobs();
  const recentJobs = jobs.slice(0, 5);

  const statCards = [
    { 
      label: 'Total Workers', 
      value: stats?.totalWorkers || 0, 
      icon: Users, 
      trend: '+12.4%',
    },
    { 
      label: 'Verified Customers', 
      value: stats?.totalCustomers || 0, 
      icon: UserCheck, 
      trend: '+5.1%',
    },
    { 
      label: 'Partner Hotels', 
      value: stats?.totalHotels || 0, 
      icon: Building2, 
      trend: '+2.8%',
    },
    { 
      label: 'Total Bookings', 
      value: stats?.totalBookings || 0, 
      icon: CalendarCheck, 
      trend: '+18.1%',
    },
    { 
      label: 'Active Jobs', 
      value: stats?.activeJobs || 0, 
      icon: Activity, 
      trend: 'Live',
    },
  ];



  return (
    <div className="flex flex-col gap-6 pb-20 animate-in-up">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-heading font-bold text-text-primary">Overview</h1>
        <p className="text-text-secondary text-sm">Monitor platform metrics, user growth, and active jobs.</p>
      </div>

      {/* Main Stat Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((stat, idx) => (
          <Card key={idx} noPadding className="p-5 flex flex-col gap-4 group hover:border-primary-base/20 transition-all cursor-default">
             <div className="flex items-start justify-between">
                <div className="w-10 h-10 rounded-lg bg-bg-main flex items-center justify-center shrink-0">
                   <stat.icon className="w-5 h-5 text-text-secondary group-hover:text-primary-base transition-colors" />
                </div>
                <span className="text-xs font-semibold text-status-success bg-status-success/10 px-2 py-1 rounded-md">{stat.trend}</span>
             </div>
             <div>
                <h3 className="text-2xl font-heading font-bold text-text-primary mt-2">{loading ? '...' : stat.value.toLocaleString()}</h3>
                <p className="text-sm font-medium text-text-secondary mt-1">{stat.label}</p>
             </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
        {/* Recent Activity */}
        <Card title="Recent Activity" className="xl:col-span-2">
          <div className="flex flex-col divide-y divide-border-divider -mt-2">
             {jobsLoading ? (
                <div className="py-12 px-4 text-center">
                  <p className="text-sm text-text-secondary">Syncing active transactions...</p>
                </div>
             ) : recentJobs.length === 0 ? (
                <div className="py-12 px-4 text-center">
                  <p className="text-sm font-medium text-text-secondary">No recent transactions or bookings detected.</p>
                </div>
             ) : (
                recentJobs.map((job) => (
                <div key={job.id} className="flex items-center justify-between py-4 group">
                   <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-bg-main rounded-lg flex items-center justify-center shrink-0 group-hover:bg-primary-base/10 transition-colors">
                         <CalendarCheck className="w-5 h-5 text-text-secondary group-hover:text-primary-base transition-colors" />
                      </div>
                      <div>
                         <p className="font-semibold text-text-primary text-sm">{job.title}</p>
                         <p className="text-xs text-text-secondary mt-0.5">{job.location}</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-4 text-right">
                      <div>
                         <p className="text-xs font-medium text-text-primary capitalize">{job.status.replace('_', ' ')}</p>
                         <p className="text-xs text-text-secondary mt-0.5">KES {job.price.toLocaleString()}</p>
                      </div>
                      <button className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-bg-main text-text-light hover:text-primary-base transition-colors">
                         <ArrowUpRight className="w-4 h-4" />
                      </button>
                   </div>
                </div>
             )))}
          </div>
          <Button variant="ghost" title="View all activity" className="w-full mt-4" />
        </Card>

        {/* Quick Actions */}
        <Card title="Quick Actions">
           <div className="flex flex-col gap-3">
              <Button title="Analyze Pending Verifications" variant="secondary" className="w-full justify-start h-12 text-sm text-text-primary hover:text-primary-base hover:bg-primary-base/10 shadow-none border border-transparent hover:border-primary-base/20" />
              <Button title="Manage Payouts" variant="secondary" className="w-full justify-start h-12 text-sm text-text-primary hover:text-primary-base hover:bg-primary-base/10 shadow-none border border-transparent hover:border-primary-base/20" />
              <Button title="System Event Logs" variant="ghost" className="w-full justify-start h-12 text-sm" />
           </div>
        </Card>
      </div>
    </div>
  );
}
