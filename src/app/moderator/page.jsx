'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import {
    Power, CheckCircle, Clock, AlertTriangle,
    LayoutDashboard, Send, MessageSquare, User, Paperclip, Loader2
} from 'lucide-react';

export default function ModeratorDashboard() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [moderator, setModerator] = useState(null);

    const [activeTicket, setActiveTicket] = useState(null);
    const [pendingTicket, setPendingTicket] = useState(null);

    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');

    // 1. Initial Load
    useEffect(() => {
        const fetchModeratorData = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                router.push('/login');
                return;
            }

            const { data: modProfile, error } = await supabase
                .from('moderators')
                .select(`*, users (name, email)`)
                .eq('id', session.user.id)
                .single();

            if (error || !modProfile) {
                router.push('/dashboard');
                return;
            }
            setModerator(modProfile);

            const { data: ticket } = await supabase
                .from('tickets')
                .select('*')
                .eq('assigned_to', session.user.id)
                .in('status', ['PENDING_ACCEPTANCE', 'IN_PROGRESS'])
                .single();

            if (ticket) {
                if (ticket.status === 'PENDING_ACCEPTANCE') setPendingTicket(ticket);
                else setActiveTicket(ticket);
            }

            setLoading(false);
        };

        fetchModeratorData();
    }, []);

    // 2. Chat Logic (Reusable fetch function)
    const fetchComments = useCallback(async () => {
        if (!activeTicket) return;
        const { data } = await supabase
            .from('comments')
            .select(`*, users (name)`)
            .eq('ticket_id', activeTicket.id)
            .order('created_at', { ascending: true });

        if (data) setComments(data);
    }, [activeTicket]);

    // 3. Chat Realtime Setup
    useEffect(() => {
        if (!activeTicket) return;

        fetchComments();

        const channel = supabase
            .channel('mod-chat')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'comments', filter: `ticket_id=eq.${activeTicket.id}` },
                (payload) => {
                    fetchComments();
                }
            )
            .subscribe();

        return () => { supabase.removeChannel(channel); };
    }, [activeTicket, fetchComments]);

    // 4. Send Reply
    const handleSendReply = async (e) => {
        e.preventDefault();
        if (!newComment.trim() || !moderator) return;

        const msg = newComment;
        setNewComment('');

        // Optimistic
        setComments(prev => [...prev, {
            id: Date.now(),
            content: msg,
            created_at: new Date().toISOString(),
            user_id: moderator.id,
            users: { name: 'You' }
        }]);

        await supabase.from('comments').insert({
            ticket_id: activeTicket.id,
            user_id: moderator.id,
            content: msg
        });
    };

    // Actions
    const toggleStatus = async () => {
        if (!moderator) return;
        const newStatus = moderator.status === 'OFF_DUTY' ? 'AVAILABLE' : 'OFF_DUTY';
        setModerator({ ...moderator, status: newStatus });
        await supabase.from('moderators').update({ status: newStatus }).eq('id', moderator.id);
    };

    const handleAccept = async () => {
        if (!pendingTicket || !moderator) return;
        await supabase.from('tickets').update({
            status: 'IN_PROGRESS',
            work_started_at: new Date().toISOString()
        }).eq('id', pendingTicket.id);

        setActiveTicket(pendingTicket);
        setPendingTicket(null);
        await supabase.from('moderators').update({ status: 'BUSY' }).eq('id', moderator.id);
    };

    const handleResolve = async () => {
        if (!confirm("Mark as Resolved?")) return;
        if (!moderator) return;

        await supabase.from('tickets').update({ status: 'RESOLVED' }).eq('id', activeTicket.id);
        await supabase.from('moderators').update({ status: 'AVAILABLE' }).eq('id', moderator.id);
        setActiveTicket(null);
        setComments([]);
    };

    if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;
    if (!moderator) return <div className="p-10">Access Denied.</div>;

    return (
        <div className="min-h-screen bg-slate-100 p-6">
            {/* Top Bar */}
            <div className="max-w-6xl mx-auto flex justify-between items-center mb-6 bg-white p-4 rounded-xl shadow-sm">
                <div className="flex items-center gap-3">
                    <LayoutDashboard className="w-6 h-6 text-indigo-600" />
                    <div>
                        <h1 className="text-xl font-bold text-slate-800">Moderator Workbench</h1>
                        <p className="text-xs text-slate-500">Logged in as {moderator?.users?.name}</p>
                    </div>
                </div>
                <button
                    onClick={toggleStatus}
                    disabled={moderator?.status === 'BUSY'}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all ${moderator?.status === 'AVAILABLE' ? 'bg-green-100 text-green-700' :
                            moderator?.status === 'BUSY' ? 'bg-amber-100 text-amber-700 opacity-50 cursor-not-allowed' : 'bg-slate-200 text-slate-600'
                        }`}
                >
                    <Power className="w-4 h-4" />
                    {moderator?.status === 'AVAILABLE' ? 'On Duty' : moderator?.status === 'BUSY' ? 'Busy' : 'Off Duty'}
                </button>
            </div>

            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left Column */}
                <div className="lg:col-span-2 space-y-6">
                    {pendingTicket && (
                        <div className="bg-white border-l-4 border-amber-500 rounded-xl shadow-lg p-6 animate-pulse">
                            <div className="flex justify-between items-start mb-4">
                                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                                    <AlertTriangle className="w-5 h-5 text-amber-500" /> New Assignment
                                </h2>
                                <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2 py-1 rounded">
                                    {pendingTicket.priority}
                                </span>
                            </div>
                            <h3 className="font-bold text-lg">{pendingTicket.title}</h3>
                            <p className="text-slate-600 mt-1 text-sm">{pendingTicket.description}</p>
                            <div className="mt-6 flex gap-3">
                                <button onClick={handleAccept} className="flex-1 bg-indigo-600 text-white py-2 rounded-lg font-bold hover:bg-indigo-700">
                                    Accept Ticket
                                </button>
                            </div>
                        </div>
                    )}

                    {activeTicket && (
                        <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
                            <div className="bg-indigo-600 p-4 text-white flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    <Clock className="w-5 h-5" />
                                    <span className="font-bold">In Progress</span>
                                </div>
                                <button onClick={handleResolve} className="bg-white/20 hover:bg-white/30 px-3 py-1 rounded text-sm font-medium transition">
                                    Mark Resolved
                                </button>
                            </div>

                            <div className="p-6 border-b border-slate-100">
                                <h2 className="text-2xl font-bold text-slate-900 mb-2">{activeTicket.title}</h2>
                                <div className="bg-slate-50 p-4 rounded-lg text-slate-700 border border-slate-200 mb-4">
                                    {activeTicket.description}
                                </div>
                                {activeTicket.attachment_url && (
                                    <a href={activeTicket.attachment_url} target="_blank" className="flex items-center gap-2 text-indigo-600 text-sm font-bold hover:underline">
                                        <Paperclip className="w-4 h-4" /> View Attachment
                                    </a>
                                )}
                            </div>

                            {/* Chat UI */}
                            <div className="bg-slate-50 flex flex-col h-[400px]">
                                <div className="p-3 border-b border-slate-200 bg-white text-xs font-bold text-slate-500 uppercase tracking-wider flex gap-2">
                                    <MessageSquare className="w-4 h-4" /> Live Discussion
                                </div>

                                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                    {comments.length === 0 ? (
                                        <p className="text-center text-slate-400 text-sm mt-10">No messages yet.</p>
                                    ) : (
                                        comments.map(c => {
                                            const isMe = c.user_id === moderator?.id;
                                            return (
                                                <div key={c.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : ''}`}>
                                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0
                            ${isMe ? 'bg-indigo-600 text-white' : 'bg-slate-300 text-slate-600'}`}>
                                                        {isMe ? 'Me' : 'U'}
                                                    </div>
                                                    <div className={`max-w-[80%] px-4 py-2 rounded-lg text-sm shadow-sm
                            ${isMe ? 'bg-indigo-100 text-indigo-900 rounded-tr-none' : 'bg-white text-slate-700 rounded-tl-none border border-slate-200'}`}>
                                                        {c.content}
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>

                                <form onSubmit={handleSendReply} className="p-3 bg-white border-t border-slate-200 flex gap-2">
                                    <input
                                        className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                        placeholder="Reply..."
                                        value={newComment}
                                        onChange={e => setNewComment(e.target.value)}
                                    />
                                    <button type="submit" disabled={!newComment.trim()} className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-lg transition">
                                        <Send className="w-5 h-5" />
                                    </button>
                                </form>
                            </div>
                        </div>
                    )}

                    {!pendingTicket && !activeTicket && (
                        <div className="bg-white rounded-xl p-12 text-center border border-slate-200">
                            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                            <h3 className="text-lg font-bold text-slate-900">All Caught Up!</h3>
                        </div>
                    )}
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                        <h4 className="font-bold text-slate-700 mb-3">My Stats</h4>
                        <div className="flex justify-between text-sm py-1 border-b border-slate-100">
                            <span className="text-slate-500">Skill Score</span>
                            <span className="font-mono font-bold">{moderator?.experience_level || 0}/10</span>
                        </div>
                        <div className="flex justify-between text-sm py-1 pt-2">
                            <span className="text-slate-500">Burnout Load</span>
                            <span className={`font-mono font-bold ${moderator?.burnout_score > 5 ? 'text-red-500' : 'text-green-600'}`}>
                                {moderator?.burnout_score || 0}/5
                            </span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}