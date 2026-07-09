import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import {
  Users,
  UserCheck,
  Calendar,
  BedDouble,
  DollarSign,
  TrendingUp,
  Clock,
  PlusCircle,
  FileText,
  UserPlus,
  Loader2,
  CalendarDays,
  ShieldAlert,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { formatCurrency, formatDate, formatDateTime } from '../../lib/utils';
import { useAuthStore } from '../../store/authStore';

const COLORS = ['#0f766e', '#0284c7', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const { data: response, isLoading, error } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: async () => {
      const res = await api.get('/reports/dashboard-stats');
      return res.data.data;
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        {/* Title skeleton */}
        <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-md w-48" />

        {/* Stats Grid skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-28 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
              <div className="flex justify-between items-center">
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-16" />
                <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800" />
              </div>
              <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-24" />
            </div>
          ))}
        </div>

        {/* Charts Grid skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6" />
          <div className="h-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center border border-rose-200 dark:border-rose-800/30 rounded-2xl bg-rose-50 dark:bg-rose-950/20 text-rose-800 dark:text-rose-200">
        <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto mb-4" />
        <h3 className="font-bold text-lg">Error Fetching Clinical Analytics</h3>
        <p className="mt-1 text-sm">Failed to connect to backend server. Make sure the database is seeded and running.</p>
      </div>
    );
  }

  const { summary, charts, widgets } = response;

  const cardConfig = [
    { label: 'Total Patients', value: summary.totalPatients, icon: <Users className="w-5 h-5 text-sky-650" />, bg: 'bg-sky-50 dark:bg-sky-950/30' },
    { label: 'Active Doctors', value: summary.totalDoctors, icon: <UserCheck className="w-5 h-5 text-emerald-650" />, bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
    { label: "Today's Appointments", value: summary.todaysAppointments, icon: <Calendar className="w-5 h-5 text-teal-655" />, bg: 'bg-teal-50 dark:bg-teal-950/30' },
    { label: 'Available Beds', value: summary.availableBeds, icon: <BedDouble className="w-5 h-5 text-indigo-650" />, bg: 'bg-indigo-50 dark:bg-indigo-950/30' },
    { label: 'Total Revenue', value: formatCurrency(summary.revenue), icon: <DollarSign className="w-5 h-5 text-purple-650" />, bg: 'bg-purple-50 dark:bg-purple-950/30' },
    { label: 'Outstanding Balance', value: formatCurrency(summary.pendingBills), icon: <TrendingUp className="w-5 h-5 text-rose-650" />, bg: 'bg-rose-50 dark:bg-rose-950/30' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {user?.name}
          </h1>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            MediSwift Clinical Dashboard. Here is what is happening today.
          </p>
        </div>
      </div>

      {/* Stats Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {cardConfig.map((card, i) => (
          <div
            key={i}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-soft hover-lift"
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wide uppercase">
                {card.label}
              </span>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${card.bg}`}>
                {card.icon}
              </div>
            </div>
            <div className="mt-3 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Area Chart - Revenue History */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-soft">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Revenue Trend (Last 6 Months)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.monthlyRevenue}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f766e" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#0f766e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} style={{ fontSize: '12px', fill: '#64748b' }} />
                <YAxis tickLine={false} axisLine={false} style={{ fontSize: '12px', fill: '#64748b' }} tickFormatter={(v) => `₹${v}`} />
                <Tooltip formatter={(value) => [`₹${value}`, 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="#0f766e" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart - Patient Growth */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-soft">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Total Registered Patients Growth</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.patientGrowth}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} style={{ fontSize: '12px', fill: '#64748b' }} />
                <YAxis tickLine={false} axisLine={false} style={{ fontSize: '12px', fill: '#64748b' }} />
                <Tooltip formatter={(value) => [value, 'Patients']} />
                <Area type="monotone" dataKey="patients" stroke="#0284c7" strokeWidth={2.5} fillOpacity={0.1} fill="#0284c7" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pie Chart - Appointment Status distribution */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-soft lg:col-span-1">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Appointment Status Split</h3>
          <div className="h-56 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.appointmentAnalytics}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="count"
                  nameKey="status"
                >
                  {charts.appointmentAnalytics.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [value, 'Appointments']} />
                <Legend layout="horizontal" align="center" verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department Stats */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-soft lg:col-span-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Staff Doctors by Specialty Department</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.departmentStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
                <XAxis dataKey="department" tickLine={false} axisLine={false} style={{ fontSize: '11px', fill: '#64748b' }} />
                <YAxis tickLine={false} axisLine={false} style={{ fontSize: '12px', fill: '#64748b' }} />
                <Tooltip formatter={(value) => [value, 'Doctors']} />
                <Bar dataKey="doctors" fill="#0f766e" radius={[4, 4, 0, 0]} maxBarSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Dynamic Activity Widgets & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Appointments */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-soft lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Upcoming Consultation Schedules</h3>
            <button onClick={() => navigate('/appointments')} className="text-xs font-semibold text-primary hover:underline">
              View All
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {widgets.recentAppointments.map((app: any) => (
              <div key={app.id} className="py-3.5 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-slate-850 dark:text-slate-100">{app.patient.name}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-450 mt-0.5">
                    Attending: {app.doctor?.user?.name || 'Unknown Doctor'} {app.doctor?.department?.name ? `(${app.doctor.department.name})` : ''}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                    <CalendarDays className="w-3.5 h-3.5 text-slate-455" />
                    {formatDateTime(app.dateTime)}
                  </div>
                  <span className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    app.status === 'CONFIRMED' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20' :
                    app.status === 'PENDING' ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/20' : 'bg-rose-50 text-rose-700 dark:bg-rose-950/20'
                  }`}>
                    {app.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions Panel */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-soft lg:col-span-1 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Quick Operations</h3>
            <div className="grid grid-cols-1 gap-2.5">
              <button
                onClick={() => navigate('/patients?create=true')}
                className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 hover:bg-primary/5 dark:hover:bg-primary/15 rounded-xl border border-slate-100 dark:border-slate-800 transition-colors text-left"
              >
                <div className="w-9 h-9 rounded-lg bg-sky-50 dark:bg-sky-950/30 text-sky-650 flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">Register Patient</h4>
                  <p className="text-[10px] text-slate-450 dark:text-slate-400">Initialize a new EMR file</p>
                </div>
              </button>

              <button
                onClick={() => navigate('/appointments?book=true')}
                className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 hover:bg-primary/5 dark:hover:bg-primary/15 rounded-xl border border-slate-100 dark:border-slate-800 transition-colors text-left"
              >
                <div className="w-9 h-9 rounded-lg bg-teal-50 dark:bg-teal-950/30 text-teal-655 flex items-center justify-center">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">Book Appointment</h4>
                  <p className="text-[10px] text-slate-450 dark:text-slate-400">Schedule physician consultation</p>
                </div>
              </button>

              <button
                onClick={() => navigate('/billing?create=true')}
                className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 hover:bg-primary/5 dark:hover:bg-primary/15 rounded-xl border border-slate-100 dark:border-slate-800 transition-colors text-left"
              >
                <div className="w-9 h-9 rounded-lg bg-purple-50 dark:bg-purple-950/30 text-purple-650 flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">Generate Invoice</h4>
                  <p className="text-[10px] text-slate-450 dark:text-slate-400">Calculate fees and print bills</p>
                </div>
              </button>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-[10px] font-semibold text-slate-400 dark:text-slate-500 flex items-center gap-1.5 justify-center">
            <Clock className="w-3.5 h-3.5" />
            Session online since 2026
          </div>
        </div>
      </div>
    </div>
  );
};
export default Dashboard;
