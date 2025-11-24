'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import Link from 'next/link';
import { 
  Users, AlertTriangle, Activity, Shield, 
  CheckCircle, Clock, XCircle, BarChart3, Loader2 
} from 'lucide-react';

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  
  // Data State
  const [stats, setStats] = useState({ active: 0, critical: 0, modsOnline: 0 });
  const [moderators, setModerators] = useState([]);
  const [triageTickets, setTriageTickets] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      // 1. Auth Check (Must be Admin)
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
        return;
      }

      // Check Role
      const { data: userProfile } = await supabase
        .from('users')
        .select('role')
        .eq('id', session.user.id)
        .single();

      if (userProfile?.role !== 'ADMIN') {
        alert("Unauthorized access.");
        router.push('/dashboard');
        return;
      }

      // 2. Fetch System Stats (Parallel Requests for speed)
      const [
        { count: activeCount }, 
        { count: criticalCount },
        { data: modsData },
        { data: triageData }
      ] = await Promise.all([
        // Count Active Tickets
        supabase.from('tickets').select('*', { count: 'exact', head: true }).in('status', ['NEW', 'IN_PROGRESS']),
        // Count Critical Tickets
        supabase.from('tickets').select('*', { count: 'exact', head: true }).eq('priority', 'CRITICAL'),
        // Get Moderators with User Names
        supabase.from('moderators').select('*, users(name, email)'),
        // Get Stuck Tickets
        supabase.from('tickets').select('*').eq('status', 'NEEDS_TRIAGE')
      ]);

      setStats({
        active: activeCount || 0,
        critical: criticalCount || 0,
        modsOnline: modsData?.filter(m => m.status !== 'OFF_DUTY').length || 0
      });
      
      setModerators(modsData || []);
      setTriageTickets(triageData || []);
      setLoading(false);
    };

    fetchData();
  }, [router]);

  // Helper to force-assign a ticket (Manual Override)
  const handleManualAssign = async (ticketId) => {
    const modId = prompt("Enter the UUID of the Moderator to assign:");
    if (!modId) return;

    const { error } = await supabase
      .from('tickets')
      .update({ status: 'PENDING_ACCEPTANCE', assigned_to: modId })
      .eq('id', ticketId);

    if (!error) {
      alert("Ticket manually assigned.");
      // Refresh list
      setTriageTickets(triageTickets.filter(t => t.id !== ticketId));
    } else {
      alert("Error: " + error.message);
    }
  };

  if (loading) return <div className="p-10 text-center flex justify-center"><Loader2 className="animate-spin text-indigo-600" /></div>;

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Shield className="w-6 h-6 text-red-600" />
            System Command Center
          </h1>
          <p className="text-slate-500">Real-time oversight of helpdesk operations.</p>
        </div>
        <div className="text-sm text-slate-400 bg-white px-3 py-1 rounded border border-slate-200">
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>

      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* --- 1. Key Metrics Cards --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
              <Activity className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Active Ticket Load</p>
              <h3 className="text-3xl font-bold text-slate-900">{stats.active}</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="p-3 bg-red-100 text-red-600 rounded-lg">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Critical Issues</p>
              <h3 className="text-3xl font-bold text-slate-900">{stats.critical}</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="p-3 bg-green-100 text-green-600 rounded-lg">
              <Users className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Moderators Online</p>
              <h3 className="text-3xl font-bold text-slate-900">{stats.modsOnline} / {moderators.length}</h3>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* --- 2. Triage Box (Left Column) --- */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                Needs Triage (Stuck Tickets)
              </h3>
              <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2 py-1 rounded-full">
                {triageTickets.length} Pending
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {triageTickets.length === 0 ? (
                <div className="p-8 text-center text-slate-500">
                  <CheckCircle className="w-10 h-10 mx-auto mb-2 text-green-400" />
                  <p>All tickets are routed correctly.</p>
                </div>
              ) : (
                triageTickets.map(ticket => (
                  <div key={ticket.id} className="p-4 hover:bg-slate-50 transition flex justify-between items-center">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-red-600 border border-red-200 bg-red-50 px-2 rounded">
                          {ticket.priority}
                        </span>
                        <span className="text-sm font-semibold text-slate-900">{ticket.title}</span>
                      </div>
                      <p className="text-xs text-slate-500 line-clamp-1">{ticket.description}</p>
                    </div>
                    <button 
                      onClick={() => handleManualAssign(ticket.id)}
                      className="ml-4 text-xs bg-indigo-50 text-indigo-700 font-bold px-3 py-2 rounded-lg hover:bg-indigo-100"
                    >
                      Force Assign
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* --- 3. Moderator Status Board (Right Column) --- */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-slate-500" />
                Team Status
              </h3>
            </div>
            
            <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
              {moderators.map(mod => (
                <div key={mod.id} className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full 
                      ${mod.status === 'AVAILABLE' ? 'bg-green-500' : 
                        mod.status === 'BUSY' ? 'bg-amber-500' : 'bg-slate-300'}`} 
                    />
                    <div>
                      <p className="text-sm font-bold text-slate-800">{mod.users?.name || 'Unknown'}</p>
                      <p className="text-xs text-slate-400 uppercase font-mono">{mod.status}</p>
                    </div>
                  </div>
                  
                  {/* Burnout Indicator */}
                  <div className="text-right">
                    <div className="text-xs text-slate-400">Burnout Score</div>
                    <div className={`font-bold ${mod.burnout_score > 5 ? 'text-red-600' : 'text-green-600'}`}>
                      {mod.burnout_score} / 10
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}