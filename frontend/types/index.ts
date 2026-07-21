export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'employee' | 'manager';
  department: string;
  leaveBalance: number;
  annualLeaveQuota: number;
  createdAt: string;
}

export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';
export type LeaveType = 'sick' | 'casual' | 'earned' | 'other';

export interface Leave {
  _id: string;
  employee: User;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  numberOfDays: number;
  reason: string;
  status: LeaveStatus;
  reviewedBy?: User;
  reviewNote?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface LeaveListResponse {
  leaves: Leave[];
  pagination: Pagination;
}

export interface DashboardStats {
  totalEmployees: number;
  pendingRequests: number;
  approvedThisMonth: number;
  onLeaveToday: number;
  statusBreakdown: {
    pending: number;
    approved: number;
    rejected: number;
    cancelled: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
