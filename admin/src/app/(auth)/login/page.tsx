"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Briefcase, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  AlertCircle,
  Zap,
  Globe,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { Input } from '@/components/shared/Input';
import { Button } from '@/components/shared/Button';
import { cn } from '@/lib/utils';

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const validateForm = () => {
    if (!email.includes('@')) return "Invalid administrative credential format.";
    if (password.length < 6) return "Security protocol requires 6+ characters.";
    return null;
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);
    
    setTimeout(() => {
      if (email === 'admin@marketplace.com' && password === 'admin123') {
        setIsLoading(false);
        router.push('/dashboard');
      } else {
        setIsLoading(false);
        setError("Nexus Access Denied. Verify high-level credentials.");
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white selection:bg-red-500/10 selection:text-red-500 overflow-hidden">
      {/* Dynamic Visual Anchor */}
      <div className="hidden lg:flex relative bg-slate-900 items-center justify-center p-24 overflow-hidden">
        {/* Animated Background Orbs */}
        <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-red-600/10 rounded-full blur-[150px] -mr-64 -mt-64 animate-pulse" />
        <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-red-950/20 rounded-full blur-[120px] -ml-40 -mb-40" />
        
        <div className="relative z-10 w-full max-w-xl animate-in-up">
          <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl mb-12 shadow-2xl">
             <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-lg flex items-center justify-center shadow-lg shadow-red-500/40">
                <Briefcase className="text-white w-6 h-6" />
             </div>
             <span className="text-[10px] font-black text-white uppercase tracking-[0.25em]">Strategic Platform Node</span>
          </div>

          <h1 className="text-7xl font-display font-black text-white leading-[0.9] uppercase tracking-tighter mb-10 group cursor-default">
            MARKETPLACE <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-rose-400 to-red-600">COMMAND</span> <br />
            <span className="inline-flex items-center gap-4 transition-all hover:translate-x-4 duration-700">
               CENTER <ArrowRight className="w-14 h-14 text-white/20" />
            </span>
          </h1>

          <p className="text-slate-400 text-xl font-bold leading-relaxed mb-16 max-w-lg">
            Coordinate global labor flux, govern institutional partnerships, and orchestrate the platform nexus with high-fidelity control.
          </p>
          
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white/[0.03] border border-white/10 p-8 rounded-[2.5rem] backdrop-blur-md hover:bg-white/[0.06] transition-all group active:scale-95 duration-500">
              <div className="w-12 h-12 bg-red-500/10 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-6 transition-transform">
                 <ShieldCheck className="text-red-500 w-6 h-6 " />
              </div>
              <h4 className="text-white font-display font-black text-xs uppercase tracking-widest">Enterprise Shield</h4>
              <p className="text-slate-500 text-[10px] uppercase font-black mt-2 tracking-widest leading-none">Status: ACTIVE_ENFORCEMENT</p>
            </div>
            <div className="bg-white/[0.03] border border-white/10 p-8 rounded-[2.5rem] backdrop-blur-md hover:bg-white/[0.06] transition-all group active:scale-95 duration-500">
              <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:-rotate-6 transition-transform">
                 <Zap className="text-amber-500 fill-amber-500 w-6 h-6" />
              </div>
              <h4 className="text-white font-display font-black text-xs uppercase tracking-widest">Quantum Auth</h4>
              <p className="text-slate-500 text-[10px] uppercase font-black mt-2 tracking-widest leading-none">Protocols: v4.2.0_SECURE</p>
            </div>
          </div>
        </div>

        {/* Dynamic Scan Line Effect */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/[0.02] to-transparent h-40 w-full animate-scan top-0 pointer-events-none" />
      </div>

      {/* Flagship Authentication Interface */}
      <div className="flex items-center justify-center p-12 md:p-24 relative">
        <div className="absolute top-10 right-10 flex items-center gap-4 text-slate-100 pointer-events-none select-none">
           <Globe className="w-40 h-40" />
        </div>

        <div className="w-full max-w-md relative z-10 animate-in-up" style={{ animationDelay: '150ms' }}>
          <div className="lg:hidden flex items-center gap-4 mb-16">
            <div className="w-14 h-14 bg-gradient-to-br from-red-600 to-red-500 rounded-xl flex items-center justify-center shadow-xl shadow-red-500/20 shrink-0">
              <Briefcase className="text-white w-8 h-8" />
            </div>
            <div className="flex flex-col">
               <span className="text-2xl font-display font-black text-slate-900 tracking-tighter uppercase leading-none">WAR<span className="text-red-500">CAT</span></span>
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Platform Admin</span>
            </div>
          </div>

          <div className="mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-500/5 rounded-full border border-red-500/10 text-red-500 text-[9px] font-black uppercase tracking-[0.2em] mb-4">
               Secure Nexus Access
            </div>
            <h2 className="text-5xl font-display font-black text-slate-900 uppercase tracking-tighter leading-none mb-3 italic">Internal Portal</h2>
            <p className="text-slate-400 font-bold text-sm leading-relaxed max-w-xs">Initialize administrative session with your primary credentials.</p>
          </div>

          {error && (
            <div className="mb-8 p-6 bg-red-50 border border-red-100 rounded-xl flex items-start gap-4 animate-in-up">
              <div className="w-10 h-10 bg-white rounded-lg shadow-sm flex items-center justify-center shrink-0">
                 <AlertCircle className="w-6 h-6 text-red-500" />
              </div>
              <div className="flex flex-col gap-1">
                 <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mt-1">Nexus Error Event</p>
                 <p className="text-xs font-bold text-slate-900 tracking-tight leading-relaxed">{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2 group">
               <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Credential ID</label>
                  <Sparkles className="w-3 h-3 text-red-500 opacity-0 group-focus-within:opacity-100 transition-opacity" />
               </div>
               <div className="relative">
                  <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-red-500 transition-colors" />
                  <input 
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ADMIN_NODE_01@WARCAT.COM"
                    className="h-16 w-full bg-slate-50 border border-transparent px-16 rounded-[1.5rem] text-sm font-black tracking-tight transition-all outline-none focus:bg-white focus:border-red-500/30 focus:ring-4 focus:ring-red-500/5 placeholder:text-slate-200 placeholder:uppercase"
                  />
               </div>
            </div>
            
            <div className="space-y-2 group">
               <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Access Protocol</label>
                  <Lock className="w-3 h-3 text-red-500 opacity-0 group-focus-within:opacity-100 transition-opacity" />
               </div>
               <div className="relative">
                  <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-red-500 transition-colors" />
                  <input 
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="h-16 w-full bg-slate-50 border border-transparent px-16 rounded-[1.5rem] text-sm font-black tracking-tight transition-all outline-none focus:bg-white focus:border-red-500/30 focus:ring-4 focus:ring-red-500/5 placeholder:text-slate-200"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-6 top-1/2 -translate-y-1/2 p-2 text-slate-300 hover:text-slate-900 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
               </div>
            </div>

            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-[0.15em] pt-4">
              <label className="flex items-center gap-3 cursor-pointer group select-none">
                <input type="checkbox" className="w-5 h-5 rounded-lg border-slate-200 text-red-500 focus:ring-red-500 transition-all cursor-pointer" />
                <span className="text-slate-400 group-hover:text-slate-900 transition-colors">Maintain Session</span>
              </label>
              <a href="#" className="text-red-500 hover:text-red-600 transition-colors underline decoration-red-200 underline-offset-4">Emergency Reset?</a>
            </div>

            <Button 
              title="Initialize Session Nexus"
              variant="primary"
              size="xl"
              className="w-full mt-6 shadow-2xl shadow-red-500/30 group relative overflow-hidden"
              loading={isLoading}
              type="submit"
            >
               <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 skew-x-[20deg]" />
            </Button>
          </form>

          <div className="mt-16 flex flex-col items-center gap-4 text-center">
             <div className="h-px w-20 bg-slate-100" />
             <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] leading-relaxed max-w-xs">
                Restricted Access Portal. All operational events are logged via warcat security nexus.
             </p>
          </div>
        </div>
      </div>
      
      <style jsx global>{`
        @keyframes scan {
          from { transform: translateY(-100%); }
          to { transform: translateY(500%); }
        }
        .animate-scan {
          animation: scan 12s linear infinite;
        }
        @keyframes shadow-pulse {
           0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
           70% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
           100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
        }
        .shadow-pulse {
           animation: shadow-pulse 2s infinite;
        }
      `}</style>
    </div>
  );
}
