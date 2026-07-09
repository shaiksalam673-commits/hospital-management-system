import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../../services/api';
import {
  Search,
  Plus,
  Stethoscope,
  Phone,
  Mail,
  GraduationCap,
  Briefcase,
  DollarSign,
  Clock,
  Loader2,
  Trash2,
  Edit,
  Building,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { formatCurrency } from '../../lib/utils';
import { useToastStore } from '../../store/toastStore';
import { useAuthStore } from '../../store/authStore';

// Validation Schema
const doctorFormSchema = z.object({
  name: z.string().min(2, 'Doctor name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').optional().or(z.literal('')),
  phone: z.string().min(5, 'Phone number is required'),
  departmentId: z.string().min(1, 'Please select a department'),
  specialization: z.string().min(2, 'Specialization details are required'),
  qualification: z.string().min(2, 'Qualifications are required'),
  experience: z.coerce.number().min(0, 'Experience must be positive'),
  workingHours: z.string().min(2, 'Working hours are required'),
  consultationFee: z.coerce.number().min(0, 'Fee must be positive'),
  availability: z.boolean().optional().default(true),
});

type DoctorFormValues = z.infer<typeof doctorFormSchema>;

export const Doctors: React.FC = () => {
  const queryClient = useQueryClient();
  const toast = useToastStore();
  const { user: currentUser } = useAuthStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<any | null>(null);

  // Fetch doctors list
  const { data: doctors, isLoading, isError } = useQuery({
    queryKey: ['doctors', searchQuery, selectedDept],
    queryFn: async () => {
      const params = new URLSearchParams({
        ...(searchQuery && { search: searchQuery }),
        ...(selectedDept && { departmentId: selectedDept }),
      });
      const res = await api.get(`/doctors?${params.toString()}`);
      return res.data.data;
    },
  });

  // Fetch departments for form dropdown
  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: async () => {
      const res = await api.get('/doctors/departments');
      return res.data.data;
    },
  });

  // Doctor Mutations
  const createMutation = useMutation({
    mutationFn: async (data: DoctorFormValues) => {
      return api.post('/doctors', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctors'] });
      toast.success('Doctor registered successfully');
      setShowForm(false);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to register doctor');
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: DoctorFormValues }) => {
      return api.put(`/doctors/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctors'] });
      toast.success('Doctor details updated');
      setEditingDoctor(null);
      setShowForm(false);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update doctor');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return api.delete(`/doctors/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctors'] });
      toast.success('Doctor profile and user account deleted');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to delete record');
    },
  });

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<DoctorFormValues>({
    resolver: zodResolver(doctorFormSchema),
  });

  const handleEditClick = (doc: any) => {
    setEditingDoctor(doc);
    reset({
      name: doc.user.name,
      email: doc.user.email,
      phone: doc.user.phone || '',
      departmentId: doc.departmentId,
      specialization: doc.specialization,
      qualification: doc.qualification,
      experience: doc.experience,
      workingHours: doc.workingHours,
      consultationFee: doc.consultationFee,
      availability: doc.availability,
    });
    setShowForm(true);
  };

  const handleFormSubmit = (values: DoctorFormValues) => {
    if (editingDoctor) {
      updateMutation.mutate({ id: editingDoctor.id, data: values });
    } else {
      createMutation.mutate(values);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Medical Practitioners</h1>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Registry of physicians, specialties, credentials, and available booking slots.
          </p>
        </div>

        {currentUser?.role === 'ADMIN' && !showForm && (
          <button
            onClick={() => {
              setEditingDoctor(null);
              reset({
                name: '',
                email: '',
                password: '',
                phone: '',
                departmentId: '',
                specialization: '',
                qualification: '',
                experience: 0,
                workingHours: '09:00 - 17:00',
                consultationFee: 0,
                availability: true,
              });
              setShowForm(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-primary text-white font-semibold rounded-xl text-sm hover:bg-primary/95 transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            Add Practitioner
          </button>
        )}
      </div>

      {/* Form Display Overlay / Component */}
      {showForm ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-soft max-w-2xl mx-auto">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white mb-1">
            {editingDoctor ? 'Modify Practitioner Profile' : 'Register New Medical Practitioner'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-450 mb-6">
            Creates a system user login account alongside the clinical doctor profile.
          </p>

          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Doctor Full Name</label>
                <input
                  type="text"
                  {...register('name')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                  placeholder="e.g. Dr. Jane Foster"
                />
                {errors.name && <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Email Address</label>
                <input
                  type="email"
                  {...register('email')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                  placeholder="foster@mediswift.com"
                />
                {errors.email && <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{errors.email.message}</p>}
              </div>
            </div>

            {!editingDoctor && (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Initial Password</label>
                <input
                  type="password"
                  {...register('password')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                  placeholder="Password@123"
                />
                {errors.password && <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{errors.password.message}</p>}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Contact Phone</label>
                <input
                  type="text"
                  {...register('phone')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                  placeholder="+1-555-0301"
                />
                {errors.phone && <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{errors.phone.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Clinical Department</label>
                <select
                  {...register('departmentId')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none"
                >
                  <option value="">Select Department</option>
                  {departments?.map((d: any) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
                {errors.departmentId && <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{errors.departmentId.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Specialization Specialty</label>
                <input
                  type="text"
                  {...register('specialization')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                  placeholder="e.g. Neonatology"
                />
                {errors.specialization && <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{errors.specialization.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Qualifications</label>
                <input
                  type="text"
                  {...register('qualification')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                  placeholder="e.g. MD, PhD"
                />
                {errors.qualification && <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{errors.qualification.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Experience (Years)</label>
                <input
                  type="number"
                  {...register('experience')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                  placeholder="10"
                />
                {errors.experience && <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{errors.experience.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Consultation Fee (₹)</label>
                <input
                  type="number"
                  {...register('consultationFee')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                  placeholder="500"
                />
                {errors.consultationFee && <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{errors.consultationFee.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Working Shift Hours</label>
                <input
                  type="text"
                  {...register('workingHours')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                  placeholder="09:00 - 17:00"
                />
                {errors.workingHours && <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{errors.workingHours.message}</p>}
              </div>
            </div>

            <div className="flex items-center">
              <input
                id="availability"
                type="checkbox"
                {...register('availability')}
                className="h-4.5 w-4.5 text-primary border-slate-300 dark:border-slate-650 rounded"
              />
              <label htmlFor="availability" className="ml-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                Mark practitioner as available for appointment scheduling
              </label>
            </div>

            <div className="flex gap-2 justify-end pt-4">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-750 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
                className="px-4 py-2 bg-primary text-white rounded-xl text-xs font-semibold hover:bg-primary/95 disabled:opacity-50 flex items-center gap-1.5"
              >
                {(createMutation.isPending || updateMutation.isPending) && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                )}
                Save Practitioner
              </button>
            </div>
          </form>
        </div>
      ) : (
        <>
          {/* Filters Panel */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-soft flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm transition-all"
                placeholder="Search practitioner by name..."
              />
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            </div>

            {/* Department Filter */}
            <div className="flex gap-2">
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300 text-xs font-semibold focus:outline-none cursor-pointer"
              >
                <option value="">All Specialty Departments</option>
                {departments?.map((d: any) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Grid Layout of Doctor Cards */}
          {isLoading ? (
            <div className="text-center p-12 bg-white dark:bg-slate-900 border rounded-2xl">
              <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
              <p className="mt-2 text-xs font-semibold text-slate-500">Querying practitioner database...</p>
            </div>
          ) : isError || !doctors ? (
            <div className="text-center p-8 bg-white dark:bg-slate-900 border rounded-2xl">
              <p className="text-sm font-semibold text-rose-500">Error loading practitioners.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {doctors.map((doc: any) => (
                <div
                  key={doc.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-soft flex flex-col justify-between hover-lift relative overflow-hidden"
                >
                  <div>
                    {/* Status Badge */}
                    <div className="absolute top-4 right-4">
                      {doc.availability ? (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-full">
                          <CheckCircle className="w-3 h-3" />
                          Available
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-slate-500 bg-slate-50 dark:bg-slate-850 px-2 py-0.5 rounded-full">
                          <XCircle className="w-3 h-3" />
                          Away
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 dark:bg-primary/20 text-primary flex items-center justify-center font-bold text-lg">
                        {doc.user.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-950 dark:text-white text-sm">{doc.user.name}</h3>
                        <p className="text-xs text-primary font-semibold">{doc.specialization}</p>
                      </div>
                    </div>

                    <div className="mt-5 space-y-2.5 text-xs text-slate-650 dark:text-slate-400">
                      <div className="flex items-center gap-2">
                        <Building className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <span className="font-medium text-slate-500 dark:text-slate-450">{doc.department.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <span className="font-semibold text-slate-800 dark:text-slate-300">{doc.qualification}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <span className="font-medium">{doc.experience} Years Practice</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <span className="font-medium">{doc.workingHours} Shift</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <span className="font-bold text-slate-900 dark:text-white">
                          {formatCurrency(doc.consultationFee)} Consultation
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Admin actions */}
                  {currentUser?.role === 'ADMIN' && (
                    <div className="mt-5 pt-4 border-t flex justify-end gap-1">
                      <button
                        onClick={() => handleEditClick(doc)}
                        className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-primary transition-colors"
                        title="Edit Doctor Settings"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Remove ${doc.user.name}? This will delete the doctor's user account.`)) {
                            deleteMutation.mutate(doc.id);
                          }
                        }}
                        className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-rose-500 transition-colors"
                        title="Delete Doctor Profile"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
export default Doctors;
