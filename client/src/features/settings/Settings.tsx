import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../../services/api';
import {
  Settings as SettingsIcon,
  Shield,
  Building,
  KeyRound,
  Loader2,
  Mail,
  Phone,
  MapPin,
  CheckCircle,
} from 'lucide-react';
import { useToastStore } from '../../store/toastStore';
import { useAuthStore } from '../../store/authStore';

// Settings Validation Schema
const settingsFormSchema = z.object({
  name: z.string().min(2, 'Hospital name is required'),
  phone: z.string().min(5, 'Contact phone is required'),
  email: z.string().email('Invalid email'),
  address: z.string().min(5, 'Hospital address is required'),
});

type SettingsFormValues = z.infer<typeof settingsFormSchema>;

// Password Change Validation Schema
const passwordFormSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
  confirmPassword: z.string().min(6),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type PasswordFormValues = z.infer<typeof passwordFormSchema>;

export const Settings: React.FC = () => {
  const queryClient = useQueryClient();
  const toast = useToastStore();
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'profile' | 'hospital' | 'security'>('profile');

  // Fetch Hospital Settings
  const { data: hospitalData, isLoading } = useQuery({
    queryKey: ['hospitalSettings'],
    queryFn: async () => {
      const res = await api.get('/settings');
      return res.data.data;
    },
  });

  // Settings Mutation
  const updateSettingsMutation = useMutation({
    mutationFn: async (data: SettingsFormValues) => {
      return api.put('/settings', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospitalSettings'] });
      toast.success('Hospital settings updated successfully');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update settings');
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: async (data: any) => {
      return api.post('/auth/change-password', {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
    },
    onSuccess: () => {
      toast.success('Password changed successfully');
      resetPasswordForm();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to change password');
    },
  });

  // React Hook Forms
  const {
    register: registerSettings,
    handleSubmit: handleSubmitSettings,
    reset: resetSettingsForm,
    formState: { errors: settingsErrors },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsFormSchema),
    values: hospitalData ? {
      name: hospitalData.name,
      phone: hospitalData.phone,
      email: hospitalData.email,
      address: hospitalData.address,
    } : undefined,
  });

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const handleSettingsSubmit = (values: SettingsFormValues) => {
    updateSettingsMutation.mutate(values);
  };

  const handlePasswordSubmit = (values: PasswordFormValues) => {
    changePasswordMutation.mutate(values);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Portal Preferences & Settings</h1>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Modify clinical staff profiles, adjust hospital settings, and manage password keys.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar Tabs */}
        <div className="w-full md:w-56 flex flex-col gap-1.5">
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all text-left ${
              activeTab === 'profile'
                ? 'bg-primary text-white shadow-md'
                : 'text-slate-655 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
            }`}
          >
            <Shield className="w-4 h-4" />
            Staff Security Profile
          </button>

          {user?.role === 'ADMIN' && (
            <button
              onClick={() => setActiveTab('hospital')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all text-left ${
                activeTab === 'hospital'
                  ? 'bg-primary text-white shadow-md'
                  : 'text-slate-655 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
              }`}
            >
              <Building className="w-4 h-4" />
              Hospital Information
            </button>
          )}

          <button
            onClick={() => setActiveTab('security')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all text-left ${
              activeTab === 'security'
                ? 'bg-primary text-white shadow-md'
                : 'text-slate-655 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            Authentication Key
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-soft">
          {/* Tab 1: User Profile Details */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-950 dark:text-white mb-1">Staff Security Profile</h3>
                <p className="text-xs text-slate-500">View current logged session access parameters.</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-850/50">
                  <div className="w-12 h-12 rounded-full bg-primary/20 dark:bg-primary/30 flex items-center justify-center font-bold text-lg text-primary">
                    {user?.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-850 dark:text-slate-100 text-sm">{user?.name}</h4>
                    <p className="text-xs text-slate-500 mt-0.5 capitalize">{user?.role.toLowerCase()} Staff</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold leading-relaxed">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold">Email Username</span>
                    <p className="mt-0.5 text-slate-700 dark:text-slate-350">{user?.email}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold">Role Privilege</span>
                    <p className="mt-0.5 text-slate-700 dark:text-slate-350">{user?.role}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Hospital Configuration (Admin Only) */}
          {activeTab === 'hospital' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-950 dark:text-white mb-1">Hospital Information Settings</h3>
                <p className="text-xs text-slate-500">Edit values printed on invoices and diagnostic statements.</p>
              </div>

              {isLoading ? (
                <div className="flex items-center justify-center p-6">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : (
                <form onSubmit={handleSubmitSettings(handleSettingsSubmit)} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Hospital Registry Name</label>
                    <div className="mt-1 relative">
                      <input
                        type="text"
                        {...registerSettings('name')}
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                        placeholder="MediSwift General Hospital"
                      />
                      <Building className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                    </div>
                    {settingsErrors.name && (
                      <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{settingsErrors.name.message}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Contact Phone</label>
                      <div className="mt-1 relative">
                        <input
                          type="text"
                          {...registerSettings('phone')}
                          className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                          placeholder="+1-555-0199"
                        />
                        <Phone className="absolute left-3 top-3.5 w-3.5 h-3.5 text-slate-400" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Contact Email</label>
                      <div className="mt-1 relative">
                        <input
                          type="email"
                          {...registerSettings('email')}
                          className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                          placeholder="billing@mediswift.com"
                        />
                        <Mail className="absolute left-3 top-3.5 w-3.5 h-3.5 text-slate-400" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Permanent Address</label>
                    <div className="mt-1 relative">
                      <input
                        type="text"
                        {...registerSettings('address')}
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                        placeholder="100 Medical Plaza, Healthcare City"
                      />
                      <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={updateSettingsMutation.isPending}
                      className="px-5 py-2.5 bg-primary text-white rounded-xl text-xs font-semibold hover:bg-primary/95 disabled:opacity-50 flex items-center gap-1.5 shadow"
                    >
                      {updateSettingsMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      Save Settings
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Tab 3: Security & Password Update */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-950 dark:text-white mb-1">Update Password Key</h3>
                <p className="text-xs text-slate-500">Choose a highly secure password key incorporating symbols and numbers.</p>
              </div>

              <form onSubmit={handleSubmitPassword(handlePasswordSubmit)} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Current Password</label>
                  <input
                    type="password"
                    {...registerPassword('currentPassword')}
                    className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="••••••••"
                  />
                  {passwordErrors.currentPassword && (
                    <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{passwordErrors.currentPassword.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">New Password Key</label>
                  <input
                    type="password"
                    {...registerPassword('newPassword')}
                    className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="••••••••"
                  />
                  {passwordErrors.newPassword && (
                    <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{passwordErrors.newPassword.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Confirm New Password Key</label>
                  <input
                    type="password"
                    {...registerPassword('confirmPassword')}
                    className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="••••••••"
                  />
                  {passwordErrors.confirmPassword && (
                    <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{passwordErrors.confirmPassword.message}</p>
                  )}
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={changePasswordMutation.isPending}
                    className="px-5 py-2.5 bg-primary text-white rounded-xl text-xs font-semibold hover:bg-primary/95 disabled:opacity-50 flex items-center gap-1.5 shadow"
                  >
                    {changePasswordMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Update Key
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default Settings;
