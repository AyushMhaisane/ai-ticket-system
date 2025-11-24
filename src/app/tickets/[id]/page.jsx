'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import Link from 'next/link';
import { ArrowLeft, Clock, User, MessageSquare, Send, Loader2 } from 'lucide-react';

export default function TicketDetailPage() {
  const params = useParams();
  const id = params?.id;
  const router = useRouter();
  
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  // Function to fetch latest chat data (Reusable)
  const fetchChatData = useCallback(async () => {
    if (!id) return;

    // Get Ticket Details
    const { data: ticketData, error } = await supabase
      .from('tickets')
      .select(`*, moderators (id, users (name))`)
      .eq('id', id)
      .single();

    if (error) console.error("Error fetching ticket:", error);
    else setTicket(ticketData);

    // Get Comments
    const { data: commentsData } = await supabase
      .from('comments')
      .select(`*, users (name)`)
      .eq('ticket_id', id)
      .order('created_at', { ascending: true });

    if (commentsData) setComments(commentsData);
    setLoading(false);
  }, [id]);

  // Initial Load & Realtime Setup
  useEffect(() => {
    if (!id) return;

    // 1. Get User Session
    supabase.auth.getSession().then(({ data: { session } }) => {
        if (session) setCurrentUser(session.user);
    });

    // 2. Fetch Initial Data
    fetchChatData();

    // 3. Setup Realtime Listener
    const channel = supabase
      .channel('realtime-ticket-chat')
      .on(
        'postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'comments', filter: `ticket_id=eq.${id}` }, 
        (payload) => {
          console.log("New message received!", payload);
          fetchChatData(); // Refresh list when new message arrives
      })
      .subscribe((status) => {
        console.log("Realtime Status:", status);
      });

    return () => { supabase.removeChannel(channel); };

  }, [id, fetchChatData]);

  // Send Comment Handler
  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !currentUser) return;

    const msgToSend = newComment;
    setNewComment(''); // Clear input immediately

    // Optimistic Update (Show immediately)
    const tempComment = {
      id: Date.now(),
      content: msgToSend,
      created_at: new Date().toISOString(),
      user_id: currentUser.id,
      users: { name: 'You' }
    };
    setComments((prev) => [...prev, tempComment]);

    // Send to Supabase
    const { error } = await supabase
      .from('comments')
      .insert({
        ticket_id: id,
        user_id: currentUser.id,
        content: msgToSend
      });

    if (error) {
      alert('Failed to send message');
      console.error(error);
    }
  };

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;
  if (!ticket) return <div className="p-10">Ticket not found.</div>;

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-4xl mx-auto">
        
        {/* Back Link */}
        <Link href="/dashboard" className="flex items-center text-slate-500 hover:text-indigo-600 mb-6 w-fit">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
        </Link>

        {/* Ticket Details Card */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6">
          <div className="p-6 border-b border-slate-100">
            <div className="flex items-center gap-3 mb-3">
              <span className={`px-3 py-1 rounded-full text-xs font-bold border 
                ${ticket.status === 'RESOLVED' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-blue-100 text-blue-700 border-blue-200'}`}>
                {ticket.status.replace('_', ' ')}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
                {ticket.priority}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mb-4">{ticket.title}</h1>
            
            <div className="bg-indigo-50 rounded-lg p-3 inline-flex items-center gap-3">
              <div className="bg-indigo-100 p-2 rounded-full">
                <User className="w-4 h-4 text-indigo-600" />
              </div>
              <div>
                <p className="text-xs text-indigo-600 font-bold uppercase">Assigned To</p>
                <p className="text-sm font-medium text-indigo-900">
                  {ticket.moderators?.users?.name || "Finding the best expert..."}
                </p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Description</h3>
            <div className="bg-slate-50 p-4 rounded-lg text-slate-700 leading-relaxed border border-slate-100">
              {ticket.description}
            </div>
            
            {ticket.attachment_url && (
              <div className="mt-6">
                 <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Attachment</h3>
                 <a href={ticket.attachment_url} target="_blank" className="inline-block">
                   <img src={ticket.attachment_url} className="h-32 w-auto rounded-lg border hover:opacity-80 transition" />
                 </a>
              </div>
            )}
          </div>
        </div>

        {/* Chat Section */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-slate-500" />
            <h3 className="font-bold text-slate-700">Discussion</h3>
          </div>

          <div className="p-6 space-y-6 max-h-[500px] overflow-y-auto bg-white">
            {comments.length === 0 ? (
              <p className="text-center text-slate-400 text-sm italic">No messages yet. Start the conversation!</p>
            ) : (
              comments.map((comment) => {
                const isMe = comment.user_id === currentUser?.id;
                return (
                  <div key={comment.id} className={`flex gap-4 ${isMe ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0
                      ${isMe ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-600'}`}>
                      {isMe ? 'You' : comment.users?.name?.charAt(0) || '?'}
                    </div>
                    <div className={`max-w-[80%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-bold text-slate-900">
                          {isMe ? 'You' : comment.users?.name || 'Support'}
                        </span>
                        <span className="text-xs text-slate-400">
                          {new Date(comment.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                      <div className={`px-4 py-2 rounded-lg text-sm leading-relaxed shadow-sm
                        ${isMe ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-100 text-slate-700 rounded-tl-none'}`}>
                        {comment.content}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form onSubmit={handlePostComment} className="p-4 border-t border-slate-100 bg-slate-50 flex gap-3">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Type a reply..."
              className="flex-1 px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition shadow-sm"
            />
            <button 
              type="submit"
              disabled={!newComment.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white p-3 rounded-xl transition-all shadow-sm hover:shadow-md"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}