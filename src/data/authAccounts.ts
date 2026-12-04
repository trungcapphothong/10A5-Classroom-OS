import { AppPermission, Student, UserAccount, UserRole } from '../types';

export const ROLE_PERMISSIONS_MAP: Record<UserRole, AppPermission[]> = {
  ADMIN: [
    'ADMIN_ACCESS',
    'MANAGE_ACCOUNTS',
    'APPROVE_ACCOUNTS',
    'MANAGE_CREDIT',
    'REMOTE_SIGN',
    'SCHOOL_OVERVIEW',
    'MANAGE_STUDENTS',
    'TAKE_ATTENDANCE',
    'MANAGE_ASSIGNMENTS',
    'SUBMIT_ASSIGNMENTS',
    'RECORD_DISCIPLINE',
    'APPROVE_DISCIPLINE',
    'MANAGE_DUTIES',
    'POST_ANNOUNCEMENTS',
    'MANAGE_ACTIVITIES',
    'MANAGE_SCHEDULE',
    'EXPORT_DATA'
  ],
  CENTER_MANAGER: [
    'SCHOOL_OVERVIEW',
    'APPROVE_ACCOUNTS',
    'MANAGE_CREDIT',
    'REMOTE_SIGN',
    'MANAGE_STUDENTS',
    'TAKE_ATTENDANCE',
    'MANAGE_ASSIGNMENTS',
    'RECORD_DISCIPLINE',
    'APPROVE_DISCIPLINE',
    'POST_ANNOUNCEMENTS',
    'MANAGE_ACTIVITIES',
    'MANAGE_SCHEDULE',
    'EXPORT_DATA'
  ],
  TEACHER: [
    'MANAGE_STUDENTS',
    'APPROVE_ACCOUNTS',
    'MANAGE_CREDIT',
    'REMOTE_SIGN',
    'TAKE_ATTENDANCE',
    'MANAGE_ASSIGNMENTS',
    'RECORD_DISCIPLINE',
    'APPROVE_DISCIPLINE',
    'MANAGE_DUTIES',
    'POST_ANNOUNCEMENTS',
    'MANAGE_ACTIVITIES',
    'MANAGE_SCHEDULE',
    'EXPORT_DATA'
  ],
  SUBJECT_TEACHER: [
    'MANAGE_ASSIGNMENTS',
    'REMOTE_SIGN',
    'TAKE_ATTENDANCE',
    'RECORD_DISCIPLINE',
    'POST_ANNOUNCEMENTS',
    'EXPORT_DATA'
  ],
  CLASS_PRESIDENT: [
    'TAKE_ATTENDANCE',
    'RECORD_DISCIPLINE',
    'MANAGE_DUTIES',
    'POST_ANNOUNCEMENTS',
    'SUBMIT_ASSIGNMENTS',
    'MANAGE_ACTIVITIES',
    'EXPORT_DATA'
  ],
  ACADEMIC_VICE: [
    'MANAGE_ASSIGNMENTS',
    'TAKE_ATTENDANCE',
    'RECORD_DISCIPLINE',
    'POST_ANNOUNCEMENTS',
    'SUBMIT_ASSIGNMENTS'
  ],
  LABOR_VICE: [
    'MANAGE_DUTIES',
    'RECORD_DISCIPLINE',
    'POST_ANNOUNCEMENTS',
    'SUBMIT_ASSIGNMENTS'
  ],
  DISCIPLINE_VICE: [
    'RECORD_DISCIPLINE',
    'TAKE_ATTENDANCE',
    'POST_ANNOUNCEMENTS',
    'SUBMIT_ASSIGNMENTS'
  ],
  CULTURE_VICE: [
    'MANAGE_ACTIVITIES',
    'POST_ANNOUNCEMENTS',
    'SUBMIT_ASSIGNMENTS'
  ],
  SECRETARY: [
    'MANAGE_ACTIVITIES',
    'POST_ANNOUNCEMENTS',
    'RECORD_DISCIPLINE',
    'SUBMIT_ASSIGNMENTS'
  ],
  DEPUTY_SECRETARY: [
    'MANAGE_ACTIVITIES',
    'POST_ANNOUNCEMENTS',
    'SUBMIT_ASSIGNMENTS'
  ],
  GROUP_LEADER: [
    'TAKE_ATTENDANCE',
    'RECORD_DISCIPLINE',
    'SUBMIT_ASSIGNMENTS'
  ],
  GROUP_VICE_LEADER: [
    'TAKE_ATTENDANCE',
    'SUBMIT_ASSIGNMENTS'
  ],
  SUBJECT_LEADER: [
    'MANAGE_ASSIGNMENTS',
    'SUBMIT_ASSIGNMENTS'
  ],
  STUDENT: [
    'SUBMIT_ASSIGNMENTS'
  ]
};

export const PERMISSION_DEFINITIONS: {
  key: AppPermission;
  name: string;
  category: string;
  description: string;
}[] = [
  {
    key: 'ADMIN_ACCESS',
    name: 'Quản trị hệ thống toàn diện',
    category: 'Quản trị cấp cao',
    description: 'Cấu hình đa lớp học, danh sách trường, sao lưu và bảo mật hệ thống PWA'
  },
  {
    key: 'MANAGE_ACCOUNTS',
    name: 'Quản lý tài khoản & Phân quyền RBAC',
    category: 'Quản trị cấp cao',
    description: 'Tạo tài khoản, đổi vai trò, cấp phát quyền chi tiết, đặt lại mật khẩu và khóa tài khoản'
  },
  {
    key: 'APPROVE_ACCOUNTS',
    name: 'Phê duyệt tài khoản & Định danh mới',
    category: 'Quản trị & Phê duyệt',
    description: 'Thẩm định hồ sơ tự đăng ký, xác minh CCCD 12 số, email, SĐT và kích hoạt tài khoản'
  },
  {
    key: 'MANAGE_CREDIT',
    name: 'Cấp & Thẩm định Tín dụng học tập EduCredit',
    category: 'Tài chính & Hỗ trợ học tập',
    description: 'Chấm điểm tín nhiệm, cấp hạn mức tín dụng mượn thiết bị STEM, sách giáo khoa & học bổng'
  },
  {
    key: 'REMOTE_SIGN',
    name: 'Ký số điện tử từ xa (SmartCA / Viettel-CA)',
    category: 'Chữ ký số & Pháp lý số',
    description: 'Ký số từ xa đóng dấu chứng chỉ điện tử trên báo cáo chuyên cần, nề nếp và quyết định lớp học'
  },
  {
    key: 'SCHOOL_OVERVIEW',
    name: 'Tổng quan Toàn trường / Trung tâm GDNN-GDTX',
    category: 'Ban Giám Hiệu',
    description: 'Xem số liệu thống kê liên lớp, tỉ lệ chuyên cần toàn trường và phân công giáo viên'
  },
  {
    key: 'MANAGE_STUDENTS',
    name: 'Quản lý hồ sơ học sinh & Ban cán sự',
    category: 'Tổ chức & Cán bộ',
    description: 'Thêm, cập nhật lý lịch học sinh, chia tổ và bổ nhiệm Lớp trưởng, Lớp phó, Bí thư'
  },
  {
    key: 'TAKE_ATTENDANCE',
    name: 'Điểm danh & Theo dõi chuyên cần',
    category: 'Chuyên cần',
    description: 'Điểm danh có mặt, vắng có phép/không phép, đi trễ theo tiết học hằng ngày'
  },
  {
    key: 'MANAGE_ASSIGNMENTS',
    name: 'Quản lý bài tập & Học tập bộ môn',
    category: 'Học tập & Giảng dạy',
    description: 'Giao bài tập, tạo đề ôn thi, đính kèm tài liệu và chấm điểm bài làm của học viên'
  },
  {
    key: 'SUBMIT_ASSIGNMENTS',
    name: 'Nộp bài tập cá nhân',
    category: 'Học tập & Giảng dạy',
    description: 'Học sinh nộp bài tập trực tuyến, đính kèm liên kết tài liệu hoặc hình ảnh bài làm'
  },
  {
    key: 'RECORD_DISCIPLINE',
    name: 'Ghi nhận thi đua & Nề nếp',
    category: 'Nề nếp & Kỷ luật',
    description: 'Cộng/trừ điểm thi đua cá nhân và tổ theo nội quy nề nếp lớp học 10A5'
  },
  {
    key: 'APPROVE_DISCIPLINE',
    name: 'Phê duyệt & Xóa vi phạm',
    category: 'Nề nếp & Kỷ luật',
    description: 'Xét duyệt nề nếp tuần, công nhận thành tích hoặc xóa ghi nhận vi phạm sai sót'
  },
  {
    key: 'MANAGE_DUTIES',
    name: 'Phân công & Đánh giá trực nhật',
    category: 'Lao động & Vệ sinh',
    description: 'Phân công tổ trực nhật vệ sinh phòng học và chấm điểm chất lượng lao động'
  },
  {
    key: 'POST_ANNOUNCEMENTS',
    name: 'Đăng bảng tin thông báo',
    category: 'Truyền thông',
    description: 'Soạn và đăng thông báo khẩn, lịch kiểm tra, ghim tin tức quan trọng'
  },
  {
    key: 'MANAGE_ACTIVITIES',
    name: 'Quản lý hoạt động phong trào',
    category: 'Đoàn - Thể - Mỹ',
    description: 'Đăng tải hình ảnh hoạt động văn thể mỹ, phong trào Đoàn TNCS, kỷ yếu'
  },
  {
    key: 'MANAGE_SCHEDULE',
    name: 'Quản lý thời khóa biểu',
    category: 'Giảng dạy',
    description: 'Cập nhật môn học, giáo viên bộ môn và phòng học theo từng ngày trong tuần'
  },
  {
    key: 'EXPORT_DATA',
    name: 'Xuất dữ liệu & Báo cáo',
    category: 'Báo cáo & Thống kê',
    description: 'Xuất danh sách học sinh, sổ điểm danh, bảng điểm thi đua sang định dạng Excel / PDF'
  }
];

export const PRESET_USER_ACCOUNTS: UserAccount[] = [
  {
    id: 'acc-admin',
    username: 'admin',
    name: 'Ban Giám Hiệu GDNN-GDTX',
    role: 'ADMIN',
    roleTitle: 'Quản trị viên Hệ thống',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=AdminGDTX',
    email: 'bgh.gdtxthuduc@tphcm.gov.vn',
    phone: '02838966789',
    citizenId: '079080001234',
    permissions: ROLE_PERMISSIONS_MAP.ADMIN,
    password: 'admin',
    passwordHint: 'admin123',
    status: 'ACTIVE',
    bio: 'Ban Quản trị Hệ thống chuyển đổi số Giáo dục Thường xuyên & Nghề nghiệp TP. Thủ Đức',
    createdAt: '2026-08-01',
    creditInfo: {
      creditLimit: 50000000,
      usedCredit: 0,
      creditScore: 850,
      ratingLevel: 'AAA',
      citizenIdVerified: true,
      emailVerified: true,
      phoneVerified: true,
      lastAssessmentDate: '2026-08-01',
      creditNotes: 'Quản trị viên cấp cao - Hạn mức tối đa của hệ thống'
    },
    authy2FA: {
      enabled: true,
      authMethod: 'AUTHY_APP',
      secretKey: 'GDTX-AUTH-ADMIN-KEY-9988',
      verifiedAt: '2026-08-01'
    },
    digitalSignature: {
      linked: true,
      provider: 'VNPT_SMART_CA',
      certSerial: '5401-VNPT-GDTX-998124',
      certSubject: 'CN=BAN GIAM HIEU GDNN-GDTX THU DUC, O=SO GDDT TPHCM, C=VN',
      issuedDate: '2025-01-10',
      expiryDate: '2028-01-10',
      status: 'ACTIVE',
      signCount: 142,
      lastSignedAt: '2026-08-28'
    }
  },
  {
    id: 'acc-manager',
    username: 'bgh_trungtam',
    name: 'Thầy Nguyễn Văn An - Giám Đốc',
    role: 'CENTER_MANAGER',
    roleTitle: 'Giám đốc Trung tâm GDNN-GDTX',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=GiamDocTrungTam',
    email: 'giamdoc.gdtxthuduc@tphcm.gov.vn',
    phone: '0903889900',
    citizenId: '079075005678',
    permissions: ROLE_PERMISSIONS_MAP.CENTER_MANAGER,
    password: 'bgh',
    passwordHint: 'bgh123',
    status: 'ACTIVE',
    bio: 'Phụ trách chỉ đạo chung toàn diện các hoạt động đào tạo văn hóa THPT & nghề tại Trung tâm.',
    createdAt: '2026-08-01',
    creditInfo: {
      creditLimit: 30000000,
      usedCredit: 0,
      creditScore: 840,
      ratingLevel: 'AAA',
      citizenIdVerified: true,
      emailVerified: true,
      phoneVerified: true,
      lastAssessmentDate: '2026-08-01'
    },
    authy2FA: {
      enabled: true,
      authMethod: 'AUTHY_APP',
      secretKey: 'GDTX-AUTH-DIR-7766',
      verifiedAt: '2026-08-01'
    },
    digitalSignature: {
      linked: true,
      provider: 'VIETTEL_CA',
      certSerial: 'VT-CA-DIR-2026-00389',
      certSubject: 'CN=NGUYEN VAN AN, O=TT GDNN-GDTX THU DUC, C=VN',
      issuedDate: '2025-02-15',
      expiryDate: '2028-02-15',
      status: 'ACTIVE',
      signCount: 89,
      lastSignedAt: '2026-08-27'
    }
  },
  {
    id: 'acc-teacher-diep',
    username: 'gv_truongminhdiep',
    name: 'Thầy Trương Minh Điệp',
    role: 'TEACHER',
    roleTitle: 'Giáo viên Chủ nhiệm Lớp 10A5',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=ThayDiep',
    email: 'truongminhdiep@gdtxthuduc.edu.vn',
    phone: '0917889257',
    citizenId: '079084009876',
    teacherId: 'tea-diep',
    classId: 'class-10a5',
    className: '10A5',
    subject: 'Toán học & Tin học ứng dụng',
    permissions: ROLE_PERMISSIONS_MAP.TEACHER,
    password: 'gvcn',
    passwordHint: 'gvcn123',
    status: 'ACTIVE',
    bio: 'GVCN Lớp 10A5 niên khóa 2026-2027. Điện thoại hỗ trợ phụ huynh & học sinh: 0917 889 257.',
    createdAt: '2026-08-05',
    creditInfo: {
      creditLimit: 20000000,
      usedCredit: 0,
      creditScore: 820,
      ratingLevel: 'AAA',
      citizenIdVerified: true,
      emailVerified: true,
      phoneVerified: true,
      lastAssessmentDate: '2026-08-05'
    },
    authy2FA: {
      enabled: true,
      authMethod: 'AUTHY_APP',
      secretKey: 'GDTX-AUTH-DIEP-5544',
      verifiedAt: '2026-08-05'
    },
    digitalSignature: {
      linked: true,
      provider: 'VNPT_SMART_CA',
      certSerial: 'VNPT-CA-TMD-2026-9812',
      certSubject: 'CN=TRUONG MINH DIEP, OU=GIAO VIEN CHU NHIEM 10A5, C=VN',
      issuedDate: '2025-06-01',
      expiryDate: '2028-06-01',
      status: 'ACTIVE',
      signCount: 65,
      lastSignedAt: '2026-08-29'
    }
  },
  {
    id: 'acc-teacher-binh',
    username: 'gvbm_toan_binh',
    name: 'Thầy Trần Văn Bình',
    role: 'SUBJECT_TEACHER',
    roleTitle: 'Giáo viên Bộ môn Toán học',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=ThayBinh',
    email: 'tvbinh.toan@thuduc.edu.vn',
    phone: '0983234567',
    citizenId: '079082001122',
    teacherId: 'tea-binh',
    subject: 'Toán học',
    permissions: ROLE_PERMISSIONS_MAP.SUBJECT_TEACHER,
    password: 'gvbm',
    passwordHint: 'gvbm123',
    status: 'ACTIVE',
    bio: 'Tổ trưởng chuyên môn Tự nhiên - Giáo viên giảng dạy bộ môn Toán các khối 10, 11.',
    createdAt: '2026-08-10',
    creditInfo: {
      creditLimit: 15000000,
      usedCredit: 0,
      creditScore: 805,
      ratingLevel: 'AA',
      citizenIdVerified: true,
      emailVerified: true,
      phoneVerified: true
    },
    digitalSignature: {
      linked: true,
      provider: 'MISA_ESIGN',
      certSerial: 'MISA-ESIGN-TVB-1122',
      status: 'ACTIVE',
      signCount: 38
    }
  },
  {
    id: 'acc-teacher-mai',
    username: 'gvbm_van_mai',
    name: 'Cô Nguyễn Thị Mai',
    role: 'SUBJECT_TEACHER',
    roleTitle: 'Giáo viên Bộ môn Ngữ văn',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=CoMai',
    email: 'ntmai.van@thuduc.edu.vn',
    phone: '0912345678',
    citizenId: '079185002233',
    teacherId: 'tea-mai',
    subject: 'Ngữ văn',
    permissions: ROLE_PERMISSIONS_MAP.SUBJECT_TEACHER,
    password: 'gvbm',
    passwordHint: 'gvbm123',
    status: 'ACTIVE',
    bio: 'Giáo viên bộ môn Ngữ văn phụ trách bồi dưỡng năng khiếu văn học và rèn luyện kỹ năng viết.',
    createdAt: '2026-08-10',
    creditInfo: {
      creditLimit: 15000000,
      usedCredit: 0,
      creditScore: 810,
      ratingLevel: 'AA',
      citizenIdVerified: true,
      emailVerified: true,
      phoneVerified: true
    },
    digitalSignature: {
      linked: true,
      provider: 'FPT_CA',
      certSerial: 'FPT-CA-NTM-9933',
      status: 'ACTIVE',
      signCount: 42
    }
  },
  {
    id: 'acc-teacher-lien',
    username: 'gvbm_anh_lien',
    name: 'Cô Phạm Bích Liên',
    role: 'SUBJECT_TEACHER',
    roleTitle: 'Giáo viên Bộ môn Tiếng Anh',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=CoLien',
    email: 'pblien.anh@thuduc.edu.vn',
    phone: '0936112233',
    citizenId: '079188003344',
    teacherId: 'tea-lien',
    subject: 'Tiếng Anh',
    permissions: ROLE_PERMISSIONS_MAP.SUBJECT_TEACHER,
    password: 'gvbm',
    passwordHint: 'gvbm123',
    status: 'ACTIVE',
    bio: 'Giáo viên Tiếng Anh giao tiếp & luyện thi tốt nghiệp THPT.',
    createdAt: '2026-08-10',
    creditInfo: {
      creditLimit: 15000000,
      usedCredit: 0,
      creditScore: 795,
      ratingLevel: 'AA',
      citizenIdVerified: true,
      emailVerified: true,
      phoneVerified: true
    }
  },
  {
    id: 'acc-teacher-trang',
    username: 'gvbm_ly_trang',
    name: 'Cô Lê Thu Trang',
    role: 'SUBJECT_TEACHER',
    roleTitle: 'Giáo viên Bộ môn Vật lý',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=CoTrang',
    email: 'lttrang.ly@thuduc.edu.vn',
    phone: '0904567890',
    citizenId: '079190004455',
    teacherId: 'tea-trang',
    subject: 'Vật lý',
    permissions: ROLE_PERMISSIONS_MAP.SUBJECT_TEACHER,
    password: 'gvbm',
    passwordHint: 'gvbm123',
    status: 'ACTIVE',
    bio: 'Giáo viên Vật lý khối 10, phụ trách câu lạc bộ Khoa học STEM.',
    createdAt: '2026-08-10',
    creditInfo: {
      creditLimit: 15000000,
      usedCredit: 0,
      creditScore: 800,
      ratingLevel: 'AA',
      citizenIdVerified: true,
      emailVerified: true,
      phoneVerified: true
    }
  },
  {
    id: 'acc-stu-10a5-1',
    username: '10a501',
    name: 'Trương Thuý An',
    role: 'CLASS_PRESIDENT',
    roleTitle: 'Lớp trưởng 10A5',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=TruongThuyAn',
    email: 'truongthuyan.10a5@gdtx.edu.vn',
    phone: '0917100001',
    citizenId: '079308000101',
    studentId: 'stu-10a5-1',
    classId: 'class-10a5',
    className: '10A5',
    permissions: ROLE_PERMISSIONS_MAP.CLASS_PRESIDENT,
    password: '123',
    passwordHint: '123456',
    status: 'ACTIVE',
    bio: 'Lớp trưởng 10A5 - Phụ trách bao quát nề nếp, điểm danh và điều phối hoạt động các tổ.',
    createdAt: '2026-08-15',
    creditInfo: {
      creditLimit: 8000000,
      usedCredit: 1200000,
      creditScore: 785,
      ratingLevel: 'AAA',
      citizenIdVerified: true,
      emailVerified: true,
      phoneVerified: true,
      lastAssessmentDate: '2026-08-15',
      creditNotes: 'Lớp trưởng - Tín nhiệm xuất sắc, mượn bộ kit robot STEM'
    },
    authy2FA: {
      enabled: true,
      authMethod: 'AUTHY_APP',
      secretKey: 'GDTX-STU-AN-10A5-01',
      verifiedAt: '2026-08-15'
    }
  },
  {
    id: 'acc-stu-10a5-6',
    username: '10a506',
    name: 'Nguyễn Trung Hiếu',
    role: 'ACADEMIC_VICE',
    roleTitle: 'Lớp phó Học tập',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=NguyenTrungHieu',
    email: 'nguyentrunghieu.10a5@gdtx.edu.vn',
    phone: '0917100006',
    citizenId: '079208000606',
    studentId: 'stu-10a5-6',
    classId: 'class-10a5',
    className: '10A5',
    permissions: ROLE_PERMISSIONS_MAP.ACADEMIC_VICE,
    password: '123',
    passwordHint: '123456',
    status: 'ACTIVE',
    bio: 'Lớp phó học tập - Nhắc nhở bài tập về nhà, đề cương ôn tập và theo dõi tình hình học các môn.',
    createdAt: '2026-08-15',
    creditInfo: {
      creditLimit: 7500000,
      usedCredit: 500000,
      creditScore: 770,
      ratingLevel: 'AA',
      citizenIdVerified: true,
      emailVerified: true,
      phoneVerified: true,
      creditNotes: 'Lớp phó học tập - Mượn tài liệu chuyên sâu Toán Tin'
    }
  },
  {
    id: 'acc-stu-10a5-9',
    username: '10a509',
    name: 'Phạm Mạnh Hùng',
    role: 'LABOR_VICE',
    roleTitle: 'Lớp phó Lao động',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=PhamManhHung',
    email: 'phammanhhung.10a5@gdtx.edu.vn',
    phone: '0917100009',
    citizenId: '079208000909',
    studentId: 'stu-10a5-9',
    classId: 'class-10a5',
    className: '10A5',
    permissions: ROLE_PERMISSIONS_MAP.LABOR_VICE,
    password: '123',
    passwordHint: '123456',
    status: 'ACTIVE',
    bio: 'Lớp phó lao động - Phân công tổ trực nhật, theo dõi bảo quản bàn ghế & thiết bị phòng học.',
    createdAt: '2026-08-15',
    creditInfo: {
      creditLimit: 6000000,
      usedCredit: 0,
      creditScore: 750,
      ratingLevel: 'AA',
      citizenIdVerified: true,
      emailVerified: true,
      phoneVerified: true
    }
  },
  {
    id: 'acc-stu-10a5-4',
    username: '10a504',
    name: 'Hoàng Thị Dung',
    role: 'DISCIPLINE_VICE',
    roleTitle: 'Lớp phó Kỷ luật & Trật tự',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=HoangThiDung',
    email: 'hoangthidung.10a5@gdtx.edu.vn',
    phone: '0917100004',
    citizenId: '079308000404',
    studentId: 'stu-10a5-4',
    classId: 'class-10a5',
    className: '10A5',
    permissions: ROLE_PERMISSIONS_MAP.DISCIPLINE_VICE,
    password: '123',
    passwordHint: '123456',
    status: 'ACTIVE',
    bio: 'Lớp phó kỷ luật - Ghi nhận nề nếp đồng phục, thẻ học sinh và trật tự giờ tự quản.',
    createdAt: '2026-08-15',
    creditInfo: {
      creditLimit: 6000000,
      usedCredit: 0,
      creditScore: 760,
      ratingLevel: 'AA',
      citizenIdVerified: true,
      emailVerified: true,
      phoneVerified: true
    }
  },
  {
    id: 'acc-stu-10a5-13',
    username: '10a513',
    name: 'Bùi Nguyễn Phương Linh',
    role: 'SECRETARY',
    roleTitle: 'Bí thư Chi đoàn',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=BuiNguyenPhuongLinh',
    email: 'buinguyenphuonglinh.10a5@gdtx.edu.vn',
    phone: '0917100013',
    citizenId: '079308001313',
    studentId: 'stu-10a5-13',
    classId: 'class-10a5',
    className: '10A5',
    permissions: ROLE_PERMISSIONS_MAP.SECRETARY,
    password: '123',
    passwordHint: '123456',
    status: 'ACTIVE',
    bio: 'Bí thư Chi đoàn 10A5 - Phụ trách công tác Đoàn TNCS, phong trào thanh niên và văn nghệ.',
    createdAt: '2026-08-15',
    creditInfo: {
      creditLimit: 7000000,
      usedCredit: 0,
      creditScore: 780,
      ratingLevel: 'AAA',
      citizenIdVerified: true,
      emailVerified: true,
      phoneVerified: true
    }
  },
  {
    id: 'acc-stu-10a5-2',
    username: '10a502',
    name: 'Lê Thị Bích',
    role: 'GROUP_LEADER',
    roleTitle: 'Tổ trưởng Tổ 1',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=LeThiBich',
    email: 'lethibich.10a5@gdtx.edu.vn',
    phone: '0917100002',
    citizenId: '079308000202',
    studentId: 'stu-10a5-2',
    classId: 'class-10a5',
    className: '10A5',
    permissions: ROLE_PERMISSIONS_MAP.GROUP_LEADER,
    password: '123',
    passwordHint: '123456',
    status: 'ACTIVE',
    bio: 'Tổ trưởng Tổ 1 (13 học viên) - Phụ trách điểm danh chuyên cần và đôn đốc bài tập tổ 1.',
    createdAt: '2026-08-15',
    creditInfo: {
      creditLimit: 5000000,
      usedCredit: 0,
      creditScore: 730,
      ratingLevel: 'A',
      citizenIdVerified: true,
      emailVerified: true,
      phoneVerified: true
    }
  },
  {
    id: 'acc-stu-10a5-12',
    username: '10a512',
    name: 'Nguyễn Trọng Nhân',
    role: 'STUDENT',
    roleTitle: 'Học viên Tổ 2 (10A512)',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=NguyenTrongNhan',
    email: 'nguyentrongnhan.10a5@gdtx.edu.vn',
    phone: '0917100012',
    citizenId: '079208001212',
    studentId: 'stu-10a5-12',
    classId: 'class-10a5',
    className: '10A5',
    permissions: ROLE_PERMISSIONS_MAP.STUDENT,
    password: '123',
    passwordHint: '123456',
    status: 'ACTIVE',
    bio: 'Học viên Lớp 10A5 Tổ 2 - Nhiệt tình tham gia học tập và phong trào lớp.',
    createdAt: '2026-08-15',
    creditInfo: {
      creditLimit: 5000000,
      usedCredit: 850000,
      creditScore: 710,
      ratingLevel: 'A',
      citizenIdVerified: true,
      emailVerified: true,
      phoneVerified: true,
      creditNotes: 'Mượn thiết bị máy tính thực hành đồ họa nghề'
    }
  },
  // Sample Pending Accounts Waiting for Approval
  {
    id: 'acc-pending-01',
    username: 'hocvien_lequangvinh',
    name: 'Lê Quang Vinh',
    role: 'STUDENT',
    roleTitle: 'Học viên xin nhập học 10A5',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=LeQuangVinh',
    email: 'lequangvinh.tech@gmail.com',
    phone: '0938112299',
    citizenId: '079208009988',
    classId: 'class-10a5',
    className: '10A5',
    permissions: ROLE_PERMISSIONS_MAP.STUDENT,
    password: '123',
    passwordHint: '123456',
    status: 'PENDING',
    bio: 'Học viên tự đăng ký trực tuyến, đã hoàn tất xác thực CCCD và email, xin vào lớp 10A5.',
    createdAt: '2026-08-28',
    registrationDetails: {
      appliedRole: 'STUDENT',
      reason: 'Chuyển từ trung tâm khác sang lớp 10A5 học nghề CNTT & văn hóa',
      registeredAt: '2026-08-28 14:30'
    },
    creditInfo: {
      creditLimit: 5000000,
      usedCredit: 0,
      creditScore: 680,
      ratingLevel: 'B',
      citizenIdVerified: true,
      emailVerified: true,
      phoneVerified: true,
      creditNotes: 'Đang thẩm định duyệt hồ sơ ban đầu'
    }
  },
  {
    id: 'acc-pending-02',
    username: 'gv_hoahoc_thanh',
    name: 'Cô Trần Kim Thanh',
    role: 'SUBJECT_TEACHER',
    roleTitle: 'Giáo viên Bộ môn Hóa học',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=TranKimThanh',
    email: 'tkthanh.hoa@thuduc.edu.vn',
    phone: '0977889900',
    citizenId: '079189008877',
    subject: 'Hóa học',
    classId: 'ALL',
    permissions: ROLE_PERMISSIONS_MAP.SUBJECT_TEACHER,
    password: '123',
    passwordHint: '123456',
    status: 'PENDING',
    bio: 'Giáo viên bộ môn Hóa học mới nhận công tác tại Trung tâm GDNN-GDTX Thủ Đức.',
    createdAt: '2026-08-29',
    registrationDetails: {
      appliedRole: 'SUBJECT_TEACHER',
      reason: 'Đăng ký tài khoản giáo viên bộ môn Hóa học năm học 2026-2027',
      registeredAt: '2026-08-29 08:15'
    },
    creditInfo: {
      creditLimit: 15000000,
      usedCredit: 0,
      creditScore: 790,
      ratingLevel: 'AA',
      citizenIdVerified: true,
      emailVerified: true,
      phoneVerified: true
    }
  }
];

export const getRoleBadge = (role: UserRole): { label: string; color: string; bg: string; border: string; icon: string } => {
  switch (role) {
    case 'ADMIN':
      return { label: 'Quản trị viên', color: 'text-purple-700 dark:text-purple-300', bg: 'bg-purple-100 dark:bg-purple-950/80', border: 'border-purple-200 dark:border-purple-800', icon: '🏛️' };
    case 'CENTER_MANAGER':
      return { label: 'Quản lý Nhà trường', color: 'text-indigo-700 dark:text-indigo-300', bg: 'bg-indigo-100 dark:bg-indigo-950/80', border: 'border-indigo-200 dark:border-indigo-800', icon: '🏢' };
    case 'TEACHER':
      return { label: 'Giáo viên Chủ nhiệm', color: 'text-blue-700 dark:text-blue-300', bg: 'bg-blue-100 dark:bg-blue-950/80', border: 'border-blue-200 dark:border-blue-800', icon: '👨‍🏫' };
    case 'SUBJECT_TEACHER':
      return { label: 'Giáo viên Bộ môn', color: 'text-teal-700 dark:text-teal-300', bg: 'bg-teal-100 dark:bg-teal-950/80', border: 'border-teal-200 dark:border-teal-800', icon: '📖' };
    case 'CLASS_PRESIDENT':
      return { label: 'Lớp trưởng', color: 'text-amber-700 dark:text-amber-300', bg: 'bg-amber-100 dark:bg-amber-950/80', border: 'border-amber-200 dark:border-amber-800', icon: '👑' };
    case 'ACADEMIC_VICE':
      return { label: 'Lớp phó Học tập', color: 'text-emerald-700 dark:text-emerald-300', bg: 'bg-emerald-100 dark:bg-emerald-950/80', border: 'border-emerald-200 dark:border-emerald-800', icon: '📚' };
    case 'LABOR_VICE':
      return { label: 'Lớp phó Lao động', color: 'text-orange-700 dark:text-orange-300', bg: 'bg-orange-100 dark:bg-orange-950/80', border: 'border-orange-200 dark:border-orange-800', icon: '🧹' };
    case 'DISCIPLINE_VICE':
      return { label: 'Lớp phó Kỷ luật', color: 'text-red-700 dark:text-red-300', bg: 'bg-red-100 dark:bg-red-950/80', border: 'border-red-200 dark:border-red-800', icon: '⚖️' };
    case 'SECRETARY':
      return { label: 'Bí thư Chi đoàn', color: 'text-rose-700 dark:text-rose-300', bg: 'bg-rose-100 dark:bg-rose-950/80', border: 'border-rose-200 dark:border-rose-800', icon: '🎗️' };
    case 'DEPUTY_SECRETARY':
      return { label: 'Phó Bí thư', color: 'text-pink-700 dark:text-pink-300', bg: 'bg-pink-100 dark:bg-pink-950/80', border: 'border-pink-200 dark:border-pink-800', icon: '⭐' };
    case 'GROUP_LEADER':
      return { label: 'Tổ trưởng', color: 'text-cyan-700 dark:text-cyan-300', bg: 'bg-cyan-100 dark:bg-cyan-950/80', border: 'border-cyan-200 dark:border-cyan-800', icon: '🚩' };
    case 'GROUP_VICE_LEADER':
      return { label: 'Tổ phó', color: 'text-sky-700 dark:text-sky-300', bg: 'bg-sky-100 dark:bg-sky-950/80', border: 'border-sky-200 dark:border-sky-800', icon: '🔹' };
    case 'SUBJECT_LEADER':
      return { label: 'Cán sự Bộ môn', color: 'text-lime-700 dark:text-lime-300', bg: 'bg-lime-100 dark:bg-lime-950/80', border: 'border-lime-200 dark:border-lime-800', icon: '📝' };
    default:
      return { label: 'Học sinh', color: 'text-slate-700 dark:text-slate-300', bg: 'bg-slate-100 dark:bg-slate-800', border: 'border-slate-200 dark:border-slate-700', icon: '🎒' };
  }
};

export const generateStudentAccounts = (students: Student[]): UserAccount[] => {
  return students.map((s, index) => {
    // Generate a valid 12-digit format citizen ID: 079 (TP.HCM) + 2 (Male 2000s) / 3 (Female 2000s) + 08 (Born ~2008) + 6-digit sequence
    const genderDigit = s.gender === 'FEMALE' ? '3' : '2';
    const seq = String(index + 1).padStart(6, '0');
    const citizenId = `079${genderDigit}08${seq}`;
    
    // Credit score calculation based on merit points
    const baseCreditScore = 700 + Math.min(Math.max((s.points || 100) - 100, -50), 100);
    const creditLimit = (s.role === 'CLASS_PRESIDENT' || s.role === 'ACADEMIC_VICE') ? 8000000 : 5000000;
    const ratingLevel = baseCreditScore >= 780 ? 'AAA' : baseCreditScore >= 740 ? 'AA' : baseCreditScore >= 680 ? 'A' : 'B';

    return {
      id: `acc-${s.id}`,
      username: s.studentCode.toLowerCase(),
      name: s.name,
      role: s.role,
      roleTitle: s.roleTitle || 'Học viên',
      avatarUrl: s.avatarUrl,
      email: s.email || `${s.studentCode.toLowerCase()}@gdtx.edu.vn`,
      phone: s.phone || `091710${String(index + 1).padStart(4, '0')}`,
      citizenId,
      studentId: s.id,
      classId: s.classId,
      className: '10A5',
      permissions: ROLE_PERMISSIONS_MAP[s.role] || ROLE_PERMISSIONS_MAP.STUDENT,
      password: '123',
      passwordHint: '123456',
      status: s.status === 'SUSPENDED' ? 'LOCKED' : 'ACTIVE',
      gender: s.gender,
      birthDate: s.birthDate,
      createdAt: '2026-08-15',
      creditInfo: {
        creditLimit,
        usedCredit: 0,
        creditScore: baseCreditScore,
        ratingLevel,
        citizenIdVerified: true,
        emailVerified: !!s.email,
        phoneVerified: !!s.phone,
        lastAssessmentDate: '2026-08-15'
      }
    };
  });
};
