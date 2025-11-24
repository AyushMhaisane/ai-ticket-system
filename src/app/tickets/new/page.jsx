'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { TicketSchema } from '@/validation/ticketSchema';
import { supabase } from '@/lib/supabaseClient';
import Link from 'next/link';
import { ArrowLeft, Send, Loader2, AlertCircle, Paperclip, X } from 'lucide-react';

const CATEGORIES = [
  'User Interface (UI)', 
  'Login/Access', 
  'Database/Data', 
  'Connectivity/Network', 
  'Payment/Billing',
  'Other'
];

export default function CreateTicketPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  
  // New State for File Upload
  const [selectedFile, setSelectedFile] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(TicketSchema),
    defaultValues: {
      required_skill_name: 'User Interface (UI)'
    }
  });

  useEffect(() => {
    const getUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
        return;
      }
      setUser(session.user);
    };
    getUser();
  }, [router]);

  // Handle File Selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Basic validation: Check if image and < 5MB
      if (!file.type.startsWith('image/')) {
        alert('Please upload an image file (JPG, PNG).');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB.');
        return;
      }
      setSelectedFile(file);
    }
  };

  const onSubmit = async (formData) => {
    setSubmitting(true);
    setSubmitError(null);

    try {
      let attachmentUrl = null;

      // 1. Upload Image (If exists)
      if (selectedFile) {
        const fileExt = selectedFile.name.split('.').pop();
        const fileName = `${user.id}-${Math.random()}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('ticket-attachments')
          .upload(filePath, selectedFile);

        if (uploadError) throw new Error('Image upload failed: ' + uploadError.message);

        // Get Public URL
        const { data: { publicUrl } } = supabase.storage
          .from('ticket-attachments')
          .getPublicUrl(filePath);
          
        attachmentUrl = publicUrl;
      }

      // 2. Submit Ticket Data (including URL)
      const response = await fetch('/api/tickets/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          user_id: user.id,
          attachment_url: attachmentUrl // Send the link to API
        }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error);

      router.push('/dashboard');
      
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) return <div className="p-10 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <Link href="/dashboard" className="flex items-center text-slate-500 hover:text-indigo-600 mb-4 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-slate-900">Create New Ticket</h1>
          <p className="mt-2 text-slate-600">Describe the issue you are facing.</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-8">
            {submitError && (
              <div className="mb-6 bg-red-50 text-red-600 p-4 rounded-lg flex items-center gap-2 text-sm border border-red-100">
                <AlertCircle className="w-4 h-4" />
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Issue Title</label>
                <input
                  {...register('title')}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. Cannot reset my password"
                />
                {errors.title && <p className="mt-1 text-sm text-red-500">{errors.title.message}</p>}
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Detailed Description</label>
                <textarea
                  {...register('description')}
                  rows={5}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="What were you trying to do? What happened?"
                />
                {errors.description && <p className="mt-1 text-sm text-red-500">{errors.description.message}</p>}
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                <select
                  {...register('required_skill_name')}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                {errors.required_skill_name && <p className="mt-1 text-sm text-red-500">{errors.required_skill_name.message}</p>}
              </div>

              {/* Image Upload Section */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Screenshot (Optional)</label>
                
                {!selectedFile ? (
                  <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition">
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={handleFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      style={{ height: '80px', position: 'relative', zIndex: 10 }} // Simple hack to make area clickable
                    />
                    <div className="absolute flex flex-col items-center pointer-events-none">
                       <Paperclip className="w-8 h-8 text-slate-400 mb-2" />
                       <span className="text-sm text-slate-500">Click to attach a screenshot</span>
                       <span className="text-xs text-slate-400 mt-1">PNG, JPG up to 5MB</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between p-3 bg-indigo-50 border border-indigo-100 rounded-lg">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <Paperclip className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                      <span className="text-sm text-indigo-700 truncate">{selectedFile.name}</span>
                    </div>
                    <button 
                      type="button" 
                      onClick={() => setSelectedFile(null)}
                      className="text-slate-400 hover:text-red-500 transition"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Submit */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-semibold transition-all shadow-md disabled:opacity-70"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Uploading & Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Submit Ticket
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>
      </div>
    </div>
  );
}