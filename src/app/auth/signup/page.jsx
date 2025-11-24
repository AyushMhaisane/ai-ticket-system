'use client';

import { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation'; // <--- FIXED IMPORT
import { supabase } from '@/lib/supabaseClient';
import Link from 'next/link';
import { UserPlus, Mail, Lock, User, Loader2, CheckCircle } from 'lucide-react';

function SignUpForm() {
    const searchParams = useSearchParams();
    const router = useRouter(); // Use the hook from next/navigation

    // Default to 'USER' if no role is found in the URL
    const role = searchParams.get('role') || 'USER';

    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);

    // Dynamic Styles
    const roleStyles = {
        ADMIN: { color: 'text-red-600', bg: 'bg-red-600', light: 'bg-red-50', border: 'focus:ring-red-500', label: 'Create Admin Account' },
        MODERATOR: { color: 'text-purple-600', bg: 'bg-purple-600', light: 'bg-purple-50', border: 'focus:ring-purple-500', label: 'Join as Moderator' },
        USER: { color: 'text-blue-600', bg: 'bg-blue-600', light: 'bg-blue-50', border: 'focus:ring-blue-500', label: 'Create User Account' }
    };
    const currentStyle = roleStyles[role] || roleStyles.USER;

    const handleSignUp = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            // 1. Create User in Supabase Auth
            const { data, error: authError } = await supabase.auth.signUp({
                email: formData.email,
                password: formData.password,
                options: {
                    data: {
                        full_name: formData.name,
                        role: role // Passing the role to Supabase metadata
                    }
                }
            });

            if (authError) throw authError;

            setSuccess(true);

        } catch (err) {
            setError(err.message || 'Failed to create account');
        } finally {
            setLoading(false);
        }
    };

    // --- Success View ---
    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
                <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="w-8 h-8 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Check your email</h2>
                    <p className="text-slate-600 mb-6">
                        We sent a confirmation link to <strong>{formData.email}</strong>.
                        <br />Please verify your account to log in.
                    </p>
                    <Link href={`/auth/signin?role=${role}`} className="text-indigo-600 font-semibold hover:underline">
                        Back to Sign In
                    </Link>
                </div>
            </div>
        );
    }

    // --- Form View ---
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">

                {/* Header */}
                <div className={`p-8 text-center ${currentStyle.light}`}>
                    <h2 className={`text-2xl font-bold ${currentStyle.color} mb-2`}>
                        {currentStyle.label}
                    </h2>
                    <p className="text-slate-500 text-sm">
                        Fill in your details to get started.
                    </p>
                </div>

                {/* Form */}
                <div className="p-8 pt-6">
                    {error && (
                        <div className="mb-6 p-3 rounded-lg bg-red-50 text-red-600 text-sm border border-red-100">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSignUp} className="space-y-5">

                        {/* Name */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className={`w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 ${currentStyle.border}`}
                                    placeholder="John Doe"
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input
                                    type="email"
                                    required
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className={`w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 ${currentStyle.border}`}
                                    placeholder="name@company.com"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className={`w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 ${currentStyle.border}`}
                                    placeholder="Create a strong password"
                                />
                            </div>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-white font-semibold transition-all shadow-md hover:shadow-lg ${currentStyle.bg} hover:opacity-90 disabled:opacity-70`}
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Creating Account...
                                </>
                            ) : (
                                <>
                                    Sign Up
                                    <UserPlus className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Footer */}
                    <div className="mt-6 text-center text-sm text-slate-500">
                        Already have an account?{' '}
                        <Link href={`/auth/signin?role=${role}`} className={`font-medium ${currentStyle.color} hover:underline`}>
                            Sign In
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function SignUpPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <SignUpForm />
        </Suspense>
    );
}