'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Mail, Lock, Eye, EyeOff, CalendarDays, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { getErrorMessage } from '@/lib/utils';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      await login(data.email, data.password);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const fillCredentials = (role: 'manager' | 'employee') => {
    if (role === 'manager') {
      setValue('email', 'manager@company.com', { shouldValidate: true });
      setValue('password', 'manager123', { shouldValidate: true });
    } else {
      setValue('email', 'priya@company.com', { shouldValidate: true });
      setValue('password', 'employee123', { shouldValidate: true });
    }
  };

  const inputClass =
    'w-full rounded-lg border bg-white py-3 pl-10 pr-4 text-sm text-slate-800 shadow-sm transition ' +
    'placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100';

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-6xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl lg:grid-cols-[1.05fr_0.95fr]">
        <section className="hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-12">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-slate-950">
                <CalendarDays className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xl font-bold tracking-tight">LeaveFlow</p>
                <p className="text-xs font-medium text-slate-400">Leave management system</p>
              </div>
            </div>

            <div className="mt-20 max-w-md">
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Secure team workspace
              </p>
              <h1 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
                Leave approvals, balances, and requests in one focused place.
              </h1>
              <p className="mt-5 text-base leading-7 text-slate-300">
                Built for employees who need quick requests and managers who need a clear review queue.
              </p>
            </div>
          </div>

          <div className="grid gap-3 text-sm text-slate-300">
            {['Apply and track leave quickly', 'Review requests with clear status', 'Keep balances visible before submission'].map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 px-4 py-3">
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="flex items-center justify-center px-5 py-10 sm:px-8 lg:px-10">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-950 text-white">
                <CalendarDays className="h-5 w-5" />
              </div>
              <div>
                <p className="text-lg font-bold text-slate-950">LeaveFlow</p>
                <p className="text-xs text-slate-500">Leave management system</p>
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-3xl font-bold tracking-tight text-slate-950">Welcome back</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">Sign in to manage leave requests and balances.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-bold text-slate-800">Email address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input type="email" {...register('email')} placeholder="you@company.com" autoComplete="email" className={`${inputClass} ${errors.email ? 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-red-100' : 'border-slate-200'}`} />
                </div>
                {errors.email && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.email.message}</p>}
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-800">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input type={showPassword ? 'text' : 'password'} {...register('password')} placeholder="Enter password" autoComplete="current-password" className={`${inputClass} pr-12 ${errors.password ? 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-red-100' : 'border-slate-200'}`} />
                  <button type="button" onClick={() => setShowPassword((show) => !show)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.password.message}</p>}
              </div>

              <button type="submit" disabled={loading} className="flex h-12 w-full items-center justify-center rounded-lg bg-slate-950 px-4 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200 disabled:opacity-60">
                {loading ? <span className="flex items-center gap-2"><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />Signing in...</span> : 'Sign in'}
              </button>
            </form>

            <div className="mt-8 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Demo credentials</p>
                <p className="text-xs text-slate-400">Tap to fill</p>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button onClick={() => fillCredentials('manager')} className="rounded-lg border border-blue-200 bg-white p-3 text-left transition hover:bg-blue-50">
                  <p className="text-sm font-bold text-blue-700">Manager</p>
                  <p className="mt-1 truncate text-xs text-slate-500">manager@company.com</p>
                </button>
                <button onClick={() => fillCredentials('employee')} className="rounded-lg border border-emerald-200 bg-white p-3 text-left transition hover:bg-emerald-50">
                  <p className="text-sm font-bold text-emerald-700">Employee</p>
                  <p className="mt-1 truncate text-xs text-slate-500">priya@company.com</p>
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
