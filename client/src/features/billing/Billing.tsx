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
  Printer,
  DollarSign,
  FileText,
  Clock,
  Loader2,
  ChevronLeft,
  Calendar,
  CheckCircle,
  CreditCard,
  AlertCircle,
  Building,
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../lib/utils';
import { useToastStore } from '../../store/toastStore';

// Invoicing Validation Schema
const billFormSchema = z.object({
  patientId: z.string().min(1, 'Patient selection is required'),
  consultationCharges: z.coerce.number().min(0),
  medicineCharges: z.coerce.number().min(0),
  labCharges: z.coerce.number().min(0),
  discount: z.coerce.number().min(0),
});

type BillFormValues = z.infer<typeof billFormSchema>;

// Payment Validation Schema
const paymentFormSchema = z.object({
  amount: z.coerce.number().min(1, 'Payment amount must be greater than zero'),
  method: z.enum(['CASH', 'CARD', 'INSURANCE', 'BANK_TRANSFER']),
  transactionId: z.string().optional().or(z.literal('')),
});

type PaymentFormValues = z.infer<typeof paymentFormSchema>;

export const Billing: React.FC = () => {
  const queryClient = useQueryClient();
  const toast = useToastStore();
  const [searchParams, setSearchParams] = useSearchParams();

  // Selected state URL queries
  const selectedBillId = searchParams.get('id') || null;
  const showCreateForm = searchParams.get('create') === 'true';
  const [patientSearch, setPatientSearch] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // Fetch invoices list
  const { data: bills, isLoading, isError } = useQuery({
    queryKey: ['bills'],
    queryFn: async () => {
      const res = await api.get('/billing');
      return res.data.data;
    },
  });

  // Fetch single invoice details
  const { data: billDetails, isLoading: isLoadingDetails } = useQuery({
    queryKey: ['billDetails', selectedBillId],
    queryFn: async () => {
      if (!selectedBillId) return null;
      const res = await api.get(`/billing/${selectedBillId}`);
      return res.data.data;
    },
    enabled: !!selectedBillId,
  });

  // Search patients for autocomplete
  const { data: searchedPatients } = useQuery({
    queryKey: ['searchPatientsBilling', patientSearch],
    queryFn: async () => {
      if (!patientSearch) return [];
      const res = await api.get(`/patients?search=${patientSearch}&limit=5`);
      return res.data.data;
    },
    enabled: patientSearch.length >= 2,
  });

  // Billing Mutations
  const createMutation = useMutation({
    mutationFn: async (data: BillFormValues) => {
      return api.post('/billing', data);
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['bills'] });
      toast.success('Invoice generated successfully');
      setSearchParams({ id: res.data.data.id });
      resetBillForm();
      setPatientSearch('');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to generate invoice');
    },
  });

  const paymentMutation = useMutation({
    mutationFn: async (data: PaymentFormValues) => {
      return api.post(`/billing/${selectedBillId}/payments`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bills'] });
      queryClient.invalidateQueries({ queryKey: ['billDetails', selectedBillId] });
      toast.success('Payment recorded successfully');
      setShowPaymentModal(false);
      resetPaymentForm();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Payment recording failed');
    },
  });

  // React Hook Forms
  const {
    register: registerBill,
    handleSubmit: handleSubmitBill,
    setValue: setBillValue,
    watch: watchBill,
    reset: resetBillForm,
    formState: { errors: billErrors },
  } = useForm<BillFormValues>({
    resolver: zodResolver(billFormSchema),
    defaultValues: {
      patientId: '',
      consultationCharges: 0,
      medicineCharges: 0,
      labCharges: 0,
      discount: 0,
    },
  });

  const {
    register: registerPayment,
    handleSubmit: handleSubmitPayment,
    reset: resetPaymentForm,
    formState: { errors: paymentErrors },
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      amount: 0,
      method: 'CASH',
      transactionId: '',
    },
  });

  const selectedPatientVal = watchBill('patientId');
  const [selectedPatientName, setSelectedPatientName] = useState('');

  const handleCreateSubmit = (values: BillFormValues) => {
    createMutation.mutate(values);
  };

  const handlePaymentSubmit = (values: PaymentFormValues) => {
    paymentMutation.mutate(values);
  };

  const handlePrint = () => {
    window.print();
  };

  // 1. Detailed Invoice printable view
  if (selectedBillId && billDetails) {
    const bill = billDetails;
    const totalPaid = bill.payments.reduce((acc: number, curr: any) => acc + Number(curr.amount), 0);
    const outstanding = Number(bill.total) - totalPaid;

    return (
      <div className="space-y-6">
        <button
          onClick={() => setSearchParams({})}
          className="flex items-center gap-2 text-sm font-semibold text-slate-650 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 no-print"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Invoices Ledger
        </button>

        {/* Printable Invoice Container */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-soft print-shadow-none print-border max-w-3xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-start pb-6 border-b">
            <div>
              <h2 className="text-xl font-bold text-slate-950 dark:text-white uppercase tracking-tight flex items-center gap-2">
                <Building className="w-5 h-5 text-primary" />
                MediSwift General Hospital
              </h2>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                100 Medical Plaza, Healthcare City, HC 90210
                <br />
                Phone: +1-555-0199 | Email: billing@mediswift.com
              </p>
            </div>
            <div className="text-right">
              <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full uppercase mb-2 ${
                bill.status === 'PAID' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20' :
                bill.status === 'PARTIAL' ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/20' : 'bg-rose-50 text-rose-700 dark:bg-rose-950/20'
              }`}>
                {bill.status}
              </span>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-200">{bill.invoiceNumber}</h3>
              <p className="text-[10px] text-slate-450 mt-0.5">Date: {formatDate(bill.createdAt)}</p>
            </div>
          </div>

          {/* Billing Info */}
          <div className="grid grid-cols-2 gap-4 py-6 text-xs leading-relaxed border-b">
            <div>
              <span className="font-bold text-slate-400 uppercase tracking-wide">Billed To:</span>
              <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm mt-1">{bill.patient.name}</h4>
              <p className="text-slate-500 mt-0.5">
                MRN: {bill.patient.mrn}
                <br />
                Phone: {bill.patient.phone}
                <br />
                Address: {bill.patient.address}
              </p>
            </div>
            {bill.appointment && (
              <div className="text-right">
                <span className="font-bold text-slate-400 uppercase tracking-wide">Referral Physician:</span>
                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm mt-1">{bill.appointment.doctor.user.name}</h4>
                <p className="text-slate-500 mt-0.5">
                  Dept: {bill.appointment.doctor.department.name}
                  <br />
                  DateTime: {formatDate(bill.appointment.dateTime)}
                </p>
              </div>
            )}
          </div>

          {/* Cost Items Grid */}
          <table className="w-full text-left text-xs border-collapse mt-6">
            <thead>
              <tr className="border-b bg-slate-50 dark:bg-slate-850/50 text-slate-500 font-bold uppercase tracking-wider">
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3 text-right">Charges</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              <tr>
                <td className="px-4 py-3">Physician Consultation Charges</td>
                <td className="px-4 py-3 text-right">{formatCurrency(bill.consultationCharges)}</td>
              </tr>
              {Number(bill.medicineCharges) > 0 && (
                <tr>
                  <td className="px-4 py-3">Pharmacy Medicine Dispensary Fees</td>
                  <td className="px-4 py-3 text-right">{formatCurrency(bill.medicineCharges)}</td>
                </tr>
              )}
              {Number(bill.labCharges) > 0 && (
                <tr>
                  <td className="px-4 py-3">Laboratory Test Diagnostic Fees</td>
                  <td className="px-4 py-3 text-right">{formatCurrency(bill.labCharges)}</td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Summary charges */}
          <div className="mt-6 flex justify-end">
            <div className="w-64 space-y-2 text-xs font-semibold">
              {Number(bill.discount) > 0 && (
                <div className="flex justify-between text-slate-500">
                  <span>Discounts Applied:</span>
                  <span className="text-emerald-600">-{formatCurrency(bill.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-500">
                <span>Tax (5% Flat):</span>
                <span>{formatCurrency(bill.tax)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-slate-900 dark:text-white pt-2 border-t">
                <span>Grand Total:</span>
                <span>{formatCurrency(bill.total)}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-500">
                <span>Total Paid:</span>
                <span>{formatCurrency(totalPaid)}</span>
              </div>
              <div className="flex justify-between text-xs font-bold text-rose-500">
                <span>Balance Due:</span>
                <span>{formatCurrency(outstanding)}</span>
              </div>
            </div>
          </div>

          {/* Payments breakdown history */}
          {bill.payments.length > 0 && (
            <div className="mt-8 pt-6 border-t">
              <h4 className="text-xs font-bold text-slate-450 uppercase tracking-wider mb-3">Ledger Payments History</h4>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {bill.payments.map((p: any) => (
                  <div key={p.id} className="py-2 flex justify-between">
                    <div>
                      <span className="font-bold">{p.method} Payment</span>
                      <p className="text-[10px] text-slate-400 mt-0.5">TXN: {p.transactionId || 'N/A'}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-slate-800 dark:text-slate-200">{formatCurrency(p.amount)}</span>
                      <p className="text-[10px] text-slate-400 mt-0.5">{formatDate(p.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action buttons (hidden on print) */}
          <div className="mt-8 flex gap-2 justify-end no-print">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-5 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
            >
              <Printer className="w-4 h-4" />
              Print Receipt
            </button>

            {bill.status !== 'PAID' && (
              <button
                onClick={() => setShowPaymentModal(true)}
                className="flex items-center gap-1.5 px-5 py-2 bg-primary text-white rounded-xl text-xs font-semibold hover:bg-primary/95 shadow-md"
              >
                <DollarSign className="w-4 h-4" />
                Post Payment
              </button>
            )}
          </div>
        </div>

        {/* Post Payment Modal */}
        {showPaymentModal && (
          <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xl w-full max-w-sm">
              <h3 className="text-base font-bold text-slate-950 dark:text-white">Post Invoice Payment</h3>
              <p className="text-xs text-slate-550 dark:text-slate-400 mt-1">
                Outstanding Balance: <span className="font-bold text-slate-800 dark:text-slate-200">{formatCurrency(outstanding)}</span>
              </p>

              <form onSubmit={handleSubmitPayment(handlePaymentSubmit)} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Payment Amount ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    {...registerPayment('amount')}
                    className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                    placeholder="e.g. 150.00"
                  />
                  {paymentErrors.amount && (
                    <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{paymentErrors.amount.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Method</label>
                  <select
                    {...registerPayment('method')}
                    className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-950 dark:text-white text-sm focus:outline-none"
                  >
                    <option value="CASH">Cash</option>
                    <option value="CARD">Credit/Debit Card</option>
                    <option value="INSURANCE">Insurance Claim</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Transaction ID (Optional)</label>
                  <input
                    type="text"
                    {...registerPayment('transactionId')}
                    className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                    placeholder="e.g. TXN-182902"
                  />
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPaymentModal(false);
                      resetPaymentForm();
                    }}
                    className="px-4 py-2 border border-slate-200 dark:border-slate-755 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={paymentMutation.isPending}
                    className="px-4 py-2 bg-primary text-white rounded-xl text-xs font-semibold hover:bg-primary/95 disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {paymentMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Record Payment
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 2. Create Invoice Form
  if (showCreateForm) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => setSearchParams({})}
          className="flex items-center gap-2 text-sm font-semibold text-slate-650 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
        >
          <ChevronLeft className="w-4 h-4" />
          Cancel Invoice
        </button>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-soft max-w-lg mx-auto">
          <h2 className="text-xl font-bold text-slate-955 dark:text-white mb-1">Generate Patient Invoice</h2>
          <p className="text-xs text-slate-500 dark:text-slate-450 mb-6">
            Input medical consult, pharmacy drugs dispensaries, or laboratory diagnostic costs.
          </p>

          <form onSubmit={handleSubmitBill(handleCreateSubmit)} className="space-y-4">
            {/* Autocomplete Patient Search */}
            <div className="relative">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Select Patient</label>
              {!selectedPatientVal ? (
                <div className="relative mt-1">
                  <input
                    type="text"
                    value={patientSearch}
                    onChange={(e) => setPatientSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                    placeholder="Search by name or MRN (Min 2 chars)..."
                  />
                  <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                </div>
              ) : (
                <div className="mt-1 flex justify-between items-center bg-primary/10 text-primary p-2.5 rounded-xl text-xs font-semibold">
                  <span>{selectedPatientName}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setBillValue('patientId', '');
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
                        setBillValue('patientId', p.id);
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
              {billErrors.patientId && (
                <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{billErrors.patientId.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Consultation Charges ($)</label>
              <input
                type="number"
                {...registerBill('consultationCharges')}
                className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                placeholder="150"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Medicine Charges ($)</label>
              <input
                type="number"
                {...registerBill('medicineCharges')}
                className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                placeholder="45"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Laboratory Charges ($)</label>
              <input
                type="number"
                {...registerBill('labCharges')}
                className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                placeholder="80"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Discounts ($)</label>
              <input
                type="number"
                {...registerBill('discount')}
                className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                placeholder="10"
              />
            </div>

            <div className="flex gap-2 justify-end pt-4">
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="px-4 py-2 border border-slate-200 dark:border-slate-755 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="px-4 py-2 bg-primary text-white rounded-xl text-xs font-semibold hover:bg-primary/95 disabled:opacity-50 flex items-center gap-1.5"
              >
                {createMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Generate Invoice
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // 3. Default: Bills Invoices registry ledger
  return (
    <div className="space-y-6 no-print">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Billing & Invoices Ledger</h1>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Generate outpatient receipt invoices, track balances, and record clinical payments.
          </p>
        </div>

        <button
          onClick={() => setSearchParams({ create: 'true' })}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-primary text-white font-semibold rounded-xl text-sm hover:bg-primary/95 transition-all shadow-md"
        >
          <Plus className="w-4 h-4" />
          Generate Invoice
        </button>
      </div>

      {/* Grid List */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-slate-900 border rounded-2xl animate-pulse">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="mt-2 text-xs font-medium text-slate-500">Querying billing ledger...</p>
        </div>
      ) : isError || !bills ? (
        <div className="text-center p-8 bg-rose-50 dark:bg-rose-955/10 text-rose-500 border rounded-2xl">
          <AlertCircle className="w-8 h-8 mx-auto mb-2 text-rose-500" />
          <p className="text-sm font-semibold">Error querying invoice statements.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b bg-slate-50 dark:bg-slate-850/50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Invoice Number</th>
                  <th className="px-6 py-4">Patient Name</th>
                  <th className="px-6 py-4">Total Amount</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Issued Date</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {bills.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-500 font-semibold">
                      No invoices currently registered.
                    </td>
                  </tr>
                ) : (
                  bills.map((bill: any) => (
                    <tr
                      key={bill.id}
                      className="hover:bg-slate-50/55 dark:hover:bg-slate-850/40 text-sm cursor-pointer transition-colors"
                      onClick={() => setSearchParams({ id: bill.id })}
                    >
                      <td className="px-6 py-4 font-bold text-xs text-primary">{bill.invoiceNumber}</td>
                      <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">{bill.patient.name}</td>
                      <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-250">
                        {formatCurrency(bill.total)}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          bill.status === 'PAID' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20' :
                          bill.status === 'PARTIAL' ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/20' : 'bg-rose-50 text-rose-700 dark:bg-rose-950/20'
                        }`}>
                          {bill.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs font-semibold text-slate-500">{formatDate(bill.createdAt)}</td>
                      <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => setSearchParams({ id: bill.id })}
                          className="text-xs font-semibold text-primary hover:underline"
                        >
                          View Receipt
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
export default Billing;
