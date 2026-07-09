import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../../services/api';
import {
  CalendarDays,
  Plus,
  Search,
  User,
  Stethoscope,
  Clock,
  Loader2,
  Trash2,
  CheckCircle2,
  XCircle,
  FileText,
  AlertCircle,
  Edit2,
} from 'lucide-react';
import { formatDate, formatDateTime } from '../../lib/utils';
import { useToastStore } from '../../store/toastStore';
import { useAuthStore } from '../../store/authStore';

// Validation Schema
const appointmentFormSchema = z.object({
  patientId: z.string().min(1, 'Patient selection is required'),
  doctorId: z.string().min(1, 'Doctor selection is required'),
  dateTime: z.string().min(1, 'Date and time is required'),
  notes: z.string().optional().or(z.literal('')),
});

type AppointmentFormValues = z.infer<typeof appointmentFormSchema>;

export const Appointments: React.FC = () => {
  const queryClient = useQueryClient();
  const toast = useToastStore();
  const { user: currentUser } = useAuthStore();

  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState<any | null>(null);
  const [newRescheduleTime, setNewRescheduleTime] = useState('');
  const [patientSearch, setPatientSearch] = useState('');

  // Fetch appointments list
  const { data: appointments, isLoading } = useQuery({
    queryKey: ['appointments', selectedStatus, selectedDate, selectedDoctor],
    queryFn: async () => {
      const params = new URLSearchParams({
        ...(selectedStatus && { status: selectedStatus }),
        ...(selectedDate && { date: selectedDate }),
        ...(selectedDoctor && { doctorId: selectedDoctor }),
      });
      const res = await api.get(`/appointments?${params.toString()}`);
      return res.data.data;
    },
  });

  // Fetch doctors for selector
  const { data: doctors } = useQuery({
    queryKey: ['doctorsDropdown'],
    queryFn: async () => {
      const res = await api.get('/doctors');
      return res.data.data;
    },
  });

  // Search patients dynamically for booking autocomplete
  const { data: searchedPatients, isLoading: isSearchingPatients } = useQuery({
    queryKey: ['searchPatients', patientSearch],
    queryFn: async () => {
      if (!patientSearch) return [];
      const res = await api.get(`/patients?search=${patientSearch}&limit=5`);
      return res.data.data;
    },
    enabled: patientSearch.length >= 2,
  });

  // Appointment Mutations
  const bookMutation = useMutation({
    mutationFn: async (data: AppointmentFormValues) => {
      return api.post('/appointments', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Consultation booked successfully');
      setShowModal(false);
      reset();
      setPatientSearch('');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to book appointment');
    },
  });

  const rescheduleMutation = useMutation({
    mutationFn: async ({ id, dateTime }: { id: string; dateTime: string }) => {
      return api.put(`/appointments/${id}/reschedule`, { dateTime });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Appointment rescheduled successfully');
      setShowRescheduleModal(null);
      setNewRescheduleTime('');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to reschedule appointment');
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async (id: string) => {
      return api.put(`/appointments/${id}/cancel`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Appointment cancelled');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to cancel appointment');
    },
  });

  const completeMutation = useMutation({
    mutationFn: async (id: string) => {
      return api.put(`/appointments/${id}/complete`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Appointment consultation marked as complete');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to complete appointment');
    },
  });

  // React Hook Form
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentFormSchema),
    defaultValues: {
      patientId: '',
      doctorId: '',
      dateTime: '',
      notes: '',
    },
  });

  const selectedPatientVal = watch('patientId');
  const [selectedPatientName, setSelectedPatientName] = useState('');

  const handleBookSubmit = (values: AppointmentFormValues) => {
    bookMutation.mutate(values);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Consultation Schedules</h1>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Book consultations, reschedule patient shifts, and manage physician queues.
          </p>
        </div>

        {currentUser?.role !== 'DOCTOR' && (
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-primary text-white font-semibold rounded-xl text-sm hover:bg-primary/95 transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            Book Consultation
          </button>
        )}
      </div>

      {/* Filter panel */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-soft flex flex-wrap gap-3 items-center">
        {/* Date filter */}
        <div className="flex flex-col">
          <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase mb-1">Filter Date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-350 text-xs font-semibold focus:outline-none"
          />
        </div>

        {/* Doctor filter */}
        <div className="flex flex-col">
          <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase mb-1">Filter Doctor</label>
          <select
            value={selectedDoctor}
            onChange={(e) => setSelectedDoctor(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300 text-xs font-semibold focus:outline-none cursor-pointer"
          >
            <option value="">All Physicians</option>
            {doctors?.map((doc: any) => (
              <option key={doc.id} value={doc.id}>{doc.user.name}</option>
            ))}
          </select>
        </div>

        {/* Status filter */}
        <div className="flex flex-col">
          <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase mb-1">Filter Status</label>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300 text-xs font-semibold focus:outline-none cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Grid of consultations */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-slate-900 border rounded-2xl">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="mt-2 text-xs font-medium text-slate-500">Querying schedule database...</p>
        </div>
      ) : appointments?.length === 0 ? (
        <div className="text-center p-12 bg-white dark:bg-slate-900 border rounded-2xl">
          <CalendarDays className="w-12 h-12 text-slate-300 dark:text-slate-750 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">No appointments scheduled for selected filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {appointments.map((app: any) => (
            <div
              key={app.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-soft flex flex-col justify-between hover-lift relative"
            >
              <div>
                {/* Status indicator */}
                <div className="absolute top-4 right-4">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    app.status === 'CONFIRMED' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20' :
                    app.status === 'PENDING' ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/20' :
                    app.status === 'COMPLETED' ? 'bg-sky-50 text-sky-700 dark:bg-sky-950/20' : 'bg-rose-50 text-rose-700 dark:bg-rose-950/20'
                  }`}>
                    {app.status}
                  </span>
                </div>

                <div className="flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0 text-slate-600 dark:text-slate-300">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm">{app.patient.name}</h3>
                    <p className="text-[10px] text-slate-455 font-bold">{app.patient.mrn}</p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t space-y-2 text-xs text-slate-650 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-slate-450 flex-shrink-0" />
                    <div>
                      Attending: <span className="font-bold text-slate-800 dark:text-slate-200">{app.doctor.user.name}</span>
                      <p className="text-[10px] text-slate-450 mt-0.5">({app.doctor.department.name} - {app.doctor.specialization})</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    <span className="font-bold text-slate-800 dark:text-slate-250">{formatDateTime(app.dateTime)}</span>
                  </div>

                  {app.notes && (
                    <div className="mt-3 p-3 bg-slate-50 dark:bg-slate-850/40 rounded-xl leading-relaxed text-xs">
                      <strong>Reason:</strong> {app.notes}
                    </div>
                  )}
                </div>
              </div>

              {/* Status and Action Buttons */}
              <div className="mt-5 pt-3 border-t flex justify-end gap-1.5">
                {app.status !== 'COMPLETED' && app.status !== 'CANCELLED' && (
                  <>
                    {currentUser?.role !== 'DOCTOR' && (
                      <button
                        onClick={() => {
                          setNewRescheduleTime(new Date(app.dateTime).toISOString().slice(0, 16));
                          setShowRescheduleModal(app);
                        }}
                        className="flex items-center gap-1 px-3 py-1.5 border border-slate-200 dark:border-slate-750 hover:bg-slate-50 dark:hover:bg-slate-800 text-[10px] font-bold rounded-xl"
                      >
                        <Edit2 className="w-3 h-3" />
                        Reschedule
                      </button>
                    )}

                    {currentUser?.role !== 'RECEPTIONIST' && (
                      <button
                        onClick={() => {
                          if (confirm('Mark consultation as complete?')) {
                            completeMutation.mutate(app.id);
                          }
                        }}
                        className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-450 text-[10px] font-bold rounded-xl"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        Complete
                      </button>
                    )}

                    <button
                      onClick={() => {
                        if (confirm('Cancel this appointment?')) {
                          cancelMutation.mutate(app.id);
                        }
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400 text-[10px] font-bold rounded-xl"
                    >
                      <XCircle className="w-3 h-3" />
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Book Appointment Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xl w-full max-w-lg">
            <h3 className="text-lg font-bold text-slate-950 dark:text-white">Book Consultation Schedule</h3>
            <p className="text-xs text-slate-500 dark:text-slate-450 mt-1">
              Select patient demographics and choose an available physician.
            </p>

            <form onSubmit={handleSubmit(handleBookSubmit)} className="mt-4 space-y-4">
              {/* Autocomplete Patient Search */}
              <div className="relative">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Search Patient</label>
                {!selectedPatientVal ? (
                  <div className="relative mt-1">
                    <input
                      type="text"
                      value={patientSearch}
                      onChange={(e) => setPatientSearch(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                      placeholder="Type name or MRN (Min 2 chars)..."
                    />
                    <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  </div>
                ) : (
                  <div className="mt-1 flex justify-between items-center bg-primary/10 text-primary p-2 rounded-xl text-sm font-semibold">
                    <span>{selectedPatientName}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setValue('patientId', '');
                        setSelectedPatientName('');
                      }}
                      className="text-xs font-bold text-rose-500"
                    >
                      Change
                    </button>
                  </div>
                )}

                {/* Searched Results List */}
                {patientSearch.length >= 2 && searchedPatients && searchedPatients.length > 0 && !selectedPatientVal && (
                  <div className="absolute left-0 right-0 top-full mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg z-10 divide-y overflow-hidden">
                    {searchedPatients.map((p: any) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setValue('patientId', p.id);
                          setSelectedPatientName(`${p.name} (${p.mrn})`);
                          setPatientSearch('');
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold flex justify-between"
                      >
                        <span>{p.name}</span>
                        <span className="text-slate-400 font-bold">{p.mrn}</span>
                      </button>
                    ))}
                  </div>
                )}
                {formErrors.patientId && (
                  <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{formErrors.patientId.message}</p>
                )}
              </div>

              {/* Doctor Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Consulting Physician</label>
                <select
                  {...register('doctorId')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-950 dark:text-white text-sm focus:outline-none"
                >
                  <option value="">Select Doctor</option>
                  {doctors?.filter((d: any) => d.availability).map((doc: any) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.user.name} ({doc.department.name} - {doc.specialization})
                    </option>
                  ))}
                </select>
                {formErrors.doctorId && (
                  <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{formErrors.doctorId.message}</p>
                )}
              </div>

              {/* Date time picker */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Appointment DateTime</label>
                <input
                  type="datetime-local"
                  {...register('dateTime')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                />
                {formErrors.dateTime && (
                  <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{formErrors.dateTime.message}</p>
                )}
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Consultation Notes (Optional)</label>
                <textarea
                  {...register('notes')}
                  rows={3}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none"
                  placeholder="Complaint of symptoms, check-up routine..."
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    reset();
                    setPatientSearch('');
                  }}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-750 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={bookMutation.isPending}
                  className="px-4 py-2 bg-primary text-white rounded-xl text-xs font-semibold hover:bg-primary/95 disabled:opacity-50 flex items-center gap-1.5"
                >
                  {bookMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Schedule Consultation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {showRescheduleModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xl w-full max-w-sm">
            <h3 className="text-base font-bold text-slate-950 dark:text-white">Reschedule Appointment</h3>
            <p className="text-xs text-slate-550 dark:text-slate-400 mt-1">
              Select new datetime shift for patient {showRescheduleModal.patient.name}.
            </p>

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Choose New Shift</label>
                <input
                  type="datetime-local"
                  value={newRescheduleTime}
                  onChange={(e) => setNewRescheduleTime(e.target.value)}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowRescheduleModal(null);
                    setNewRescheduleTime('');
                  }}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-750 text-slate-750 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (newRescheduleTime) {
                      rescheduleMutation.mutate({
                        id: showRescheduleModal.id,
                        dateTime: newRescheduleTime,
                      });
                    }
                  }}
                  disabled={rescheduleMutation.isPending}
                  className="px-4 py-2 bg-primary text-white rounded-xl text-xs font-semibold hover:bg-primary/95 disabled:opacity-50 flex items-center gap-1.5"
                >
                  {rescheduleMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Reschedule
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default Appointments;
