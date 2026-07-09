/// <reference types="node" />
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const DEPARTMENTS = [
  { name: 'Cardiology', code: 'CARD', desc: 'Heart and cardiovascular system treatments.' },
  { name: 'Pediatrics', code: 'PED', desc: 'Medical care for infants, children, and adolescents.' },
  { name: 'Neurology', code: 'NEUR', desc: 'Disorders of the nervous system.' },
  { name: 'Orthopedics', code: 'ORTH', desc: 'Musculoskeletal system, bones, and joints.' },
  { name: 'Oncology', code: 'ONC', desc: 'Diagnosis and treatment of cancer.' },
  { name: 'Gynecology', code: 'GYN', desc: 'Female reproductive system health.' },
  { name: 'Dermatology', code: 'DERM', desc: 'Skin, hair, and nails diagnostics and care.' },
  { name: 'Urology', code: 'UROL', desc: 'Urinary-tract system and male reproductive organs.' },
  { name: 'Ophthalmology', code: 'OPHT', desc: 'Eye and vision care.' },
  { name: 'Gastroenterology', code: 'GAST', desc: 'Digestive system and its disorders.' },
];

const SPECIALIZATIONS: Record<string, string[]> = {
  Cardiology: ['Interventional Cardiology', 'Electrophysiology', 'Heart Failure Specialist'],
  Pediatrics: ['Neonatology', 'Pediatric Allergy', 'Pediatric Cardiology'],
  Neurology: ['Neuro-oncology', 'Stroke Specialist', 'Neuromuscular Medicine'],
  Orthopedics: ['Joint Replacement', 'Spine Surgery', 'Sports Medicine'],
  Oncology: ['Medical Oncology', 'Radiation Oncology', 'Surgical Oncology'],
  Gynecology: ['Obstetrics', 'Reproductive Endocrinology', 'Gynecologic Oncology'],
  Dermatology: ['Cosmetic Dermatology', 'Dermatopathology', 'Mohs Surgery'],
  Urology: ['Pediatric Urology', 'Urologic Oncology', 'Renal Transplant'],
  Ophthalmology: ['Cornea Specialist', 'Glaucoma Specialist', 'Retina Specialist'],
  Gastroenterology: ['Hepatology', 'Clinical Gastroenterology', 'Pediatric Gastroenterology'],
};

const QUALIFICATIONS = ['MBBS, MD', 'MBBS, MS', 'MBBS, DNB', 'MD, DM', 'MS, MCh'];

const FIRST_NAMES = [
  'Aarav', 'Arjun', 'Vihaan', 'Aditya', 'Sai', 'Krishna', 'Rahul', 'Ananya', 'Diya', 'Pooja', 
  'Priya', 'Neha', 'Rohan', 'Kabir', 'Amit', 'Rajesh', 'Sanjay', 'Vikram', 'Divya', 'Deepika', 
  'Karan', 'Sunita', 'Geeta', 'Meera', 'Ravi', 'Anil', 'Sunil', 'Vijay', 'Kiran', 'Suresh', 
  'Mahesh', 'Ramesh', 'Harish', 'Dinesh', 'Ganesh', 'Kartik', 'Ashok', 'Dev', 'Raj', 'Yash', 
  'Abhishek', 'Vivek', 'Manish', 'Sandeep', 'Pankaj', 'Vijay', 'Alok', 'Deepak', 'Nikhil', 'Gaurav'
];

const LAST_NAMES = [
  'Sharma', 'Verma', 'Patel', 'Joshi', 'Mehta', 'Gupta', 'Singh', 'Nair', 'Iyer', 'Reddy', 
  'Kumar', 'Choudhury', 'Rao', 'Shinde', 'Kulkarni', 'Deshmukh', 'Mishra', 'Prasad', 'Das', 'Roy',
  'Pillai', 'Menon', 'Bose', 'Chatterjee', 'Mukherjee', 'Banerjee', 'Sen', 'Ghoshal', 'Dutta', 'Sarkar',
  'Yadav', 'Maurya', 'Tripathi', 'Pandey', 'Dubey', 'Tiwari', 'Chauhan', 'Rathore', 'Solanki', 'Jadeja'
];

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const GENDERS = ['Male', 'Female', 'Other'];
const STREETS = [
  'M.G. Road', 'Link Road', 'Brigade Road', 'S.V. Road', 'J.N. Road', 'G.S. Road', 
  'R.G. Baruah Road', 'G.B. Road', 'Chanakyapuri', 'Mall Road'
];
const CITIES = [
  'Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 
  'Ahmedabad', 'Jaipur', 'Lucknow'
];
const ALLERGIES = ['Penicillin', 'Sulfa drugs', 'Aspirin', 'Peanuts', 'Shellfish', 'Dust mites', 'Pollen', 'Latex', 'None', 'None', 'None', 'None'];
const DIAGNOSES = ['Essential Hypertension', 'Type 2 Diabetes Mellitus', 'Acute Bronchitis', 'Gastro-esophageal Reflux Disease', 'Hyperlipidemia', 'Allergic Rhinitis', 'Osteoarthritis', 'Asthma', 'Depressive Disorder', 'Migraine'];

async function main() {
  console.log('Seeding started...');

  const hashedPassword = await bcrypt.hash('Password@123', 10);

  // Clear existing database entries in correct order
  console.log('Cleaning existing data...');
  await prisma.auditLog.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.laboratoryReport.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.bill.deleteMany({});
  await prisma.appointment.deleteMany({});
  await prisma.medicine.deleteMany({});
  await prisma.supplier.deleteMany({});
  await prisma.doctor.deleteMany({});
  await prisma.department.deleteMany({});
  await prisma.patient.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.hospitalSettings.deleteMany({});

  // 1. Create Hospital Settings
  console.log('Seeding Hospital Settings...');
  const settings = await prisma.hospitalSettings.create({
    data: {
      id: 1,
      name: 'MediSwift Superspeciality Hospital',
      logoUrl: '/assets/logo.png',
      phone: '+91-11-25071111',
      email: 'billing@mediswift.in',
      address: 'Plot No. 15, Sector-10, Dwarka, New Delhi - 110075',
      primaryColor: '#0f766e',
      secondaryColor: '#ffffff',
    },
  });

  // 2. Create Departments
  console.log('Seeding Departments...');
  const departments = [];
  for (const dep of DEPARTMENTS) {
    const d = await prisma.department.create({
      data: {
        name: dep.name,
        code: dep.code,
        description: dep.desc,
      },
    });
    departments.push(d);
  }

  // 3. Create Users & Doctors
  console.log('Seeding Users and Doctors...');
  const doctorsList = [];

  // Seed default admin
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@mediswift.com',
      password: hashedPassword,
      name: 'Dr. Amit Sharma',
      role: 'ADMIN',
      phone: '+91-9876543210',
    },
  });

  // Seed default receptionist
  const receptionistUser = await prisma.user.create({
    data: {
      email: 'receptionist@mediswift.com',
      password: hashedPassword,
      name: 'Sunita Patel',
      role: 'RECEPTIONIST',
      phone: '+91-9876543211',
    },
  });

  // Seed 20 Doctors (2 for each department)
  for (let i = 0; i < 20; i++) {
    const dept = departments[i % departments.length];
    const docName = `Dr. ${FIRST_NAMES[i]} ${LAST_NAMES[i]}`;
    const docEmail = `doctor${i + 1}@mediswift.com`;

    const user = await prisma.user.create({
      data: {
        email: docEmail,
        password: hashedPassword,
        name: docName,
        role: 'DOCTOR',
        phone: `+91-98765-030${i.toString().padStart(2, '0')}`,
      },
    });

    const specs = SPECIALIZATIONS[dept.name];
    const spec = specs[i % specs.length];

    const doctor = await prisma.doctor.create({
      data: {
        userId: user.id,
        departmentId: dept.id,
        specialization: spec,
        qualification: QUALIFICATIONS[i % QUALIFICATIONS.length],
        experience: 5 + (i * 2) % 25,
        workingHours: '09:00 - 17:00',
        consultationFee: 500 + (i * 100) % 1500,
        availability: true,
      },
    });
    doctorsList.push(doctor);
  }

  // Create a default doctor user that maps to doctor@mediswift.com
  const defaultDocUser = await prisma.user.create({
    data: {
      email: 'doctor@mediswift.com',
      password: hashedPassword,
      name: 'Dr. Rajesh Nair',
      role: 'DOCTOR',
      phone: '+91-9876543212',
    },
  });
  const defaultDoc = await prisma.doctor.create({
    data: {
      userId: defaultDocUser.id,
      departmentId: departments[2].id, // Neurology
      specialization: 'Neurological Disorders',
      qualification: 'MBBS, MD, DM',
      experience: 25,
      workingHours: '10:00 - 16:00',
      consultationFee: 1500.00,
      availability: true,
    },
  });
  doctorsList.push(defaultDoc);

  // 4. Create Patients (50)
  console.log('Seeding Patients...');
  const patientsList = [];
  for (let i = 0; i < 50; i++) {
    const fName = FIRST_NAMES[i % FIRST_NAMES.length];
    const lName = LAST_NAMES[(i + 3) % LAST_NAMES.length];
    const gender = GENDERS[i % GENDERS.length];
    const bloodGroup = BLOOD_GROUPS[i % BLOOD_GROUPS.length];
    const age = 18 + (i * 3) % 70;
    const dob = new Date();
    dob.setFullYear(dob.getFullYear() - age);
    dob.setMonth(i % 12);
    dob.setDate((i * 7) % 28 + 1);

    const mrn = `MRN-${10000 + i}`;
    const email = `${fName.toLowerCase()}.${lName.toLowerCase()}@example.com`;
    const street = `${100 + i * 12}, ${STREETS[i % STREETS.length]}`;
    const city = CITIES[i % CITIES.length];
    const phone = `+91-98765-040${i.toString().padStart(2, '0')}`;

    const emergencyContact = `${FIRST_NAMES[(i + 5) % FIRST_NAMES.length]} ${LAST_NAMES[(i + 7) % LAST_NAMES.length]} (${phone})`;
    const allergies = ALLERGIES[i % ALLERGIES.length];
    const history = i % 3 === 0 ? `Diagnosed with ${DIAGNOSES[i % DIAGNOSES.length]} in ${(2015 + i % 10)}. Managed with lifestyle and medication.` : 'No significant medical history.';

    const p = await prisma.patient.create({
      data: {
        mrn,
        name: `${fName} ${lName}`,
        age,
        dob,
        gender,
        bloodGroup,
        phone,
        email,
        address: `${street}, ${city}`,
        emergencyContact,
        insuranceDetails: i % 2 === 0 ? `Star Health Policy #${88290 + i * 37}` : null,
        allergies,
        medicalHistory: history,
      },
    });
    patientsList.push(p);
  }

  // 5. Create Suppliers & Medicines
  console.log('Seeding Pharmacy Suppliers & Medicines...');
  const suppliers = [];
  const supplierNames = ['Cipla Pharmaceuticals', 'Sun Pharma Distributors', 'Dr. Reddy\'s RX Supplies', 'Lupin Labs', 'Aurobindo Medical Solutions'];
  for (let i = 0; i < supplierNames.length; i++) {
    const s = await prisma.supplier.create({
      data: {
        name: supplierNames[i],
        contactName: `Supplier Representative ${i + 1}`,
        phone: `+91-22-654300${i}`,
        email: `info@${supplierNames[i].toLowerCase().replace(/[^a-z0-9]/g, '')}.in`,
        address: `Plot ${50 + i * 20}, MIDC Industrial Area, Mumbai`,
      },
    });
    suppliers.push(s);
  }

  const MEDICINES_DATA = [
    { name: 'Paracetamol', code: 'MED-PARA-500' },
    { name: 'Amoxicillin', code: 'MED-AMOX-250' },
    { name: 'Ibuprofen', code: 'MED-IBU-400' },
    { name: 'Atorvastatin (Lipitor)', code: 'MED-LIP-10' },
    { name: 'Metformin', code: 'MED-MET-500' },
    { name: 'Lisinopril', code: 'MED-LIS-20' },
    { name: 'Albuterol Inhaler', code: 'MED-ALB-100' },
    { name: 'Amlodipine', code: 'MED-AML-5' },
    { name: 'Omeprazole', code: 'MED-OMEP-20' },
    { name: 'Levothyroxine', code: 'MED-LEVO-50' },
  ];

  const medicinesList = [];
  for (let i = 0; i < 100; i++) {
    const baseMed = MEDICINES_DATA[i % MEDICINES_DATA.length];
    const code = `${baseMed.code}-${100 + i}`;
    const name = `${baseMed.name} (Batch ${String.fromCharCode(65 + (i % 6))})`;
    const supplier = suppliers[i % suppliers.length];
    const expiry = new Date();
    if (i % 15 === 0) {
      expiry.setMonth(expiry.getMonth() - 2); // Expired
    } else if (i % 12 === 0) {
      expiry.setMonth(expiry.getMonth() + 1); // Expiring soon
    } else {
      expiry.setFullYear(expiry.getFullYear() + 2); // Good
    }

    const m = await prisma.medicine.create({
      data: {
        code,
        name,
        batchNumber: `BATCH-${1000 + i}`,
        expiryDate: expiry,
        supplierId: supplier.id,
        purchasePrice: 20 + (i * 5) % 150,
        sellingPrice: 30 + (i * 10) % 300,
        currentStock: i % 10 === 0 ? 5 : 20 + (i * 8) % 150,
        minimumStock: 15,
      },
    });
    medicinesList.push(m);
  }

  // 6. Create Appointments (100)
  console.log('Seeding Appointments...');
  const appointmentsList = [];
  for (let i = 0; i < 100; i++) {
    const patient = patientsList[i % patientsList.length];
    const doctor = doctorsList[i % doctorsList.length];
    const date = new Date();
    const offsetDays = i < 50 ? -(50 - i) : (i - 50);
    date.setDate(date.getDate() + offsetDays);
    date.setHours(9 + (i % 8), (i % 4) * 15, 0, 0);

    let status = 'CONFIRMED';
    if (offsetDays < 0) {
      status = i % 10 === 0 ? 'CANCELLED' : 'COMPLETED';
    } else {
      status = i % 5 === 0 ? 'PENDING' : 'CONFIRMED';
    }

    const app = await prisma.appointment.create({
      data: {
        patientId: patient.id,
        doctorId: doctor.id,
        dateTime: date,
        status,
        notes: i % 4 === 0 ? `Follow up on health conditions. Complaint of standard symptoms.` : 'Routine check-up.',
      },
    });
    appointmentsList.push(app);
  }

  // 7. Create Bills & Payments (100)
  console.log('Seeding Bills and Payments...');
  for (let i = 0; i < 100; i++) {
    const appointment = appointmentsList[i];
    const patient = patientsList[i % patientsList.length];
    const consultation = 500 + (i * 100) % 1000;
    const medicineCharges = i % 3 === 0 ? 350 + i * 15 : 0;
    const labCharges = i % 4 === 0 ? 800 : 0;
    const discount = i % 5 === 0 ? 100 : 0;
    const subtotal = consultation + medicineCharges + labCharges - discount;
    const tax = subtotal * 0.18; // 18% GST standard healthcare service tax
    const total = subtotal + tax;

    let status = 'UNPAID';
    if (i < 80) {
      status = 'PAID';
    } else if (i < 90) {
      status = 'PARTIAL';
    }

    const bill = await prisma.bill.create({
      data: {
        invoiceNumber: `INV-${20260000 + i}`,
        patientId: patient.id,
        appointmentId: appointment.id,
        consultationCharges: consultation,
        medicineCharges,
        labCharges,
        discount,
        tax,
        total,
        status,
        createdAt: appointment.dateTime,
      },
    });

    if (status === 'PAID') {
      await prisma.payment.create({
        data: {
          billId: bill.id,
          amount: total,
          method: i % 3 === 0 ? 'CASH' : i % 3 === 1 ? 'CARD' : 'INSURANCE',
          transactionId: `TXN-${990000 + i}`,
          createdAt: appointment.dateTime,
        },
      });
    } else if (status === 'PARTIAL') {
      await prisma.payment.create({
        data: {
          billId: bill.id,
          amount: total / 2,
          method: 'CASH',
          transactionId: `TXN-${990000 + i}`,
          createdAt: appointment.dateTime,
        },
      });
    }
  }

  // 8. Create Laboratory Reports (50)
  console.log('Seeding Laboratory Reports...');
  const tests = ['Complete Blood Count (CBC)', 'Basic Metabolic Panel', 'Lipid Panel', 'Urinalysis', 'Thyroid Panel', 'Liver Function Test', 'HbA1c Blood Test', 'Vitamin D Test', 'Rheumatoid Factor', 'Blood Clotting Test'];
  for (let i = 0; i < 50; i++) {
    const patient = patientsList[i % patientsList.length];
    const doctor = doctorsList[i % doctorsList.length];
    const status = i < 40 ? 'COMPLETED' : 'PENDING';
    const reportDate = new Date();
    reportDate.setDate(reportDate.getDate() - (50 - i));

    await prisma.laboratoryReport.create({
      data: {
        testName: tests[i % tests.length],
        patientId: patient.id,
        doctorId: doctor.id,
        testDate: reportDate,
        status,
        resultSummary: status === 'COMPLETED' ? `All values fall within the standard references ranges. Platelets: ${150 + i * 4}k/uL, RBC: ${4.2 + i * 0.05}m/uL.` : null,
        attachmentUrl: status === 'COMPLETED' ? `/uploads/reports/report-${1000 + i}.pdf` : null,
      },
    });
  }

  // 9. Notifications (10 for users)
  console.log('Seeding Notifications...');
  const adminNotifications = [
    { title: 'New Doctor Registered', message: 'Dr. Rajesh Nair has been added to the system.' },
    { title: 'Low Stock Warning', message: 'Paracetamol stock is below the minimum threshold.' },
    { title: 'Database Backup Completed', message: 'Daily backup executed successfully.' },
  ];
  for (const n of adminNotifications) {
    await prisma.notification.create({
      data: {
        userId: adminUser.id,
        title: n.title,
        message: n.message,
      },
    });
  }

  // 10. Audit Logs
  console.log('Seeding Audit Logs...');
  await prisma.auditLog.create({
    data: {
      userId: adminUser.id,
      action: 'USER_LOGIN',
      ipAddress: '127.0.0.1',
      details: 'Admin user logged in from local workstation.',
    },
  });
  await prisma.auditLog.create({
    data: {
      userId: adminUser.id,
      action: 'SYSTEM_SETTINGS_UPDATE',
      ipAddress: '127.0.0.1',
      details: 'Hospital settings initialized.',
    },
  });

  console.log('Database seeding finished successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
