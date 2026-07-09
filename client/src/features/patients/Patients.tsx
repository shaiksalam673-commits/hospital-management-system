import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../../services/api';
import {
  Search,
  Plus,
  ArrowUpDown,
  Phone,
  Mail,
  Calendar,
  AlertTriangle,
  History,
  FileText,
  User,
  HeartPulse,
  ChevronLeft,
  ChevronRight,
  Shield,
  Loader2,
  Trash2,
  Edit3,
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../lib/utils';
import { useToastStore } from '../../store/toastStore';
import { useAuthStore } from '../../store/authStore';

// Validation Schema
const patientFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  dob: z.string().min(1, 'Date of birth is required'),
  age: z.coerce.number().min(0).max(125),
  gender: z.string().min(1, 'Gender is required'),
  bloodGroup: z.string().min(1, 'Blood group is required'),
  phone: z.string().min(5, 'Valid phone number is required'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  address: z.string().min(5, 'Address is required'),
  emergencyContact: z.string().min(5, 'Emergency contact detail is required'),
  insuranceDetails: z.string().optional().or(z.literal('')),
  allergies: z.string().optional().or(z.literal('')),
  medicalHistory: z.string().optional().or(z.literal('')),
});

type PatientFormValues = z.infer<typeof patientFormSchema>;

export const Patients: React.FC = () => {
  const queryClient = useQueryClient();
  const toast = useToastStore();
  const { user: currentUser } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();

  // URL state queries
  const searchQuery = searchParams.get('search') || '';
  const page = parseInt(searchParams.get('page') || '1', 10);
  const genderFilter = searchParams.get('gender') || '';
  const bloodGroupFilter = searchParams.get('bloodGroup') || '';
  const selectedPatientId = searchParams.get('id') || null;
  const showCreateForm = searchParams.get('create') === 'true';

  const [editingPatient, setEditingPatient] = useState<any | null>(null);

  // Fetch patients registry list
  const { data: registry, isLoading, isError } = useQuery({
    queryKey: ['patients', searchQuery, page, genderFilter, bloodGroupFilter],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '8',
        ...(searchQuery && { search: searchQuery }),
        ...(genderFilter && { gender: genderFilter }),
        ...(bloodGroupFilter && { bloodGroup: bloodGroupFilter }),
      });
      const res = await api.get(`/patients?${params.toString()}`);
      return res.data;
    },
  });

  // Fetch selected patient EMR profile details
  const { data: patientDetails, isLoading: isLoadingDetails } = useQuery({
    queryKey: ['patientDetails', selectedPatientId],
    queryFn: async () => {
      if (!selectedPatientId) return null;
      const res = await api.get(`/patients/${selectedPatientId}`);
      return res.data.data;
    },
    enabled: !!selectedPatientId,
  });

  // Patient mutations
  const createMutation = useMutation({
    mutationFn: async (data: PatientFormValues) => {
      return api.post('/patients', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      toast.success('Patient registered successfully');
      setSearchParams({ page: '1' });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to register patient');
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: PatientFormValues }) => {
      return api.put(`/patients/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      queryClient.invalidateQueries({ queryKey: ['patientDetails', selectedPatientId] });
      toast.success('Patient EMR updated successfully');
      setEditingPatient(null);
      if (selectedPatientId) {
        setSearchParams({ id: selectedPatientId });
      } else {
        setSearchParams({ page: page.toString() });
      }
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update patient');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return api.delete(`/patients/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      toast.success('Patient EMR deleted');
      setSearchParams({ page: '1' });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to delete record');
    },
  });

  // React Hook Form
  const {
    register: formRegister,
    handleSubmit,
    reset,
    formState: { errors: formErrors },
  } = useForm<PatientFormValues>({
    resolver: zodResolver(patientFormSchema),
  });

  const handleCreateSubmit = (values: PatientFormValues) => {
    if (editingPatient) {
      updateMutation.mutate({ id: editingPatient.id, data: values });
    } else {
      createMutation.mutate(values);
    }
  };

  const handleEditClick = (patient: any) => {
    setEditingPatient(patient);
    reset({
      name: patient.name,
      dob: new Date(patient.dob).toISOString().split('T')[0],
      age: patient.age,
      gender: patient.gender,
      bloodGroup: patient.bloodGroup,
      phone: patient.phone,
      email: patient.email || '',
      address: patient.address,
      emergencyContact: patient.emergencyContact,
      insuranceDetails: patient.insuranceDetails || '',
      allergies: patient.allergies || '',
      medicalHistory: patient.medicalHistory || '',
    });
    setSearchParams({ create: 'true' });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchParams((prev) => {
      prev.set('search', value);
      prev.set('page', '1'); // reset to page 1
      return prev;
    });
  };

  const setPage = (newPage: number) => {
    setSearchParams((prev) => {
      prev.set('page', newPage.toString());
      return prev;
    });
  };

  // 1. Patient EMR Detail View
  if (selectedPatientId && patientDetails) {
    const patient = patientDetails;
    return (
      <div className="space-y-6">
        <button
          onClick={() => setSearchParams({ page: page.toString() })}
          className="flex items-center gap-2 text-sm font-semibold text-slate-650 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Patient Registry
        </button>

        {/* EMR Profile Header */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-soft flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 dark:bg-primary/20 flex items-center justify-center font-bold text-2xl text-primary">
              {patient.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">{patient.name}</h2>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-850 text-slate-600 dark:text-slate-350">
                  {patient.mrn}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-450 mt-1 font-medium">
                {patient.gender} &bull; {patient.age} years old &bull; DOB: {formatDate(patient.dob)}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => handleEditClick(patient)}
              className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Edit Profile
            </button>
            {currentUser?.role === 'ADMIN' && (
              <button
                onClick={() => {
                  if (confirm('Delete this patient? This deletes all history, billing, and lab records.')) {
                    deleteMutation.mutate(patient.id);
                  }
                }}
                className="flex items-center gap-1.5 px-4 py-2 bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400 hover:bg-rose-100 rounded-xl text-xs font-semibold"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete EMR
              </button>
            )}
          </div>
        </div>

        {/* EMR Tabs: Demographics, Allergies & Clinical History */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Column 1 & 2: Main History and timeline */}
          <div className="lg:col-span-2 space-y-6">
            {/* Health Indicators */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-soft">
              <h3 className="text-sm font-bold text-slate-850 dark:text-white mb-3 uppercase tracking-wider flex items-center gap-2">
                <HeartPulse className="w-4.5 h-4.5 text-rose-500" />
                Clinical Alerts & Allergies
              </h3>
              <div className="flex gap-3 items-start p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 text-amber-900 dark:text-amber-200 text-xs leading-relaxed font-semibold">
                <AlertTriangle className="w-5 h-5 flex-shrink-0 text-amber-500" />
                <div>
                  <div className="font-bold">Active Allergies:</div>
                  <div className="mt-1 font-medium">{patient.allergies || 'No known allergies reported.'}</div>
                </div>
              </div>
              <div className="mt-4">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide">Primary Diagnostic Medical History</h4>
                <p className="mt-2 text-sm bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                  {patient.medicalHistory || 'No medical record history reported.'}
                </p>
              </div>
            </div>

            {/* Timeline */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-soft">
              <h3 className="text-sm font-bold text-slate-850 dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                <History className="w-4.5 h-4.5 text-primary" />
                EMR Treatment Timeline
              </h3>
              <div className="space-y-6 relative before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
                {patient.appointments.length === 0 && (
                  <p className="text-sm text-slate-450 dark:text-slate-500 pl-8">No medical event records in this timeline.</p>
                )}
                {patient.appointments.map((app: any) => (
                  <div key={app.id} className="relative pl-8">
                    <span className="absolute left-2 top-1.5 w-3.5 h-3.5 rounded-full border-4 border-white dark:border-slate-900 bg-primary ring-2 ring-primary/20" />
                    <div className="bg-slate-50 dark:bg-slate-850/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                      <div className="flex justify-between items-start">
                        <span className="text-xs font-bold text-slate-450 dark:text-slate-400">
                          {formatDate(app.dateTime)}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-primary/10 text-primary uppercase">
                          Appointment
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-1">
                        Consultation: {app.doctor.user.name}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">Specialty: {app.doctor.specialization}</p>
                      {app.notes && (
                        <div className="mt-2.5 text-xs text-slate-650 dark:text-slate-350 leading-relaxed font-semibold bg-white dark:bg-slate-900 p-2.5 rounded border border-slate-100 dark:border-slate-800">
                          <strong>Physician Notes:</strong> {app.notes}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Column 3: Contact details & Insurance */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-soft space-y-4">
              <h3 className="text-sm font-bold text-slate-850 dark:text-white uppercase tracking-wider flex items-center gap-2 pb-2 border-b">
                <User className="w-4.5 h-4.5 text-primary" />
                Contact Info
              </h3>
              <div className="flex items-center gap-3 text-sm">
                <Phone className="w-4 h-4 text-slate-450 flex-shrink-0" />
                <span className="text-slate-700 dark:text-slate-300 font-semibold">{patient.phone}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Mail className="w-4 h-4 text-slate-455 flex-shrink-0" />
                <span className="text-slate-700 dark:text-slate-300 font-semibold">{patient.email || 'N/A'}</span>
              </div>
              <div className="flex items-start gap-3 text-sm leading-relaxed">
                <Calendar className="w-4 h-4 text-slate-450 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="text-xs font-bold text-slate-450 block uppercase">Home Address</span>
                  <span className="text-slate-700 dark:text-slate-300 font-semibold">{patient.address}</span>
                </div>
              </div>
              <div className="pt-2 border-t mt-4">
                <span className="text-xs font-bold text-slate-450 block uppercase">Emergency Contact</span>
                <span className="text-sm text-slate-700 dark:text-slate-300 font-semibold block mt-1">
                  {patient.emergencyContact}
                </span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-soft space-y-4">
              <h3 className="text-sm font-bold text-slate-850 dark:text-white uppercase tracking-wider flex items-center gap-2 pb-2 border-b">
                <Shield className="w-4.5 h-4.5 text-emerald-500" />
                Insurance Provider
              </h3>
              <div>
                <span className="text-xs font-bold text-slate-450 block uppercase">Provider Policy Details</span>
                <span className="text-sm text-slate-700 dark:text-slate-300 font-bold block mt-1">
                  {patient.insuranceDetails || 'No insurance policy mapped.'}
                </span>
              </div>
              <div className="pt-2 border-t">
                <span className="text-xs font-bold text-slate-450 block uppercase">Blood Registry group</span>
                <span className="inline-block mt-1.5 px-3 py-1 bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/20 dark:border-rose-900/35 dark:text-rose-450 rounded-xl text-sm font-extrabold">
                  Group {patient.bloodGroup}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. Patient Registration Form
  if (showCreateForm) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => {
            setEditingPatient(null);
            setSearchParams({ page: page.toString() });
          }}
          className="flex items-center gap-2 text-sm font-semibold text-slate-650 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
        >
          <ChevronLeft className="w-4 h-4" />
          Cancel Registration
        </button>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-soft max-w-3xl mx-auto">
          <h2 className="text-xl font-bold text-slate-950 dark:text-white mb-1">
            {editingPatient ? 'Modify Patient EMR' : 'New Patient Registration'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-450 mb-6">
            Ensure details are matched to official ID records before submitting.
          </p>

          <form onSubmit={handleSubmit(handleCreateSubmit)} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Full Name</label>
                <input
                  type="text"
                  {...formRegister('name')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                  placeholder="John Doe"
                />
                {formErrors.name && (
                  <p className="text-[10px] mt-0.5 text-rose-600 dark:text-rose-400 font-semibold">{formErrors.name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Gender</label>
                <select
                  {...formRegister('gender')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none"
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                {formErrors.gender && (
                  <p className="text-[10px] mt-0.5 text-rose-600 dark:text-rose-400 font-semibold">{formErrors.gender.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Date of Birth</label>
                <input
                  type="date"
                  {...formRegister('dob')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                />
                {formErrors.dob && (
                  <p className="text-[10px] mt-0.5 text-rose-600 dark:text-rose-450 font-semibold">{formErrors.dob.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Calculated Age</label>
                <input
                  type="number"
                  {...formRegister('age')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                  placeholder="e.g. 45"
                />
                {formErrors.age && (
                  <p className="text-[10px] mt-0.5 text-rose-600 dark:text-rose-400 font-semibold">{formErrors.age.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Blood Group</label>
                <select
                  {...formRegister('bloodGroup')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none"
                >
                  <option value="">Select blood type</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
                {formErrors.bloodGroup && (
                  <p className="text-[10px] mt-0.5 text-rose-600 dark:text-rose-400 font-semibold">{formErrors.bloodGroup.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Contact Phone</label>
                <input
                  type="text"
                  {...formRegister('phone')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                  placeholder="+1-555-0199"
                />
                {formErrors.phone && (
                  <p className="text-[10px] mt-0.5 text-rose-600 dark:text-rose-400 font-semibold">{formErrors.phone.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Email Address (Optional)</label>
                <input
                  type="email"
                  {...formRegister('email')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                  placeholder="john.doe@example.com"
                />
                {formErrors.email && (
                  <p className="text-[10px] mt-0.5 text-rose-600 dark:text-rose-400 font-semibold">{formErrors.email.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Permanent Address</label>
              <input
                type="text"
                {...formRegister('address')}
                className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                placeholder="Street address, City, ZIP"
              />
              {formErrors.address && (
                <p className="text-[10px] mt-0.5 text-rose-600 dark:text-rose-450 font-semibold">{formErrors.address.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Emergency Contact Detail</label>
                <input
                  type="text"
                  {...formRegister('emergencyContact')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                  placeholder="Name (Phone Number)"
                />
                {formErrors.emergencyContact && (
                  <p className="text-[10px] mt-0.5 text-rose-600 dark:text-rose-450 font-semibold">{formErrors.emergencyContact.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Insurance Details (Optional)</label>
                <input
                  type="text"
                  {...formRegister('insuranceDetails')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                  placeholder="Policy Provider & ID"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Allergies (Optional)</label>
              <textarea
                {...formRegister('allergies')}
                rows={2}
                className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none"
                placeholder="Penicillin, Peanuts, Pollen..."
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Medical History Details (Optional)</label>
              <textarea
                {...formRegister('medicalHistory')}
                rows={3}
                className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none"
                placeholder="Hypertension history, previous surgeries, medications..."
              />
            </div>

            <div className="flex gap-2 justify-end pt-4">
              <button
                type="button"
                onClick={() => {
                  setEditingPatient(null);
                  setSearchParams({ page: page.toString() });
                }}
                className="px-5 py-2 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
                className="px-5 py-2 bg-primary text-white rounded-xl text-xs font-semibold hover:bg-primary/95 disabled:opacity-50 flex items-center gap-1.5"
              >
                {(createMutation.isPending || updateMutation.isPending) && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                )}
                Submit Records
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // 3. Default: Patient Listing Table
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Patient EMR Registry</h1>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Securely access electronic medical records, histories, and billing statements.
          </p>
        </div>

        {currentUser?.role !== 'DOCTOR' && (
          <button
            onClick={() => {
              setEditingPatient(null);
              setSearchParams({ create: 'true' });
            }}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-primary text-white font-semibold rounded-xl text-sm hover:bg-primary/95 transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            Register Patient
          </button>
        )}
      </div>

      {/* Filters & Search Panel */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-soft flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm transition-all"
            placeholder="Search by patient name, MRN, phone..."
          />
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          <select
            value={genderFilter}
            onChange={(e) => {
              setSearchParams((prev) => {
                prev.set('gender', e.target.value);
                prev.set('page', '1');
                return prev;
              });
            }}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300 text-xs font-semibold focus:outline-none cursor-pointer"
          >
            <option value="">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>

          <select
            value={bloodGroupFilter}
            onChange={(e) => {
              setSearchParams((prev) => {
                prev.set('bloodGroup', e.target.value);
                prev.set('page', '1');
                return prev;
              });
            }}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300 text-xs font-semibold focus:outline-none cursor-pointer"
          >
            <option value="">All Blood Types</option>
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Patient Table */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="mt-2 text-xs font-medium text-slate-500">Querying registry database...</p>
        </div>
      ) : isError || !registry ? (
        <div className="text-center p-8 bg-white dark:bg-slate-900 border rounded-2xl">
          <p className="text-sm font-semibold text-rose-500">Error loading patient registry records.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b bg-slate-50 dark:bg-slate-850/50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">MRN</th>
                  <th className="px-6 py-4">Patient Name</th>
                  <th className="px-6 py-4">Age / DOB</th>
                  <th className="px-6 py-4">Gender</th>
                  <th className="px-6 py-4">Blood Registry</th>
                  <th className="px-6 py-4">Contact Phone</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {registry.data.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-500 font-medium">
                      No patients match search filters.
                    </td>
                  </tr>
                ) : (
                  registry.data.map((patient: any) => (
                    <tr
                      key={patient.id}
                      className="hover:bg-slate-50/55 dark:hover:bg-slate-850/40 text-sm cursor-pointer transition-colors"
                      onClick={() => setSearchParams({ id: patient.id })}
                    >
                      <td className="px-6 py-4 font-bold text-xs text-primary">{patient.mrn}</td>
                      <td className="px-6 py-4 font-bold text-slate-950 dark:text-white">{patient.name}</td>
                      <td className="px-6 py-4 font-medium">
                        {patient.age}y &bull; <span className="text-xs text-slate-550">{formatDate(patient.dob)}</span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-xs">{patient.gender}</td>
                      <td className="px-6 py-4 font-semibold text-xs">
                        <span className="px-2 py-0.5 bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400 rounded-lg">
                          {patient.bloodGroup}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-650 dark:text-slate-400">{patient.phone}</td>
                      <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => setSearchParams({ id: patient.id })}
                            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-lg text-slate-500"
                            title="Open EMR File"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                          {currentUser?.role !== 'DOCTOR' && (
                            <button
                              onClick={() => handleEditClick(patient)}
                              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-lg text-slate-500"
                              title="Edit EMR Details"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          <div className="px-6 py-4 border-t flex justify-between items-center bg-slate-50/50 dark:bg-slate-850/20">
            <span className="text-xs text-slate-500 font-medium">
              Page {registry.pagination.skip / registry.pagination.take + 1} of{' '}
              {Math.ceil(registry.pagination.total / registry.pagination.take)}
            </span>
            <div className="flex gap-1">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="p-1.5 border dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-400 disabled:opacity-50"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={page * registry.pagination.take >= registry.pagination.total}
                onClick={() => setPage(page + 1)}
                className="p-1.5 border dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-400 disabled:opacity-50"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default Patients;
