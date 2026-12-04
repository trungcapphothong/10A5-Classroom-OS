export type UserRole = 
  | 'ADMIN'             // Quản trị viên hệ thống
  | 'CENTER_MANAGER'   // Quản lý Nhà trường / Giám đốc Trung tâm GDNN-GDTX
  | 'TEACHER'          // Giáo viên Chủ nhiệm (GVCN)
  | 'SUBJECT_TEACHER'  // Giáo viên Bộ môn (Toán, Văn, Anh, Lý, Hóa, Tin...)
  | 'CLASS_PRESIDENT'  // Lớp trưởng
  | 'ACADEMIC_VICE'    // Lớp phó học tập
  | 'LABOR_VICE'       // Lớp phó lao động
  | 'DISCIPLINE_VICE'  // Lớp phó kỷ luật / trật tự
  | 'CULTURE_VICE'     // Lớp phó văn thể mỹ
  | 'SECRETARY'        // Bí thư Chi đoàn
  | 'DEPUTY_SECRETARY' // Phó Bí thư Chi đoàn
  | 'GROUP_LEADER'     // Tổ trưởng (Tổ 1, 2, 3, 4)
  | 'GROUP_VICE_LEADER'// Tổ phó
  | 'SUBJECT_LEADER'   // Cán sự bộ môn
  | 'STUDENT';         // Học sinh / Học viên

export type AppPermission = 
  | 'ADMIN_ACCESS'          // Toàn quyền quản trị hệ thống, cấu hình đa lớp & bảo mật
  | 'MANAGE_ACCOUNTS'       // Tạo, chỉnh sửa, khóa tài khoản, phân bổ quyền RBAC
  | 'APPROVE_ACCOUNTS'      // Phê duyệt tài khoản người dùng đăng ký mới & cấp quyền
  | 'MANAGE_CREDIT'         // Cấp & thẩm định hạn mức tín dụng học tập EduCredit
  | 'REMOTE_SIGN'           // Thực hiện ký số từ xa SmartCA / Viettel-CA / VNPT-CA
  | 'SCHOOL_OVERVIEW'       // Xem báo cáo tổng quan toàn trường / trung tâm GDNN-GDTX
  | 'MANAGE_STUDENTS'       // Quản lý hồ sơ học sinh, phân tổ, bổ nhiệm ban cán sự
  | 'TAKE_ATTENDANCE'       // Điểm danh lớp học, theo dõi chuyên cần & lý do vắng
  | 'MANAGE_ASSIGNMENTS'    // Giao bài tập, tạo đề ôn thi, chấm điểm bộ môn
  | 'SUBMIT_ASSIGNMENTS'    // Nộp bài tập cá nhân, đính kèm bài làm
  | 'RECORD_DISCIPLINE'     // Ghi nhận điểm thi đua, cộng/trừ điểm nề nếp
  | 'APPROVE_DISCIPLINE'    // Phê duyệt nề nếp & xóa vi phạm
  | 'MANAGE_DUTIES'         // Phân công & đánh giá trực nhật vệ sinh lớp học
  | 'POST_ANNOUNCEMENTS'    // Đăng tin tức, thông báo, ghim bảng tin
  | 'MANAGE_ACTIVITIES'     // Đăng tải hình ảnh hoạt động văn thể mỹ, phong trào
  | 'MANAGE_SCHEDULE'       // Chỉnh sửa thời khóa biểu & lịch báo giảng
  | 'EXPORT_DATA';          // Xuất báo cáo thống kê Excel / PDF

export interface CreditInfo {
  creditLimit: number; // Hạn mức tín dụng học tập (VND), e.g. 10.000.000đ
  usedCredit: number; // Đã sử dụng (VND), e.g. 1.500.000đ
  creditScore: number; // Điểm tín nhiệm (300 - 850), e.g. 785
  ratingLevel: 'AAA' | 'AA' | 'A' | 'B' | 'C';
  citizenIdVerified?: boolean;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  lastAssessmentDate?: string;
  creditNotes?: string;
}

export interface Authy2FAConfig {
  enabled: boolean;
  secretKey?: string;
  authMethod: 'AUTHY_APP' | 'TOTP_AUTHENTICATOR' | 'SMS_OTP';
  phoneNumber?: string;
  verifiedAt?: string;
  backupCodes?: string[];
}

export type DigitalSignProvider =
  | 'VNPT_SMART_CA'
  | 'VIETTEL_CA'
  | 'FPT_CA'
  | 'MISA_ESIGN'
  | 'GDNN_GDTX_CA';

export interface DigitalSignatureConfig {
  linked: boolean;
  provider: DigitalSignProvider;
  certSerial?: string;
  certSubject?: string;
  issuedDate?: string;
  expiryDate?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'EXPIRED' | 'UNLINKED';
  signCount?: number;
  lastSignedAt?: string;
}

export interface RegistrationDetails {
  appliedRole: UserRole;
  reason?: string;
  registeredAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  notes?: string;
}

export interface UserAccount {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  roleTitle: string;
  avatarUrl: string;
  email: string;
  phone?: string;
  citizenId?: string;       // Số CCCD / Định danh cá nhân chuẩn 12 chữ số
  studentId?: string;
  teacherId?: string;
  subject?: string;        // Môn phụ trách (Toán học, Ngữ văn, Tiếng Anh, Vật lý, Tin học...)
  classId?: string;        // Lớp quản lý (class-10a5, class-10a1...) hoặc ALL
  className?: string;      // Tên lớp (10A5, 10A1...)
  permissions: AppPermission[];
  password?: string;
  passwordHint?: string;
  status: 'ACTIVE' | 'LOCKED' | 'PENDING';
  bio?: string;
  gender?: 'MALE' | 'FEMALE';
  birthDate?: string;
  createdAt?: string;
  lastLogin?: string;

  // New Smart Identity & Security features
  creditInfo?: CreditInfo;
  authy2FA?: Authy2FAConfig;
  digitalSignature?: DigitalSignatureConfig;
  registrationDetails?: RegistrationDetails;
}

export interface DigitalSignedDocument {
  id: string;
  docType:
    | 'ATTENDANCE_REPORT'
    | 'DISCIPLINE_DECISION'
    | 'DISCIPLINE_RECORD'
    | 'CREDIT_GRANT'
    | 'ACCOUNT_APPROVAL'
    | 'APPROVAL_DECISION'
    | 'SEMESTER_EVALUATION'
    | 'ACTIVITY_LOG';
  docTitle: string;
  classId?: string;
  signerId: string;
  signerName: string;
  signerRole?: string;
  signerRoleTitle?: string;
  signedAt: string;
  certSerial: string;
  certProvider?: string;
  provider?: DigitalSignProvider;
  sha256Hash: string;
  timestampToken: string;
  status: 'VALID' | 'VERIFIED' | 'REVOKED';
  documentSummary?: string;
  metaData?: Record<string, unknown>;
}

export interface CreditTransaction {
  id: string;
  accountId: string;
  accountName?: string;
  studentName?: string;
  citizenId?: string;
  amount: number;
  type:
    | 'DISBURSEMENT'
    | 'REPAYMENT'
    | 'BORROW_EQUIPMENT'
    | 'LIBRARY_DEPOSIT'
    | 'TUITION_ASSISTANCE'
    | 'MERIT_BONUS_CREDIT'
    | 'LIMIT_UPGRADE';
  description: string;
  createdAt: string;
  approvedBy: string;
  status?: 'COMPLETED' | 'PENDING' | 'CANCELLED';
}

export type AttendanceStatus = 'PRESENT' | 'ABSENT_PERMITTED' | 'ABSENT_UNPERMITTED' | 'LATE';

export interface Student {
  id: string;
  classId: string;
  name: string;
  studentCode: string;
  role: UserRole;
  roleTitle: string;
  groupId: number; // Tổ 1, 2, 3, 4
  gender: 'MALE' | 'FEMALE';
  birthDate?: string;
  ethnicity?: string;
  phone?: string;
  email?: string;
  avatarUrl: string;
  points: number; // Điểm thi đua cá nhân
  status: 'ACTIVE' | 'TRANSFERRED' | 'SUSPENDED';
}

export interface Teacher {
  id: string;
  name: string;
  subject: string;
  phone: string;
  email: string;
  homeroomClassId?: string;
  homeroomClassName?: string;
  avatarUrl: string;
  status: 'ACTIVE' | 'ON_LEAVE';
  title?: string; // e.g. 'Tổ trưởng Bộ môn', 'Giáo viên Chủ nhiệm'
}

export interface ClassItem {
  id: string;
  schoolId: string;
  schoolName?: string;
  name: string; // "10A5", "10A1", "10A2", "11A5"
  academicYear: string; // "2026 - 2027"
  homeroomTeacher: string; // "Thầy Trương Minh Điệp"
  homeroomTeacherPhone?: string; // "0917889257"
  homeroomTeacherId?: string;
  room: string;
  totalStudents: number;
  grade?: number; // 10, 11, 12
  description?: string;
  slogan?: string;
}

export interface AttendanceRecord {
  id: string;
  classId: string;
  studentId: string;
  studentName: string;
  groupId: number;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  note?: string;
  markedBy: string;
  updatedAt: number;
  synced: boolean;
}

export interface Assignment {
  id: string;
  classId: string;
  subject: string;
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD HH:mm
  teacherName: string;
  attachmentUrl?: string;
  totalSubmissions: number;
  status: 'ACTIVE' | 'DUE_SOON' | 'CLOSED';
  createdAt: string;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  submittedAt: string;
  content: string;
  attachmentUrl?: string;
  status: 'SUBMITTED' | 'LATE' | 'GRADED';
  grade?: number;
  feedback?: string;
}

export interface DisciplineRecord {
  id: string;
  classId: string;
  studentId: string;
  studentName: string;
  groupId: number;
  type: 'MERIT' | 'DEMERIT'; // Khen thưởng / Vi phạm
  title: string;
  description?: string;
  pointsChange: number; // +5, +10, -5, -10
  date: string; // YYYY-MM-DD
  recordedBy: string;
  synced: boolean;
}

export interface DutyTask {
  id: string;
  classId: string;
  date: string; // YYYY-MM-DD
  groupId: number; // Phụ trách: Tổ 1, 2, 3, 4
  assignedStudents: string[]; // List of student names
  tasks: {
    name: string;
    completed: boolean;
  }[];
  checkedBy?: string;
  score: number; // Max 100
  note?: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'RE_CLEAN';
  synced: boolean;
}

export interface ActivityPhoto {
  id: string;
  classId: string;
  title: string;
  category: 'CULTURE' | 'SPORTS' | 'CHARITY' | 'STUDY';
  date: string;
  thumbnailUrl: string;
  fullImageUrl: string;
  fileSizeKb: number;
  uploadedBy: string;
  likes: number;
  description?: string;
}

export interface Announcement {
  id: string;
  classId: string;
  title: string;
  content: string;
  type: 'URGENT' | 'ACADEMIC' | 'ACTIVITY' | 'GENERAL';
  pinned: boolean;
  authorName: string;
  authorRole: string;
  date: string;
  readCount: number;
}

export interface SchedulePeriod {
  period: number; // 1 -> 5
  time: string;
  subject: string;
  teacher: string;
  room?: string;
}

export interface DailySchedule {
  dayOfWeek: number; // 2 -> 7 (Thứ 2 -> Thứ 7)
  dayName: string;
  periods: SchedulePeriod[];
}

export interface OfflineSyncAction {
  id: string;
  type: 'ATTENDANCE' | 'DISCIPLINE' | 'DUTY' | 'ASSIGNMENT_SUBMIT' | 'ANNOUNCEMENT' | 'CLASS_UPDATE' | 'TEACHER_UPDATE' | 'LEADERSHIP_UPDATE' | 'STUDENT_UPDATE';
  payload: any;
  timestamp: number;
  status: 'PENDING' | 'SYNCED' | 'FAILED';
}
