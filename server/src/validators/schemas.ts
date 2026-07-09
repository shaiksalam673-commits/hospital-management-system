import { z } from 'zod';

// Auth Validations
export const LoginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
  }),
});

export const ChangePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters'),
  }),
});

export const ForgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
  }),
});

export const ResetPasswordSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    code: z.string().min(6, 'Code must be exactly 6 digits').max(6),
    newPassword: z.string().min(6, 'New password must be at least 6 characters'),
  }),
});

// Patient Validations
export const PatientSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    dob: z.string().or(z.date()).transform((val) => new Date(val)),
    age: z.number().or(z.string().regex(/^\d+$/).transform(Number)).refine((n) => n >= 0 && n <= 130, 'Age must be between 0 and 130'),
    gender: z.enum(['Male', 'Female', 'Other']),
    bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
    phone: z.string().min(5, 'Phone number must be at least 5 digits'),
    email: z.string().email('Invalid email address').optional().or(z.literal('')),
    address: z.string().min(5, 'Address must be at least 5 characters'),
    emergencyContact: z.string().min(5, 'Emergency contact is required'),
    insuranceDetails: z.string().optional().or(z.literal('')),
    allergies: z.string().optional().or(z.literal('')),
    medicalHistory: z.string().optional().or(z.literal('')),
  }),
});

// Doctor Validations
export const DoctorSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Doctor name is required'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters').optional().or(z.literal('')),
    phone: z.string().min(5, 'Phone number is required'),
    departmentId: z.string().uuid('Invalid department reference'),
    specialization: z.string().min(2, 'Specialization is required'),
    qualification: z.string().min(2, 'Qualification is required'),
    experience: z.number().or(z.string().regex(/^\d+$/).transform(Number)).refine((n) => n >= 0, 'Experience must be non-negative'),
    workingHours: z.string().min(2, 'Working hours is required'),
    consultationFee: z.number().or(z.string().regex(/^\d+(\.\d{1,2})?$/).transform(Number)).refine((n) => n >= 0, 'Consultation fee must be non-negative'),
    availability: z.boolean().optional(),
  }),
});

// Appointment Validations
export const AppointmentSchema = z.object({
  body: z.object({
    patientId: z.string().uuid('Invalid patient identifier'),
    doctorId: z.string().uuid('Invalid doctor identifier'),
    dateTime: z.string().transform((val) => new Date(val)),
    notes: z.string().optional().or(z.literal('')),
  }),
});

export const RescheduleSchema = z.object({
  body: z.object({
    dateTime: z.string().transform((val) => new Date(val)),
  }),
});

// Billing Validations
export const BillSchema = z.object({
  body: z.object({
    patientId: z.string().uuid('Invalid patient reference'),
    appointmentId: z.string().uuid('Invalid appointment reference').optional(),
    consultationCharges: z.number().or(z.string().transform(Number)).default(0),
    medicineCharges: z.number().or(z.string().transform(Number)).default(0),
    labCharges: z.number().or(z.string().transform(Number)).default(0),
    discount: z.number().or(z.string().transform(Number)).default(0),
  }),
});

export const PaymentSchema = z.object({
  body: z.object({
    amount: z.number().or(z.string().transform(Number)).refine((n) => n > 0, 'Payment amount must be greater than 0'),
    method: z.enum(['CASH', 'CARD', 'INSURANCE', 'BANK_TRANSFER']),
    transactionId: z.string().optional().or(z.literal('')),
  }),
});

// Pharmacy Validations
export const MedicineSchema = z.object({
  body: z.object({
    code: z.string().min(2, 'Medicine SKU code is required'),
    name: z.string().min(2, 'Medicine name is required'),
    batchNumber: z.string().min(2, 'Batch number is required'),
    expiryDate: z.string().transform((val) => new Date(val)),
    supplierId: z.string().uuid('Invalid supplier reference'),
    purchasePrice: z.number().or(z.string().transform(Number)).refine((n) => n >= 0, 'Purchase price must be positive'),
    sellingPrice: z.number().or(z.string().transform(Number)).refine((n) => n >= 0, 'Selling price must be positive'),
    currentStock: z.number().or(z.string().transform(Number)).refine((n) => n >= 0, 'Stock count must be positive'),
    minimumStock: z.number().or(z.string().transform(Number)).optional().default(10),
  }),
});

export const SupplierSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Supplier name is required'),
    contactName: z.string().optional().or(z.literal('')),
    phone: z.string().min(5, 'Phone number is required'),
    email: z.string().email('Invalid email').optional().or(z.literal('')),
    address: z.string().optional().or(z.literal('')),
  }),
});
