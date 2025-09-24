
export interface WorkerProfile {
  employeeId: string;
  name: string;
  email: string;
  department: string;
  position: string;
  phone: string;
  districtId: string;
  stateId: string;
  isVerified: boolean;
  currentStatus: 'available' | 'busy' | 'offline';
  activeTasksCount: number;
  completedTasksCount: number;
  averageCompletionTime: number;
  lastActivity: Date | any; // Allow Firestore Timestamp
  createdAt: Date | any; // Allow Firestore Timestamp
  uid?: string;
}

export interface Report {
  id: string;
  title: string;
  description: string;
  category: {
    main: string;
    sub?: string;
  } | string;
  status: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  location: {
    address: string;
    lat: number;
    lng: number;
    districtId: string;
  };
  attachments: string[];
  images?: string[];
  assignedTo?: string;
  assignedAt?: Date;
  completedAt?: Date;
  completionImages?: string[];
  completionNotes?: string;
  rejectedAt?: Date;
  rejectionImages?: string[];
  rejectionReason?: string;
  rejectionNotes?: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  districtId: string;
  stateId?: string;
}

export interface WorkerNotification {
  id: string;
  workerId: string;
  reportId: string;
  type: 'task_assigned' | 'task_approved' | 'task_rejected' | 'rework_requested' | 'new_message';
  title: string;
  message: string;
  status: 'unread' | 'read';
  createdAt: Date;
  feedback?: string;
  rejectionReason?: string;
}
