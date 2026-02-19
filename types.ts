
export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  MANAGER = 'MANAGER',
  USER = 'USER',
  AUDITOR = 'AUDITOR',
  TESTER = 'TESTER',
  DEVELOPER = 'DEVELOPER',
  DESIGNER = 'DESIGNER'
}

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  role: UserRole;
  organization: string;
  accessKey?: string; // 15-character role-bound key
  publicKey?: string; // For hybrid encryption
}

export interface OrganizationInfo {
  id: string;
  name: string;
  industry: string;
  status: 'active' | 'pending' | 'suspended' | 'rejected';
  onboardedDate: string;
  totalUsers: number;
  totalFiles: number;
  bucketName?: string; // S3 Bucket for the organization
  adminId?: string;
  adminEmail?: string;
}

export interface FileMetadata {
  id: string;
  name: string;
  size: number;
  type: string;
  uploaderId: string;
  uploaderName: string;
  timestamp: string;
  status: 'active' | 'deleted';
  permissions: string[];
  // Security Fields
  scanStatus: 'clean' | 'infected' | 'pending';
  encryptionLevel: 'AES-256-GCM';
  watermarked: boolean;
  organization: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  action: 'LOGIN' | 'UPLOAD' | 'DOWNLOAD' | 'DELETE' | 'SHARE' | 'SECURITY_SCAN' | 'ENCRYPTION' | 'WATERMARK' | 'SECURITY_REJECTION';
  fileId?: string;
  fileName?: string;
  timestamp: string;
  details: string;
  severity: 'low' | 'medium' | 'high';
  orgId?: string; // Track which organization the log belongs to
}

export interface DashboardStats {
  totalFiles: number;
  activeUsers: number;
  storageUsed: string;
  securityAlerts: number;
}
