"use client";

import React, { useState, useMemo } from 'react';
import { 
  Search, 
  MapPin,
  Calendar,
  Eye,
  Plus,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Building2,
  Trash2,
  Clock,
  MessageSquareX,
  PhoneCall
} from 'lucide-react';
import { Card } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';
import { SidePanel } from '@/components/shared/SidePanel';
import { Skeleton } from '@/components/shared/Skeleton';
import { useCustomers } from '@/hooks/useAdminData';
import { User as UserType } from '@/types';
import { cn } from '@/lib/utils';

type FilterTab = 'All' | 'PENDING' | 'APPROVED' | 'REJECTED';

export default function CustomersPage() {
  const { customers, loading, verifyCustomer, deleteCustomer } = useCustomers();
  
  const [selectedCustomer, setSelectedCustomer] = useState<UserType | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<FilterTab>('PENDING');

  const [approveModalData, setApproveModalData] = useState<UserType | null>(null);
  const [rejectModalData, setRejectModalData] = useState<UserType | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const handleViewDetails = (customer: UserType) => {
    setSelectedCustomer(customer);
    setIsPanelOpen(true);
  };

  const getProfileCompletion = (c: UserType) => {
    const fields = [c.name, c.phone, c.city, c.skills?.length ? true : null, c.profileImage];
    const filled = fields.filter(Boolean).length;
    return Math.round((filled / fields.length) * 100);
  };

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      if (activeTab !== 'All') {
        const status = c.verificationStatus || (c.isVerified ? 'APPROVED' : 'PENDING');
        if (status !== activeTab) return false;
      }
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          c.name?.toLowerCase().includes(q) || 
          c.phone.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [customers, activeTab, searchQuery]);

  const onApprove = async () => {
    if (!approveModalData) return;
    try {
      setIsVerifying(true);
      await verifyCustomer(approveModalData.id, 'APPROVED');
      setApproveModalData(null);
      if (selectedCustomer?.id === approveModalData.id) setSelectedCustomer(prev => prev ? { ...prev, verificationStatus: 'APPROVED', isVerified: true } : null);
    } catch (e) {
      console.error(e);
      alert("Failed to approve customer");
    } finally {
      setIsVerifying(false);
    }
  };

  const onReject = async () => {
    if (!rejectModalData) return;
    if (!rejectionReason.trim()) {
      alert("Reason is required to reject a customer.");
      return;
    }
    try {
      setIsVerifying(true);
      await verifyCustomer(rejectModalData.id, 'REJECTED', rejectionReason);
      setRejectModalData(null);
      setRejectionReason('');
      if (selectedCustomer?.id === rejectModalData.id) setSelectedCustomer(prev => prev ? { ...prev, verificationStatus: 'REJECTED', isVerified: false, verificationReason: rejectionReason } : null);
    } catch (e) {
      console.error(e);
      alert("Failed to reject customer");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-20 animate-in-up">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
           <h1 className="text-2xl font-heading font-bold text-text-primary">Customers</h1>
           <p className="text-sm text-text-secondary mt-1">Manage and verify registered corporate partners.</p>
        </div>
        <Button title="Add Customer" size="md">
           <Plus className="w-4 h-4 mr-1" />
        </Button>
      </div>

      <Card noPadding className="overflow-visible border-border-divider/60">
        {/* Filters/Tabs */}
        <div className="p-6 border-b border-border-divider/50 bg-bg-main/30 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex gap-1 p-1 bg-white rounded-lg border border-border-divider w-full md:w-auto overflow-x-auto scrollbar-hide">
            {(['All', 'PENDING', 'APPROVED', 'REJECTED'] as FilterTab[]).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap",
                  activeTab === tab 
                    ? "bg-bg-main text-text-primary shadow-sm" 
                    : "text-text-secondary hover:text-text-primary hover:bg-bg-main/50"
                )}
              >
                {tab.charAt(0) + tab.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
          
          <div className="relative group w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light group-focus-within:text-primary-base transition-colors" />
            <input 
              type="text" 
              placeholder="Search by name, phone or ID..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full bg-white border border-border-main pl-9 pr-4 rounded-lg text-sm text-text-primary placeholder:text-text-light transition-all focus:border-primary-base focus:ring-1 focus:ring-primary-base shadow-sm outline-none"
            />
          </div>
        </div>

        {/* Table UI */}
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-bg-main/30 border-b border-border-divider/50">
                <th className="px-6 py-4 text-xs font-semibold text-text-secondary uppercase tracking-wider">Customer</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-secondary uppercase tracking-wider">Contact</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-secondary uppercase tracking-wider">Joined Date</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-secondary uppercase tracking-wider">Profile</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-secondary uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-secondary uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-divider/50">
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-6 py-6"><Skeleton className="h-10 w-full rounded-lg" /></td>
                  </tr>
                ))
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-text-secondary text-sm">No customers found.</td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => {
                  const status = customer.verificationStatus || (customer.isVerified ? 'APPROVED' : 'PENDING');
                  const completion = getProfileCompletion(customer);
                  return (
                    <tr key={customer.id} className="group hover:bg-bg-main/50 transition-colors">
                      {/* Entity */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-bg-main border border-border-main flex items-center justify-center overflow-hidden shrink-0">
                            {customer.profileImage ? (
                              <img src={customer.profileImage} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <Building2 className="w-4 h-4 text-text-light" />
                            )}
                          </div>
                          <div className="flex flex-col">
                             <span className="text-sm font-medium text-text-primary">{customer.name || 'Anonymous User'}</span>
                             <span className="text-xs text-text-secondary">{customer.city || 'No Location'}</span>
                          </div>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-sm text-text-secondary">
                           <PhoneCall className="w-3.5 h-3.5" />
                           {customer.phone}
                        </div>
                      </td>

                      {/* Date */}
                      <td className="px-6 py-4">
                         <div className="flex items-center gap-1.5 text-sm text-text-secondary">
                            <Clock className="w-3.5 h-3.5" />
                            {new Date(customer.createdAt).toLocaleDateString()}
                         </div>
                      </td>

                      {/* Profile Percent */}
                      <td className="px-6 py-4">
                         <div className="flex items-center gap-2">
                           <div className="w-full bg-border-main rounded-full h-1.5 max-w-[60px]">
                             <div className="bg-primary-base h-1.5 rounded-full" style={{ width: `${completion}%` }} />
                           </div>
                           <span className="text-xs font-medium text-text-primary">{completion}%</span>
                         </div>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <div className={cn(
                          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold",
                          status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700' :
                          status === 'REJECTED' ? 'bg-red-50 text-red-700' :
                          'bg-amber-50 text-amber-700'
                        )}>
                          {status === 'APPROVED' && <CheckCircle2 className="w-3.5 h-3.5" />}
                          {status === 'REJECTED' && <XCircle className="w-3.5 h-3.5" />}
                          {status === 'PENDING' && <Clock className="w-3.5 h-3.5" />}
                          {status.charAt(0) + status.slice(1).toLowerCase()}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                         <div className="flex items-center justify-end gap-1">
                            <button 
                              onClick={() => handleViewDetails(customer)} title="View Details"
                              className="w-8 h-8 flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-bg-main rounded-md transition-colors"
                            ><Eye className="w-4 h-4" /></button>
                            {status !== 'APPROVED' && (
                              <button 
                                onClick={() => setApproveModalData(customer)} title="Approve"
                                className="w-8 h-8 flex items-center justify-center text-text-secondary hover:text-emerald-600 hover:bg-emerald-50 rounded-md transition-colors"
                              ><ShieldCheck className="w-4 h-4" /></button>
                            )}
                            {status !== 'REJECTED' && (
                              <button 
                                onClick={() => setRejectModalData(customer)} title="Reject"
                                className="w-8 h-8 flex items-center justify-center text-text-secondary hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                              ><ShieldAlert className="w-4 h-4" /></button>
                            )}
                         </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Flagship Audit SidePanel (View Details) */}
      <SidePanel 
        isOpen={isPanelOpen} 
        onClose={() => setIsPanelOpen(false)}
        title="Customer Details"
      >
        {selectedCustomer && (
          <div className="flex flex-col h-full bg-white">
            <div className="p-6 flex flex-col gap-8">
              
              {/* Profile Header */}
              <div className="flex flex-col items-center text-center gap-4">
                 <div className="w-24 h-24 rounded-full bg-bg-main flex items-center justify-center overflow-hidden border border-border-main">
                    {selectedCustomer.profileImage ? (
                      <img src={selectedCustomer.profileImage} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <Building2 className="w-10 h-10 text-text-light" />
                    )}
                 </div>

                 <div className="flex flex-col gap-1 items-center">
                    <h2 className="text-xl font-heading font-bold text-text-primary">{selectedCustomer.name || 'Anonymous User'}</h2>
                    <p className="text-sm text-text-secondary">{selectedCustomer.phone}</p>
                    <div className="mt-2">
                       <span className={cn(
                          "px-2.5 py-1 rounded-md text-xs font-semibold",
                          (selectedCustomer.verificationStatus || (selectedCustomer.isVerified ? 'APPROVED' : 'PENDING')) === 'APPROVED' ? 'bg-emerald-50 text-emerald-700' :
                          (selectedCustomer.verificationStatus || (selectedCustomer.isVerified ? 'APPROVED' : 'PENDING')) === 'REJECTED' ? 'bg-red-50 text-red-700' :
                          'bg-amber-50 text-amber-700'
                       )}>
                         {selectedCustomer.verificationStatus || (selectedCustomer.isVerified ? 'APPROVED' : 'PENDING')}
                       </span>
                    </div>
                 </div>
              </div>

              {/* Data Grid Overlay */}
              <div className="grid grid-cols-2 gap-4">
                 <div className="p-4 rounded-lg bg-bg-main border border-border-divider/50 text-center">
                    <p className="text-xs text-text-secondary mb-1">Joined</p>
                    <div className="flex items-center justify-center gap-1.5">
                       <Calendar className="w-4 h-4 text-primary-base" />
                       <span className="text-sm font-semibold">{new Date(selectedCustomer.createdAt).toLocaleDateString()}</span>
                    </div>
                 </div>
                 <div className="p-4 rounded-lg bg-bg-main border border-border-divider/50 text-center">
                    <p className="text-xs text-text-secondary mb-1">Verified</p>
                    <div className="flex items-center justify-center gap-1.5">
                       <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                       <span className="text-sm font-semibold text-text-primary">
                         {selectedCustomer.verifiedAt ? new Date(selectedCustomer.verifiedAt).toLocaleDateString() : 'Pending'}
                       </span>
                    </div>
                 </div>
              </div>

              {selectedCustomer.verificationReason && (selectedCustomer.verificationStatus === 'REJECTED') && (
                <div className="p-4 bg-red-50 border border-red-100 rounded-lg">
                   <div className="flex items-center gap-2 mb-2">
                      <MessageSquareX className="w-4 h-4 text-status-error" />
                      <p className="text-xs font-semibold text-status-error">Rejection Reason</p>
                   </div>
                   <p className="text-sm text-red-900">{selectedCustomer.verificationReason}</p>
                </div>
              )}

              {/* Protocol Actions inside panel */}
              <div className="mt-auto space-y-3 pt-6 border-t border-border-divider">
                {(selectedCustomer.verificationStatus || (selectedCustomer.isVerified ? 'APPROVED' : 'PENDING')) !== 'APPROVED' && (
                  <Button 
                    title="Approve Customer" 
                    className="w-full bg-emerald-600 hover:bg-emerald-700"
                    onClick={() => {
                       setIsPanelOpen(false);
                       setApproveModalData(selectedCustomer);
                    }}
                  >
                    <ShieldCheck className="w-4 h-4" />
                  </Button>
                )}
                
                {(selectedCustomer.verificationStatus || (selectedCustomer.isVerified ? 'APPROVED' : 'PENDING')) !== 'REJECTED' && (
                  <Button 
                    title="Reject Customer" 
                    variant="outline" 
                    className="w-full text-status-error border-red-200 hover:bg-red-50 hover:border-red-300"
                    onClick={() => {
                       setIsPanelOpen(false);
                       setRejectModalData(selectedCustomer);
                    }}
                  >
                    <ShieldAlert className="w-4 h-4" />
                  </Button>
                )}

                 <Button 
                    title="Delete Customer" 
                    variant="ghost" 
                    className="w-full text-text-secondary hover:text-status-error hover:bg-red-50 mt-2"
                    onClick={async () => {
                       if(confirm("Are you sure you want to delete this customer?")) {
                          await deleteCustomer(selectedCustomer.id);
                          setIsPanelOpen(false);
                       }
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
              </div>

            </div>
          </div>
        )}
      </SidePanel>

      {/* APPROVE MODAL */}
      {approveModalData && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
           {/* Backdrop */}
           <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => !isVerifying && setApproveModalData(null)} />
           <div className="relative bg-white rounded-xl p-6 max-w-sm w-full shadow-xl animate-in fade-in zoom-in-95 duration-200 border border-border-divider">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-4">
                 <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-heading font-semibold text-text-primary mb-2">Approve Customer</h3>
              <p className="text-sm text-text-secondary mb-6">
                Are you sure you want to approve <strong>{approveModalData.name || approveModalData.phone}</strong>?
              </p>
              <div className="flex gap-3 justify-end">
                 <Button title="Cancel" variant="ghost" onClick={() => setApproveModalData(null)} disabled={isVerifying} />
                 <Button 
                   title={isVerifying ? "Processing..." : "Approve"} 
                   className="bg-emerald-600 hover:bg-emerald-700 text-white" 
                   onClick={onApprove} 
                   disabled={isVerifying} 
                 />
              </div>
           </div>
        </div>
      )}

      {/* REJECT MODAL */}
      {rejectModalData && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => !isVerifying && setRejectModalData(null)} />
           <div className="relative bg-white rounded-xl p-6 max-w-md w-full shadow-xl animate-in fade-in zoom-in-95 duration-200 border border-border-divider">
              <div className="w-12 h-12 bg-red-50 text-status-error rounded-full flex items-center justify-center mb-4">
                 <ShieldAlert className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-heading font-semibold text-text-primary mb-2">Reject Customer</h3>
              <p className="text-sm text-text-secondary mb-4">
                Please provide a reason for rejecting <strong>{rejectModalData.name || rejectModalData.phone}</strong>.
              </p>
              <textarea 
                className="w-full h-24 p-3 bg-white border border-border-main rounded-lg resize-none focus:outline-none focus:border-red-400 focus:ring-1 focus:ring-red-400 transition-all text-sm mb-6 placeholder-text-light"
                placeholder="Reason for rejection..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                disabled={isVerifying}
              />
              <div className="flex gap-3 justify-end">
                 <Button title="Cancel" variant="ghost" onClick={() => setRejectModalData(null)} disabled={isVerifying} />
                 <Button 
                   title={isVerifying ? "Processing..." : "Reject"} 
                   variant="danger"
                   onClick={onReject} 
                   disabled={isVerifying} 
                 />
              </div>
           </div>
        </div>
      )}

    </div>
  );
}
