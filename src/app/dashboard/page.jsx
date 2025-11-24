'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import Link from 'next/link';
import { Plus, LogOut, Ticket, Loader2, Search, Clock, CheckCircle, AlertCircle } from 'lucide-react';

export default function UserDashboard() {
    const router = useRouter();
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);

    useEffect(() => {
        const checkSession = async () => {
            // 1. Check if user is logged in
            const { data: { session } } = await supabase.auth.getSession();

            if (!session) {
                router.push('/login'); // Redirect if not logged in
                return;
            }
            setUser(session.user);

            // 2. Fetch User's Tickets
            const { data, error } = await supabase
                .from('tickets')
                .select('*')
                .eq('created_by', session.user.id) // ONLY fetch tickets made by this user
                .order('created_at', { ascending: false });

            if (data) setTickets(data);
            setLoading(false);
        };

        checkSession();
    }, [router]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/');
    };

    // Helper for Status Colors
    const getStatusColor = (status) => {
        switch (status) {
            case 'NEW': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'IN_PROGRESS': return 'bg-purple-100 text-purple-700 border-purple-200';
            case 'RESOLVED': return 'bg-green-100 text-green-700 border-green-200';
            case 'PENDING_ACCEPTANCE': return 'bg-amber-100 text-amber-700 border-amber-200';
            default: return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50">

            {/* --- Navbar --- */}
            <nav className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <div className="bg-indigo-600 p-1.5 rounded-lg">
                        <Ticket className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-bold text-slate-800 text-lg">My Helpdesk</span>
                </div>

                <div className="flex items-center gap-4">
                    <span className="text-sm text-slate-500 hidden sm:block">
                        {user?.email}
                    </span>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-red-600 transition-colors"
                    >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                    </button>
                </div>
            </nav>

            {/* --- Main Content --- */}
            <main className="max-w-5xl mx-auto p-6">

                {/* Header Section */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">My Tickets</h1>
                        <p className="text-slate-500 mt-1">Track the status of your reported issues.</p>
                    </div>
                    <Link href="/tickets/new" className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-medium shadow-sm transition-all hover:shadow-md">
                        <Plus className="w-5 h-5" />
                        Raise New Ticket
                    </Link>
                </div>

                {/* Empty State */}
                {tickets.length === 0 ? (
                    <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Search className="w-8 h-8 text-slate-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900">No tickets found</h3>
                        <p className="text-slate-500 mb-6">You haven't reported any issues yet.</p>
                        <Link href="/tickets/new" className="text-indigo-600 font-medium hover:underline">
                            Create your first ticket &rarr;
                        </Link>
                    </div>
                ) : (
                    /* Ticket List */
                    <div className="grid gap-4">
                        {tickets.map((ticket) => (
                            <div key={ticket.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex justify-between items-start mb-3">
                                    <div className="flex items-center gap-3">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(ticket.status)}`}>
                                            {ticket.status.replace('_', ' ')}
                                        </span>
                                        <span className="text-xs text-slate-400 font-mono">#{ticket.id.slice(0, 8)}</span>
                                    </div>
                                    <span className="text-xs text-slate-400 flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {new Date(ticket.created_at).toLocaleDateString()}
                                    </span>
                                </div>

                                <h3 className="text-lg font-semibold text-slate-900 mb-1">{ticket.title}</h3>
                                <p className="text-slate-600 text-sm line-clamp-2">{ticket.description}</p>

                                <div className="mt-4 pt-4 border-t border-slate-50 flex justify-between items-center text-sm">
                                    <div className="flex items-center gap-2 text-slate-500">
                                        <span className="font-medium">Priority:</span>
                                        <span className={`
                      ${ticket.priority === 'CRITICAL' ? 'text-red-600 font-bold' : ''}
                      ${ticket.priority === 'HIGH' ? 'text-orange-600 font-semibold' : ''}
                      ${ticket.priority === 'MEDIUM' ? 'text-blue-600' : ''}
                      ${ticket.priority === 'LOW' ? 'text-slate-600' : ''}
                    `}>
                                            {ticket.priority}
                                        </span>
                                    </div>
                                    <Link href={`/tickets/${ticket.id}`} className="text-indigo-600 font-medium hover:text-indigo-700">
                                        View Details &rarr;
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}