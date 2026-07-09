import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Stethoscope, Loader2, KeyRound, Mail, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useToastStore } from '../../store/toastStore';

const loginFormSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginFormSchema>;

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const loginStore = useAuthStore((state) => state.login);
  const toastStore = useToastStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [isSendingForgot, setIsSendingForgot] = useState(false);

  // Initialize form and check localStorage for "rememberMe" email
  const defaultEmail = localStorage.getItem('rememberedEmail') || '';
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: defaultEmail,
      password: '',
      rememberMe: !!defaultEmail,
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setIsSubmitting(true);
    setLoginError(null);

    try {
      const response = await axios.post('http://localhost:5000/api/v1/auth/login', {
        email: values.email,
        password: values.password,
      });

      const { user, accessToken } = response.data.data;
      
      // Save token to axios and Zustand
      loginStore(user, accessToken);

      // Handle Remember Me
      if (values.rememberMe) {
        localStorage.setItem('rememberedEmail', values.email);
      } else {
        localStorage.removeItem('rememberedEmail');
      }

      toastStore.success(`Welcome back, ${user.name}!`);
      navigate('/');
    } catch (error: any) {
      console.error(error);
      const errMsg = error.response?.data?.message || 'Login failed. Please check your credentials.';
      setLoginError(errMsg);
      toastStore.error(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) return;

    setIsSendingForgot(true);
    try {
      await axios.post('http://localhost:5000/api/v1/auth/forgot-password', { email: forgotEmail });
      toastStore.success('Password reset instructions logged in backend logs. Try using code: 123456');
      setShowForgotModal(false);
    } catch (error: any) {
      toastStore.error(error.response?.data?.message || 'Failed to request reset');
    } finally {
      setIsSendingForgot(false);
    }
  };

  // Credentials shortcut helper for easy testing
  const selectQuickCredentials = (role: 'admin' | 'doctor' | 'receptionist') => {
    const creds = {
      admin: { email: 'admin@mediswift.com', pass: 'Password@123' },
      doctor: { email: 'doctor@mediswift.com', pass: 'Password@123' },
      receptionist: { email: 'receptionist@mediswift.com', pass: 'Password@123' },
    };

    setValue('email', creds[role].email);
    setValue('password', creds[role].pass);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col md:flex-row justify-center items-stretch font-sans">
      {/* Left panel - branding panel */}
      <div className="hidden md:flex flex-col justify-between w-1/2 bg-gradient-to-tr from-sky-950 to-primary p-12 text-white relative overflow-hidden">
        {/* Background micro grid */}
        <div className="absolute inset-0 bg-[radial-gradient(#e0f2fe_1px,transparent_1px)] [background-size:24px_24px] opacity-10" />

        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur">
            <Stethoscope className="w-6 h-6 text-sky-300" />
          </div>
          <span className="font-bold text-xl tracking-wide">MediSwift EHR</span>
        </div>

        <div className="max-w-md relative z-10 my-auto">
          <h1 className="text-4xl font-extrabold tracking-tight leading-tight mb-4">
            Next-Generation Hospital Information System
          </h1>
          <p className="text-sky-100/80 leading-relaxed font-medium">
            Manage electronic medical records, invoices, drug inventory, scheduling, and laboratory workflows from a single secure control panel.
          </p>
        </div>

        <div className="relative z-10 text-xs text-sky-200/50">
          &copy; 2026 MediSwift Systems Inc. All clinical rights reserved.
        </div>
      </div>

      {/* Right panel - form panel */}
      <div className="flex-1 flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-20 bg-white dark:bg-slate-900 shadow-2xl">
        <div className="mx-auto w-full max-w-md">
          {/* Mobile brand header */}
          <div className="flex md:hidden items-center gap-2 mb-8 justify-center">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center text-white">
              <Stethoscope className="w-5 h-5" />
            </div>
            <span className="font-bold text-xl text-slate-800 dark:text-white">MediSwift</span>
          </div>

          <h2 className="text-2xl font-bold text-slate-950 dark:text-white tracking-tight">
            Sign in to Portal
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 font-medium">
            Enter your secure staff credentials to access patient dashboards.
          </p>

          {loginError && (
            <div className="mt-4 flex items-center gap-2.5 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/30 text-rose-800 dark:text-rose-200 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          {/* Form */}
          <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350">
                Staff Email
              </label>
              <div className="mt-1.5 relative">
                <input
                  type="email"
                  {...register('email')}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm transition-all"
                  placeholder="e.g. physician@mediswift.com"
                />
                <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-450 font-medium">{errors.email.message}</p>
              )}
            </div>

            <div>
              <div className="flex justify-between items-center">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-xs font-semibold text-primary hover:text-primary/80 transition-colors"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="mt-1.5 relative">
                <input
                  type="password"
                  {...register('password')}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm transition-all"
                  placeholder="••••••••"
                />
                <KeyRound className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-450 font-medium">{errors.password.message}</p>
              )}
            </div>

            {/* Remember Me */}
            <div className="flex items-center">
              <input
                id="rememberMe"
                type="checkbox"
                {...register('rememberMe')}
                className="h-4.5 w-4.5 text-primary focus:ring-primary border-slate-300 dark:border-slate-600 rounded bg-slate-50 dark:bg-slate-800"
              />
              <label htmlFor="rememberMe" className="ml-2 block text-xs font-semibold text-slate-650 dark:text-slate-400 select-none">
                Remember this workstation
              </label>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-primary text-white font-semibold rounded-xl hover:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50 text-sm transition-all"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Authorizing session...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>

          {/* Quick login helper (Saves developer typing mock data during testing) */}
          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-3">
              Developer Demo Shortcuts
            </h3>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => selectQuickCredentials('admin')}
                className="py-2 px-3 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-xs font-bold text-slate-750 dark:text-slate-300 text-center transition-colors"
              >
                Admin
              </button>
              <button
                onClick={() => selectQuickCredentials('doctor')}
                className="py-2 px-3 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-xs font-bold text-slate-750 dark:text-slate-300 text-center transition-colors"
              >
                Doctor
              </button>
              <button
                onClick={() => selectQuickCredentials('receptionist')}
                className="py-2 px-3 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-xs font-bold text-slate-750 dark:text-slate-300 text-center transition-colors"
              >
                Receptionist
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xl w-full max-w-md">
            <h3 className="text-lg font-bold text-slate-950 dark:text-white">Request Password Reset</h3>
            <p className="text-xs text-slate-500 dark:text-slate-450 mt-1">
              Enter your email and we'll check our registry to send instructions.
            </p>
            <form onSubmit={handleForgotSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Email Address</label>
                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="e.g. physician@mediswift.com"
                />
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSendingForgot}
                  className="px-4 py-2 bg-primary text-white rounded-xl text-xs font-semibold hover:bg-primary/95 disabled:opacity-50 flex items-center gap-1.5"
                >
                  {isSendingForgot && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Send Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default Login;
