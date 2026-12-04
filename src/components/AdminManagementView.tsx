import React, { useState, useMemo } from 'react';
import {
  School,
  Users,
  UserCheck,
  GraduationCap,
  Plus,
  Edit2,
  Trash2,
  Crown,
  ShieldCheck,
  BookOpen,
  Award,
  Search,
  CheckCircle2,
  AlertTriangle,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Sparkles,
  ArrowRight,
  UserPlus,
  Briefcase,
  KeyRound,
  Layers,
  Lock
} from 'lucide-react';
import { useClassroom } from '../context/ClassroomContext';
import { ClassItem, Teacher, Student, UserRole } from '../types';
import { UserManagementView } from './UserManagementView';

export const AdminManagementView: React.FC = () => {
  const {
    classes,
    currentClass,
    setCurrentClassId,
    teachers,
    students,
    authAccounts,
    currentUser,
    hasPermission,
    setIsAuthModalOpen,
    setIsPermissionModalOpen,
    quickLoginAsRole,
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
    batchAssignLeadership
  } = useClassroom();

  const canManageAll = hasPermission('ADMIN_ACCESS');
  const canManageStudents = hasPermission('MANAGE_STUDENTS');
  const hasAdminTabAccess = canManageAll || canManageStudents;

  // Tab State: 'classes' | 'leadership' | 'teachers' | 'students' | 'accounts'
  const [activeTab, setActiveTab] = useState<'classes' | 'leadership' | 'teachers' | 'students' | 'accounts'>('accounts');

  // Search and filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterGrade, setFilterGrade] = useState<string>('ALL');

  // Modal States
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassItem | null>(null);

  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);

  const [isLeadershipModalOpen, setIsLeadershipModalOpen] = useState(false);
  const [selectedStudentForRole, setSelectedStudentForRole] = useState<Student | null>(null);

  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const [deleteConfirm, setDeleteConfirm] = useState<{
    type: 'CLASS' | 'TEACHER' | 'STUDENT';
    id: string;
    name: string;
  } | null>(null);

  // Success notification toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // -------------------------------------------------------------
  // Data Filtering
  // -------------------------------------------------------------
  const filteredClasses = useMemo(() => {
    return classes.filter(c => {
      const matchSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.homeroomTeacher.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.room.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchGrade = filterGrade === 'ALL' || (
        c.name.startsWith(filterGrade) || (c.grade && c.grade.toString() === filterGrade)
      );

      return matchSearch && matchGrade;
    });
  }, [classes, searchQuery, filterGrade]);

  const filteredTeachers = useMemo(() => {
    return teachers.filter(t => 
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.homeroomClassName && t.homeroomClassName.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [teachers, searchQuery]);

  // Current class students
  const classStudents = useMemo(() => {
    return students.filter(s => s.classId === currentClass.id);
  }, [students, currentClass.id]);

  // Leadership Team of the active class
  const leadershipRoster = useMemo(() => {
    const leaders = classStudents.filter(s => s.role !== 'STUDENT');
    const rolePriority: Record<UserRole, number> = {
      ADMIN: 0,
      CENTER_MANAGER: 1,
      TEACHER: 2,
      SUBJECT_TEACHER: 3,
      CLASS_PRESIDENT: 4,
      SECRETARY: 5,
      ACADEMIC_VICE: 6,
      LABOR_VICE: 7,
      DISCIPLINE_VICE: 8,
      CULTURE_VICE: 9,
      DEPUTY_SECRETARY: 10,
      GROUP_LEADER: 11,
      GROUP_VICE_LEADER: 12,
      SUBJECT_LEADER: 13,
      STUDENT: 14
    };

    return [...leaders].sort((a, b) => (rolePriority[a.role] ?? 99) - (rolePriority[b.role] ?? 99));
  }, [classStudents]);

  const nonLeaderStudents = useMemo(() => {
    return classStudents.filter(s => s.role === 'STUDENT');
  }, [classStudents]);

  // -------------------------------------------------------------
  // Class Form Handlers
  // -------------------------------------------------------------
  const handleSaveClass = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const academicYear = formData.get('academicYear') as string;
    const room = formData.get('room') as string;
    const grade = Number(formData.get('grade')) || 10;
    const homeroomTeacherId = formData.get('homeroomTeacherId') as string;
    const description = formData.get('description') as string;

    const teacherObj = teachers.find(t => t.id === homeroomTeacherId);
    const homeroomTeacher = teacherObj ? teacherObj.name : (formData.get('homeroomTeacherCustom') as string || 'Chưa phân công');

    if (editingClass) {
      updateClass(editingClass.id, {
        name,
        academicYear,
        room,
        grade,
        homeroomTeacherId: homeroomTeacherId || undefined,
        homeroomTeacher,
        description
      });
      showToast(`Đã cập nhật thông tin lớp ${name}`);
    } else {
      const newClassId = createClass({
        schoolId: 'school-thpt-tranphu',
        name,
        academicYear,
        room,
        grade,
        homeroomTeacherId: homeroomTeacherId || undefined,
        homeroomTeacher,
        description,
        totalStudents: 0
      });
      showToast(`Đã thêm mới lớp ${name}`);
      setCurrentClassId(newClassId);
    }

    setIsClassModalOpen(false);
    setEditingClass(null);
  };

  // -------------------------------------------------------------
  // Teacher Form Handlers
  // -------------------------------------------------------------
  const handleSaveTeacher = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const subject = formData.get('subject') as string;
    const phone = formData.get('phone') as string;
    const email = formData.get('email') as string;
    const title = formData.get('title') as string;
    const homeroomClassId = formData.get('homeroomClassId') as string;

    const targetClass = classes.find(c => c.id === homeroomClassId);

    if (editingTeacher) {
      updateTeacher(editingTeacher.id, {
        name,
        subject,
        phone,
        email,
        title,
        homeroomClassId: homeroomClassId || undefined,
        homeroomClassName: targetClass ? targetClass.name : undefined
      });
      showToast(`Đã cập nhật hồ sơ giáo viên ${name}`);
    } else {
      createTeacher({
        name,
        subject,
        phone,
        email,
        title,
        homeroomClassId: homeroomClassId || undefined,
        homeroomClassName: targetClass ? targetClass.name : undefined
      });
      showToast(`Đã thêm mới giáo viên ${name}`);
    }

    setIsTeacherModalOpen(false);
    setEditingTeacher(null);
  };

  // -------------------------------------------------------------
  // Leadership Assignment Handlers
  // -------------------------------------------------------------
  const handleSaveLeadership = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedStudentForRole) return;

    const formData = new FormData(e.currentTarget);
    const role = formData.get('role') as UserRole;
    const roleTitle = formData.get('roleTitle') as string;
    const groupId = Number(formData.get('groupId')) || selectedStudentForRole.groupId;

    updateStudentLeadership(selectedStudentForRole.id, role, roleTitle, groupId);
    showToast(`Đã phân công ${selectedStudentForRole.name} làm ${roleTitle}`);
    setIsLeadershipModalOpen(false);
    setSelectedStudentForRole(null);
  };

  const handleDemoteLeader = (student: Student) => {
    updateStudentLeadership(student.id, 'STUDENT', 'Học sinh', student.groupId);
    showToast(`Đã chuyển ${student.name} về vị trí Học sinh`);
  };

  // -------------------------------------------------------------
  // Student Form Handlers
  // -------------------------------------------------------------
  const handleSaveStudent = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const studentCode = formData.get('studentCode') as string;
    const gender = formData.get('gender') as 'MALE' | 'FEMALE';
    const groupId = Number(formData.get('groupId')) || 1;
    const phone = formData.get('phone') as string;
    const email = formData.get('email') as string;
    const role = formData.get('role') as UserRole;
    const roleTitle = formData.get('roleTitle') as string;

    if (editingStudent) {
      updateStudent(editingStudent.id, {
        name,
        studentCode,
        gender,
        groupId,
        phone,
        email,
        role,
        roleTitle: roleTitle || (role === 'STUDENT' ? 'Học sinh' : role)
      });
      showToast(`Đã cập nhật thông tin học sinh ${name}`);
    } else {
      createStudent({
        classId: currentClass.id,
        name,
        studentCode: studentCode || `HS-${Math.floor(1000 + Math.random() * 9000)}`,
        gender,
        groupId,
        phone,
        email,
        role: role || 'STUDENT',
        roleTitle: roleTitle || 'Học sinh'
      });
      showToast(`Đã thêm học sinh ${name} vào lớp ${currentClass.name}`);
    }

    setIsStudentModalOpen(false);
    setEditingStudent(null);
  };

  // -------------------------------------------------------------
  // Delete Execution
  // -------------------------------------------------------------
  const executeDelete = () => {
    if (!deleteConfirm) return;
    if (deleteConfirm.type === 'CLASS') {
      deleteClass(deleteConfirm.id);
      showToast(`Đã xóa lớp ${deleteConfirm.name}`);
    } else if (deleteConfirm.type === 'TEACHER') {
      deleteTeacher(deleteConfirm.id);
      showToast(`Đã xóa giáo viên ${deleteConfirm.name}`);
    } else if (deleteConfirm.type === 'STUDENT') {
      deleteStudent(deleteConfirm.id);
      showToast(`Đã xóa học sinh ${deleteConfirm.name}`);
    }
    setDeleteConfirm(null);
  };

  return (
    <div id="admin-management-view" className="space-y-6 pb-12">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-emerald-700 text-white px-5 py-3 rounded-xl shadow-xl animate-fade-in border border-emerald-500/30">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Top Banner / System Title */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
              <School className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                  Trung tâm Quản trị Lớp học & Nhân sự
                </h1>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300">
                  GDNN-GDTX Thủ Đức
                </span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-blue-100 text-blue-800">
                  RBAC V3
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Tạo và cập nhật danh sách lớp, bổ nhiệm Ban Cán Sự Lớp 10A5, BCH Chi đoàn và phân công Giáo viên Chủ nhiệm.
              </p>
            </div>
          </div>

          {/* Quick Class Active Indicator & Switcher */}
          <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-2.5 rounded-2xl">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Lớp đang quản lý:
            </div>
            <select
              value={currentClass.id}
              onChange={(e) => setCurrentClassId(e.target.value)}
              className="bg-white dark:bg-slate-900 text-sm font-bold text-indigo-600 dark:text-indigo-400 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              {classes.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.academicYear})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Permission Access Information Banner */}
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
            <span className="text-slate-600 dark:text-slate-400">
              Thao tác với chức danh: <strong className="text-slate-900 dark:text-white font-bold">{currentUser.roleTitle}</strong> ({currentUser.name})
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPermissionModalOpen(true)}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Ma trận Quyền hạn</span>
            </button>
            <span className="text-slate-300">|</span>
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Đổi Tài khoản</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 overflow-x-auto">
          <button
            id="tab-btn-accounts"
            onClick={() => { setActiveTab('accounts'); setSearchQuery(''); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === 'accounts'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            <span>Tài khoản & Phân quyền RBAC ({authAccounts.length})</span>
          </button>

          <button
            id="tab-btn-classes"
            onClick={() => { setActiveTab('classes'); setSearchQuery(''); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === 'classes'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <School className="w-4 h-4" />
            <span>Danh sách Lớp học ({classes.length})</span>
          </button>

          <button
            id="tab-btn-leadership"
            onClick={() => { setActiveTab('leadership'); setSearchQuery(''); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === 'leadership'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Crown className="w-4 h-4" />
            <span>Ban Cán Sự & BCH Lớp {currentClass.name} ({leadershipRoster.length})</span>
          </button>

          <button
            id="tab-btn-teachers"
            onClick={() => { setActiveTab('teachers'); setSearchQuery(''); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === 'teachers'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Đội ngũ Giáo viên & GVCN ({teachers.length})</span>
          </button>

          <button
            id="tab-btn-students"
            onClick={() => { setActiveTab('students'); setSearchQuery(''); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === 'students'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Hồ sơ Học sinh Lớp {currentClass.name} ({classStudents.length})</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* TAB 0: TÀI KHOẢN & PHÂN QUYỀN RBAC (ACCOUNTS) */}
      {/* ========================================================= */}
      {activeTab === 'accounts' && (
        <UserManagementView />
      )}

      {/* ========================================================= */}
      {/* TAB 1: DANH SÁCH LỚP HỌC (CLASSES) */}
      {/* ========================================================= */}
      {activeTab === 'classes' && (
        <div className="space-y-4">
          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Tìm theo tên lớp, GVCN, phòng học..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <select
                value={filterGrade}
                onChange={(e) => setFilterGrade(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="ALL">Tất cả các khối</option>
                <option value="10">Khối 10</option>
                <option value="11">Khối 11</option>
                <option value="12">Khối 12</option>
              </select>
            </div>

            <button
              id="btn-add-class"
              onClick={() => { setEditingClass(null); setIsClassModalOpen(true); }}
              className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Tạo Lớp học mới</span>
            </button>
          </div>

          {/* Classes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredClasses.map((cls) => {
              const isActive = cls.id === currentClass.id;
              const studentCount = students.filter(s => s.classId === cls.id).length || cls.totalStudents;
              const leaderCount = students.filter(s => s.classId === cls.id && s.role !== 'STUDENT').length;

              return (
                <div
                  key={cls.id}
                  id={`class-card-${cls.id}`}
                  className={`bg-white dark:bg-slate-900 border rounded-2xl p-5 transition-all shadow-sm flex flex-col justify-between ${
                    isActive
                      ? 'border-indigo-500 ring-2 ring-indigo-500/20 dark:ring-indigo-500/30'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                            {cls.name}
                          </h3>
                          {isActive && (
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                              Đang chọn
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          Niên khóa: {cls.academicYear}
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          title="Chỉnh sửa lớp"
                          onClick={() => { setEditingClass(cls); setIsClassModalOpen(true); }}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        {classes.length > 1 && (
                          <button
                            title="Xóa lớp học"
                            onClick={() => setDeleteConfirm({ type: 'CLASS', id: cls.id, name: cls.name })}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {cls.description && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-xl mt-3 border border-slate-100 dark:border-slate-800">
                        {cls.description}
                      </p>
                    )}

                    <div className="space-y-2 mt-4 text-xs text-slate-600 dark:text-slate-300">
                      <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                        <span className="text-slate-400 flex items-center gap-1.5">
                          <GraduationCap className="w-3.5 h-3.5" /> Giáo viên Chủ nhiệm:
                        </span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {cls.homeroomTeacher}
                        </span>
                      </div>

                      <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                        <span className="text-slate-400 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5" /> Phòng học:
                        </span>
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {cls.room}
                        </span>
                      </div>

                      <div className="flex items-center justify-between py-1">
                        <span className="text-slate-400 flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5" /> Sĩ số / Cán sự:
                        </span>
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          <strong className="text-indigo-600 dark:text-indigo-400">{studentCount}</strong> học sinh ({leaderCount} cán sự)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-2 flex items-center gap-2 border-t border-slate-100 dark:border-slate-800">
                    {!isActive ? (
                      <button
                        onClick={() => {
                          setCurrentClassId(cls.id);
                          showToast(`Đã chuyển làm việc sang lớp ${cls.name}`);
                        }}
                        className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:text-indigo-600 transition-colors"
                      >
                        <span>Chuyển sang lớp này</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        onClick={() => setActiveTab('leadership')}
                        className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/60 hover:bg-indigo-100 transition-colors"
                      >
                        <Crown className="w-3.5 h-3.5" />
                        <span>Quản lý Ban Cán Sự Lớp</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: BAN CÁN SỰ & BCH CHI ĐOÀN (LEADERSHIP) */}
      {/* ========================================================= */}
      {activeTab === 'leadership' && (
        <div className="space-y-6">
          {/* Header Card for Class Leadership */}
          <div className="bg-gradient-to-r from-amber-50 to-indigo-50 dark:from-slate-900 dark:to-indigo-950/40 border border-amber-200/70 dark:border-indigo-900/50 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-sm">
                <Crown className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Cơ cấu Ban Cán Sự & BCH Chi Đoàn — Lớp {currentClass.name}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  GVCN: <strong>{currentClass.homeroomTeacher}</strong> | Tổng số cán sự: <strong>{leadershipRoster.length}</strong> học sinh
                </p>
              </div>
            </div>

            <button
              id="btn-appoint-leader"
              onClick={() => {
                setSelectedStudentForRole(nonLeaderStudents[0] || classStudents[0] || null);
                setIsLeadershipModalOpen(true);
              }}
              className="flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-sm transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span>Bổ nhiệm / Đổi chức vụ cán sự</span>
            </button>
          </div>

          {/* Leadership Roster Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {leadershipRoster.map((leader) => {
              const isPresident = leader.role === 'CLASS_PRESIDENT';
              const isSecretary = leader.role === 'SECRETARY';
              const isVice = leader.role === 'ACADEMIC_VICE' || leader.role === 'LABOR_VICE' || leader.role === 'CULTURE_VICE';

              return (
                <div
                  key={leader.id}
                  id={`leader-card-${leader.id}`}
                  className={`bg-white dark:bg-slate-900 border rounded-2xl p-5 shadow-sm transition-all flex flex-col justify-between ${
                    isPresident
                      ? 'border-amber-400 dark:border-amber-500/40 bg-gradient-to-b from-amber-50/30 to-transparent'
                      : isSecretary
                      ? 'border-rose-400 dark:border-rose-500/40 bg-gradient-to-b from-rose-50/30 to-transparent'
                      : isVice
                      ? 'border-indigo-300 dark:border-indigo-500/30'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={leader.avatarUrl}
                          alt={leader.name}
                          className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-0.5 object-cover"
                        />
                        <div>
                          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                            {leader.name}
                          </h3>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            Mã HS: {leader.studentCode} • Tổ {leader.groupId}
                          </span>
                        </div>
                      </div>

                      <span className={`text-xs font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 ${
                        isPresident
                          ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                          : isSecretary
                          ? 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300'
                          : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'
                      }`}>
                        {isPresident && <Crown className="w-3.5 h-3.5" />}
                        {isSecretary && <Award className="w-3.5 h-3.5" />}
                        {leader.roleTitle}
                      </span>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                      <div className="flex items-center justify-between">
                        <span>Điểm thi đua cá nhân:</span>
                        <strong className="text-emerald-600 dark:text-emerald-400 font-bold">{leader.points} đ</strong>
                      </div>
                      {leader.phone && (
                        <div className="flex items-center justify-between">
                          <span>SĐT liên hệ:</span>
                          <span className="font-mono text-slate-700 dark:text-slate-300">{leader.phone}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 mt-3 flex items-center gap-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => {
                        setSelectedStudentForRole(leader);
                        setIsLeadershipModalOpen(true);
                      }}
                      className="flex-1 py-1.5 px-3 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:text-indigo-600 transition-colors flex items-center justify-center gap-1"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Đổi chức vụ</span>
                    </button>
                    <button
                      title="Bãi nhiệm về học sinh thông thường"
                      onClick={() => handleDemoteLeader(leader)}
                      className="py-1.5 px-2.5 text-xs font-semibold rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                    >
                      Bãi nhiệm
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {leadershipRoster.length === 0 && (
            <div className="text-center py-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8">
              <Crown className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                Chưa có Ban Cán Sự cho lớp {currentClass.name}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                Bấm vào nút "Bổ nhiệm cán sự" bên trên để lựa chọn học sinh đảm nhiệm các vị trí Lớp trưởng, Lớp phó, Bí thư, Tổ trưởng.
              </p>
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 3: ĐỘI NGŨ GIÁO VIÊN & GVCN (TEACHERS) */}
      {/* ========================================================= */}
      {activeTab === 'teachers' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm giáo viên theo tên, bộ môn, lớp chủ nhiệm..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              id="btn-add-teacher"
              onClick={() => { setEditingTeacher(null); setIsTeacherModalOpen(true); }}
              className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Giáo viên mới</span>
            </button>
          </div>

          {/* Teachers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTeachers.map((teacher) => {
              const homeroomClass = classes.find(c => c.id === teacher.homeroomClassId || c.homeroomTeacherId === teacher.id);

              return (
                <div
                  key={teacher.id}
                  id={`teacher-card-${teacher.id}`}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={teacher.avatarUrl}
                          alt={teacher.name}
                          className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 object-cover"
                        />
                        <div>
                          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                            {teacher.name}
                          </h3>
                          <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded-md mt-0.5 inline-block">
                            Bộ môn: {teacher.subject}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          title="Sửa thông tin"
                          onClick={() => { setEditingTeacher(teacher); setIsTeacherModalOpen(true); }}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          title="Xóa giáo viên"
                          onClick={() => setDeleteConfirm({ type: 'TEACHER', id: teacher.id, name: teacher.name })}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {teacher.title && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 italic">
                        {teacher.title}
                      </p>
                    )}

                    <div className="space-y-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Chủ nhiệm lớp:</span>
                        {homeroomClass ? (
                          <span className="font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-800/40">
                            GVCN {homeroomClass.name}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">Chưa phân công</span>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 flex items-center gap-1">
                          <Phone className="w-3 h-3" /> Điện thoại:
                        </span>
                        <span className="font-mono text-slate-700 dark:text-slate-300">{teacher.phone || 'Chưa cập nhật'}</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 flex items-center gap-1">
                          <Mail className="w-3 h-3" /> Email:
                        </span>
                        <span className="text-slate-700 dark:text-slate-300 truncate max-w-[170px]">{teacher.email || 'Chưa cập nhật'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-3 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <select
                        value={teacher.homeroomClassId || ''}
                        onChange={(e) => {
                          if (e.target.value) {
                            assignHomeroomTeacher(e.target.value, teacher.id);
                            const cName = classes.find(c => c.id === e.target.value)?.name;
                            showToast(`Đã phân công ${teacher.name} làm GVCN lớp ${cName}`);
                          }
                        }}
                        className="w-full text-xs bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="">Phân công làm GVCN lớp...</option>
                        {classes.map(c => (
                          <option key={c.id} value={c.id}>
                            GVCN Lớp {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 4: HỒ SƠ HỌC SINH THEO LỚP (STUDENTS) */}
      {/* ========================================================= */}
      {activeTab === 'students' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm học sinh theo tên, mã số, chức vụ..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              id="btn-add-student"
              onClick={() => { setEditingStudent(null); setIsStudentModalOpen(true); }}
              className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-sm transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span>Thêm Học sinh vào lớp {currentClass.name}</span>
            </button>
          </div>

          {/* Students Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs uppercase font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3">STT</th>
                    <th className="px-4 py-3">Họ và Tên</th>
                    <th className="px-4 py-3">Mã HS</th>
                    <th className="px-4 py-3">Tổ</th>
                    <th className="px-4 py-3">Chức vụ</th>
                    <th className="px-4 py-3">Điểm thi đua</th>
                    <th className="px-4 py-3">Liên hệ</th>
                    <th className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {classStudents
                    .filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.studentCode.includes(searchQuery))
                    .map((stu, idx) => (
                      <tr key={stu.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-4 py-3 text-xs text-slate-400 font-mono">{idx + 1}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={stu.avatarUrl}
                              alt={stu.name}
                              className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 object-cover"
                            />
                            <div>
                              <strong className="font-semibold text-slate-900 dark:text-slate-100 block">
                                {stu.name}
                              </strong>
                              <span className="text-xs text-slate-400">
                                {stu.gender === 'FEMALE' ? 'Nữ' : 'Nam'}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-400">
                          {stu.studentCode}
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            Tổ {stu.groupId}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-md ${
                            stu.role === 'CLASS_PRESIDENT'
                              ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                              : stu.role === 'SECRETARY'
                              ? 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300'
                              : stu.role !== 'STUDENT'
                              ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}>
                            {stu.roleTitle}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                            {stu.points} đ
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500">
                          {stu.phone || stu.email || '—'}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              title="Bổ nhiệm / Chức vụ"
                              onClick={() => {
                                setSelectedStudentForRole(stu);
                                setIsLeadershipModalOpen(true);
                              }}
                              className="p-1.5 text-slate-400 hover:text-amber-600 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-colors"
                            >
                              <Crown className="w-4 h-4" />
                            </button>
                            <button
                              title="Chỉnh sửa học sinh"
                              onClick={() => { setEditingStudent(stu); setIsStudentModalOpen(true); }}
                              className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              title="Xóa học sinh"
                              onClick={() => setDeleteConfirm({ type: 'STUDENT', id: stu.id, name: stu.name })}
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 1: ADD / EDIT CLASS */}
      {/* ========================================================= */}
      {isClassModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 w-full max-w-lg shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center">
                  <School className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100">
                  {editingClass ? `Chỉnh sửa thông tin Lớp ${editingClass.name}` : 'Tạo mới Lớp học'}
                </h3>
              </div>
              <button
                onClick={() => { setIsClassModalOpen(false); setEditingClass(null); }}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveClass} className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tên Lớp (VD: 10A5, 11A1) *
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    defaultValue={editingClass?.name || ''}
                    placeholder="10A5"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Khối lớp *
                  </label>
                  <select
                    name="grade"
                    defaultValue={editingClass?.grade || 10}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value={10}>Khối 10</option>
                    <option value={11}>Khối 11</option>
                    <option value={12}>Khối 12</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Niên khóa
                  </label>
                  <input
                    type="text"
                    name="academicYear"
                    defaultValue={editingClass?.academicYear || '2025 - 2026'}
                    placeholder="2025 - 2026"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Phòng học
                  </label>
                  <input
                    type="text"
                    name="room"
                    defaultValue={editingClass?.room || 'Phòng 204 (Tầng 2)'}
                    placeholder="Phòng 204"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Giáo viên Chủ nhiệm (Chọn từ danh sách)
                </label>
                <select
                  name="homeroomTeacherId"
                  defaultValue={editingClass?.homeroomTeacherId || ''}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Chọn Giáo viên Chủ nhiệm --</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.subject})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Mô tả / Đặc điểm lớp (Tùy chọn)
                </label>
                <textarea
                  name="description"
                  rows={2}
                  defaultValue={editingClass?.description || ''}
                  placeholder="Lớp chuyên Văn - Toán, Định hướng Ngoại ngữ..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => { setIsClassModalOpen(false); setEditingClass(null); }}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm"
                >
                  {editingClass ? 'Lưu cập nhật' : 'Tạo lớp học'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 2: ADD / EDIT TEACHER */}
      {/* ========================================================= */}
      {isTeacherModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 w-full max-w-lg shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100">
                  {editingTeacher ? `Chỉnh sửa thông tin ${editingTeacher.name}` : 'Thêm Giáo viên mới'}
                </h3>
              </div>
              <button
                onClick={() => { setIsTeacherModalOpen(false); setEditingTeacher(null); }}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveTeacher} className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Họ và Tên Giáo viên *
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    defaultValue={editingTeacher?.name || ''}
                    placeholder="Cô Nguyễn Thị Mai"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Bộ môn giảng dạy *
                  </label>
                  <input
                    type="text"
                    name="subject"
                    required
                    defaultValue={editingTeacher?.subject || ''}
                    placeholder="Ngữ văn, Toán học, Vật lý..."
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Số điện thoại
                  </label>
                  <input
                    type="text"
                    name="phone"
                    defaultValue={editingTeacher?.phone || ''}
                    placeholder="0912 345 678"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Email công vụ
                  </label>
                  <input
                    type="email"
                    name="email"
                    defaultValue={editingTeacher?.email || ''}
                    placeholder="teacher@thpt-tranphu.edu.vn"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Chức danh / Vị trí
                  </label>
                  <input
                    type="text"
                    name="title"
                    defaultValue={editingTeacher?.title || ''}
                    placeholder="Tổ trưởng Chuyên môn..."
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Phân công Chủ nhiệm Lớp
                  </label>
                  <select
                    name="homeroomClassId"
                    defaultValue={editingTeacher?.homeroomClassId || ''}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">-- Chưa làm GVCN --</option>
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>
                        Lớp {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => { setIsTeacherModalOpen(false); setEditingTeacher(null); }}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm"
                >
                  {editingTeacher ? 'Lưu cập nhật' : 'Thêm giáo viên'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 3: ASSIGN LEADERSHIP ROLE */}
      {/* ========================================================= */}
      {isLeadershipModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 w-full max-w-lg shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-600 flex items-center justify-center">
                  <Crown className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100">
                  Bổ nhiệm Ban Cán Sự Lớp {currentClass.name}
                </h3>
              </div>
              <button
                onClick={() => { setIsLeadershipModalOpen(false); setSelectedStudentForRole(null); }}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveLeadership} className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Chọn Học sinh trong lớp *
                </label>
                <select
                  value={selectedStudentForRole?.id || ''}
                  onChange={(e) => {
                    const found = classStudents.find(s => s.id === e.target.value);
                    if (found) setSelectedStudentForRole(found);
                  }}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  {classStudents.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.studentCode}) — Hiện tại: {s.roleTitle} (Tổ {s.groupId})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Vị trí / Quyền hạn *
                  </label>
                  <select
                    name="role"
                    defaultValue={selectedStudentForRole?.role || 'CLASS_PRESIDENT'}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="CLASS_PRESIDENT">Lớp trưởng</option>
                    <option value="SECRETARY">Bí thư Chi đoàn</option>
                    <option value="ACADEMIC_VICE">Lớp phó Học tập</option>
                    <option value="LABOR_VICE">Lớp phó Lao động</option>
                    <option value="CULTURE_VICE">Lớp phó Văn-Thể-Mỹ</option>
                    <option value="DEPUTY_SECRETARY">Phó Bí thư Chi đoàn</option>
                    <option value="GROUP_LEADER">Tổ trưởng</option>
                    <option value="GROUP_VICE_LEADER">Tổ phó</option>
                    <option value="SUBJECT_LEADER">Cán sự Bộ môn</option>
                    <option value="STUDENT">Học sinh (Không giữ chức vụ)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Thuộc Tổ
                  </label>
                  <select
                    name="groupId"
                    defaultValue={selectedStudentForRole?.groupId || 1}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value={1}>Tổ 1</option>
                    <option value={2}>Tổ 2</option>
                    <option value={3}>Tổ 3</option>
                    <option value={4}>Tổ 4</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Danh xưng hiển thị (Role Title) *
                </label>
                <input
                  type="text"
                  name="roleTitle"
                  required
                  defaultValue={selectedStudentForRole?.roleTitle || 'Lớp trưởng'}
                  placeholder="Lớp trưởng, Bí thư Chi đoàn, Tổ trưởng Tổ 1..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <span className="text-xs text-slate-400 mt-1 block">
                  VD: Lớp trưởng 10A5, Lớp phó Học tập, Tổ trưởng Tổ 2, Cán sự Toán...
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => { setIsLeadershipModalOpen(false); setSelectedStudentForRole(null); }}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white rounded-xl shadow-sm"
                >
                  Xác nhận bổ nhiệm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 4: ADD / EDIT STUDENT */}
      {/* ========================================================= */}
      {isStudentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 w-full max-w-lg shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100">
                  {editingStudent ? `Chỉnh sửa học sinh ${editingStudent.name}` : `Thêm học sinh vào lớp ${currentClass.name}`}
                </h3>
              </div>
              <button
                onClick={() => { setIsStudentModalOpen(false); setEditingStudent(null); }}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveStudent} className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Họ và Tên học sinh *
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    defaultValue={editingStudent?.name || ''}
                    placeholder="Nguyễn Văn A"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Mã định danh HS (Student Code)
                  </label>
                  <input
                    type="text"
                    name="studentCode"
                    defaultValue={editingStudent?.studentCode || ''}
                    placeholder="HS10A5-01"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Giới tính
                  </label>
                  <select
                    name="gender"
                    defaultValue={editingStudent?.gender || 'MALE'}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="MALE">Nam</option>
                    <option value="FEMALE">Nữ</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Phân bổ Tổ
                  </label>
                  <select
                    name="groupId"
                    defaultValue={editingStudent?.groupId || 1}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value={1}>Tổ 1</option>
                    <option value={2}>Tổ 2</option>
                    <option value={3}>Tổ 3</option>
                    <option value={4}>Tổ 4</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Chức vụ ban đầu
                  </label>
                  <select
                    name="role"
                    defaultValue={editingStudent?.role || 'STUDENT'}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="STUDENT">Học sinh</option>
                    <option value="CLASS_PRESIDENT">Lớp trưởng</option>
                    <option value="ACADEMIC_VICE">Lớp phó Học tập</option>
                    <option value="LABOR_VICE">Lớp phó Lao động</option>
                    <option value="SECRETARY">Bí thư</option>
                    <option value="GROUP_LEADER">Tổ trưởng</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tiêu đề chức vụ (Role Title)
                  </label>
                  <input
                    type="text"
                    name="roleTitle"
                    defaultValue={editingStudent?.roleTitle || 'Học sinh'}
                    placeholder="Học sinh / Lớp trưởng"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    SĐT Phụ huynh / Học sinh
                  </label>
                  <input
                    type="text"
                    name="phone"
                    defaultValue={editingStudent?.phone || ''}
                    placeholder="0912..."
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Email liên hệ
                  </label>
                  <input
                    type="email"
                    name="email"
                    defaultValue={editingStudent?.email || ''}
                    placeholder="student@gmail.com"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => { setIsStudentModalOpen(false); setEditingStudent(null); }}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm"
                >
                  {editingStudent ? 'Lưu thông tin' : 'Thêm học sinh'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 5: DELETE CONFIRMATION */}
      {/* ========================================================= */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 w-full max-w-sm shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 mx-auto flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                Xác nhận xóa {deleteConfirm.type === 'CLASS' ? 'Lớp học' : deleteConfirm.type === 'TEACHER' ? 'Giáo viên' : 'Học sinh'}?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Bạn có chắc chắn muốn xóa <strong>{deleteConfirm.name}</strong> không? Thao tác này sẽ đồng bộ vào bộ nhớ IndexedDB cục bộ.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
              >
                Hủy bỏ
              </button>
              <button
                onClick={executeDelete}
                className="px-5 py-2 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-sm"
              >
                Đồng ý xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
