import { Student, ClassItem, Teacher, AttendanceRecord, Assignment, DisciplineRecord, DutyTask, ActivityPhoto, Announcement, DailySchedule } from '../types';

export const CLASSROOM_CODE_RULES = [
  {
    id: 1,
    title: 'ĐÚNG GIỜ – SẴN SÀNG',
    description: 'Có mặt đúng giờ và chuẩn bị đầy đủ trước khi tiết học bắt đầu.',
    iconType: 'clock',
    tag: 'Kỷ luật'
  },
  {
    id: 2,
    title: 'CHỦ ĐỘNG HỌC TẬP',
    description: 'Tập trung, ghi chép, đặt câu hỏi và tích cực tham gia.',
    iconType: 'book',
    tag: 'Chủ động'
  },
  {
    id: 3,
    title: 'TÔN TRỌNG MỌI NGƯỜI',
    description: 'Lắng nghe và tôn trọng giáo viên, bạn bè và sự khác biệt.',
    iconType: 'heart',
    tag: 'Tôn trọng'
  },
  {
    id: 4,
    title: 'GIAO TIẾP VĂN MINH',
    description: 'Sử dụng ngôn ngữ phù hợp; không xúc phạm, gây mất đoàn kết hoặc bắt nạt.',
    iconType: 'message',
    tag: 'Văn minh'
  },
  {
    id: 5,
    title: 'TRUNG THỰC TRONG HỌC TẬP',
    description: 'Không gian lận; tôn trọng sản phẩm và ý tưởng của người khác.',
    iconType: 'shield',
    tag: 'Trung thực'
  },
  {
    id: 6,
    title: 'SỬ DỤNG CÔNG NGHỆ CÓ TRÁCH NHIỆM',
    description: 'Điện thoại, máy tính và AI được sử dụng đúng mục đích học tập và theo hướng dẫn của giáo viên.',
    iconType: 'laptop',
    tag: 'Trách nhiệm'
  },
  {
    id: 7,
    title: 'GIỮ GÌN MÔI TRƯỜNG CHUNG',
    description: 'Giữ lớp sạch đẹp, bảo vệ cơ sở vật chất và tài sản chung.',
    iconType: 'leaf',
    tag: 'Vệ sinh'
  },
  {
    id: 8,
    title: 'CHỊU TRÁCH NHIỆM',
    description: 'Hoàn thành nhiệm vụ đúng hạn và chịu trách nhiệm về lựa chọn, lời nói và hành động của mình.',
    iconType: 'target',
    tag: 'Tự giác'
  }
];

export const INITIAL_TEACHERS: Teacher[] = [
  {
    id: 'tea-diep',
    name: 'Thầy Trương Minh Điệp',
    subject: 'Toán học & Tin học ứng dụng',
    phone: '0917 889 257',
    email: 'tmdiep.gdtx@thuduc.edu.vn',
    homeroomClassId: 'class-10a5',
    homeroomClassName: '10A5',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=ThayDiep',
    status: 'ACTIVE',
    title: 'Giáo viên Chủ nhiệm Lớp 10A5'
  },
  {
    id: 'tea-binh',
    name: 'Thầy Trần Văn Bình',
    subject: 'Toán học',
    phone: '0983 234 567',
    email: 'tvbinh.toan@thuduc.edu.vn',
    homeroomClassId: 'class-10a1',
    homeroomClassName: '10A1 (Toán - Tin)',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=ThayBinh',
    status: 'ACTIVE',
    title: 'Tổ trưởng Chuyên môn Tự nhiên'
  },
  {
    id: 'tea-mai',
    name: 'Cô Nguyễn Thị Mai',
    subject: 'Ngữ văn',
    phone: '0912 345 678',
    email: 'ntmai.van@thuduc.edu.vn',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=CoMai',
    status: 'ACTIVE',
    title: 'Giáo viên Ngữ văn'
  },
  {
    id: 'tea-trang',
    name: 'Cô Lê Thu Trang',
    subject: 'Vật lý',
    phone: '0904 567 890',
    email: 'lttrang.ly@thuduc.edu.vn',
    homeroomClassId: 'class-10a2',
    homeroomClassName: '10A2 (Lý - Hóa)',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=CoTrang',
    status: 'ACTIVE',
    title: 'Giáo viên Vật lý'
  },
  {
    id: 'tea-lien',
    name: 'Cô Phạm Bích Liên',
    subject: 'Tiếng Anh',
    phone: '0936 112 233',
    email: 'pblien.anh@thuduc.edu.vn',
    homeroomClassId: 'class-11a5',
    homeroomClassName: '11A5 (Toán - Anh)',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=CoLien',
    status: 'ACTIVE',
    title: 'Giáo viên Tiếng Anh'
  },
  {
    id: 'tea-hung',
    name: 'Thầy Đặng Quốc Hùng',
    subject: 'Hóa học & Sinh học',
    phone: '0978 889 900',
    email: 'dqhung.hoa@thuduc.edu.vn',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=ThayHung',
    status: 'ACTIVE',
    title: 'Tổ trưởng Bộ môn Hóa - Sinh'
  }
];

export const INITIAL_CLASSES: ClassItem[] = [
  {
    id: 'class-10a5',
    schoolId: 'gdtx-thuduc',
    schoolName: 'Trung tâm GDNN-GDTX Thủ Đức',
    name: '10A5',
    academicYear: '2026 - 2027',
    homeroomTeacher: 'Thầy Trương Minh Điệp',
    homeroomTeacherPhone: '0917 889 257',
    homeroomTeacherId: 'tea-diep',
    room: 'Phòng 204',
    totalStudents: 51,
    grade: 10,
    slogan: 'TÔN TRỌNG – KỶ LUẬT – CHỦ ĐỘNG – TRÁCH NHIỆM',
    description: 'Lớp 10A5 - Trung tâm Giáo dục nghề nghiệp - Giáo dục thường xuyên TP. Thủ Đức'
  },
  {
    id: 'class-10a1',
    schoolId: 'gdtx-thuduc',
    schoolName: 'Trung tâm GDNN-GDTX Thủ Đức',
    name: '10A1 (Toán - Tin)',
    academicYear: '2026 - 2027',
    homeroomTeacher: 'Thầy Trần Văn Bình',
    homeroomTeacherPhone: '0983 234 567',
    homeroomTeacherId: 'tea-binh',
    room: 'Phòng 201',
    totalStudents: 42,
    grade: 10,
    slogan: 'SÁNG TẠO – BỨT PHÁ – THÀNH CÔNG',
    description: 'Lớp chuyên Toán & Tin học ứng dụng'
  },
  {
    id: 'class-10a2',
    schoolId: 'gdtx-thuduc',
    schoolName: 'Trung tâm GDNN-GDTX Thủ Đức',
    name: '10A2 (Lý - Hóa)',
    academicYear: '2026 - 2027',
    homeroomTeacher: 'Cô Lê Thu Trang',
    homeroomTeacherPhone: '0904 567 890',
    homeroomTeacherId: 'tea-trang',
    room: 'Phòng 202',
    totalStudents: 44,
    grade: 10,
    slogan: 'VỮNG VÀNG TRI THỨC – TỎA SÁNG TƯƠNG LAI',
    description: 'Lớp Khoa học Tự nhiên A00'
  },
  {
    id: 'class-11a5',
    schoolId: 'gdtx-thuduc',
    schoolName: 'Trung tâm GDNN-GDTX Thủ Đức',
    name: '11A5 (Toán - Anh)',
    academicYear: '2026 - 2027',
    homeroomTeacher: 'Cô Phạm Bích Liên',
    homeroomTeacherPhone: '0936 112 233',
    homeroomTeacherId: 'tea-lien',
    room: 'Phòng 305',
    totalStudents: 43,
    grade: 11,
    slogan: 'ĐOÀN KẾT LÀ SỨC MẠNH',
    description: 'Lớp định hướng Ngoại ngữ & Nghề nghiệp'
  }
];

export interface RawStudentEntry {
  stt: number;
  name: string;
  birthDate: string;
  gender: 'MALE' | 'FEMALE';
  ethnicity: string;
  phone: string;
  role?: Student['role'];
  roleTitle?: string;
  group: number;
}

export const RAW_STUDENTS_10A5: RawStudentEntry[] = [
  { stt: 1, name: 'Trương Thuý An', birthDate: '06/03/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0974666695', role: 'CLASS_PRESIDENT', roleTitle: 'Lớp trưởng', group: 1 },
  { stt: 2, name: 'Phạm Ngọc Phương Anh', birthDate: '11/11/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0932731826', group: 1 },
  { stt: 3, name: 'Lưu Hoàng Thiên Bảo', birthDate: '11/01/2011', gender: 'MALE', ethnicity: 'Kinh', phone: '0912417709', role: 'GROUP_LEADER', roleTitle: 'Tổ trưởng Tổ 1', group: 1 },
  { stt: 4, name: 'Trần Tâm Huệ Đạt', birthDate: '14/07/2011', gender: 'MALE', ethnicity: 'Kinh', phone: '0988441555', group: 1 },
  { stt: 5, name: 'Phạm Thị An Duyên', birthDate: '16/02/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0982027803', role: 'GROUP_VICE_LEADER', roleTitle: 'Tổ phó Tổ 1', group: 1 },
  { stt: 6, name: 'Nguyễn Trung Hiếu', birthDate: '19/03/2011', gender: 'MALE', ethnicity: 'Kinh', phone: '0962965027', role: 'ACADEMIC_VICE', roleTitle: 'Lớp phó Học tập', group: 1 },
  { stt: 7, name: 'Lê Hoàng Phú Hòa', birthDate: '01/12/2010', gender: 'MALE', ethnicity: 'Kinh', phone: '0988441555', group: 1 },
  { stt: 8, name: 'Trần Tâm Huệ Hòa', birthDate: '14/07/2011', gender: 'MALE', ethnicity: 'Kinh', phone: '0988441555', group: 1 },
  { stt: 9, name: 'Phạm Mạnh Hùng', birthDate: '20/01/2011', gender: 'MALE', ethnicity: 'Kinh', phone: '0983655684', role: 'LABOR_VICE', roleTitle: 'Lớp phó Lao động', group: 1 },
  { stt: 10, name: 'Lê Gia Huy', birthDate: '10/11/2011', gender: 'MALE', ethnicity: 'Kinh', phone: '0702997300', group: 1 },
  { stt: 11, name: 'Trần Gia Huy', birthDate: '06/03/2011', gender: 'MALE', ethnicity: 'Kinh', phone: '0961955478', group: 1 },
  { stt: 12, name: 'Danh Khang', birthDate: '17/06/2011', gender: 'MALE', ethnicity: 'Khơ-me', phone: '0899318059', group: 1 },
  { stt: 13, name: 'Bùi Nguyễn Phương Linh', birthDate: '22/11/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0377927678', role: 'SECRETARY', roleTitle: 'Bí thư Chi đoàn', group: 1 },
  
  { stt: 14, name: 'Ma Trần Phương Linh', birthDate: '27/01/2011', gender: 'FEMALE', ethnicity: 'Tày', phone: '0865359584', group: 2 },
  { stt: 15, name: 'Trịnh Thị Thuỳ Linh', birthDate: '17/02/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0986383998', role: 'GROUP_LEADER', roleTitle: 'Tổ trưởng Tổ 2', group: 2 },
  { stt: 16, name: 'Đoàn Tấn Lộc', birthDate: '10/12/2010', gender: 'MALE', ethnicity: 'Kinh', phone: '0988441555', group: 2 },
  { stt: 17, name: 'Vũ Huy Long', birthDate: '04/01/2011', gender: 'MALE', ethnicity: 'Kinh', phone: '0384171667', role: 'GROUP_VICE_LEADER', roleTitle: 'Tổ phó Tổ 2', group: 2 },
  { stt: 18, name: 'Phạm Duy Lực', birthDate: '21/10/2010', gender: 'MALE', ethnicity: 'Kinh', phone: '0937065576', group: 2 },
  { stt: 19, name: 'Nguyễn Thị Kha My', birthDate: '02/06/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0937277435', group: 2 },
  { stt: 20, name: 'Nguyễn Thị Phương Nga', birthDate: '11/12/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0333213837', group: 2 },
  { stt: 21, name: 'Nguyễn Châu Thảo Ngọc', birthDate: '25/08/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0933342678', group: 2 },
  { stt: 22, name: 'Hồ Hữu Nhân', birthDate: '27/03/2011', gender: 'MALE', ethnicity: 'Kinh', phone: '0862912571', group: 2 },
  { stt: 23, name: 'Đậu Lê Yến Nhi', birthDate: '04/04/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0919485774', group: 2 },
  { stt: 24, name: 'Trương Ngọc Thanh Nhi', birthDate: '01/04/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0769710411', group: 2 },
  { stt: 25, name: 'Nguyễn Quỳnh Như', birthDate: '07/08/2010', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0971447424', group: 2 },
  { stt: 26, name: 'Trần Nguyễn Bảo Như', birthDate: '05/01/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0902344654', role: 'DEPUTY_SECRETARY', roleTitle: 'Phó Bí thư Chi đoàn', group: 2 },

  { stt: 27, name: 'Trương Tấn Phát', birthDate: '27/08/2010', gender: 'MALE', ethnicity: 'Kinh', phone: '0937817626', role: 'GROUP_LEADER', roleTitle: 'Tổ trưởng Tổ 3', group: 3 },
  { stt: 28, name: 'Văn Nhật Phúc', birthDate: '29/08/2011', gender: 'MALE', ethnicity: 'Kinh', phone: '0345988306', group: 3 },
  { stt: 29, name: 'Bùi Hồng Bảo Phúc', birthDate: '13/12/2009', gender: 'MALE', ethnicity: 'Kinh', phone: '0797273713', group: 3 },
  { stt: 30, name: 'Nguyễn Hoàng Uyên Thảo', birthDate: '17/12/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0869931312', role: 'GROUP_VICE_LEADER', roleTitle: 'Tổ phó Tổ 3', group: 3 },
  { stt: 31, name: 'Lư Vũ Thịnh', birthDate: '06/12/2010', gender: 'MALE', ethnicity: 'Chăm', phone: '0988441555', group: 3 },
  { stt: 32, name: 'Nguyễn Anh Thư', birthDate: '07/11/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0393155421', group: 3 },
  { stt: 33, name: 'Nguyễn Minh Thư', birthDate: '12/05/2008', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0332159645', group: 3 },
  { stt: 34, name: 'Phan Ngọc Anh Thư', birthDate: '14/02/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0931275052', group: 3 },
  { stt: 35, name: 'Trần Minh Thư', birthDate: '09/06/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0347357048', group: 3 },
  { stt: 36, name: 'Trần Minh Thuỳ', birthDate: '31/03/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0792490077', group: 3 },
  { stt: 37, name: 'Hồ Thị Mai Thy', birthDate: '27/03/2010', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0908915284', group: 3 },
  { stt: 38, name: 'Nguyễn Đoàn Khánh Thy', birthDate: '23/04/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0559297485', role: 'CULTURE_VICE', roleTitle: 'Lớp phó Văn thể mỹ', group: 3 },
  { stt: 39, name: 'Hà Mỹ Tiên', birthDate: '26/11/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0867882137', group: 3 },

  { stt: 40, name: 'Trần Ngọc Cát Tiên', birthDate: '01/07/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0707312760', group: 4 },
  { stt: 41, name: 'Trần Tâm Huệ Tịnh', birthDate: '10/12/2010', gender: 'MALE', ethnicity: 'Kinh', phone: '0988441555', group: 4 },
  { stt: 42, name: 'Hồ Bảo Trân', birthDate: '31/08/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0898333913', group: 4 },
  { stt: 43, name: 'Bùi Thị Hồng Trang', birthDate: '02/03/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0908567158', group: 4 },
  { stt: 44, name: 'Ngô Thị Hạnh Trang', birthDate: '18/06/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0971463387', group: 4 },
  { stt: 45, name: 'Lưu Minh Trí', birthDate: '29/08/2011', gender: 'MALE', ethnicity: 'Hoa', phone: '0932754382', role: 'GROUP_LEADER', roleTitle: 'Tổ trưởng Tổ 4', group: 4 },
  { stt: 46, name: 'Đặng Thanh Trúc', birthDate: '08/06/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0901267249', role: 'GROUP_VICE_LEADER', roleTitle: 'Tổ phó Tổ 4', group: 4 },
  { stt: 47, name: 'Nguyễn Thị Thanh Tuyền', birthDate: '17/05/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0908933295', group: 4 },
  { stt: 48, name: 'Phạm Thế Vinh', birthDate: '27/10/2011', gender: 'MALE', ethnicity: 'Kinh', phone: '0342516511', group: 4 },
  { stt: 49, name: 'Dương Thị Bảo Vy', birthDate: '25/03/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0349816527', group: 4 },
  { stt: 50, name: 'Trần Lê Vy', birthDate: '20/12/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0909446920', group: 4 },
  { stt: 51, name: 'Đỗ Ngọc Như Ý', birthDate: '24/03/2011', gender: 'FEMALE', ethnicity: 'Kinh', phone: '0905709429', group: 4 }
];

export const INITIAL_STUDENTS: Student[] = RAW_STUDENTS_10A5.map((s) => {
  const codeNum = s.stt.toString().padStart(2, '0');
  return {
    id: `stu-10a5-${s.stt}`,
    classId: 'class-10a5',
    name: s.name,
    studentCode: `10A5${codeNum}`,
    role: s.role || 'STUDENT',
    roleTitle: s.roleTitle || 'Học sinh',
    groupId: s.group,
    gender: s.gender,
    birthDate: s.birthDate,
    ethnicity: s.ethnicity,
    phone: s.phone,
    email: `hs.10a5.${s.stt}@gdtx-thuduc.edu.vn`,
    avatarUrl: `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(s.name)}`,
    points: 100 + (s.stt % 5) * 5 - (s.stt % 7 === 0 ? 5 : 0),
    status: 'ACTIVE'
  };
});

const todayStr = new Date().toISOString().split('T')[0];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = INITIAL_STUDENTS.map((s, i) => {
  let status: AttendanceRecord['status'] = 'PRESENT';
  let note = '';
  if (i === 11) {
    status = 'ABSENT_PERMITTED';
    note = 'Phụ huynh xin phép ốm sốt';
  } else if (i === 27) {
    status = 'LATE';
    note = 'Đi muộn 10 phút đầu tiết 1';
  } else if (i === 38) {
    status = 'ABSENT_UNPERMITTED';
    note = 'Chưa liên lạc được phụ huynh';
  }

  return {
    id: `att-${todayStr}-${s.id}`,
    classId: 'class-10a5',
    studentId: s.id,
    studentName: s.name,
    groupId: s.groupId,
    date: todayStr,
    status,
    note,
    markedBy: 'Trương Thuý An (Lớp trưởng)',
    updatedAt: Date.now(),
    synced: true
  };
});

export const INITIAL_ASSIGNMENTS: Assignment[] = [
  {
    id: 'asg-1',
    classId: 'class-10a5',
    subject: 'Toán học',
    title: 'Bài tập Hệ thức lượng trong tam giác (Trang 45 SGK GDPT 2018)',
    description: 'Làm toàn bộ bài 1, 2, 3 trang 45. Trình bày chi tiết cách áp dụng định lý cosin, định lý sin và tính diện tích tam giác.',
    dueDate: '2026-08-30 23:59',
    teacherName: 'Thầy Trương Minh Điệp',
    totalSubmissions: 48,
    status: 'DUE_SOON',
    createdAt: '2026-08-27'
  },
  {
    id: 'asg-2',
    classId: 'class-10a5',
    subject: 'Ngữ văn',
    title: 'Viết đoạn văn phân tích vẻ đẹp tâm hồn nhân vật Thúy Kiều',
    description: 'Đoạn văn nghị luận văn học khoảng 200 - 250 chữ. Nêu bật cảm xúc nhân đạo của Nguyễn Du qua nghệ thuật miêu tả.',
    dueDate: '2026-09-02 20:00',
    teacherName: 'Cô Nguyễn Thị Mai',
    totalSubmissions: 36,
    status: 'ACTIVE',
    createdAt: '2026-08-28'
  },
  {
    id: 'asg-3',
    classId: 'class-10a5',
    subject: 'Tin học',
    title: 'Thực hành Tạo bảng tính điện tử Excel & Công thức thống kê',
    description: 'Tạo bảng dữ liệu điểm số gồm 5 cột, sử dụng hàm SUM, AVERAGE, IF để xếp loại và vẽ biểu đồ hình cột.',
    dueDate: '2026-09-01 18:00',
    teacherName: 'Thầy Trương Minh Điệp',
    totalSubmissions: 45,
    status: 'ACTIVE',
    createdAt: '2026-08-26'
  },
  {
    id: 'asg-4',
    classId: 'class-10a5',
    subject: 'Vật lý',
    title: 'Báo cáo thực hành: Đo tốc độ tức thời và gia tốc rơi tự do',
    description: 'Mỗi tổ nộp 1 bản báo cáo kết quả thí nghiệm dùng cổng quang điện và đồng hồ hiện số.',
    dueDate: '2026-08-28 17:00',
    teacherName: 'Cô Lê Thu Trang',
    totalSubmissions: 51,
    status: 'CLOSED',
    createdAt: '2026-08-24'
  }
];

export const INITIAL_DISCIPLINE: DisciplineRecord[] = [
  {
    id: 'disc-1',
    classId: 'class-10a5',
    studentId: 'stu-10a5-6',
    studentName: 'Nguyễn Trung Hiếu',
    groupId: 1,
    type: 'MERIT',
    title: 'Phát biểu xuất sắc giải bài Toán nâng cao',
    pointsChange: 5,
    date: todayStr,
    recordedBy: 'Thầy Trương Minh Điệp (GVCN)',
    synced: true
  },
  {
    id: 'disc-2',
    classId: 'class-10a5',
    studentId: 'stu-10a5-28',
    studentName: 'Văn Nhật Phúc',
    groupId: 3,
    type: 'DEMERIT',
    title: 'Đi học muộn 10 phút đầu tiết 1',
    pointsChange: -3,
    date: todayStr,
    recordedBy: 'Trương Thuý An (Lớp trưởng)',
    synced: true
  },
  {
    id: 'disc-3',
    classId: 'class-10a5',
    studentId: 'stu-10a5-13',
    studentName: 'Bùi Nguyễn Phương Linh',
    groupId: 1,
    type: 'MERIT',
    title: 'Đạt giải Nhất cuộc thi Hùng biện Tiếng Anh cấp trường',
    pointsChange: 15,
    date: '2026-08-28',
    recordedBy: 'Thầy Trương Minh Điệp (GVCN)',
    synced: true
  },
  {
    id: 'disc-4',
    classId: 'class-10a5',
    studentId: 'stu-10a5-9',
    studentName: 'Phạm Mạnh Hùng',
    groupId: 1,
    type: 'MERIT',
    title: 'Tự giác ở lại giúp tổ trực nhật kê bàn ghế ngay ngắn',
    pointsChange: 5,
    date: '2026-08-27',
    recordedBy: 'Phạm Mạnh Hùng (Lớp phó Lao động)',
    synced: true
  }
];

export const INITIAL_DUTY: DutyTask = {
  id: `duty-${todayStr}`,
  classId: 'class-10a5',
  date: todayStr,
  groupId: 1, // Tổ 1 trực nhật hôm nay
  assignedStudents: ['Lưu Hoàng Thiên Bảo', 'Trần Tâm Huệ Đạt', 'Phạm Thị An Duyên', 'Lê Gia Huy'],
  tasks: [
    { name: 'Quét và lau sàn phòng học 204', completed: true },
    { name: 'Giặt giẻ lau bảng, chuẩn bị phấn & nước uống', completed: true },
    { name: 'Đổ rác cuối buổi học vào thùng rác trung tâm', completed: false },
    { name: 'Tắt toàn bộ đèn, quạt, máy chiếu và đóng cửa sổ trước khi về', completed: false },
    { name: 'Kê ngay ngắn các hàng bàn ghế', completed: true }
  ],
  checkedBy: 'Phạm Mạnh Hùng (Lớp phó Lao động)',
  score: 98,
  note: 'Tổ 1 làm vệ sinh sạch sẽ, giữ gìn tài sản chung.',
  status: 'IN_PROGRESS',
  synced: true
};

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-code-8',
    classId: 'class-10a5',
    title: '⭐ NỘI QUY LỚP HỌC 10A5: Tôn Trọng – Kỷ Luật – Chủ Động – Trách Nhiệm',
    content: 'Tất cả 51 thành viên lớp 10A5 nghiêm túc thực hiện 8 NGUYÊN TẮC CỐT LÕI:\n1. Đúng giờ - Sẵn sàng\n2. Chủ động học tập\n3. Tôn trọng mọi người\n4. Giao tiếp văn minh\n5. Trung thực trong học tập\n6. Sử dụng công nghệ có trách nhiệm\n7. Giữ gìn môi trường chung\n8. Chịu trách nhiệm về hành động bản thân.\nGVCN Thầy Trương Minh Điệp: 0917.889.257.',
    type: 'URGENT',
    pinned: true,
    authorName: 'Thầy Trương Minh Điệp',
    authorRole: 'GVCN Lớp 10A5',
    date: '2026-08-28',
    readCount: 51
  },
  {
    id: 'ann-1',
    classId: 'class-10a5',
    title: '📢 Lịch kiểm tra khảo sát chất lượng đầu năm học 2026 - 2027',
    content: 'Kính gửi các em học sinh lớp 10A5: Tuần tới Trung tâm GDNN-GDTX Thủ Đức sẽ bắt đầu khảo sát chất lượng đầu năm môn Toán, Ngữ văn và Tiếng Anh. Lớp phó học tập Nguyễn Trung Hiếu và Ban cán sự đôn đốc các tổ ôn tập nghiêm túc.',
    type: 'ACADEMIC',
    pinned: true,
    authorName: 'Thầy Trương Minh Điệp',
    authorRole: 'GVCN Lớp 10A5',
    date: '2026-08-28',
    readCount: 49
  },
  {
    id: 'ann-2',
    classId: 'class-10a5',
    title: '⚽ Đăng ký tham gia Giải Bóng đá Nam Mini GDNN-GDTX Thủ Đức 2026',
    content: 'Chi đoàn 10A5 kêu gọi các nam sinh có năng khiếu thể thao đăng ký danh sách thi đấu với Bí thư Bùi Nguyễn Phương Linh trước thứ 6 tuần này để tiến hành tập luyện.',
    type: 'ACTIVITY',
    pinned: false,
    authorName: 'Bùi Nguyễn Phương Linh',
    authorRole: 'Bí thư Chi đoàn',
    date: '2026-08-27',
    readCount: 46
  },
  {
    id: 'ann-3',
    classId: 'class-10a5',
    title: '👕 Bỏ phiếu chọn mẫu Áo đồng phục lớp 10A5',
    content: 'Lớp trưởng Trương Thuý An đã cập nhật mẫu áo đồng phục lớp. Đề nghị cả lớp bình chọn trong nhóm Zalo lớp trước 22h tối nay.',
    type: 'GENERAL',
    pinned: false,
    authorName: 'Trương Thuý An',
    authorRole: 'Lớp trưởng',
    date: '2026-08-26',
    readCount: 51
  }
];

export const INITIAL_ACTIVITIES: ActivityPhoto[] = [
  {
    id: 'act-1',
    classId: 'class-10a5',
    title: 'Lễ Khai giảng năm học mới 2026 - 2027 & Ra mắt tập thể 10A5',
    category: 'CULTURE',
    date: '2026-08-20',
    thumbnailUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=400&q=70&auto=format&fit=crop',
    fullImageUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&q=80&auto=format&fit=crop',
    fileSizeKb: 142,
    uploadedBy: 'Trương Thuý An',
    likes: 48,
    description: 'Khoảnh khắc rạng rỡ của 51 thành viên 10A5 trong ngày đầu bước chân vào Trung tâm GDNN-GDTX Thủ Đức.'
  },
  {
    id: 'act-2',
    classId: 'class-10a5',
    title: 'Đại hội Chi đoàn 10A5 nhiệm kỳ 2026 - 2027',
    category: 'STUDY',
    date: '2026-08-25',
    thumbnailUrl: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=400&q=70&auto=format&fit=crop',
    fullImageUrl: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=1200&q=80&auto=format&fit=crop',
    fileSizeKb: 185,
    uploadedBy: 'Bùi Nguyễn Phương Linh',
    likes: 42,
    description: 'Bầu cử Ban chấp hành Chi đoàn 10A5 với 100% phiếu tán thành bạn Bùi Nguyễn Phương Linh giữ chức Bí thư.'
  },
  {
    id: 'act-3',
    classId: 'class-10a5',
    title: 'Buổi sinh hoạt Ngày hội Xanh: Dọn dẹp vườn trường',
    category: 'CHARITY',
    date: '2026-08-26',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=400&q=70&auto=format&fit=crop',
    fullImageUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=1200&q=80&auto=format&fit=crop',
    fileSizeKb: 160,
    uploadedBy: 'Phạm Mạnh Hùng',
    likes: 45,
    description: 'Tổ 1 và Tổ 3 phối hợp dọn sạch khuôn viên cây xanh sau dãy nhà học A.'
  }
];

export const WEEKLY_SCHEDULE: DailySchedule[] = [
  {
    dayOfWeek: 2,
    dayName: 'Thứ Hai',
    periods: [
      { period: 1, time: '07:15 - 08:00', subject: 'Chào cờ / Sinh hoạt đầu tuần', teacher: 'BGH & GVCN Thầy Điệp' },
      { period: 2, time: '08:05 - 08:50', subject: 'Toán học (Đại số)', teacher: 'Thầy Trương Minh Điệp' },
      { period: 3, time: '09:05 - 09:50', subject: 'Ngữ văn', teacher: 'Cô Nguyễn Thị Mai' },
      { period: 4, time: '09:55 - 10:40', subject: 'Tiếng Anh', teacher: 'Cô Phạm Bích Liên' },
      { period: 5, time: '10:45 - 11:30', subject: 'Vật lý', teacher: 'Cô Lê Thu Trang' }
    ]
  },
  {
    dayOfWeek: 3,
    dayName: 'Thứ Ba',
    periods: [
      { period: 1, time: '07:15 - 08:00', subject: 'Hóa học', teacher: 'Thầy Đặng Quốc Hùng' },
      { period: 2, time: '08:05 - 08:50', subject: 'Sinh học', teacher: 'Thầy Đặng Quốc Hùng' },
      { period: 3, time: '09:05 - 09:50', subject: 'Toán học (Hình học)', teacher: 'Thầy Trương Minh Điệp' },
      { period: 4, time: '09:55 - 10:40', subject: 'Lịch sử', teacher: 'Thầy Vũ Văn Hòa' },
      { period: 5, time: '10:45 - 11:30', subject: 'Địa lý', teacher: 'Cô Trần Thùy Dung' }
    ]
  },
  {
    dayOfWeek: 4,
    dayName: 'Thứ Tư',
    periods: [
      { period: 1, time: '07:15 - 08:00', subject: 'Tin học ứng dụng', teacher: 'Thầy Trương Minh Điệp', room: 'Phòng Máy 1' },
      { period: 2, time: '08:05 - 08:50', subject: 'Tin học ứng dụng', teacher: 'Thầy Trương Minh Điệp', room: 'Phòng Máy 1' },
      { period: 3, time: '09:05 - 09:50', subject: 'Ngữ văn', teacher: 'Cô Nguyễn Thị Mai' },
      { period: 4, time: '09:55 - 10:40', subject: 'Giáo dục kinh tế & pháp luật', teacher: 'Cô Phan Lan Hương' },
      { period: 5, time: '10:45 - 11:30', subject: 'Thể dục (GDTC)', teacher: 'Thầy Đỗ Hữu Hùng', room: 'Sân bóng' }
    ]
  },
  {
    dayOfWeek: 5,
    dayName: 'Thứ Năm',
    periods: [
      { period: 1, time: '07:15 - 08:00', subject: 'Toán học (Luyện tập)', teacher: 'Thầy Trương Minh Điệp' },
      { period: 2, time: '08:05 - 08:50', subject: 'Tiếng Anh', teacher: 'Cô Phạm Bích Liên' },
      { period: 3, time: '09:05 - 09:50', subject: 'Vật lý (Thực hành)', teacher: 'Cô Lê Thu Trang', room: 'Lab Lý' },
      { period: 4, time: '09:55 - 10:40', subject: 'Hóa học', teacher: 'Thầy Đặng Quốc Hùng' },
      { period: 5, time: '10:45 - 11:30', subject: 'Công nghệ', teacher: 'Thầy Phạm Văn Sơn' }
    ]
  },
  {
    dayOfWeek: 6,
    dayName: 'Thứ Sáu',
    periods: [
      { period: 1, time: '07:15 - 08:00', subject: 'Ngữ văn', teacher: 'Cô Nguyễn Thị Mai' },
      { period: 2, time: '08:05 - 08:50', subject: 'Ngữ văn', teacher: 'Cô Nguyễn Thị Mai' },
      { period: 3, time: '09:05 - 09:50', subject: 'Tiếng Anh (Giao tiếp)', teacher: 'Cô Phạm Bích Liên' },
      { period: 4, time: '09:55 - 10:40', subject: 'Giáo dục Quốc phòng - An ninh', teacher: 'Thầy Bùi Quang Thắng' },
      { period: 5, time: '10:45 - 11:30', subject: 'Toán học', teacher: 'Thầy Trương Minh Điệp' }
    ]
  },
  {
    dayOfWeek: 7,
    dayName: 'Thứ Bảy',
    periods: [
      { period: 1, time: '07:15 - 08:00', subject: 'Sinh học', teacher: 'Thầy Đặng Quốc Hùng' },
      { period: 2, time: '08:05 - 08:50', subject: 'Lịch sử', teacher: 'Thầy Vũ Văn Hòa' },
      { period: 3, time: '09:05 - 09:50', subject: 'Thể dục (GDTC)', teacher: 'Thầy Đỗ Hữu Hùng' },
      { period: 4, time: '09:55 - 10:40', subject: 'Hoạt động trải nghiệm hướng nghiệp', teacher: 'Thầy Trương Minh Điệp' },
      { period: 5, time: '10:45 - 11:30', subject: 'Sinh hoạt lớp / Đánh giá thi đua tuần', teacher: 'Thầy Điệp & Ban cán sự' }
    ]
  }
];

export const INITIAL_DIGITAL_SIGNED_DOCS: import('../types').DigitalSignedDocument[] = [
  {
    id: 'doc-sign-001',
    docType: 'ATTENDANCE_REPORT',
    docTitle: 'Báo cáo Chuyên cần & Nề nếp tuần 1 - Lớp 10A5',
    documentSummary: 'Tổng kết 42/43 học viên chuyên cần đạt 97.7%, 0 trường hợp vi phạm quy chế, đề xuất khen thưởng Tổ 1.',
    classId: 'class-10a5',
    signerId: 'acc-teacher-diep',
    signerName: 'Thầy Trương Minh Điệp',
    signerRoleTitle: 'Giáo viên Chủ nhiệm Lớp 10A5',
    certSerial: 'VNPT-CA-TMD-2026-9812',
    provider: 'VNPT_SMART_CA',
    signedAt: '2026-08-28 17:15:00',
    sha256Hash: 'a89c3f9104db801faec77b1029c8e90f23d45c11029a1bcf9128374d9e021a8f',
    timestampToken: 'TSA-20260828-VNPT-99881',
    status: 'VALID'
  },
  {
    id: 'doc-sign-002',
    docType: 'APPROVAL_DECISION',
    docTitle: 'Quyết định Chuẩn y Ban cán sự Lớp 10A5 Niên khóa 2026-2027',
    documentSummary: 'Bổ nhiệm Trương Thuý An (Lớp trưởng), Nguyễn Trung Hiếu (Lớp phó Học tập), Phạm Mạnh Hùng (Lớp phó Lao động).',
    classId: 'class-10a5',
    signerId: 'acc-admin',
    signerName: 'Ban Giám Hiệu GDNN-GDTX',
    signerRoleTitle: 'Quản trị viên Hệ thống',
    certSerial: '5401-VNPT-GDTX-998124',
    provider: 'VNPT_SMART_CA',
    signedAt: '2026-08-20 09:30:00',
    sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    timestampToken: 'TSA-20260820-GOV-00123',
    status: 'VALID'
  },
  {
    id: 'doc-sign-003',
    docType: 'CREDIT_GRANT',
    docTitle: 'Chứng nhận Cấp Hạn mức Tín dụng Học tập STEM 2026',
    documentSummary: 'Cấp hạn mức 8.000.000 VNĐ cho Lớp trưởng Trương Thuý An để mượn trang thiết bị thực hành và kit robotics.',
    classId: 'class-10a5',
    signerId: 'acc-manager',
    signerName: 'Thầy Nguyễn Văn An - Giám Đốc',
    signerRoleTitle: 'Giám đốc Trung tâm GDNN-GDTX',
    certSerial: 'VT-CA-DIR-2026-00389',
    provider: 'VIETTEL_CA',
    signedAt: '2026-08-22 14:00:00',
    sha256Hash: 'bc410291e0a8174fec9001b2a991823f9901d812456aa09817263541bcdaef01',
    timestampToken: 'TSA-20260822-VIETTEL-771',
    status: 'VALID'
  }
];

export const INITIAL_CREDIT_TRANSACTIONS: import('../types').CreditTransaction[] = [
  {
    id: 'tx-001',
    accountId: 'acc-stu-10a5-1',
    studentName: 'Trương Thuý An',
    type: 'DISBURSEMENT',
    amount: 1200000,
    description: 'Mượn bộ kit thực hành vi điều khiển STEM Arduino & Cảm biến IoT',
    createdAt: '2026-08-22 14:30',
    approvedBy: 'Thầy Trương Minh Điệp'
  },
  {
    id: 'tx-002',
    accountId: 'acc-stu-10a5-6',
    studentName: 'Nguyễn Trung Hiếu',
    type: 'DISBURSEMENT',
    amount: 500000,
    description: 'Mượn trọn bộ tài liệu ôn luyện Toán - Tin học chuyên đề nâng cao',
    createdAt: '2026-08-23 10:15',
    approvedBy: 'Thầy Trương Minh Điệp'
  },
  {
    id: 'tx-003',
    accountId: 'acc-stu-10a5-12',
    studentName: 'Nguyễn Trọng Nhân',
    type: 'DISBURSEMENT',
    amount: 850000,
    description: 'Mượn thiết bị bảng vẽ đồ họa thực hành nghề CNTT',
    createdAt: '2026-08-25 15:45',
    approvedBy: 'Thầy Nguyễn Văn An - Giám Đốc'
  }
];

