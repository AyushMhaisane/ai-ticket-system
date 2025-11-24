'use client';

import Link from 'next/link';
import { User, ShieldAlert, Lock, ArrowLeft } from 'lucide-react';

export default function LoginSelectionPage() {
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">

            {/* Back Button */}
            <div className="absolute top-8 left-8">
                <Link href="/" className="flex items-center text-slate-500 hover:text-indigo-600 transition-colors">
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    Back to Home
                </Link>
            </div>

            <div className="max-w-4xl w-full space-y-8">
                <div className="text-center">
                    <h2 className="text-3xl font-bold text-slate-900">Welcome Back</h2>
                    <p className="mt-2 text-slate-600">Please select your role to access the dashboard.</p>
                </div>

                {/* Role Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">

                    {/* 1. Standard User */}
                    <Link href="/auth/signin?role=USER" className="group relative bg-white p-8 rounded-2xl shadow-sm border border-slate-200 hover:shadow-xl hover:border-indigo-200 transition-all duration-300">
                        <div className="bg-blue-100 w-14 h-14 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <User className="w-7 h-7 text-blue-600" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">User</h3>
                        <p className="text-sm text-slate-500 leading-relaxed">
                            Raise new tickets, track the status of your issues, and provide feedback.
                        </p>
                        <div className="mt-6 flex items-center text-blue-600 text-sm font-semibold">
                            Login as User &rarr;
                        </div>
                    </Link>

                    {/* 2. Moderator */}
                    <Link href="/auth/signin?role=MODERATOR" className="group relative bg-white p-8 rounded-2xl shadow-sm border border-slate-200 hover:shadow-xl hover:border-purple-200 transition-all duration-300">
                        <div className="bg-purple-100 w-14 h-14 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <ShieldAlert className="w-7 h-7 text-purple-600" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Moderator</h3>
                        <p className="text-sm text-slate-500 leading-relaxed">
                            Accept assignments, manage your queue, and resolve critical issues.
                        </p>
                        <div className="mt-6 flex items-center text-purple-600 text-sm font-semibold">
                            Login as Moderator &rarr;
                        </div>
                    </Link>

                    {/* 3. Admin */}
                    <Link href="/auth/signin?role=ADMIN" className="group relative bg-white p-8 rounded-2xl shadow-sm border border-slate-200 hover:shadow-xl hover:border-red-200 transition-all duration-300">
                        <div className="bg-red-100 w-14 h-14 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <Lock className="w-7 h-7 text-red-600" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Admin</h3>
                        <p className="text-sm text-slate-500 leading-relaxed">
                            Oversee system health, handle triage, and manage user roles.
                        </p>
                        <div className="mt-6 flex items-center text-red-600 text-sm font-semibold">
                            Login as Admin &rarr;
                        </div>
                    </Link>

                </div>
            </div>
        </div>
    );
}