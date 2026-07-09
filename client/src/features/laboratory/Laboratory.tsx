import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import api from '../../services/api';
import {
  FlaskConical,
  Plus,
  Loader2,
  Download,
  AlertCircle,
  FileCheck,
  Calendar,
  User,
  Stethoscope,
  XCircle,
  Upload,
} from 'lucide-react';
import { formatDate } from '../../lib/utils';
import { useToastStore } from '../../store/toastStore';
import { useAuthStore } from '../../store/authStore';

export const Laboratory: React.FC = () => {
  const queryClient = useQueryClient();
  const toast = useToastStore();
  const { user: currentUser } = useAuthStore();

  const [selectedStatus, setSelectedStatus] = useState('');
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState<any | null>(null);

  // Form states for test orders
  const [testName, setTestName] = useState('');
  const [patientId, setPatientId] = useState('');
  const [patientSearch, setPatientSearch] = useState('');

  // Form states for uploads
  const [resultSummary, setResultSummary] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);

  // Fetch laboratory reports
  const { data: reports, isLoading, isError } = useQuery({
    queryKey: ['laboratoryReports', selectedStatus],
    queryFn: async () => {
      const res = await api.get(`/laboratory?${selectedStatus ? `status=${selectedStatus}` : ''}`);
      return res.data.data;
    },
  });

  // Fetch patients for ordering test
  const { data: searchedPatients } = useQuery({
    queryKey: ['searchPatientsLab', patientSearch],
    queryFn: async () => {
      if (!patientSearch) return [];
      const res = await api.get(`/patients?search=${patientSearch}&limit=5`);
      return res.data.data;
    },
    enabled: patientSearch.length >= 2,
  });

  // Lab Mutations
  const orderMutation = useMutation({
    mutationFn: async (data: { testName: string; patientId: string; doctorId: string }) => {
      return api.post('/laboratory/request', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['laboratoryReports'] });
      toast.success('Lab test ordered successfully');
      setShowOrderModal(false);
      setTestName('');
      setPatientId('');
      setPatientSearch('');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to order lab test');
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async (id: string) => {
      return api.put(`/laboratory/${id}/cancel`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['laboratoryReports'] });
      toast.success('Lab test cancelled');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to cancel test');
    },
  });

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testName || !patientId || !currentUser?.doctorId) {
      toast.warning('Please select a patient and specify the test name');
      return;
    }
    orderMutation.mutate({
      testName,
      patientId,
      doctorId: currentUser.doctorId,
    });
  };

  const handleCompleteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resultSummary) {
      toast.warning('Please enter diagnostic result summary');
      return;
    }

    setIsSubmittingReport(true);
    const formData = new FormData();
    formData.append('resultSummary', resultSummary);
    if (selectedFile) {
      formData.append('report', selectedFile);
    }

    try {
      await api.put(`/laboratory/${showUploadModal.id}/complete`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      queryClient.invalidateQueries({ queryKey: ['laboratoryReports'] });
      toast.success('Lab results uploaded and report finalized');
      setShowUploadModal(null);
      setResultSummary('');
      setSelectedFile(null);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to upload reports');
    } finally {
      setIsSubmittingReport(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Laboratory Diagnostics</h1>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Order pathology screenings, upload attachments, and download diagnostic PDF reports.
          </p>
        </div>

        {currentUser?.role === 'DOCTOR' && currentUser?.doctorId && (
          <button
            onClick={() => setShowOrderModal(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-primary text-white font-semibold rounded-xl text-sm hover:bg-primary/95 transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            Order Lab Test
          </button>
        )}
      </div>

      {/* Filters Panel */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-soft flex gap-2 items-center">
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300 text-xs font-semibold focus:outline-none cursor-pointer"
        >
          <option value="">All Diagnostics Statuses</option>
          <option value="PENDING">Pending results</option>
          <option value="COMPLETED">Completed reports</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {/* Reports Grid List */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-slate-900 border rounded-2xl animate-pulse">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="mt-2 text-xs font-medium text-slate-500">Querying laboratory records...</p>
        </div>
      ) : isError || !reports ? (
        <div className="text-center p-8 bg-white dark:bg-slate-900 border rounded-2xl">
          <p className="text-sm font-semibold text-rose-500">Error loading laboratory data.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b bg-slate-50 dark:bg-slate-850/50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Test Name</th>
                  <th className="px-6 py-4">Patient MRN / Name</th>
                  <th className="px-6 py-4">Ordered By</th>
                  <th className="px-6 py-4">Test Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                {reports.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                      No laboratory screening records matching select filter.
                    </td>
                  </tr>
                ) : (
                  reports.map((r: any) => (
                    <tr key={r.id} className="hover:bg-slate-50/55 dark:hover:bg-slate-850/30 text-sm">
                      <td className="px-6 py-4 font-bold text-slate-950 dark:text-white flex items-center gap-2">
                        <FlaskConical className="w-4 h-4 text-slate-400" />
                        {r.testName}
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-bold block text-slate-850 dark:text-slate-200">{r.patient.name}</span>
                        <span className="text-[10px] text-slate-455 block font-bold">{r.patient.mrn}</span>
                      </td>
                      <td className="px-6 py-4 text-xs font-bold text-slate-500">{r.doctor.user.name}</td>
                      <td className="px-6 py-4 text-xs font-semibold text-slate-500">{formatDate(r.testDate)}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          r.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20' :
                          r.status === 'PENDING' ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/20' : 'bg-rose-50 text-rose-705 dark:bg-rose-950/20'
                        }`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex gap-2 justify-end">
                          {r.status === 'PENDING' && (currentUser?.role === 'DOCTOR' || currentUser?.role === 'ADMIN') && (
                            <>
                              <button
                                onClick={() => setShowUploadModal(r)}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-450 text-[10px] font-bold rounded-xl"
                              >
                                <Upload className="w-3.5 h-3.5" />
                                Finalize
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm('Cancel this screening test?')) {
                                    cancelMutation.mutate(r.id);
                                  }
                                }}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400 text-[10px] font-bold rounded-xl"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                Cancel
                              </button>
                            </>
                          )}

                          {r.status === 'COMPLETED' && r.attachmentUrl && (
                            <a
                              href={`http://localhost:5000${r.attachmentUrl}`}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl text-[10px] font-bold hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-300"
                            >
                              <Download className="w-3.5 h-3.5" />
                              Get PDF
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Order Test Modal */}
      {showOrderModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xl w-full max-w-md">
            <h3 className="text-base font-bold text-slate-950 dark:text-white">Order Diagnostic Test</h3>
            <p className="text-xs text-slate-500 dark:text-slate-455 mt-1">
              Select patient chart and type path screening test description.
            </p>

            <form onSubmit={handleOrderSubmit} className="mt-4 space-y-4">
              {/* Autocomplete Patient Search */}
              <div className="relative">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Search Patient</label>
                {!patientId ? (
                  <div className="relative mt-1">
                    <input
                      type="text"
                      value={patientSearch}
                      onChange={(e) => setPatientSearch(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                      placeholder="Type name or MRN (Min 2 chars)..."
                    />
                    <User className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  </div>
                ) : (
                  <div className="mt-1 flex justify-between items-center bg-primary/10 text-primary p-2.5 rounded-xl text-xs font-bold">
                    <span>{patientSearch || 'Selected Patient'}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setPatientId('');
                        setPatientSearch('');
                      }}
                      className="text-xs font-bold text-rose-500"
                    >
                      Change
                    </button>
                  </div>
                )}

                {/* Searched Results List */}
                {patientSearch.length >= 2 && searchedPatients && searchedPatients.length > 0 && !patientId && (
                  <div className="absolute left-0 right-0 top-full mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg z-10 divide-y overflow-hidden">
                    {searchedPatients.map((p: any) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setPatientId(p.id);
                          setPatientSearch(`${p.name} (${p.mrn})`);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold flex justify-between"
                      >
                        <span>{p.name}</span>
                        <span className="text-slate-400 font-bold">{p.mrn}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Test Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350">Diagnostic Screen Test Name</label>
                <input
                  type="text"
                  required
                  value={testName}
                  onChange={(e) => setTestName(e.target.value)}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                  placeholder="e.g. Complete Blood Count (CBC)"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowOrderModal(false);
                    setTestName('');
                    setPatientId('');
                    setPatientSearch('');
                  }}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-755 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={orderMutation.isPending}
                  className="px-4 py-2 bg-primary text-white rounded-xl text-xs font-semibold hover:bg-primary/95 disabled:opacity-50 flex items-center gap-1.5"
                >
                  {orderMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Issue Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload Results & Finalize Test Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xl w-full max-w-md">
            <h3 className="text-base font-bold text-slate-950 dark:text-white">Finalize Lab Diagnostics</h3>
            <p className="text-xs text-slate-550 dark:text-slate-400 mt-1">
              Test: <span className="font-bold">{showUploadModal.testName}</span> for patient {showUploadModal.patient.name}.
            </p>

            <form onSubmit={handleCompleteSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Diagnostic Summary Results</label>
                <textarea
                  required
                  rows={4}
                  value={resultSummary}
                  onChange={(e) => setResultSummary(e.target.value)}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none"
                  placeholder="Platelet counts: 155k/uL, RBC counts: 4.8m/uL. All other indexes normal range."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Upload Report File (Optional PDF/PNG)</label>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      setSelectedFile(e.target.files[0]);
                    }
                  }}
                  className="mt-1 block w-full text-xs text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowUploadModal(null);
                    setResultSummary('');
                    setSelectedFile(null);
                  }}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-755 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReport}
                  className="px-4 py-2 bg-primary text-white rounded-xl text-xs font-semibold hover:bg-primary/95 disabled:opacity-50 flex items-center gap-1.5"
                >
                  {isSubmittingReport && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Finalize Test
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default Laboratory;
