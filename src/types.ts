export type Student = {
  id: string;
  rollNo: string;
  name: string;
  userId?: string;
};

export type AttendanceRecord = {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
  faculty: string;
  subject: string;
  year: string;
  semester: string;
  presentIds: string[];
  absentIds: string[];
  total: number;
  userId?: string;
};

export type ActivityLog = {
  id: string;
  action: string;
  timestamp: number;
  details: string;
  type: 'success' | 'info' | 'error';
  userId?: string;
};

export type User = {
  name: string;
  email: string;
};
