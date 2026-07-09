import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import {
  FileText,
  Download,
  FileBarChart2,
  TrendingUp,
  CreditCard,
  Users,
  Calendar,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { formatCurrency } from '../../lib/utils';

export const Reports: React.FC = () => {
  const [downloading, setDownloading] = useState<string | null>(null);

  // Fetch dashboard summary for basic reporting context
  const { data: stats, isLoading, isError } = useQuery({
    queryKey: ['reportsOverviewStats'],
    queryFn: async () => {
      const res = await api.get('/reports/dashboard-stats');
      return res.data.data;
    },
  });

  const handleExport = async (type: 'patients' | 'doctors' | 'revenue' | 'appointments') => {
    setDownloading(type);
    try {
      // Trigger native browser download by calling backend endpoint directly
      const response = await api.get(`/reports/export/${type}`, {
        responseType: 'blob', // Critical for file downloads
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${type}_report_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      alert(`Exporting ${type} report failed.`);
    } finally {
      setDownloading(null);
    }
  };

  const reportCards = [
    {
      id: 'patients',
      title: 'Patient EMR Demographics',
      desc: 'Export complete patient profile registry listing. Includes blood group indexes and allergy alerts.',
      icon: <Users className="w-6 h-6 text-sky-655" />,
      bg: 'bg-sky-50 dark:bg-sky-950/20',
    },
    {
      id: 'doctors',
      title: 'Medical Practitioners list',
      desc: 'Export registered physician specialties, qualifications, experience indicators, and consultation shifts.',
      icon: <FileText className="w-6 h-6 text-emerald-650" />,
      bg: 'bg-emerald-50 dark:bg-emerald-950/20',
    },
    {
      id: 'revenue',
      title: 'Ledger Invoicing & Revenue',
      desc: 'Export complete accounting bill invoice logs. Includes consultation charges, taxes, discounts, and payment status.',
      icon: <CreditCard className="w-6 h-6 text-purple-650" />,
      bg: 'bg-purple-50 dark:bg-purple-950/20',
    },
    {
      id: 'appointments',
      title: 'Consultations Appointments',
      desc: 'Export booking history. Includes doctor queues status and scheduled consultation timestamps.',
      icon: <Calendar className="w-6 h-6 text-teal-655" />,
      bg: 'bg-teal-50 dark:bg-teal-950/20',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Clinical Reports & Exports</h1>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Generate auditing records and export clinical registries as CSV files for hospital operations.
        </p>
      </div>

      {isLoading ? (
        <div className="text-center p-12 bg-white dark:bg-slate-900 border rounded-2xl animate-pulse">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
          <p className="mt-2 text-xs font-semibold text-slate-550">Compiling database metrics...</p>
        </div>
      ) : isError || !stats ? (
        <div className="text-center p-8 bg-rose-50 border rounded-2xl text-rose-500">
          <AlertCircle className="w-8 h-8 mx-auto mb-2" />
          <p className="text-sm font-semibold">Error querying clinic statistics.</p>
        </div>
      ) : (
        <>
          {/* Quick Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-soft">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Total Registered Patients</span>
              <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{stats.summary.totalPatients}</h3>
              <p className="text-[10px] text-slate-450 mt-1 font-semibold">Accumulated EMR records database</p>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-soft">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Total Ledger Payments</span>
              <h3 className="text-2xl font-extrabold text-emerald-650 mt-1">{formatCurrency(stats.summary.revenue)}</h3>
              <p className="text-[10px] text-slate-450 mt-1 font-semibold">Financial audits reconciled</p>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-soft">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Pending Invoice Balances</span>
              <h3 className="text-2xl font-extrabold text-amber-600 mt-1">{formatCurrency(stats.summary.pendingBills)}</h3>
              <p className="text-[10px] text-slate-450 mt-1 font-semibold">Outstanding outpatient fees due</p>
            </div>
          </div>

          {/* Export Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reportCards.map((card) => (
              <div
                key={card.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-soft flex gap-5 items-start justify-between hover-lift"
              >
                <div className="flex gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.bg}`}>
                    {card.icon}
                  </div>
                  <div className="flex-1 space-y-1">
                    <h3 className="font-bold text-slate-900 dark:text-white text-base">{card.title}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-semibold">{card.desc}</p>
                  </div>
                </div>

                <button
                  onClick={() => handleExport(card.id as any)}
                  disabled={downloading !== null}
                  className="flex items-center gap-1 px-4 py-2 bg-slate-100 hover:bg-primary hover:text-white dark:bg-slate-850 dark:hover:bg-primary transition-all text-slate-700 dark:text-slate-250 rounded-xl text-xs font-bold disabled:opacity-50"
                >
                  {downloading === card.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  Export
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
export default Reports;
