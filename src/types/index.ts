export interface Student {
  id?: string;
  name: string;
  dob: string;
  studentNumber: string;
  batch: string;
  gender: 'Male' | 'Female' | 'Other';
  department: string;
  homeDistrict: string;
  imageUrl?: string;
  createdBy: string;
  createdAt: any;
}

export interface Job {
  id?: string;
  studentId: string;
  companyName: string;
  joiningDate: string;
  sector: string;
  designation: string;
  createdBy: string;
  createdAt: any;
}

export interface UserProfile {
  uid: string;
  email: string;
  mobile: string;
  department: string;
  batch: string;
  studentId: string; // This is the studentNumber from Student entity
  studentDocId: string; // Reference to the Student document ID
  createdAt: any;
}

export interface DashboardStats {
  totalStudents: number;
  totalJobs: number;
  sectorBreakdown: Record<string, number>;
  departmentBreakdown: Record<string, number>;
}
