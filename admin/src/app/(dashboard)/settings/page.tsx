"use client";

import React, { useState } from 'react';
import { 
  ShieldCheck, 
  DollarSign, 
  BellRing,
  Globe,
  Activity,
  Cpu,
  Lock,
  ChevronRight,
  Plus,
  CheckCircle2,
  Clock,
  Users,
  RotateCcw,
  Save
} from 'lucide-react';
import { Card } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';
import { cn } from '@/lib/utils';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'policy' | 'pricing' | 'notifications'>('policy');
  
  const [jobCategories, setJobCategories] = useState([
    { id: '1', name: 'Waitstaff / Server', baseRate: 2500, status: 'Active', icon: Globe },
    { id: '2', name: 'Housekeeping Professional', baseRate: 1800, status: 'Active', icon: Activity },
    { id: '3', name: 'Kitchen Assistant', baseRate: 2200, status: 'Active', icon: Cpu },
    { id: '4', name: 'Front Desk / Concierge', baseRate: 3000, status: 'Active', icon: ShieldCheck },
    { id: '5', name: 'Security Personnel', baseRate: 2800, status: 'Active', icon: Lock },
  ]);

  const tabs = [
    { id: 'policy', label: 'Labor Categories', icon: ShieldCheck, desc: 'Manage job roles and skills' },
    { id: 'pricing', label: 'Platform Fees', icon: DollarSign, desc: 'Set commissions and pricing' },
    { id: 'notifications', label: 'Notifications', icon: BellRing, desc: 'Manage alerts and emails' },
  ];

  return (
    <div className="flex flex-col gap-6 pb-20 animate-in-up">
      <div>
        <h1 className="text-2xl font-heading font-bold text-text-primary">Settings & Policy</h1>
        <p className="text-sm text-text-secondary mt-1">Configure platform rules, fees, and operational categories.</p>
      </div>

      <div className="flex flex-col xl:flex-row gap-8 items-start mt-4">
        {/* Sidebar Navigation */}
        <div className="xl:w-80 flex flex-col gap-2 sticky top-32">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex items-center gap-4 p-4 rounded-lg border transition-all text-left",
                  isActive 
                    ? 'bg-white border-border-main shadow-sm' 
                    : 'bg-transparent border-transparent hover:bg-white/60 hover:border-border-divider text-text-secondary hover:text-text-primary'
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center transition-colors",
                  isActive ? 'bg-primary-base/10 text-primary-base' : 'bg-bg-main text-text-secondary'
                )}>
                  <Icon className="w-5 h-5" />
                </div>
                
                <div className="flex-1">
                   <h3 className={cn("text-sm font-semibold", isActive ? 'text-text-primary' : 'text-text-secondary')}>{tab.label}</h3>
                   <p className="text-xs text-text-light mt-0.5">{tab.desc}</p>
                </div>
                
                {isActive && <ChevronRight className="w-4 h-4 text-primary-base" />}
              </button>
            );
          })}
        </div>

        {/* Content Area */}
        <div className="flex-1 flex flex-col gap-8 w-full">
          {activeTab === 'policy' && (
            <>
              <Card title="Job Categories" subtitle="Manage available roles on the platform" className="border-border-divider/60">
                <div className="flex flex-col gap-6">
                  <div className="flex flex-col divide-y divide-border-divider/50 -mt-2">
                    {jobCategories.map((cat) => (
                      <div key={cat.id} className="flex items-center justify-between py-4 group">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-lg bg-bg-main flex items-center justify-center">
                            <cat.icon className="w-5 h-5 text-text-secondary" />
                          </div>
                          <div>
                            <h5 className="text-sm font-medium text-text-primary">{cat.name}</h5>
                            <div className="flex items-center gap-3 mt-1 text-xs text-text-secondary">
                               <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> KES {cat.baseRate.toLocaleString()}/day</span>
                               <span className="flex items-center gap-1 text-emerald-600"><CheckCircle2 className="w-3.5 h-3.5" /> {cat.status}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button title="Edit" variant="outline" size="sm" />
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button title="Add Category" size="md" className="self-start">
                    <Plus className="w-4 h-4 mr-1" />
                  </Button>
                </div>
              </Card>

              <Card title="System Rules" subtitle="Configure platform operational times" className="border-border-divider/60">
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="p-6 bg-bg-main rounded-lg border border-border-main flex flex-col gap-4">
                       <div className="w-10 h-10 rounded-lg bg-white border border-border-divider flex items-center justify-center text-text-secondary">
                          <Clock className="w-5 h-5" />
                       </div>
                       <div>
                          <p className="text-sm font-medium text-text-primary mb-2">Lead Time Minimum</p>
                          <div className="flex items-center gap-3">
                             <input type="number" defaultValue={24} className="h-10 w-24 px-3 bg-white border border-border-divider rounded-lg font-medium focus:border-primary-base focus:ring-1 focus:ring-primary-base outline-none" />
                             <span className="text-sm text-text-secondary">Hours</span>
                          </div>
                       </div>
                    </div>
                     <div className="p-6 bg-bg-main rounded-lg border border-border-main flex flex-col gap-4">
                       <div className="w-10 h-10 rounded-lg bg-white border border-border-divider flex items-center justify-center text-text-secondary">
                          <Users className="w-5 h-5" />
                       </div>
                       <div>
                          <p className="text-sm font-medium text-text-primary mb-2">Worker Arrival Window</p>
                          <div className="flex items-center gap-3">
                             <input type="number" defaultValue={15} className="h-10 w-24 px-3 bg-white border border-border-divider rounded-lg font-medium focus:border-primary-base focus:ring-1 focus:ring-primary-base outline-none" />
                             <span className="text-sm text-text-secondary">Minutes</span>
                          </div>
                       </div>
                    </div>
                 </div>
              </Card>
            </>
          )}

          {activeTab === 'pricing' && (
            <Card title="Platform Fees" subtitle="Manage marketplace commissions" className="border-border-divider/60">
               <div className="flex flex-col gap-10">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                     <div className="p-6 bg-bg-main rounded-lg border border-border-main flex flex-col gap-3">
                        <Activity className="w-5 h-5 text-text-secondary" />
                        <p className="text-sm font-medium text-text-secondary">Platform Commission</p>
                        <h3 className="text-2xl font-heading font-bold text-text-primary">12.5%</h3>
                     </div>
                     <div className="p-6 bg-bg-main rounded-lg border border-border-main flex flex-col gap-3">
                        <DollarSign className="w-5 h-5 text-text-secondary" />
                        <p className="text-sm font-medium text-text-secondary">Flat Match Fee</p>
                        <h3 className="text-2xl font-heading font-bold text-text-primary">KES 150</h3>
                     </div>
                     <div className="p-6 bg-bg-main rounded-lg border border-border-main flex flex-col gap-3">
                        <ShieldCheck className="text-emerald-500 w-5 h-5" />
                        <p className="text-sm font-medium text-text-secondary">Insurance Levy</p>
                        <h3 className="text-2xl font-heading font-bold text-text-primary">+2.5%</h3>
                     </div>
                  </div>

                  <div className="space-y-6">
                    <h4 className="text-sm font-semibold text-text-primary">Regional Adjustments</h4>
                    <div className="grid grid-cols-1 gap-3">
                       {[
                         { loc: 'Nairobi Metro', mod: '+15%' },
                         { loc: 'Standard Regional Bases', mod: '0%' },
                         { loc: 'Emerging Hubs', mod: '-5%' }
                       ].map((region, idx) => (
                         <div key={idx} className="flex items-center justify-between p-4 bg-bg-main border border-border-main rounded-lg">
                            <div className="flex items-center gap-4">
                               <Globe className="w-5 h-5 text-text-secondary" />
                               <span className="text-sm font-medium text-text-primary">{region.loc}</span>
                            </div>
                            <span className="text-sm font-bold text-primary-base">{region.mod}</span>
                         </div>
                       ))}
                    </div>
                  </div>
               </div>
            </Card>
          )}
          
          {activeTab === 'notifications' && (
            <Card title="System Directives" subtitle="Platform broadcast settings" className="border-border-divider/60">
              <div className="p-10 text-center text-text-secondary text-sm">
                No notification systems mapped yet.
              </div>
            </Card>
          )}

          <div className="flex items-center justify-end gap-3 pt-6 border-t border-border-divider mt-2">
             <Button title="Reset Changes" variant="ghost" className="text-text-secondary" />
             <Button title="Save Configuration" />
          </div>
        </div>
      </div>
    </div>
  );
}
