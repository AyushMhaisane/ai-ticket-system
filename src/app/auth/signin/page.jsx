'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import Link from 'next/link';
import { Lock, Mail, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

// We wrap the main content in Suspense because useSearchParams causes client-side bailouts
function SignInForm() {
    const searchParams = useSearchParams();
    const router = useRouter();

    // 1. Get the Role from the URL (default to USER if missing)
    const role = searchParams.get('role') || 'USER';

    // State
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // 2. Dynamic Styles based on Role
    const roleStyles = {
        ADMIN: { color: 'text-red-600', bg: 'bg-red-600', light: 'bg-red-50', border: 'focus:ring-red-500', label: 'Admin Portal' },
        MODERATOR: { color: 'text-purple-600', bg: 'bg-purple-600', light: 'bg-purple-50', border: 'focus:ring-purple-500', label: 'Moderator Access' },
        USER: { color: 'text-blue-600', bg: 'bg-blue-600', light: 'bg-blue-50', border: 'focus:ring-blue-500', label: 'User Login' }
    };

    const currentStyle = roleStyles[role] || roleStyles.USER;

    // 3. The Login Logic
    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            // A. Authenticate with Supabase Auth
            const { data, error: authError } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (authError) throw authError;

            // B. (Optional) Security Check
            // Ideally, here we would query the 'users' table to make sure this person 
            // actually HAS the role they are trying to log in as. 
            // For now, we will just redirect them.

            // C. Redirect to the correct Dashboard
            if (role === 'ADMIN') router.push('/admin');
            else if (role === 'MODERATOR') router.push('/moderator');
            else router.push('/dashboard'); // Standard User Dashboard

        } catch (err) {
            setError(err.message || 'Failed to sign in');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">

                {/* Header Section */}
                <div className={`p-8 text-center ${currentStyle.light}`}>
                    <h2 className={`text-2xl font-bold ${currentStyle.color} mb-2`}>
                        {currentStyle.label}
                    </h2>
                    <p className="text-slate-500 text-sm">
                        Enter your credentials to access the system.
                    </p>
                </div>

                {/* Form Section */}
                <div className="p-8 pt-6">

                    {/* Error Message */}
                    {error && (
                        <div className="mb-6 flex items-center gap-2 p-3 rounded-lg bg-red-50 text-red-600 text-sm border border-red-100">
                            <AlertCircle className="w-4 h-4" />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-5">

                        {/* Email Input */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className={`w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 ${currentStyle.border} transition-all`}
                                    placeholder="name@company.com"
                                />
                            </div>
                        </div>

                        {/* Password Input */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className={`w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 ${currentStyle.border} transition-all`}
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-white font-semibold transition-all shadow-md hover:shadow-lg ${currentStyle.bg} hover:opacity-90 disabled:opacity-70 disabled:cursor-not-allowed`}
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Signing In...
                                </>
                            ) : (
                                <>
                                    Sign In
                                    <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Footer Links */}
                    <div className="mt-6 text-center text-sm text-slate-500">
                        Don't have an account?{' '}
                        <Link href={`/auth/signup?role=${role}`} className={`font-medium ${currentStyle.color} hover:underline`}>
                            Sign Up
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Main Page Component
export default function SignInPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
            <SignInForm />
        </Suspense>
    );
}