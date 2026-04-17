"use client";

import React, { useState, useMemo } from 'react';
import { 
  Building2, 
  MapPin, 
  Search, 
  Eye, 
  Star,
  CheckCircle2,
  AlertCircle,
  Plus,
  Users,
  XCircle
} from 'lucide-react';
import { Card } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';
import { SidePanel } from '@/components/shared/SidePanel';
import { Skeleton } from '@/components/shared/Skeleton';
import { useHotels } from '@/hooks/useAdminData';
import { User as HotelType } from '@/types';
import { cn } from '@/lib/utils';

export default function HotelsPage() {
  const { hotels, loading, approveHotel, suspendHotel } = useHotels();
  const [selectedHotel, setSelectedHotel] = useState<HotelType | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleViewDetails = (hotel: HotelType) => {
    setSelectedHotel(hotel);
    setIsPanelOpen(true);
  };

  const getStatusColor = (status?: string) => {
    switch ((status || '').toLowerCase()) {
      case 'active':
      case 'verified':
      case 'approved':
        return 'text-emerald-700 bg-emerald-50';
      case 'pending':
        return 'text-amber-700 bg-amber-50';
      case 'suspended':
        return 'text-red-700 bg-red-50';
      default:
        return 'text-slate-700 bg-slate-50';
    }
  };

  const filteredHotels = useMemo(() => {
    if (!searchQuery) return hotels;
    const q = searchQuery.toLowerCase();
    return hotels.filter(h => 
      h.name?.toLowerCase().includes(q) || 
      h.city?.toLowerCase().includes(q)
    );
  }, [hotels, searchQuery]);

  return (
    <div className="flex flex-col gap-6 pb-20 animate-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
           <h1 className="text-2xl font-heading font-bold text-text-primary">Hotels</h1>
           <p className="text-sm text-text-secondary mt-1">Manage partner hotels and properties.</p>
        </div>
        <Button title="Add Hotel" size="md">
           <Plus className="w-4 h-4 mr-1" />
        </Button>
      </div>

      <Card noPadding className="border-border-divider/60 overflow-visible">
        {/* Table Header / Filters */}
        <div className="p-6 border-b border-border-divider/50 bg-bg-main/30 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative group w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light group-focus-within:text-primary-base transition-colors" />
            <input 
              type="text" 
              placeholder="Search properties..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full bg-white border border-border-main pl-9 pr-4 rounded-lg text-sm transition-all focus:border-primary-base shadow-sm outline-none placeholder:text-text-light"
            />
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <p className="text-sm font-medium text-text-secondary whitespace-nowrap">
               Showing <span className="text-text-primary">{filteredHotels.length}</span> properties
            </p>
          </div>
        </div>

        {/* Scalable Table */}
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-bg-main/30 border-b border-border-divider/50">
                <th className="px-6 py-4 text-xs font-semibold text-text-secondary uppercase tracking-wider">Property</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-secondary uppercase tracking-wider">Location</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-secondary uppercase tracking-wider">Usage Stats</th>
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
              ) : filteredHotels.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-text-secondary text-sm">No partner properties found.</td>
                </tr>
              ) : (
                filteredHotels.map((hotel) => (
                  <tr key={hotel.id} className="group hover:bg-bg-main/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-bg-main border border-border-main flex items-center justify-center overflow-hidden shrink-0">
                           {hotel.profileImage ? (
                             <img src={hotel.profileImage} alt="" className="w-full h-full object-cover" />
                           ) : (
                             <Building2 className="w-4 h-4 text-text-light" />
                           )}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-text-primary">{hotel.name || 'Unnamed Property'}</span>
                          <span className="text-xs text-text-secondary">ID: {hotel.id.split('-')[0]}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-sm text-text-secondary">
                         <MapPin className="w-3.5 h-3.5 text-text-light" />
                         {hotel.city || 'No Location'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                       <div className="flex flex-col">
                          <div className="flex items-center gap-1.5 text-sm">
                             <Users className="w-3.5 h-3.5 text-text-light" />
                             <span className="font-medium text-text-primary">{hotel._count?.jobs || 0}</span>
                             <span className="text-text-secondary"> workers</span>
                          </div>
                       </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold",
                        getStatusColor(hotel.kycStatus)
                      )}>
                        {hotel.kycStatus === 'Verified' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                        {hotel.kycStatus || 'Unknown'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                       <button 
                         onClick={() => handleViewDetails(hotel)}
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

      <SidePanel 
        isOpen={isPanelOpen} 
        onClose={() => setIsPanelOpen(false)}
        title="Property Details"
      >
        {selectedHotel && (
          <div className="flex flex-col h-full bg-white">
            <div className="p-6 flex flex-col gap-6 overflow-y-auto scrollbar-hide">
              <div className="flex flex-col items-center text-center gap-4">
                 <div className="relative">
                    <div className="w-24 h-24 rounded-full bg-bg-main border border-border-main flex items-center justify-center overflow-hidden">
                       {selectedHotel.profileImage ? (
                         <img src={selectedHotel.profileImage} alt="" className="w-full h-full object-cover" />
                       ) : (
                         <Building2 className="w-10 h-10 text-text-light" />
                       )}
                    </div>
                 </div>

                 <div className="flex flex-col gap-1 items-center">
                    <h2 className="text-xl font-heading font-bold text-text-primary">{selectedHotel.name || 'Unnamed Property'}</h2>
                    <div className="flex items-center justify-center gap-2 text-sm text-text-secondary">
                       <span>{selectedHotel.city || 'No Location'}</span>
                       <span className="w-1 h-1 rounded-full bg-border-main" />
                       <span>ID: {selectedHotel.id.split('-')[0]}</span>
                    </div>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="p-4 rounded-lg bg-bg-main border border-border-divider/50 text-center">
                    <p className="text-xs text-text-secondary mb-1">Total Workers</p>
                    <div className="flex items-center justify-center gap-1">
                       <Users className="w-4 h-4 text-primary-base" />
                       <span className="text-sm font-semibold">{selectedHotel._count?.jobs || 0}</span>
                    </div>
                 </div>
                 <div className="p-4 rounded-lg bg-bg-main border border-border-divider/50 text-center">
                    <p className="text-xs text-text-secondary mb-1">Partner Rating</p>
                    <div className="flex items-center justify-center gap-1.5">
                       <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                       <span className="text-sm font-semibold">4.8</span>
                    </div>
                 </div>
              </div>

              <div className="mt-auto space-y-3 pt-6 border-t border-border-divider">
                {selectedHotel.kycStatus !== 'Verified' && (
                  <Button 
                    title="Verify Property" 
                    className="w-full bg-emerald-600 hover:bg-emerald-700" 
                    onClick={async () => {
                      await approveHotel(selectedHotel.id);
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
                       await suspendHotel(selectedHotel.id);
                       setIsPanelOpen(false);
                     }}
                   >
                     <XCircle className="w-4 h-4" />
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
