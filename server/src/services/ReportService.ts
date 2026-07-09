import prisma from '../config/prisma';

export class ReportService {
  async getDashboardStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // 1. Core Summary Metrics
    const totalPatients = await prisma.patient.count();
    const totalDoctors = await prisma.doctor.count();
    
    const todaysAppointments = await prisma.appointment.count({
      where: {
        dateTime: {
          gte: today,
          lt: tomorrow,
        },
      },
    });

    // Sum of paid payments
    const revenueObj = await prisma.payment.aggregate({
      _sum: {
        amount: true,
      },
    });
    const revenue = Number(revenueObj._sum.amount || 0);

    // Sum of unpaid invoices
    const pendingBillsObj = await prisma.bill.aggregate({
      where: {
        status: {
          in: ['UNPAID', 'PARTIAL'],
        },
      },
      _sum: {
        total: true,
      },
    });
    
    // Total payments made for partial bills
    const partialPaymentsObj = await prisma.payment.aggregate({
      where: {
        bill: {
          status: 'PARTIAL',
        },
      },
      _sum: {
        amount: true,
      },
    });

    const pendingTotal = Number(pendingBillsObj._sum.total || 0) - Number(partialPaymentsObj._sum.amount || 0);

    // Bed capacity placeholder as static constant for current module
    const availableBeds = 45; 

    // 2. Charts Data
    // A. Monthly Revenue (group payments by month, e.g. for last 6 months)
    const payments = await prisma.payment.findMany({
      select: {
        amount: true,
        createdAt: true,
      },
    });

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyRevenueMap: Record<string, number> = {};
    
    payments.forEach((p) => {
      const date = new Date(p.createdAt);
      const label = `${months[date.getMonth()]} ${date.getFullYear()}`;
      monthlyRevenueMap[label] = (monthlyRevenueMap[label] || 0) + Number(p.amount);
    });

    const monthlyRevenue = Object.entries(monthlyRevenueMap).map(([month, amount]) => ({
      month,
      revenue: parseFloat(amount.toFixed(2)),
    })).slice(-6); // Last 6 active months

    // B. Appointment Analytics
    const appointmentCounts = await prisma.appointment.groupBy({
      by: ['status'],
      _count: {
        id: true,
      },
    });

    const appointmentAnalytics = appointmentCounts.map((a) => ({
      status: a.status,
      count: a._count.id,
    }));

    // C. Department Statistics (Doctor split)
    const departments = await prisma.department.findMany({
      include: {
        _count: {
          select: { doctors: true },
        },
      },
    });

    const departmentStats = departments.map((d) => ({
      department: d.name,
      doctors: d._count.doctors,
    }));

    // D. Patient growth (cumulative count by month)
    const patients = await prisma.patient.findMany({
      select: { createdAt: true },
      orderBy: { createdAt: 'asc' },
    });

    const patientGrowthMap: Record<string, number> = {};
    patients.forEach((p) => {
      const date = new Date(p.createdAt);
      const label = `${months[date.getMonth()]} ${date.getFullYear()}`;
      patientGrowthMap[label] = (patientGrowthMap[label] || 0) + 1;
    });

    let cumulativeTotal = 0;
    const patientGrowth = Object.entries(patientGrowthMap).map(([month, count]) => {
      cumulativeTotal += count;
      return {
        month,
        patients: cumulativeTotal,
      };
    });

    // 3. Activity Widgets
    const recentAppointments = await prisma.appointment.findMany({
      take: 5,
      include: {
        patient: {
          select: { name: true, mrn: true },
        },
        doctor: {
          include: {
            user: { select: { name: true } },
            department: { select: { name: true } },
          },
        },
      },
      orderBy: {
        dateTime: 'desc',
      },
    });

    const pendingBills = await prisma.bill.findMany({
      where: {
        status: { in: ['UNPAID', 'PARTIAL'] },
      },
      take: 5,
      include: {
        patient: { select: { name: true, mrn: true } },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const recentActivities = await prisma.auditLog.findMany({
      take: 6,
      include: {
        user: { select: { name: true, role: true } },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return {
      summary: {
        totalPatients,
        totalDoctors,
        todaysAppointments,
        availableBeds,
        revenue: parseFloat(revenue.toFixed(2)),
        pendingBills: parseFloat(pendingTotal.toFixed(2)),
      },
      charts: {
        monthlyRevenue,
        appointmentAnalytics,
        departmentStats,
        patientGrowth,
      },
      widgets: {
        recentAppointments,
        pendingBills,
        recentActivities,
      },
    };
  }

  // Raw Export Methods
  async getPatientsExport() {
    const list = await prisma.patient.findMany({
      select: {
        mrn: true,
        name: true,
        age: true,
        gender: true,
        bloodGroup: true,
        phone: true,
        email: true,
        address: true,
        emergencyContact: true,
        allergies: true,
        createdAt: true,
      },
    });
    return list;
  }

  async getDoctorsExport() {
    const list = await prisma.doctor.findMany({
      include: {
        user: { select: { name: true, email: true, phone: true } },
        department: { select: { name: true } },
      },
    });
    return list.map((d) => ({
      name: d.user.name,
      email: d.user.email,
      phone: d.user.phone || '',
      department: d.department.name,
      specialization: d.specialization,
      qualification: d.qualification,
      experience: `${d.experience} years`,
      consultationFee: Number(d.consultationFee),
      availability: d.availability ? 'Available' : 'Unavailable',
    }));
  }

  async getRevenueExport() {
    const list = await prisma.bill.findMany({
      include: {
        patient: { select: { name: true, mrn: true } },
        payments: true,
      },
    });
    return list.map((b) => ({
      invoiceNumber: b.invoiceNumber,
      patientName: b.patient.name,
      patientMRN: b.patient.mrn,
      consultationCharges: Number(b.consultationCharges),
      medicineCharges: Number(b.medicineCharges),
      labCharges: Number(b.labCharges),
      discount: Number(b.discount),
      tax: Number(b.tax),
      total: Number(b.total),
      status: b.status,
      paymentsMade: b.payments.reduce((acc, curr) => acc + Number(curr.amount), 0),
      createdAt: b.createdAt,
    }));
  }

  async getAppointmentsExport() {
    const list = await prisma.appointment.findMany({
      include: {
        patient: { select: { name: true, mrn: true } },
        doctor: { include: { user: { select: { name: true } } } },
      },
    });
    return list.map((a) => ({
      patientName: a.patient.name,
      patientMRN: a.patient.mrn,
      doctorName: a.doctor.user.name,
      dateTime: a.dateTime,
      status: a.status,
      notes: a.notes || '',
    }));
  }
}
