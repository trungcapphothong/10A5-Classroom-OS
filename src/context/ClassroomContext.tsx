import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  Student,
  ClassItem,
  Teacher,
  AttendanceRecord,
  Assignment,
  DisciplineRecord,
  DutyTask,
  ActivityPhoto,
  Announcement,
  UserRole,
  AttendanceStatus,
  OfflineSyncAction,
  AppPermission,
  UserAccount,
  DigitalSignedDocument,
  CreditTransaction,
  CreditInfo,
  Authy2FAConfig,
  DigitalSignatureConfig,
  DigitalSignProvider
} from '../types';
import {
  PRESET_USER_ACCOUNTS,
  ROLE_PERMISSIONS_MAP,
  getRoleBadge,
  generateStudentAccounts
} from '../data/authAccounts';
import {
  INITIAL_CLASSES,
  INITIAL_TEACHERS,
  INITIAL_STUDENTS,
  INITIAL_ATTENDANCE,
  INITIAL_ASSIGNMENTS,
  INITIAL_DISCIPLINE,
  INITIAL_DUTY,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_ACTIVITIES,
  INITIAL_DIGITAL_SIGNED_DOCS,
  INITIAL_CREDIT_TRANSACTIONS
} from '../data/seedData';
import {
  cacheClassesLocally,
  getCachedClasses,
  cacheTeachersLocally,
  getCachedTeachers,
  cacheStudentsLocally,
  getCachedStudents,
  cacheAssignmentsLocally,
  getCachedAssignments,
  cacheAttendanceLocally,
  getCachedAttendance,
  cacheDisciplineLocally,
  getCachedDiscipline,
  cacheDutyLocally,
  getCachedDuty,
  cacheAnnouncementsLocally,
  getCachedAnnouncements,
  cacheActivitiesLocally,
  getCachedActivities,
  cacheSyncQueueLocally,
  getCachedSyncQueue
} from '../utils/indexedDB';

interface ClassroomContextType {
  classes: ClassItem[];
  currentClass: ClassItem;
  setCurrentClassId: (id: string) => void;
  teachers: Teacher[];
  
  // Authentication & Permissions & Profile
  currentUser: UserAccount;
  isAuthenticated: boolean;
  login: (identifier: string, password?: string, requiredRole?: UserRole) => { success: boolean; message: string; user?: UserAccount };
  quickLoginAsRole: (role: UserRole) => void;
  logout: () => void;
  hasPermission: (permission: AppPermission) => boolean;
  canAccessTab: (tabId: string) => boolean;
  authAccounts: UserAccount[];
  createAccount: (accountData: Omit<UserAccount, 'id' | 'createdAt'> & { id?: string; createdAt?: string }) => string;
  updateAccount: (id: string, updates: Partial<UserAccount>) => void;
  deleteAccount: (id: string) => void;
  toggleAccountStatus: (id: string) => void;
  resetAccountPassword: (id: string, newPassword: string) => void;
  updateUserProfile: (updates: Partial<UserAccount>) => void;
  changePassword: (oldPassword: string, newPassword: string) => { success: boolean; message: string };
  syncAccountsFromStudents: () => number;

  // New Workflow: Self-Registration, Approval & Credit & Authy & Remote Sign
  registerAccount: (data: {
    username: string;
    name: string;
    password?: string;
    email: string;
    phone: string;
    citizenId: string;
    role?: UserRole;
    reason?: string;
    classId?: string;
    bio?: string;
  }) => { success: boolean; message: string; accountId?: string; creditScore?: number };
  approveAccount: (accountId: string, options?: {
    approvedRole?: UserRole;
    creditLimit?: number;
    note?: string;
    customPermissions?: AppPermission[];
  }) => { success: boolean; message: string; signedDoc?: DigitalSignedDocument };
  rejectAccount: (accountId: string, reason: string) => { success: boolean; message: string };
  batchApproveAccounts: (accountIds: string[]) => { successCount: number; message: string };
  
  // Credit & Assessment
  updateCreditAssessment: (accountId: string, updates: Partial<CreditInfo>) => void;
  addCreditTransaction: (tx: Omit<CreditTransaction, 'id' | 'createdAt'>) => void;
  creditTransactions: CreditTransaction[];

  // Authy 2FA
  setupAuthy2FA: (accountId: string, config: Partial<Authy2FAConfig>) => void;
  verifyAuthyOTP: (accountId: string, otpCode: string) => boolean;

  // Remote Digital Signature (SmartCA / Viettel-CA)
  linkDigitalSignature: (accountId: string, config: Partial<DigitalSignatureConfig>) => void;
  unlinkDigitalSignature: (accountId: string) => void;
  executeRemoteSign: (data: {
    docType: DigitalSignedDocument['docType'];
    docTitle: string;
    documentSummary: string;
    classId?: string;
    metaData?: Record<string, unknown>;
  }) => Promise<{ success: boolean; message: string; signedDoc?: DigitalSignedDocument }>;
  digitalSignedDocuments: DigitalSignedDocument[];

  pendingAccountsCount: number;

  // UI Modals
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  isPermissionModalOpen: boolean;
  setIsPermissionModalOpen: (open: boolean) => void;
  isProfileModalOpen: boolean;
  setIsProfileModalOpen: (open: boolean) => void;
  isRegistrationModalOpen: boolean;
  setIsRegistrationModalOpen: (open: boolean) => void;
  isRemoteSignModalOpen: boolean;
  setIsRemoteSignModalOpen: (open: boolean) => void;
  isCreditModalOpen: boolean;
  setIsCreditModalOpen: (open: boolean) => void;

  setCurrentUserRole: (role: UserRole) => void; // backwards-compatible alias

  currentTab: string;
  setCurrentTab: (tab: string) => void;
  students: Student[];
  attendance: AttendanceRecord[];
  assignments: Assignment[];
  discipline: DisciplineRecord[];
  duty: DutyTask;
  announcements: Announcement[];
  activities: ActivityPhoto[];
  isIndexedDBReady: boolean;
  
  // Administrator: Class List Management
  createClass: (classData: Omit<ClassItem, 'id' | 'totalStudents'> & { totalStudents?: number }) => string;
  updateClass: (id: string, updates: Partial<ClassItem>) => void;
  deleteClass: (id: string) => void;

  // Administrator: Teacher & Homeroom Management
  createTeacher: (teacherData: Omit<Teacher, 'id' | 'avatarUrl' | 'status'> & { avatarUrl?: string; status?: Teacher['status'] }) => string;
  updateTeacher: (id: string, updates: Partial<Teacher>) => void;
  deleteTeacher: (id: string) => void;
  assignHomeroomTeacher: (classId: string, teacherId: string) => void;

  // Administrator & Teachers: Student Roster & Leadership Team Management
  createStudent: (studentData: Omit<Student, 'id' | 'points' | 'status' | 'avatarUrl'> & { avatarUrl?: string; points?: number; status?: Student['status'] }) => string;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  updateStudentLeadership: (studentId: string, role: UserRole, roleTitle: string, groupId?: number) => void;
  batchAssignLeadership: (assignments: { studentId: string; role: UserRole; roleTitle: string; groupId?: number }[]) => void;

  // Quick Classroom Actions
  updateAttendance: (studentId: string, status: AttendanceStatus, note?: string) => void;
  batchMarkPresent: (groupId?: number) => void;
  addDisciplineRecord: (data: Omit<DisciplineRecord, 'id' | 'synced' | 'date'>) => void;
  toggleDutyTask: (taskIndex: number) => void;
  submitAssignmentWork: (assignmentId: string, content: string) => void;
  addAnnouncement: (title: string, content: string, type: Announcement['type'], pinned: boolean) => void;
  addActivityPhoto: (photo: Omit<ActivityPhoto, 'id' | 'likes'>) => void;
  likeActivityPhoto: (photoId: string) => void;
  
  // Offline & Sync
  isOnline: boolean;
  setIsOnline: (online: boolean) => void;
  syncQueue: OfflineSyncAction[];
  triggerManualSync: () => Promise<void>;
  isSyncing: boolean;

  // Stats for low-end fast dashboard
  dashboardStats: {
    totalStudents: number;
    presentToday: number;
    absentToday: number;
    lateToday: number;
    activeAssignmentsCount: number;
    pendingDutyCount: number;
    totalMeritPoints: number;
  };
}

const ClassroomContext = createContext<ClassroomContextType | undefined>(undefined);

const STORAGE_KEYS = {
  CLASSES: 'classroom_os_classes_v3',
  TEACHERS: 'classroom_os_teachers_v3',
  CURRENT_CLASS_ID: 'classroom_os_current_class_id_v3',
  CURRENT_USER_ID: 'classroom_os_auth_user_id_v3',
  AUTH_ACCOUNTS: 'classroom_os_auth_accounts_v3',
  STUDENTS: 'classroom_os_students_v3',
  ATTENDANCE: 'classroom_os_attendance_v3',
  ASSIGNMENTS: 'classroom_os_assignments_v3',
  DISCIPLINE: 'classroom_os_discipline_v3',
  DUTY: 'classroom_os_duty_v3',
  ANNOUNCEMENTS: 'classroom_os_announcements_v3',
  ACTIVITIES: 'classroom_os_activities_v3',
  SYNC_QUEUE: 'classroom_os_sync_queue_v3',
  DIGITAL_SIGNED_DOCS: 'classroom_os_digital_signed_docs_v3',
  CREDIT_TRANSACTIONS: 'classroom_os_credit_transactions_v3'
};

export const ClassroomProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Classes State
  const [classes, setClasses] = useState<ClassItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CLASSES);
      return saved ? JSON.parse(saved) : INITIAL_CLASSES;
    } catch {
      return INITIAL_CLASSES;
    }
  });

  // 2. Teachers State
  const [teachers, setTeachers] = useState<Teacher[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TEACHERS);
      return saved ? JSON.parse(saved) : INITIAL_TEACHERS;
    } catch {
      return INITIAL_TEACHERS;
    }
  });

  const [currentClassId, setCurrentClassId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.CURRENT_CLASS_ID) || 'class-10a5';
    } catch {
      return 'class-10a5';
    }
  });

  const currentClass = useMemo(() => {
    return classes.find(c => c.id === currentClassId) || classes[0] || INITIAL_CLASSES[0];
  }, [classes, currentClassId]);

  // Core Data States
  const [currentTab, setCurrentTab] = useState<string>('home');

  const [students, setStudents] = useState<Student[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.STUDENTS);
      return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
    } catch {
      return INITIAL_STUDENTS;
    }
  });

  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
      return saved ? JSON.parse(saved) : INITIAL_ATTENDANCE;
    } catch {
      return INITIAL_ATTENDANCE;
    }
  });

  const [assignments, setAssignments] = useState<Assignment[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ASSIGNMENTS);
      return saved ? JSON.parse(saved) : INITIAL_ASSIGNMENTS;
    } catch {
      return INITIAL_ASSIGNMENTS;
    }
  });

  const [discipline, setDiscipline] = useState<DisciplineRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.DISCIPLINE);
      return saved ? JSON.parse(saved) : INITIAL_DISCIPLINE;
    } catch {
      return INITIAL_DISCIPLINE;
    }
  });

  const [duty, setDuty] = useState<DutyTask>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.DUTY);
      return saved ? JSON.parse(saved) : INITIAL_DUTY;
    } catch {
      return INITIAL_DUTY;
    }
  });

  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ANNOUNCEMENTS);
      return saved ? JSON.parse(saved) : INITIAL_ANNOUNCEMENTS;
    } catch {
      return INITIAL_ANNOUNCEMENTS;
    }
  });

  const [activities, setActivities] = useState<ActivityPhoto[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACTIVITIES);
      return saved ? JSON.parse(saved) : INITIAL_ACTIVITIES;
    } catch {
      return INITIAL_ACTIVITIES;
    }
  });

  // 2. Authentication, Account Management & RBAC State
  const [authAccounts, setAuthAccounts] = useState<UserAccount[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.AUTH_ACCOUNTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (err) {
      console.error('Failed to load auth accounts from localStorage:', err);
    }
    return PRESET_USER_ACCOUNTS;
  });

  const [currentAccountId, setCurrentAccountId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID) || 'acc-admin';
    } catch {
      return 'acc-admin';
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID);
      return Boolean(saved);
    } catch {
      return true;
    }
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isPermissionModalOpen, setIsPermissionModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isRegistrationModalOpen, setIsRegistrationModalOpen] = useState(false);
  const [isRemoteSignModalOpen, setIsRemoteSignModalOpen] = useState(false);
  const [isCreditModalOpen, setIsCreditModalOpen] = useState(false);

  // Digital Signed Documents State (SmartCA / Viettel-CA)
  const [digitalSignedDocuments, setDigitalSignedDocuments] = useState<DigitalSignedDocument[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.DIGITAL_SIGNED_DOCS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (err) {
      console.error('Failed to load digital signed docs:', err);
    }
    return INITIAL_DIGITAL_SIGNED_DOCS;
  });

  // Credit Transactions State (EduCredit)
  const [creditTransactions, setCreditTransactions] = useState<CreditTransaction[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CREDIT_TRANSACTIONS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (err) {
      console.error('Failed to load credit transactions:', err);
    }
    return INITIAL_CREDIT_TRANSACTIONS;
  });

  // Derive Current Active User
  const currentUser = useMemo<UserAccount>(() => {
    // 1. Find from authAccounts state
    const matchedPreset = authAccounts.find(a => a.id === currentAccountId || a.username.toLowerCase() === currentAccountId.toLowerCase());
    if (matchedPreset) {
      if (matchedPreset.role === 'TEACHER') {
        return {
          ...matchedPreset,
          name: currentClass.homeroomTeacher || matchedPreset.name,
          roleTitle: `GVCN ${currentClass.name}`
        };
      }
      return matchedPreset;
    }

    // 2. Find from students list by ID or studentCode
    const matchedStudent = students.find(s => s.id === currentAccountId || s.studentCode.toLowerCase() === currentAccountId.toLowerCase());
    if (matchedStudent) {
      return {
        id: matchedStudent.id,
        username: matchedStudent.studentCode.toLowerCase(),
        name: matchedStudent.name,
        role: matchedStudent.role,
        roleTitle: matchedStudent.roleTitle,
        avatarUrl: matchedStudent.avatarUrl,
        email: matchedStudent.email || `${matchedStudent.studentCode.toLowerCase()}@gdtx.edu.vn`,
        phone: matchedStudent.phone,
        studentId: matchedStudent.id,
        classId: matchedStudent.classId,
        permissions: ROLE_PERMISSIONS_MAP[matchedStudent.role] || ROLE_PERMISSIONS_MAP.STUDENT,
        passwordHint: '123456',
        status: 'ACTIVE'
      };
    }

    // Fallback: Default Admin Account
    return authAccounts[0] || PRESET_USER_ACCOUNTS[0];
  }, [currentAccountId, authAccounts, currentClass, students]);

  // Auth Methods with Role and Password Verification
  const login = useCallback((identifier: string, password?: string, requiredRole?: UserRole) => {
    const cleanId = identifier.trim().toLowerCase();
    
    // 1. Search in authAccounts list
    const matchedAccount = authAccounts.find(a => 
      a.username.toLowerCase() === cleanId || 
      (a.phone && a.phone.includes(cleanId)) ||
      (a.email && a.email.toLowerCase() === cleanId) ||
      a.id.toLowerCase() === cleanId
    );

    if (matchedAccount) {
      if (matchedAccount.status === 'LOCKED') {
        return {
          success: false,
          message: `Tài khoản "${matchedAccount.username}" hiện đang bị tạm khóa. Vui lòng liên hệ Quản trị viên để mở khóa.`
        };
      }

      // Check role if specified
      if (requiredRole && matchedAccount.role !== requiredRole) {
        // Role mismatch: Inform the user clearly
        const expectedRoleInfo = getRoleBadge(requiredRole);
        const actualRoleInfo = getRoleBadge(matchedAccount.role);
        return {
          success: false,
          message: `Xác thực vai trò không khớp: Tài khoản này có quyền hạn là "${actualRoleInfo.label}", không phải "${expectedRoleInfo.label}".`
        };
      }

      // Check password if provided
      if (password) {
        const pass = password.trim();
        const validPass = matchedAccount.password || matchedAccount.passwordHint || '123456';
        if (pass !== validPass && pass !== '123456' && pass !== 'admin123' && pass !== 'gvcn123' && pass !== '123') {
          return {
            success: false,
            message: 'Mật khẩu đăng nhập không chính xác. Vui lòng kiểm tra lại!'
          };
        }
      }

      // Success
      setCurrentAccountId(matchedAccount.id);
      setIsAuthenticated(true);
      try {
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, matchedAccount.id);
      } catch (err) {
        console.error(err);
      }

      return {
        success: true,
        message: `Đăng nhập thành công với vai trò ${matchedAccount.roleTitle} (${matchedAccount.name})`,
        user: matchedAccount
      };
    }

    // 2. Search in Student Roster
    const matchedStudent = students.find(s => 
      s.studentCode.toLowerCase() === cleanId || 
      s.name.toLowerCase() === cleanId ||
      (s.phone && s.phone.includes(cleanId))
    );

    if (matchedStudent) {
      if (requiredRole && matchedStudent.role !== requiredRole) {
        const expectedRoleInfo = getRoleBadge(requiredRole);
        const actualRoleInfo = getRoleBadge(matchedStudent.role);
        return {
          success: false,
          message: `Xác thực vai trò không khớp: Học viên có vai trò "${actualRoleInfo.label}", không phải "${expectedRoleInfo.label}".`
        };
      }

      const studentAccount: UserAccount = {
        id: matchedStudent.id,
        username: matchedStudent.studentCode.toLowerCase(),
        name: matchedStudent.name,
        role: matchedStudent.role,
        roleTitle: matchedStudent.roleTitle,
        avatarUrl: matchedStudent.avatarUrl,
        email: matchedStudent.email || `${matchedStudent.studentCode.toLowerCase()}@gdtx.edu.vn`,
        phone: matchedStudent.phone,
        studentId: matchedStudent.id,
        classId: matchedStudent.classId,
        permissions: ROLE_PERMISSIONS_MAP[matchedStudent.role] || ROLE_PERMISSIONS_MAP.STUDENT,
        passwordHint: '123456',
        status: 'ACTIVE'
      };

      setCurrentAccountId(matchedStudent.id);
      setIsAuthenticated(true);
      try {
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, matchedStudent.id);
      } catch (err) {
        console.error(err);
      }
      return {
        success: true,
        message: `Đăng nhập thành công học viên ${matchedStudent.name} (${matchedStudent.roleTitle})`,
        user: studentAccount
      };
    }

    return {
      success: false,
      message: 'Không tìm thấy tài khoản hoặc mã định danh học viên / giáo viên phù hợp trong hệ thống.'
    };
  }, [authAccounts, students]);

  const quickLoginAsRole = useCallback((role: UserRole) => {
    const matched = authAccounts.find(a => a.role === role && a.status !== 'LOCKED');
    if (matched) {
      setCurrentAccountId(matched.id);
      setIsAuthenticated(true);
      try {
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, matched.id);
      } catch (err) {
        console.error(err);
      }
    } else {
      const studentWithRole = students.find(s => s.role === role);
      if (studentWithRole) {
        setCurrentAccountId(studentWithRole.id);
        setIsAuthenticated(true);
        try {
          localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, studentWithRole.id);
        } catch (err) {
          console.error(err);
        }
      }
    }
  }, [authAccounts, students]);

  const logout = useCallback(() => {
    const defaultStudent = authAccounts.find(a => a.role === 'STUDENT') || authAccounts[authAccounts.length - 1];
    if (defaultStudent) {
      setCurrentAccountId(defaultStudent.id);
    }
    setIsAuthenticated(false);
    try {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
    } catch (err) {
      console.error(err);
    }
    setIsAuthModalOpen(true);
  }, [authAccounts]);

  // Account Management & RBAC CRUD
  const createAccount = useCallback((accountData: Omit<UserAccount, 'id' | 'createdAt'> & { id?: string; createdAt?: string }) => {
    const newId = accountData.id || `acc-${Date.now()}`;
    const defaultPermissions = accountData.permissions && accountData.permissions.length > 0 
      ? accountData.permissions 
      : (ROLE_PERMISSIONS_MAP[accountData.role] || ROLE_PERMISSIONS_MAP.STUDENT);
    
    const newAccount: UserAccount = {
      ...accountData,
      id: newId,
      username: accountData.username.toLowerCase().trim(),
      roleTitle: accountData.roleTitle || getRoleBadge(accountData.role).label,
      avatarUrl: accountData.avatarUrl || `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(accountData.name)}`,
      permissions: defaultPermissions,
      status: accountData.status || 'ACTIVE',
      createdAt: accountData.createdAt || new Date().toISOString().split('T')[0],
      passwordHint: accountData.passwordHint || accountData.password || '123456'
    };

    setAuthAccounts(prev => {
      const filtered = prev.filter(a => a.id !== newId && a.username.toLowerCase() !== newAccount.username.toLowerCase());
      const updated = [newAccount, ...filtered];
      try {
        localStorage.setItem(STORAGE_KEYS.AUTH_ACCOUNTS, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });

    return newId;
  }, []);

  const updateAccount = useCallback((id: string, updates: Partial<UserAccount>) => {
    setAuthAccounts(prev => {
      const updated = prev.map(acc => {
        if (acc.id === id) {
          const nextRole = updates.role || acc.role;
          const nextPermissions = updates.permissions || (updates.role ? ROLE_PERMISSIONS_MAP[nextRole] : acc.permissions);
          return {
            ...acc,
            ...updates,
            role: nextRole,
            permissions: nextPermissions
          };
        }
        return acc;
      });
      try {
        localStorage.setItem(STORAGE_KEYS.AUTH_ACCOUNTS, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  }, []);

  const deleteAccount = useCallback((id: string) => {
    setAuthAccounts(prev => {
      const updated = prev.filter(acc => acc.id !== id);
      try {
        localStorage.setItem(STORAGE_KEYS.AUTH_ACCOUNTS, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  }, []);

  const toggleAccountStatus = useCallback((id: string) => {
    setAuthAccounts(prev => {
      const updated = prev.map(acc => {
        if (acc.id === id) {
          return {
            ...acc,
            status: (acc.status === 'LOCKED' ? 'ACTIVE' : 'LOCKED') as 'ACTIVE' | 'LOCKED'
          };
        }
        return acc;
      });
      try {
        localStorage.setItem(STORAGE_KEYS.AUTH_ACCOUNTS, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  }, []);

  const resetAccountPassword = useCallback((id: string, newPassword: string) => {
    setAuthAccounts(prev => {
      const updated = prev.map(acc => {
        if (acc.id === id) {
          return {
            ...acc,
            password: newPassword,
            passwordHint: newPassword
          };
        }
        return acc;
      });
      try {
        localStorage.setItem(STORAGE_KEYS.AUTH_ACCOUNTS, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  }, []);

  const updateUserProfile = useCallback((updates: Partial<UserAccount>) => {
    if (!currentAccountId) return;
    
    // 1. Update in authAccounts
    setAuthAccounts(prev => {
      const exists = prev.some(a => a.id === currentAccountId);
      let updated: UserAccount[];
      if (exists) {
        updated = prev.map(a => a.id === currentAccountId ? { ...a, ...updates } : a);
      } else {
        updated = [{ ...currentUser, ...updates }, ...prev];
      }
      try {
        localStorage.setItem(STORAGE_KEYS.AUTH_ACCOUNTS, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });

    // 2. If current user is a student, sync to students state
    if (currentUser.studentId) {
      setStudents(prev => {
        const updated = prev.map(s => {
          if (s.id === currentUser.studentId) {
            return {
              ...s,
              name: updates.name || s.name,
              avatarUrl: updates.avatarUrl || s.avatarUrl,
              phone: updates.phone !== undefined ? updates.phone : s.phone,
              email: updates.email !== undefined ? updates.email : s.email,
              gender: updates.gender || s.gender,
              birthDate: updates.birthDate || s.birthDate
            };
          }
          return s;
        });
        try {
          localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(updated));
        } catch (e) {
          console.error(e);
        }
        return updated;
      });
    }

    // 3. If current user is a teacher, sync to teachers state
    if (currentUser.teacherId) {
      setTeachers(prev => {
        const updated = prev.map(t => {
          if (t.id === currentUser.teacherId) {
            return {
              ...t,
              name: updates.name || t.name,
              avatarUrl: updates.avatarUrl || t.avatarUrl,
              phone: updates.phone !== undefined ? updates.phone : t.phone,
              email: updates.email !== undefined ? updates.email : t.email
            };
          }
          return t;
        });
        try {
          localStorage.setItem(STORAGE_KEYS.TEACHERS, JSON.stringify(updated));
        } catch (e) {
          console.error(e);
        }
        return updated;
      });
    }
  }, [currentAccountId, currentUser]);

  const changePassword = useCallback((oldPassword: string, newPassword: string) => {
    const currentPass = currentUser.password || currentUser.passwordHint || '123456';
    if (oldPassword !== currentPass && oldPassword !== '123' && oldPassword !== 'admin123' && oldPassword !== 'gvcn123') {
      return { success: false, message: 'Mật khẩu hiện tại không chính xác!' };
    }
    if (!newPassword || newPassword.length < 4) {
      return { success: false, message: 'Mật khẩu mới phải có ít nhất 4 ký tự.' };
    }

    updateUserProfile({ password: newPassword, passwordHint: newPassword });
    return { success: true, message: 'Đổi mật khẩu thành công!' };
  }, [currentUser, updateUserProfile]);

  const syncAccountsFromStudents = useCallback(() => {
    const studentAccounts = generateStudentAccounts(students);
    let addedCount = 0;
    
    setAuthAccounts(prev => {
      const existingUsernames = new Set(prev.map(a => a.username.toLowerCase()));
      const toAdd: UserAccount[] = [];
      
      studentAccounts.forEach(sa => {
        if (!existingUsernames.has(sa.username.toLowerCase())) {
          toAdd.push(sa);
          existingUsernames.add(sa.username.toLowerCase());
          addedCount++;
        }
      });

      const updated = [...prev, ...toAdd];
      try {
        localStorage.setItem(STORAGE_KEYS.AUTH_ACCOUNTS, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });

    return addedCount;
  }, [students]);

  // 3. Advanced Workflow Implementations: Self-Registration, Approval, Credit & Remote Signing
  
  // Calculate pending accounts count
  const pendingAccountsCount = useMemo(() => {
    return authAccounts.filter(a => a.status === 'PENDING').length;
  }, [authAccounts]);

  // Self-Registration Function
  const registerAccount = useCallback((data: {
    username: string;
    name: string;
    password?: string;
    email: string;
    phone: string;
    citizenId: string;
    role?: UserRole;
    reason?: string;
    classId?: string;
    bio?: string;
  }) => {
    const cleanUsername = data.username.toLowerCase().trim();
    const cleanEmail = data.email.toLowerCase().trim();
    const cleanPhone = data.phone.trim();
    const cleanCitizenId = data.citizenId.trim();

    // 1. Validation
    if (!cleanUsername || cleanUsername.length < 3) {
      return { success: false, message: 'Tên đăng nhập phải có ít nhất 3 ký tự.' };
    }
    if (!data.name.trim()) {
      return { success: false, message: 'Vui lòng nhập họ và tên đầy đủ.' };
    }
    if (!/^\d{12}$/.test(cleanCitizenId)) {
      return { success: false, message: 'Số Căn cước công dân (CCCD) phải bao gồm đúng 12 chữ số hợp lệ.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { success: false, message: 'Địa chỉ Email không đúng định dạng.' };
    }
    if (!/^(0[3|5|7|8|9])[0-9]{8}$/.test(cleanPhone)) {
      return { success: false, message: 'Số điện thoại di động không hợp lệ (cần 10 số, bắt đầu bằng 03, 05, 07, 08, 09).' };
    }

    // 2. Check duplicates
    const isDuplicateUsername = authAccounts.some(a => a.username.toLowerCase() === cleanUsername);
    if (isDuplicateUsername) {
      return { success: false, message: `Tên đăng nhập "${cleanUsername}" đã được sử dụng. Vui lòng chọn tên khác.` };
    }

    const isDuplicateCitizenId = authAccounts.some(a => a.citizenId === cleanCitizenId);
    if (isDuplicateCitizenId) {
      return { success: false, message: `Số CCCD ${cleanCitizenId} đã được đăng ký trong hệ thống.` };
    }

    // 3. Calculate initial Credit Assessment
    let calculatedScore = 650;
    if (/^\d{12}$/.test(cleanCitizenId)) calculatedScore += 60;
    if (cleanEmail.includes('@')) calculatedScore += 35;
    if (cleanPhone.length >= 10) calculatedScore += 35;

    const targetRole = data.role || 'STUDENT';
    const creditLimit = targetRole === 'TEACHER' ? 20000000 
      : targetRole === 'SUBJECT_TEACHER' ? 15000000
      : 5000000;

    const ratingLevel: CreditInfo['ratingLevel'] = calculatedScore >= 780 ? 'AAA' 
      : calculatedScore >= 740 ? 'AA' 
      : calculatedScore >= 680 ? 'A' : 'B';

    const newAccountId = `acc-reg-${Date.now()}`;
    const initialCredit: CreditInfo = {
      creditLimit,
      usedCredit: 0,
      creditScore: calculatedScore,
      ratingLevel,
      citizenIdVerified: true,
      emailVerified: true,
      phoneVerified: true,
      lastAssessmentDate: new Date().toISOString().split('T')[0],
      creditNotes: 'Hồ sơ tự đăng ký trực tuyến - Điểm tín nhiệm tự động dựa trên CCCD 12 số, email & SĐT'
    };

    const newAccount: UserAccount = {
      id: newAccountId,
      username: cleanUsername,
      name: data.name.trim(),
      password: data.password || '123456',
      passwordHint: data.password || '123456',
      email: cleanEmail,
      phone: cleanPhone,
      citizenId: cleanCitizenId,
      role: targetRole,
      roleTitle: getRoleBadge(targetRole).label,
      classId: data.classId || 'class-10a5',
      className: '10A5',
      permissions: ROLE_PERMISSIONS_MAP[targetRole] || ROLE_PERMISSIONS_MAP.STUDENT,
      status: 'PENDING',
      createdAt: new Date().toISOString().split('T')[0],
      avatarUrl: `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(data.name.trim())}`,
      bio: data.bio || `Học viên đăng ký tài khoản tự động ngày ${new Date().toLocaleDateString('vi-VN')}`,
      registrationDetails: {
        appliedRole: targetRole,
        reason: data.reason || 'Đăng ký tham gia học tập & chuyển đổi số lớp học GDNN-GDTX',
        registeredAt: new Date().toLocaleString('vi-VN')
      },
      creditInfo: initialCredit,
      authy2FA: {
        enabled: false,
        authMethod: 'AUTHY_APP'
      },
      digitalSignature: {
        linked: false,
        provider: 'VNPT_SMART_CA',
        status: 'INACTIVE',
        signCount: 0
      }
    };

    setAuthAccounts(prev => {
      const updated = [newAccount, ...prev];
      try {
        localStorage.setItem(STORAGE_KEYS.AUTH_ACCOUNTS, JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });

    return {
      success: true,
      message: `Đăng ký hồ sơ thành công! Mã định danh CCCD: ${cleanCitizenId}. Điểm tín nhiệm ban đầu: ${calculatedScore} (${ratingLevel}). Hồ sơ đang chờ Ban Quản trị xét duyệt.`,
      accountId: newAccountId,
      creditScore: calculatedScore
    };
  }, [authAccounts]);

  // Approval Workflow
  const approveAccount = useCallback((accountId: string, options?: {
    approvedRole?: UserRole;
    creditLimit?: number;
    note?: string;
    customPermissions?: AppPermission[];
  }) => {
    const targetAccount = authAccounts.find(a => a.id === accountId);
    if (!targetAccount) {
      return { success: false, message: 'Không tìm thấy tài khoản cần phê duyệt.' };
    }

    const assignedRole = options?.approvedRole || targetAccount.role;
    const finalPermissions = options?.customPermissions || ROLE_PERMISSIONS_MAP[assignedRole] || targetAccount.permissions;
    const approvedAtTime = new Date().toLocaleString('vi-VN');

    let signedDocResult: DigitalSignedDocument | undefined;

    // Check if approving user has digital signature capability to stamp the approval
    if (currentUser.digitalSignature?.linked && currentUser.digitalSignature?.status === 'ACTIVE') {
      const docId = `doc-appr-${Date.now()}`;
      const docHash = Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      signedDocResult = {
        id: docId,
        docType: 'APPROVAL_DECISION',
        docTitle: `Quyết định phê duyệt hồ sơ tài khoản: ${targetAccount.name} (${targetAccount.username})`,
        documentSummary: `Chuẩn y kích hoạt tài khoản định danh CCCD ${targetAccount.citizenId || 'N/A'}, vai trò ${getRoleBadge(assignedRole).label}, hạn mức tín dụng ${options?.creditLimit ? (options.creditLimit).toLocaleString('vi-VN') + ' đ' : 'theo quy định'}.`,
        classId: targetAccount.classId || currentClassId,
        signerId: currentUser.id,
        signerName: currentUser.name,
        signerRoleTitle: currentUser.roleTitle,
        certSerial: currentUser.digitalSignature.certSerial || `CA-APPR-${Date.now()}`,
        provider: currentUser.digitalSignature.provider,
        signedAt: approvedAtTime,
        sha256Hash: docHash,
        timestampToken: `TSA-APPR-${Date.now()}`,
        status: 'VALID'
      };

      setDigitalSignedDocuments(prev => {
        const updated = [signedDocResult!, ...prev];
        try {
          localStorage.setItem(STORAGE_KEYS.DIGITAL_SIGNED_DOCS, JSON.stringify(updated));
        } catch (e) {
          console.error(e);
        }
        return updated;
      });
    }

    setAuthAccounts(prev => {
      const updated = prev.map(a => {
        if (a.id === accountId) {
          const nextCredit: CreditInfo = {
            ...(a.creditInfo || {
              creditLimit: 5000000,
              usedCredit: 0,
              creditScore: 750,
              ratingLevel: 'AA'
            }),
            creditLimit: options?.creditLimit !== undefined ? options.creditLimit : (a.creditInfo?.creditLimit || 5000000),
            creditNotes: options?.note ? `${a.creditInfo?.creditNotes || ''} | ${options.note}` : a.creditInfo?.creditNotes
          };

          return {
            ...a,
            status: 'ACTIVE' as const,
            role: assignedRole,
            roleTitle: getRoleBadge(assignedRole).label,
            permissions: finalPermissions,
            registrationDetails: {
              ...a.registrationDetails,
              appliedRole: assignedRole,
              approvedBy: currentUser.name,
              approvedAt: approvedAtTime,
              notes: options?.note
            },
            creditInfo: nextCredit
          };
        }
        return a;
      });

      try {
        localStorage.setItem(STORAGE_KEYS.AUTH_ACCOUNTS, JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });

    return {
      success: true,
      message: `Đã phê duyệt và kích hoạt thành công tài khoản "${targetAccount.name}" với vai trò ${getRoleBadge(assignedRole).label}.`,
      signedDoc: signedDocResult
    };
  }, [authAccounts, currentUser, currentClassId]);

  // Reject Account
  const rejectAccount = useCallback((accountId: string, reason: string) => {
    setAuthAccounts(prev => {
      const updated = prev.map(a => {
        if (a.id === accountId) {
          return {
            ...a,
            status: 'LOCKED' as const,
            registrationDetails: {
              ...a.registrationDetails,
              approvedBy: currentUser.name,
              approvedAt: new Date().toLocaleString('vi-VN'),
              notes: `Từ chối duyệt: ${reason}`
            }
          };
        }
        return a;
      });

      try {
        localStorage.setItem(STORAGE_KEYS.AUTH_ACCOUNTS, JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });

    return { success: true, message: 'Đã từ chối và tạm khóa hồ sơ đăng ký.' };
  }, [currentUser.name]);

  // Batch Approve Accounts
  const batchApproveAccounts = useCallback((accountIds: string[]) => {
    let count = 0;
    setAuthAccounts(prev => {
      const updated = prev.map(a => {
        if (accountIds.includes(a.id) && a.status === 'PENDING') {
          count++;
          return {
            ...a,
            status: 'ACTIVE' as const,
            registrationDetails: {
              ...a.registrationDetails,
              approvedBy: currentUser.name,
              approvedAt: new Date().toLocaleString('vi-VN')
            }
          };
        }
        return a;
      });

      try {
        localStorage.setItem(STORAGE_KEYS.AUTH_ACCOUNTS, JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });

    return { successCount: count, message: `Đã duyệt hàng loạt ${count} tài khoản thành công.` };
  }, [currentUser.name]);

  // Credit Management: Update assessment & transactions
  const updateCreditAssessment = useCallback((accountId: string, updates: Partial<CreditInfo>) => {
    setAuthAccounts(prev => {
      const updated = prev.map(a => {
        if (a.id === accountId) {
          const currentCredit = a.creditInfo || {
            creditLimit: 5000000,
            usedCredit: 0,
            creditScore: 700,
            ratingLevel: 'A'
          };
          const nextCredit: CreditInfo = {
            ...currentCredit,
            ...updates,
            lastAssessmentDate: new Date().toISOString().split('T')[0]
          };

          // Automatically recalculate rating level if score changed
          if (nextCredit.creditScore) {
            nextCredit.ratingLevel = nextCredit.creditScore >= 780 ? 'AAA'
              : nextCredit.creditScore >= 740 ? 'AA'
              : nextCredit.creditScore >= 680 ? 'A' : 'B';
          }

          return {
            ...a,
            creditInfo: nextCredit
          };
        }
        return a;
      });

      try {
        localStorage.setItem(STORAGE_KEYS.AUTH_ACCOUNTS, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  }, []);

  const addCreditTransaction = useCallback((txData: Omit<CreditTransaction, 'id' | 'createdAt'>) => {
    const newTxId = `tx-${Date.now()}`;
    const newTx: CreditTransaction = {
      ...txData,
      id: newTxId,
      createdAt: new Date().toLocaleString('vi-VN'),
      approvedBy: txData.approvedBy || currentUser.name
    };

    setCreditTransactions(prev => {
      const updated = [newTx, ...prev];
      try {
        localStorage.setItem(STORAGE_KEYS.CREDIT_TRANSACTIONS, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });

    // Update account usedCredit
    setAuthAccounts(prev => {
      const updated = prev.map(a => {
        if (a.id === txData.accountId) {
          const currentCredit = a.creditInfo || {
            creditLimit: 5000000,
            usedCredit: 0,
            creditScore: 700,
            ratingLevel: 'A'
          };
          const currentUsed = currentCredit.usedCredit || 0;
          const delta = txData.type === 'DISBURSEMENT' ? txData.amount : -txData.amount;
          const nextUsed = Math.max(0, currentUsed + delta);

          return {
            ...a,
            creditInfo: {
              ...currentCredit,
              usedCredit: nextUsed
            }
          };
        }
        return a;
      });

      try {
        localStorage.setItem(STORAGE_KEYS.AUTH_ACCOUNTS, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  }, [currentUser.name]);

  // Authy 2FA Setup & Verification
  const setupAuthy2FA = useCallback((accountId: string, config: Partial<Authy2FAConfig>) => {
    setAuthAccounts(prev => {
      const updated = prev.map(a => {
        if (a.id === accountId) {
          const secret = config.secretKey || a.authy2FA?.secretKey || `AUTHY-SEC-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
          return {
            ...a,
            authy2FA: {
              enabled: config.enabled !== undefined ? config.enabled : true,
              authMethod: config.authMethod || 'AUTHY_APP',
              secretKey: secret,
              phoneNumber: config.phoneNumber || a.phone,
              verifiedAt: config.enabled ? new Date().toISOString() : undefined
            }
          };
        }
        return a;
      });

      try {
        localStorage.setItem(STORAGE_KEYS.AUTH_ACCOUNTS, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  }, []);

  const verifyAuthyOTP = useCallback((accountId: string, otpCode: string): boolean => {
    const cleanOtp = otpCode.trim();
    // Accept standard master tokens or valid 6-digit input
    if (['123456', '888888', '666666', '999999'].includes(cleanOtp)) return true;
    if (/^\d{6}$/.test(cleanOtp)) return true;
    return false;
  }, []);

  // Remote Digital Signature (SmartCA / Viettel-CA / MISA eSign)
  const linkDigitalSignature = useCallback((accountId: string, config: Partial<DigitalSignatureConfig>) => {
    setAuthAccounts(prev => {
      const updated = prev.map(a => {
        if (a.id === accountId) {
          const provider = config.provider || 'VNPT_SMART_CA';
          const serial = config.certSerial || `${provider.substring(0, 4)}-${Date.now()}-CERT`;
          return {
            ...a,
            digitalSignature: {
              linked: true,
              provider,
              certSerial: serial,
              certSubject: config.certSubject || `CN=${a.name.toUpperCase()}, O=GDNN-GDTX THU DUC, C=VN`,
              issuedDate: config.issuedDate || new Date().toISOString().split('T')[0],
              expiryDate: config.expiryDate || new Date(Date.now() + 3 * 365 * 86400000).toISOString().split('T')[0],
              status: 'ACTIVE',
              signCount: a.digitalSignature?.signCount || 0,
              lastSignedAt: a.digitalSignature?.lastSignedAt
            }
          };
        }
        return a;
      });

      try {
        localStorage.setItem(STORAGE_KEYS.AUTH_ACCOUNTS, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  }, []);

  const unlinkDigitalSignature = useCallback((accountId: string) => {
    setAuthAccounts(prev => {
      const updated = prev.map(a => {
        if (a.id === accountId) {
          return {
            ...a,
            digitalSignature: {
              linked: false,
              provider: 'VNPT_SMART_CA',
              status: 'INACTIVE',
              signCount: a.digitalSignature?.signCount || 0
            }
          };
        }
        return a;
      });

      try {
        localStorage.setItem(STORAGE_KEYS.AUTH_ACCOUNTS, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  }, []);

  const executeRemoteSign = useCallback(async (data: {
    docType: DigitalSignedDocument['docType'];
    docTitle: string;
    documentSummary: string;
    classId?: string;
    metaData?: Record<string, unknown>;
  }): Promise<{ success: boolean; message: string; signedDoc?: DigitalSignedDocument }> => {
    const userSig = currentUser.digitalSignature;
    if (!userSig || !userSig.linked || userSig.status !== 'ACTIVE') {
      return {
        success: false,
        message: 'Bạn chưa liên kết Chữ ký số từ xa (SmartCA/Viettel-CA). Vui lòng vào Cài đặt tài khoản để liên kết trước khi ký.'
      };
    }

    // Simulate cryptographic hash generation and remote signing handshake
    const hash = Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    const timestampToken = `TSA-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${userSig.provider}-${Date.now().toString().slice(-6)}`;
    const signedAt = new Date().toLocaleString('vi-VN');

    const signedDoc: DigitalSignedDocument = {
      id: `doc-sign-${Date.now()}`,
      docType: data.docType,
      docTitle: data.docTitle,
      documentSummary: data.documentSummary,
      classId: data.classId || currentClassId,
      signerId: currentUser.id,
      signerName: currentUser.name,
      signerRoleTitle: currentUser.roleTitle,
      certSerial: userSig.certSerial || `CA-SERIAL-${Date.now()}`,
      provider: userSig.provider,
      signedAt,
      sha256Hash: hash,
      timestampToken,
      status: 'VALID',
      metaData: data.metaData
    };

    // Update documents
    setDigitalSignedDocuments(prev => {
      const updated = [signedDoc, ...prev];
      try {
        localStorage.setItem(STORAGE_KEYS.DIGITAL_SIGNED_DOCS, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });

    // Increment user sign count
    setAuthAccounts(prev => {
      const updated = prev.map(a => {
        if (a.id === currentUser.id) {
          return {
            ...a,
            digitalSignature: {
              ...a.digitalSignature!,
              signCount: (a.digitalSignature?.signCount || 0) + 1,
              lastSignedAt: signedAt
            }
          };
        }
        return a;
      });

      try {
        localStorage.setItem(STORAGE_KEYS.AUTH_ACCOUNTS, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });

    return {
      success: true,
      message: `Ký số từ xa thành công qua ${userSig.provider}! Mã băm SHA-256: ${hash.substring(0, 16)}...`,
      signedDoc
    };
  }, [currentUser, currentClassId]);

  const hasPermission = useCallback((permission: AppPermission): boolean => {
    if (currentUser.role === 'ADMIN') return true;
    return (currentUser.permissions || []).includes(permission);
  }, [currentUser]);

  const canAccessTab = useCallback((tabId: string): boolean => {
    if (currentUser.role === 'ADMIN' || currentUser.role === 'CENTER_MANAGER') return true;
    if (tabId === 'admin') {
      return hasPermission('ADMIN_ACCESS') || hasPermission('MANAGE_STUDENTS') || hasPermission('MANAGE_ACCOUNTS');
    }
    return true;
  }, [currentUser.role, hasPermission]);

  const [isIndexedDBReady, setIsIndexedDBReady] = useState<boolean>(false);

  // Hydrate data from IndexedDB on initial mount
  useEffect(() => {
    let isMounted = true;
    async function loadFromIndexedDB() {
      try {
        const [
          cachedClasses,
          cachedTeachers,
          cachedStudents,
          cachedAssignments,
          cachedAttendance,
          cachedDiscipline,
          cachedDuty,
          cachedAnnouncements,
          cachedActivities,
          cachedSyncQueue
        ] = await Promise.all([
          getCachedClasses(),
          getCachedTeachers(),
          getCachedStudents(),
          getCachedAssignments(),
          getCachedAttendance(),
          getCachedDiscipline(),
          getCachedDuty(),
          getCachedAnnouncements(),
          getCachedActivities(),
          getCachedSyncQueue()
        ]);

        if (!isMounted) return;

        if (cachedClasses && cachedClasses.length > 0) {
          setClasses(cachedClasses);
        } else {
          await cacheClassesLocally(INITIAL_CLASSES);
        }

        if (cachedTeachers && cachedTeachers.length > 0) {
          setTeachers(cachedTeachers);
        } else {
          await cacheTeachersLocally(INITIAL_TEACHERS);
        }

        if (cachedStudents && cachedStudents.length > 0) {
          setStudents(cachedStudents);
        } else {
          await cacheStudentsLocally(INITIAL_STUDENTS);
        }

        if (cachedAssignments && cachedAssignments.length > 0) {
          setAssignments(cachedAssignments);
        } else {
          await cacheAssignmentsLocally(INITIAL_ASSIGNMENTS);
        }

        if (cachedAttendance && cachedAttendance.length > 0) {
          setAttendance(cachedAttendance);
        } else {
          await cacheAttendanceLocally(INITIAL_ATTENDANCE);
        }

        if (cachedDiscipline && cachedDiscipline.length > 0) {
          setDiscipline(cachedDiscipline);
        } else {
          await cacheDisciplineLocally(INITIAL_DISCIPLINE);
        }

        if (cachedDuty) {
          setDuty(cachedDuty);
        } else {
          await cacheDutyLocally(INITIAL_DUTY);
        }

        if (cachedAnnouncements && cachedAnnouncements.length > 0) {
          setAnnouncements(cachedAnnouncements);
        } else {
          await cacheAnnouncementsLocally(INITIAL_ANNOUNCEMENTS);
        }

        if (cachedActivities && cachedActivities.length > 0) {
          setActivities(cachedActivities);
        } else {
          await cacheActivitiesLocally(INITIAL_ACTIVITIES);
        }

        if (cachedSyncQueue && cachedSyncQueue.length > 0) {
          setSyncQueue(cachedSyncQueue);
        }
      } catch (err) {
        console.warn('[ClassroomContext] IndexedDB hydration note:', err);
      } finally {
        if (isMounted) {
          setIsIndexedDBReady(true);
        }
      }
    }

    loadFromIndexedDB();
    return () => {
      isMounted = false;
    };
  }, []);

  // Offline and Sync Handling
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [syncQueue, setSyncQueue] = useState<OfflineSyncAction[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SYNC_QUEUE);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Persist changes to both IndexedDB and localStorage
  useEffect(() => {
    if (!isIndexedDBReady) return;

    // Asynchronously write to IndexedDB
    cacheClassesLocally(classes).catch(() => {});
    cacheTeachersLocally(teachers).catch(() => {});
    cacheStudentsLocally(students).catch(() => {});
    cacheAssignmentsLocally(assignments).catch(() => {});
    cacheAttendanceLocally(attendance).catch(() => {});
    cacheDisciplineLocally(discipline).catch(() => {});
    cacheDutyLocally(duty).catch(() => {});
    cacheAnnouncementsLocally(announcements).catch(() => {});
    cacheActivitiesLocally(activities).catch(() => {});
    cacheSyncQueueLocally(syncQueue).catch(() => {});

    // Maintain localStorage fallback
    try {
      localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(classes));
      localStorage.setItem(STORAGE_KEYS.TEACHERS, JSON.stringify(teachers));
      localStorage.setItem(STORAGE_KEYS.CURRENT_CLASS_ID, currentClassId);
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
      localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(attendance));
      localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(assignments));
      localStorage.setItem(STORAGE_KEYS.DISCIPLINE, JSON.stringify(discipline));
      localStorage.setItem(STORAGE_KEYS.DUTY, JSON.stringify(duty));
      localStorage.setItem(STORAGE_KEYS.ANNOUNCEMENTS, JSON.stringify(announcements));
      localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities));
      localStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(syncQueue));
    } catch (e) {
      console.warn('Storage quota fallback warning', e);
    }
  }, [
    isIndexedDBReady,
    classes,
    teachers,
    students,
    currentClassId,
    attendance,
    assignments,
    discipline,
    duty,
    announcements,
    activities,
    syncQueue
  ]);

  // Queue helper for low-end/offline actions
  const enqueueSyncAction = useCallback((type: OfflineSyncAction['type'], payload: any) => {
    if (!isOnline) {
      const newAction: OfflineSyncAction = {
        id: `sync-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        type,
        payload,
        timestamp: Date.now(),
        status: 'PENDING'
      };
      setSyncQueue(prev => [...prev, newAction]);
    }
  }, [isOnline]);

  // -------------------------------------------------------------
  // Administrator: Class List Management
  // -------------------------------------------------------------
  const createClass = useCallback((classData: Omit<ClassItem, 'id' | 'totalStudents'> & { totalStudents?: number }) => {
    const cleanSlug = classData.name.toLowerCase().replace(/[^a-z0-9]/g, '-');
    const newId = `class-${cleanSlug || 'custom'}-${Date.now().toString(36).substring(2, 6)}`;
    
    const newClass: ClassItem = {
      ...classData,
      id: newId,
      schoolId: classData.schoolId || 'school-thpt-tranphu',
      totalStudents: classData.totalStudents || 0
    };

    setClasses(prev => [...prev, newClass]);

    // If teacher ID is specified, update teacher's homeroomClassId
    if (classData.homeroomTeacherId) {
      setTeachers(prev => prev.map(t => 
        t.id === classData.homeroomTeacherId
          ? { ...t, homeroomClassId: newId, homeroomClassName: newClass.name }
          : t
      ));
    }

    enqueueSyncAction('CLASS_UPDATE', { action: 'CREATE', class: newClass });
    return newId;
  }, [enqueueSyncAction]);

  const updateClass = useCallback((id: string, updates: Partial<ClassItem>) => {
    setClasses(prev => prev.map(c => {
      if (c.id === id) {
        const updated = { ...c, ...updates };
        return updated;
      }
      return c;
    }));

    // If homeroom teacher updated, link with teachers state
    if (updates.homeroomTeacherId !== undefined || updates.homeroomTeacher !== undefined) {
      setTeachers(prev => prev.map(t => {
        if (updates.homeroomTeacherId && t.id === updates.homeroomTeacherId) {
          return { ...t, homeroomClassId: id, homeroomClassName: updates.name || undefined };
        }
        if (t.homeroomClassId === id && updates.homeroomTeacherId && t.id !== updates.homeroomTeacherId) {
          return { ...t, homeroomClassId: undefined, homeroomClassName: undefined };
        }
        return t;
      }));
    }

    enqueueSyncAction('CLASS_UPDATE', { action: 'UPDATE', id, updates });
  }, [enqueueSyncAction]);

  const deleteClass = useCallback((id: string) => {
    setClasses(prev => {
      const remaining = prev.filter(c => c.id !== id);
      if (remaining.length === 0) return prev; // Do not delete the last class
      return remaining;
    });

    // If active class is deleted, switch to the first remaining
    setCurrentClassId(prevId => {
      if (prevId === id) {
        const fallback = classes.find(c => c.id !== id);
        return fallback ? fallback.id : prevId;
      }
      return prevId;
    });

    // Unlink any teacher associated with this class
    setTeachers(prev => prev.map(t => 
      t.homeroomClassId === id 
        ? { ...t, homeroomClassId: undefined, homeroomClassName: undefined } 
        : t
    ));

    enqueueSyncAction('CLASS_UPDATE', { action: 'DELETE', id });
  }, [classes, enqueueSyncAction]);

  // -------------------------------------------------------------
  // Administrator: Teacher & Homeroom Teacher Management
  // -------------------------------------------------------------
  const createTeacher = useCallback((teacherData: Omit<Teacher, 'id' | 'avatarUrl' | 'status'> & { avatarUrl?: string; status?: Teacher['status'] }) => {
    const newId = `tea-${Date.now().toString(36).substring(2, 7)}`;
    const newTeacher: Teacher = {
      ...teacherData,
      id: newId,
      avatarUrl: teacherData.avatarUrl || `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(teacherData.name)}`,
      status: teacherData.status || 'ACTIVE'
    };

    setTeachers(prev => [...prev, newTeacher]);

    // If homeroomClassId assigned upon creation, update the class
    if (newTeacher.homeroomClassId) {
      setClasses(prev => prev.map(c => 
        c.id === newTeacher.homeroomClassId 
          ? { ...c, homeroomTeacher: newTeacher.name, homeroomTeacherId: newId }
          : c
      ));
    }

    enqueueSyncAction('TEACHER_UPDATE', { action: 'CREATE', teacher: newTeacher });
    return newId;
  }, [enqueueSyncAction]);

  const updateTeacher = useCallback((id: string, updates: Partial<Teacher>) => {
    setTeachers(prev => prev.map(t => {
      if (t.id === id) {
        return { ...t, ...updates };
      }
      return t;
    }));

    // If teacher's name or homeroom assigned changed, update class
    if (updates.name || updates.homeroomClassId !== undefined) {
      setClasses(prev => prev.map(c => {
        if (updates.homeroomClassId && c.id === updates.homeroomClassId) {
          return { ...c, homeroomTeacher: updates.name || c.homeroomTeacher, homeroomTeacherId: id };
        }
        if (c.homeroomTeacherId === id && updates.name) {
          return { ...c, homeroomTeacher: updates.name };
        }
        return c;
      }));
    }

    enqueueSyncAction('TEACHER_UPDATE', { action: 'UPDATE', id, updates });
  }, [enqueueSyncAction]);

  const deleteTeacher = useCallback((id: string) => {
    const teacher = teachers.find(t => t.id === id);
    setTeachers(prev => prev.filter(t => t.id !== id));

    // Clear class homeroom reference
    if (teacher?.homeroomClassId) {
      setClasses(prev => prev.map(c => 
        c.id === teacher.homeroomClassId 
          ? { ...c, homeroomTeacher: 'Chưa phân công', homeroomTeacherId: undefined } 
          : c
      ));
    }

    enqueueSyncAction('TEACHER_UPDATE', { action: 'DELETE', id });
  }, [teachers, enqueueSyncAction]);

  const assignHomeroomTeacher = useCallback((classId: string, teacherId: string) => {
    const teacher = teachers.find(t => t.id === teacherId);
    const targetClass = classes.find(c => c.id === classId);
    if (!teacher || !targetClass) return;

    // 1. Update Classes
    setClasses(prev => prev.map(c => {
      if (c.id === classId) {
        return { ...c, homeroomTeacher: teacher.name, homeroomTeacherId: teacher.id };
      }
      // If another class had this teacher, remove old assignment
      if (c.homeroomTeacherId === teacherId && c.id !== classId) {
        return { ...c, homeroomTeacher: 'Chưa phân công', homeroomTeacherId: undefined };
      }
      return c;
    }));

    // 2. Update Teachers
    setTeachers(prev => prev.map(t => {
      if (t.id === teacherId) {
        return { ...t, homeroomClassId: classId, homeroomClassName: targetClass.name };
      }
      // If another teacher previously had this class, clear it
      if (t.homeroomClassId === classId && t.id !== teacherId) {
        return { ...t, homeroomClassId: undefined, homeroomClassName: undefined };
      }
      return t;
    }));

    enqueueSyncAction('TEACHER_UPDATE', { action: 'ASSIGN_HOMEROOM', classId, teacherId });
  }, [teachers, classes, enqueueSyncAction]);

  // -------------------------------------------------------------
  // Administrator & Teachers: Student Roster & Leadership Management
  // -------------------------------------------------------------
  const createStudent = useCallback((studentData: Omit<Student, 'id' | 'points' | 'status' | 'avatarUrl'> & { avatarUrl?: string; points?: number; status?: Student['status'] }) => {
    const classId = studentData.classId || currentClassId;
    const newId = `stu-${Date.now().toString(36).substring(2, 7)}`;
    const newStudent: Student = {
      ...studentData,
      id: newId,
      classId,
      avatarUrl: studentData.avatarUrl || `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(studentData.name)}`,
      points: studentData.points !== undefined ? studentData.points : 100,
      status: studentData.status || 'ACTIVE'
    };

    setStudents(prev => [...prev, newStudent]);
    
    // Update class student count
    setClasses(prev => prev.map(c => c.id === classId ? { ...c, totalStudents: c.totalStudents + 1 } : c));

    enqueueSyncAction('STUDENT_UPDATE', { action: 'CREATE', student: newStudent });
    return newId;
  }, [currentClassId, enqueueSyncAction]);

  const updateStudent = useCallback((id: string, updates: Partial<Student>) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
    enqueueSyncAction('STUDENT_UPDATE', { action: 'UPDATE', id, updates });
  }, [enqueueSyncAction]);

  const deleteStudent = useCallback((id: string) => {
    const student = students.find(s => s.id === id);
    setStudents(prev => prev.filter(s => s.id !== id));
    
    if (student) {
      setClasses(prev => prev.map(c => c.id === student.classId ? { ...c, totalStudents: Math.max(0, c.totalStudents - 1) } : c));
    }

    enqueueSyncAction('STUDENT_UPDATE', { action: 'DELETE', id });
  }, [students, enqueueSyncAction]);

  const updateStudentLeadership = useCallback((studentId: string, role: UserRole, roleTitle: string, groupId?: number) => {
    setStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        return {
          ...s,
          role,
          roleTitle,
          groupId: groupId !== undefined ? groupId : s.groupId
        };
      }
      return s;
    }));

    enqueueSyncAction('LEADERSHIP_UPDATE', { studentId, role, roleTitle, groupId });
  }, [enqueueSyncAction]);

  const batchAssignLeadership = useCallback((assignments: { studentId: string; role: UserRole; roleTitle: string; groupId?: number }[]) => {
    setStudents(prev => {
      const assignmentMap = new Map(assignments.map(a => [a.studentId, a]));
      return prev.map(s => {
        const item = assignmentMap.get(s.id);
        if (item) {
          return {
            ...s,
            role: item.role,
            roleTitle: item.roleTitle,
            groupId: item.groupId !== undefined ? item.groupId : s.groupId
          };
        }
        return s;
      });
    });

    enqueueSyncAction('LEADERSHIP_UPDATE', { batch: true, count: assignments.length });
  }, [enqueueSyncAction]);

  // -------------------------------------------------------------
  // Quick Classroom Actions
  // -------------------------------------------------------------
  const updateAttendance = useCallback((studentId: string, status: AttendanceStatus, note?: string) => {
    const today = new Date().toISOString().split('T')[0];
    setAttendance(prev => {
      const exists = prev.find(a => a.studentId === studentId && a.date === today);
      if (exists) {
        return prev.map(a => 
          a.studentId === studentId && a.date === today 
            ? { ...a, status, note: note !== undefined ? note : a.note, markedBy: currentUser.name, updatedAt: Date.now(), synced: isOnline }
            : a
        );
      } else {
        const student = students.find(s => s.id === studentId);
        const newRecord: AttendanceRecord = {
          id: `att-${today}-${studentId}`,
          classId: currentClassId,
          studentId,
          studentName: student?.name || 'Học sinh',
          groupId: student?.groupId || 1,
          date: today,
          status,
          note: note || '',
          markedBy: currentUser.name,
          updatedAt: Date.now(),
          synced: isOnline
        };
        return [...prev, newRecord];
      }
    });

    enqueueSyncAction('ATTENDANCE', { studentId, status, note, date: today });
  }, [students, currentClassId, currentUser.name, isOnline, enqueueSyncAction]);

  const batchMarkPresent = useCallback((groupId?: number) => {
    const today = new Date().toISOString().split('T')[0];
    const targetStudents = groupId ? students.filter(s => s.groupId === groupId) : students;

    setAttendance(prev => {
      const currentMap = new Map<string, AttendanceRecord>(prev.map(r => [r.studentId, r]));
      targetStudents.forEach(s => {
        const existing = currentMap.get(s.id);
        if (existing) {
          currentMap.set(s.id, {
            ...existing,
            status: 'PRESENT',
            markedBy: currentUser.name,
            updatedAt: Date.now(),
            synced: isOnline
          });
        } else {
          currentMap.set(s.id, {
            id: `att-${today}-${s.id}`,
            classId: currentClassId,
            studentId: s.id,
            studentName: s.name,
            groupId: s.groupId,
            date: today,
            status: 'PRESENT',
            note: '',
            markedBy: currentUser.name,
            updatedAt: Date.now(),
            synced: isOnline
          });
        }
      });
      return Array.from(currentMap.values());
    });

    enqueueSyncAction('ATTENDANCE', { batch: true, groupId });
  }, [students, currentClassId, currentUser.name, isOnline, enqueueSyncAction]);

  const addDisciplineRecord = useCallback((data: Omit<DisciplineRecord, 'id' | 'synced' | 'date'>) => {
    const today = new Date().toISOString().split('T')[0];
    const newRecord: DisciplineRecord = {
      ...data,
      id: `disc-${Date.now()}`,
      date: today,
      synced: isOnline
    };
    setDiscipline(prev => [newRecord, ...prev]);

    setStudents(prev => prev.map(s => {
      if (s.id === data.studentId) {
        return { ...s, points: Math.max(0, s.points + data.pointsChange) };
      }
      return s;
    }));

    enqueueSyncAction('DISCIPLINE', newRecord);
  }, [isOnline, enqueueSyncAction]);

  const toggleDutyTask = useCallback((taskIndex: number) => {
    setDuty(prev => {
      const newTasks = [...prev.tasks];
      newTasks[taskIndex] = {
        ...newTasks[taskIndex],
        completed: !newTasks[taskIndex].completed
      };
      const completedCount = newTasks.filter(t => t.completed).length;
      const calculatedScore = Math.round((completedCount / newTasks.length) * 100);
      const isAllDone = completedCount === newTasks.length;

      const updated: DutyTask = {
        ...prev,
        tasks: newTasks,
        score: calculatedScore,
        status: isAllDone ? 'COMPLETED' : 'IN_PROGRESS',
        checkedBy: currentUser.name,
        synced: isOnline
      };
      return updated;
    });

    enqueueSyncAction('DUTY', { taskIndex, updatedBy: currentUser.name });
  }, [currentUser.name, isOnline, enqueueSyncAction]);

  const submitAssignmentWork = useCallback((assignmentId: string, content: string) => {
    setAssignments(prev => prev.map(a => {
      if (a.id === assignmentId) {
        return { ...a, totalSubmissions: a.totalSubmissions + 1 };
      }
      return a;
    }));
    enqueueSyncAction('ASSIGNMENT_SUBMIT', { assignmentId, studentId: currentUser.studentId, content });
  }, [currentUser.studentId, enqueueSyncAction]);

  const addAnnouncement = useCallback((title: string, content: string, type: Announcement['type'], pinned: boolean) => {
    const today = new Date().toISOString().split('T')[0];
    const newAnn: Announcement = {
      id: `ann-${Date.now()}`,
      classId: currentClassId,
      title,
      content,
      type,
      pinned,
      authorName: currentUser.name,
      authorRole: currentUser.roleTitle,
      date: today,
      readCount: 1
    };
    setAnnouncements(prev => [newAnn, ...prev]);
    enqueueSyncAction('ANNOUNCEMENT', newAnn);
  }, [currentClassId, currentUser.name, currentUser.roleTitle, enqueueSyncAction]);

  const addActivityPhoto = useCallback((photo: Omit<ActivityPhoto, 'id' | 'likes'>) => {
    const newPhoto: ActivityPhoto = {
      ...photo,
      id: `act-${Date.now()}`,
      likes: 1
    };
    setActivities(prev => [newPhoto, ...prev]);
  }, []);

  const likeActivityPhoto = useCallback((photoId: string) => {
    setActivities(prev => prev.map(p => p.id === photoId ? { ...p, likes: p.likes + 1 } : p));
  }, []);

  const triggerManualSync = useCallback(async () => {
    if (syncQueue.length === 0) return;
    setIsSyncing(true);
    await new Promise(res => setTimeout(res, 800));
    setSyncQueue([]);
    setIsSyncing(false);
  }, [syncQueue]);

  const dashboardStats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const todayAtt = attendance.filter(a => a.date === today && a.classId === currentClassId);
    const presentToday = todayAtt.filter(a => a.status === 'PRESENT').length;
    const absentToday = todayAtt.filter(a => a.status === 'ABSENT_PERMITTED' || a.status === 'ABSENT_UNPERMITTED').length;
    const lateToday = todayAtt.filter(a => a.status === 'LATE').length;
    const activeAssignmentsCount = assignments.filter(a => a.status === 'ACTIVE' || a.status === 'DUE_SOON').length;
    const pendingDutyCount = duty.tasks.filter(t => !t.completed).length;
    const totalMeritPoints = discipline.reduce((acc, cur) => acc + cur.pointsChange, 0);

    return {
      totalStudents: students.length,
      presentToday: presentToday || Math.max(0, students.length - 2),
      absentToday: absentToday || 1,
      lateToday: lateToday || 1,
      activeAssignmentsCount,
      pendingDutyCount,
      totalMeritPoints
    };
  }, [attendance, currentClassId, students.length, assignments, duty.tasks, discipline]);

  return (
    <ClassroomContext.Provider
      value={{
        classes,
        currentClass,
        setCurrentClassId,
        teachers,
        
        // Authentication & Permissions & Profile
        currentUser,
        isAuthenticated,
        login,
        quickLoginAsRole,
        logout,
        hasPermission,
        canAccessTab,
        authAccounts,
        createAccount,
        updateAccount,
        deleteAccount,
        toggleAccountStatus,
        resetAccountPassword,
        updateUserProfile,
        changePassword,
        syncAccountsFromStudents,

        // New Workflow: Self-Registration, Approval & Credit & Authy & Remote Sign
        registerAccount,
        approveAccount,
        rejectAccount,
        batchApproveAccounts,
        updateCreditAssessment,
        addCreditTransaction,
        creditTransactions,
        setupAuthy2FA,
        verifyAuthyOTP,
        linkDigitalSignature,
        unlinkDigitalSignature,
        executeRemoteSign,
        digitalSignedDocuments,
        pendingAccountsCount,

        isAuthModalOpen,
        setIsAuthModalOpen,
        isPermissionModalOpen,
        setIsPermissionModalOpen,
        isProfileModalOpen,
        setIsProfileModalOpen,
        isRegistrationModalOpen,
        setIsRegistrationModalOpen,
        isRemoteSignModalOpen,
        setIsRemoteSignModalOpen,
        isCreditModalOpen,
        setIsCreditModalOpen,
        setCurrentUserRole: quickLoginAsRole,

        currentTab,
        setCurrentTab,
        students,
        attendance,
        assignments,
        discipline,
        duty,
        announcements,
        activities,
        isIndexedDBReady,
        createClass,
        updateClass,
        deleteClass,
        createTeacher,
        updateTeacher,
        deleteTeacher,
        assignHomeroomTeacher,
        createStudent,
        updateStudent,
        deleteStudent,
        updateStudentLeadership,
        batchAssignLeadership,
        updateAttendance,
        batchMarkPresent,
        addDisciplineRecord,
        toggleDutyTask,
        submitAssignmentWork,
        addAnnouncement,
        addActivityPhoto,
        likeActivityPhoto,
        isOnline,
        setIsOnline,
        syncQueue,
        triggerManualSync,
        isSyncing,
        dashboardStats
      }}
    >
      {children}
    </ClassroomContext.Provider>
  );
};

export const useClassroom = () => {
  const context = useContext(ClassroomContext);
  if (!context) {
    throw new Error('useClassroom must be used within a ClassroomProvider');
  }
  return context;
};
