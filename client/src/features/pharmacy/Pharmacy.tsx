import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../../services/api';
import {
  Search,
  Plus,
  Loader2,
  Trash2,
  Edit,
  Pill,
  AlertTriangle,
  Building,
  DollarSign,
  TrendingUp,
  XCircle,
  Truck,
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../lib/utils';
import { useToastStore } from '../../store/toastStore';
import { useAuthStore } from '../../store/authStore';

// Medicine Validation Schema
const medicineFormSchema = z.object({
  code: z.string().min(2, 'SKU Code is required'),
  name: z.string().min(2, 'Medicine name is required'),
  batchNumber: z.string().min(2, 'Batch number is required'),
  expiryDate: z.string().min(1, 'Expiry date is required'),
  supplierId: z.string().min(1, 'Please select a supplier'),
  purchasePrice: z.coerce.number().min(0),
  sellingPrice: z.coerce.number().min(0),
  currentStock: z.coerce.number().min(0),
  minimumStock: z.coerce.number().min(0).optional().default(10),
});

type MedicineFormValues = z.infer<typeof medicineFormSchema>;

export const Pharmacy: React.FC = () => {
  const queryClient = useQueryClient();
  const toast = useToastStore();
  const { user: currentUser } = useAuthStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);
  const [showExpiredOnly, setShowExpiredOnly] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState<any | null>(null);

  // Fetch medicines list
  const { data: medicines, isLoading, isError } = useQuery({
    queryKey: ['medicines', searchQuery, showLowStockOnly, showExpiredOnly],
    queryFn: async () => {
      const params = new URLSearchParams({
        ...(searchQuery && { search: searchQuery }),
        ...(showLowStockOnly && { lowStock: 'true' }),
        ...(showExpiredOnly && { expired: 'true' }),
      });
      const res = await api.get(`/pharmacy/medicines?${params.toString()}`);
      return res.data.data;
    },
  });

  // Fetch suppliers for form dropdown
  const { data: suppliers } = useQuery({
    queryKey: ['suppliers'],
    queryFn: async () => {
      const res = await api.get('/pharmacy/suppliers');
      return res.data.data;
    },
  });

  // Medicine Mutations
  const createMutation = useMutation({
    mutationFn: async (data: MedicineFormValues) => {
      return api.post('/pharmacy/medicines', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicines'] });
      toast.success('Medicine record created successfully');
      setShowForm(false);
      resetForm();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to save medicine record');
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: MedicineFormValues }) => {
      return api.put(`/pharmacy/medicines/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicines'] });
      toast.success('Medicine stock details updated');
      setEditingMedicine(null);
      setShowForm(false);
      resetForm();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update record');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return api.delete(`/pharmacy/medicines/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicines'] });
      toast.success('Medicine inventory record deleted');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to delete record');
    },
  });

  // Form setup
  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors },
  } = useForm<MedicineFormValues>({
    resolver: zodResolver(medicineFormSchema),
  });

  const handleEditClick = (med: any) => {
    setEditingMedicine(med);
    resetForm({
      code: med.code,
      name: med.name,
      batchNumber: med.batchNumber,
      expiryDate: new Date(med.expiryDate).toISOString().split('T')[0],
      supplierId: med.supplierId,
      purchasePrice: med.purchasePrice,
      sellingPrice: med.sellingPrice,
      currentStock: med.currentStock,
      minimumStock: med.minimumStock,
    });
    setShowForm(true);
  };

  const handleFormSubmit = (values: MedicineFormValues) => {
    if (editingMedicine) {
      updateMutation.mutate({ id: editingMedicine.id, data: values });
    } else {
      createMutation.mutate(values);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Pharmacy Stock Inventory</h1>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Monitor dispensary items, batch numbers, safety stock levels, and drug expiry dates.
          </p>
        </div>

        {currentUser?.role !== 'DOCTOR' && !showForm && (
          <button
            onClick={() => {
              setEditingMedicine(null);
              resetForm({
                code: '',
                name: '',
                batchNumber: '',
                expiryDate: '',
                supplierId: '',
                purchasePrice: 0,
                sellingPrice: 0,
                currentStock: 0,
                minimumStock: 15,
              });
              setShowForm(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-primary text-white font-semibold rounded-xl text-sm hover:bg-primary/95 transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            Add Stock Item
          </button>
        )}
      </div>

      {showForm ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-soft max-w-lg mx-auto">
          <h2 className="text-lg font-bold text-slate-955 dark:text-white mb-1">
            {editingMedicine ? 'Update Stock Item' : 'New Medicine Inventory Input'}
          </h2>
          <p className="text-xs text-slate-505 dark:text-slate-450 mb-6">
            Enter batch number, expiry date constraints, purchase cost, and alert thresholds.
          </p>

          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">SKU / Drug Code</label>
                <input
                  type="text"
                  {...register('code')}
                  disabled={!!editingMedicine}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm disabled:opacity-50"
                  placeholder="MED-PARA-100"
                />
                {errors.code && <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{errors.code.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Medicine Generic Name</label>
                <input
                  type="text"
                  {...register('name')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                  placeholder="Paracetamol 500mg"
                />
                {errors.name && <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{errors.name.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Batch Identifier</label>
                <input
                  type="text"
                  {...register('batchNumber')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                  placeholder="BATCH-2026A"
                />
                {errors.batchNumber && <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{errors.batchNumber.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Expiry Date</label>
                <input
                  type="date"
                  {...register('expiryDate')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                />
                {errors.expiryDate && <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{errors.expiryDate.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Distributor Supplier</label>
              <select
                {...register('supplierId')}
                className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-950 dark:text-white text-sm focus:outline-none"
              >
                <option value="">Select Supplier</option>
                {suppliers?.map((s: any) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              {errors.supplierId && <p className="text-[10px] mt-0.5 text-rose-600 font-semibold">{errors.supplierId.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Purchase Cost (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  {...register('purchasePrice')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                  placeholder="3.50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Selling Price (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  {...register('sellingPrice')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                  placeholder="6.00"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Initial Stock Count</label>
                <input
                  type="number"
                  {...register('currentStock')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                  placeholder="250"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Alert Limit threshold</label>
                <input
                  type="number"
                  {...register('minimumStock')}
                  className="mt-1 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm"
                  placeholder="15"
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-4">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-755 text-slate-705 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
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
                Save Item
              </button>
            </div>
          </form>
        </div>
      ) : (
        <>
          {/* Filters Dashboard */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-soft flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm transition-all"
                placeholder="Search stock by name, batch, SKU code..."
              />
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            </div>

            {/* Checkboxes */}
            <div className="flex items-center gap-4 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showLowStockOnly}
                  onChange={(e) => setShowLowStockOnly(e.target.checked)}
                  className="rounded border-slate-350 text-primary focus:ring-primary"
                />
                <span className="flex items-center gap-1 text-amber-600">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Low Stock alerts
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showExpiredOnly}
                  onChange={(e) => setShowExpiredOnly(e.target.checked)}
                  className="rounded border-slate-350 text-primary focus:ring-primary"
                />
                <span className="flex items-center gap-1 text-rose-600">
                  <XCircle className="w-3.5 h-3.5" />
                  Expired drugs
                </span>
              </label>
            </div>
          </div>

          {/* Medicines Grid Table */}
          {isLoading ? (
            <div className="text-center p-12 bg-white dark:bg-slate-900 border rounded-2xl animate-pulse">
              <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
              <p className="mt-2 text-xs font-semibold text-slate-500">Querying pharmacy stock ledger...</p>
            </div>
          ) : isError || !medicines ? (
            <div className="text-center p-8 bg-white dark:bg-slate-900 border rounded-2xl">
              <p className="text-sm font-semibold text-rose-500">Error loading stock list.</p>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-soft overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b bg-slate-50 dark:bg-slate-850/50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                      <th className="px-6 py-4">SKU / Code</th>
                      <th className="px-6 py-4">Medicine Item</th>
                      <th className="px-6 py-4">Batch Number</th>
                      <th className="px-6 py-4">Expiry Date</th>
                      <th className="px-6 py-4">Stock Levels</th>
                      <th className="px-6 py-4">Prices (Cost / Sell)</th>
                      {currentUser?.role !== 'DOCTOR' && <th className="px-6 py-4 text-right">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                    {medicines.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                          No stock items match search filters.
                        </td>
                      </tr>
                    ) : (
                      medicines.map((med: any) => {
                        const isLow = med.currentStock <= med.minimumStock;
                        const isExpired = new Date(med.expiryDate).getTime() < Date.now();

                        return (
                          <tr key={med.id} className="hover:bg-slate-50/55 dark:hover:bg-slate-850/30 text-sm">
                            <td className="px-6 py-4 font-bold text-xs text-primary">{med.code}</td>
                            <td className="px-6 py-4 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                              <Pill className="w-4 h-4 text-slate-400" />
                              {med.name}
                            </td>
                            <td className="px-6 py-4 text-xs font-bold text-slate-500">{med.batchNumber}</td>
                            <td className="px-6 py-4 text-xs">
                              <span className={`px-2.5 py-0.5 rounded-full font-bold ${
                                isExpired ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/20' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-350'
                              }`}>
                                {formatDate(med.expiryDate)}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <span className={`font-bold ${isLow ? 'text-amber-600' : 'text-slate-800 dark:text-slate-205'}`}>
                                  {med.currentStock}
                                </span>
                                {isLow && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-50 text-amber-700 rounded-full flex items-center gap-0.5">
                                    <AlertTriangle className="w-3 h-3" />
                                    Low stock
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-xs font-bold">
                              {formatCurrency(med.purchasePrice)} / {formatCurrency(med.sellingPrice)}
                            </td>
                            {currentUser?.role !== 'DOCTOR' && (
                              <td className="px-6 py-4 text-right">
                                <div className="flex gap-2 justify-end">
                                  <button
                                    onClick={() => handleEditClick(med)}
                                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-primary transition-colors"
                                    title="Edit Stock Item"
                                  >
                                    <Edit className="w-4 h-4" />
                                  </button>
                                  {currentUser?.role === 'ADMIN' && (
                                    <button
                                      onClick={() => {
                                        if (confirm(`Delete ${med.name} record?`)) {
                                          deleteMutation.mutate(med.id);
                                        }
                                      }}
                                      className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-rose-600 transition-colors"
                                      title="Delete Record"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            )}
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
export default Pharmacy;
