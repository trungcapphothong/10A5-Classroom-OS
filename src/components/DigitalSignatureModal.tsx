import React, { useState } from 'react';
import { useClassroom } from '../context/ClassroomContext';
import { DigitalSignProvider, DigitalSignedDocument } from '../types';
import {
  FileSignature,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Fingerprint,
  KeyRound,
  FileText,
  Clock,
  Sparkles,
  Link,
  Unlink,
  X,
  ExternalLink,
  ShieldAlert,
  Award,
  Hash,
  Send
} from 'lucide-react';

export const DigitalSignatureModal: React.FC = () => {
  const {
    isRemoteSignModalOpen,
    setIsRemoteSignModalOpen,
    currentUser,
    linkDigitalSignature,
    unlinkDigitalSignature,
    executeRemoteSign,
    digitalSignedDocuments,
    currentClass
  } = useClassroom();

  const [activeTab, setActiveTab] = useState<'sign' | 'history' | 'setup'>('sign');

  // Sign document form
  const [docType, setDocType] = useState<DigitalSignedDocument['docType']>('ATTENDANCE_REPORT');
  const [docTitle, setDocTitle] = useState(`Báo cáo Tổng kết Chuyên cần Tuần 1 - ${currentClass.name}`);
  const [docSummary, setDocSummary] = useState('Xác nhận 100% sĩ số học viên tham gia học tập, 0 trường hợp vi phạm nề nếp kỷ luật.');
  const [isSigning, setIsSigning] = useState(false);
  const [signStatusMessage, setSignStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Setup Certificate Provider
  const [provider, setProvider] = useState<DigitalSignProvider>('VNPT_SMART_CA');
  const [certSerial, setCertSerial] = useState(`VNPT-CA-${Date.now().toString().slice(-6)}`);
  const [pinCode, setPinCode] = useState('123456');

  if (!isRemoteSignModalOpen) return null;

  const isLinked = currentUser.digitalSignature?.linked && currentUser.digitalSignature?.status === 'ACTIVE';

  const handleExecuteSign = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignStatusMessage(null);
    setIsSigning(true);

    try {
      const res = await executeRemoteSign({
        docType,
        docTitle,
        documentSummary: docSummary,
        classId: currentClass.id
      });

      if (res.success) {
        setSignStatusMessage({ text: res.message, type: 'success' });
        setTimeout(() => {
          setActiveTab('history');
        }, 1500);
      } else {
        setSignStatusMessage({ text: res.message, type: 'error' });
      }
    } catch {
      setSignStatusMessage({ text: 'Lỗi trong quá trình ký số từ xa.', type: 'error' });
    } finally {
      setIsSigning(false);
    }
  };

  const handleLinkCert = () => {
    linkDigitalSignature(currentUser.id, {
      provider,
      certSerial,
      certSubject: `CN=${currentUser.name.toUpperCase()}, O=GDNN-GDTX THU DUC, C=VN`
    });
    setSignStatusMessage({ text: `Đã liên kết thành công Chứng thư số từ xa (${provider})!`, type: 'success' });
  };

  const handleUnlinkCert = () => {
    unlinkDigitalSignature(currentUser.id);
    setSignStatusMessage({ text: 'Đã hủy liên kết Chữ ký số từ xa.', type: 'success' });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in"
      onClick={() => setIsRemoteSignModalOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh]"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-4 sm:p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shadow-inner">
              <FileSignature className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Chữ Ký Số Từ Xa (Remote Digital Signature)
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30">
                  SMART CA 4.0
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Ký số chuẩn pháp lý • VNPT SmartCA, Viettel-CA, FPT-CA • Dấu thời gian TSA & Băm SHA-256
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsRemoteSignModalOpen(false)}
            className="w-8 h-8 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center bg-slate-100 p-1.5 border-b border-slate-200 text-xs font-bold gap-1">
          <button
            onClick={() => {
              setActiveTab('sign');
              setSignStatusMessage(null);
            }}
            className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'sign' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileSignature className="w-3.5 h-3.5" />
            <span>Ký Tài Liệu / Báo Cáo</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('history');
              setSignStatusMessage(null);
            }}
            className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'history' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Sổ Nhật Ký Ký Số ({digitalSignedDocuments.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('setup');
              setSignStatusMessage(null);
            }}
            className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'setup' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Chứng Thư Số & Cấu Hình</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          {signStatusMessage && (
            <div className={`p-3 rounded-xl text-xs font-medium flex items-center gap-2 ${
              signStatusMessage.type === 'success'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border border-rose-200 text-rose-800'
            }`}>
              {signStatusMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{signStatusMessage.text}</span>
            </div>
          )}

          {/* TAB 1: SIGN DOCUMENT */}
          {activeTab === 'sign' && (
            <div className="space-y-4">
              {/* Signer Status Banner */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400 font-bold">
                    <Fingerprint className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-2">
                      <span>Người Ký: {currentUser.name}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30">
                        {currentUser.roleTitle}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 font-mono">
                      CCCD: {currentUser.citizenId || '079206012345'} • Số lần đã ký: {currentUser.digitalSignature?.signCount || 0}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {isLinked ? (
                    <span className="text-xs font-bold px-3 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{currentUser.digitalSignature?.provider} (Sẵn sàng)</span>
                    </span>
                  ) : (
                    <button
                      onClick={() => setActiveTab('setup')}
                      className="text-xs font-bold px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 flex items-center gap-1 transition-colors"
                    >
                      <Link className="w-3.5 h-3.5" />
                      <span>Liên kết Chữ ký số ngay</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleExecuteSign} className="space-y-3.5 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Loại Văn Bản Cần Ký Số
                  </label>
                  <select
                    value={docType}
                    onChange={(e) => {
                      const val = e.target.value as DigitalSignedDocument['docType'];
                      setDocType(val);
                      if (val === 'ATTENDANCE_REPORT') {
                        setDocTitle(`Báo cáo Tổng kết Chuyên cần Tuần 1 - ${currentClass.name}`);
                        setDocSummary('Xác nhận 100% sĩ số học viên tham gia học tập, 0 trường hợp vi phạm nề nếp kỷ luật.');
                      } else if (val === 'APPROVAL_DECISION') {
                        setDocTitle(`Quyết định Chuẩn y Ban cán sự Lớp ${currentClass.name}`);
                        setDocSummary('Bổ nhiệm các vị trí Lớp trưởng, Lớp phó Học tập, Lớp phó Lao động và Bí thư Chi đoàn.');
                      } else if (val === 'CREDIT_GRANT') {
                        setDocTitle(`Quyết định Cấp Hạn mức Tín dụng Học tập STEM 2026`);
                        setDocSummary('Cấp hạn mức mượn thiết bị máy tính bảng, kit Arduino và linh kiện thực hành nghề CNTT.');
                      } else if (val === 'DISCIPLINE_RECORD') {
                        setDocTitle(`Biên bản Đánh giá Thi đua & Nề nếp tuần`);
                        setDocSummary('Ghi nhận thành tích thi đua nề nếp, cộng điểm học tập và xếp loại thi đua tổ.');
                      }
                    }}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-semibold"
                  >
                    <option value="ATTENDANCE_REPORT">Báo cáo Chuyên cần & Điểm danh Hằng ngày</option>
                    <option value="APPROVAL_DECISION">Quyết định Phê duyệt Tài khoản / Cán sự</option>
                    <option value="CREDIT_GRANT">Chứng nhận Cấp Hạn mức Tín dụng Học tập</option>
                    <option value="DISCIPLINE_RECORD">Biên bản Thi đua & Đánh giá Nề nếp</option>
                    <option value="ACTIVITY_LOG">Nhật ký Hoạt động Văn thể mỹ / Đoàn thể</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tiêu Đề Văn Bản
                  </label>
                  <input
                    type="text"
                    required
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tóm Tắt Nội Dung Văn Bản & Cam Kết Chữ Ký
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={docSummary}
                    onChange={(e) => setDocSummary(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 resize-none font-sans"
                  />
                </div>

                {/* Cryptographic Signing Stamp Preview */}
                <div className="bg-white p-3.5 rounded-xl border border-dashed border-indigo-300 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-indigo-950 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-indigo-600" />
                      <span>Con Dấu Điện Tử (Digital Signature Stamp Preview)</span>
                    </span>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                      RFC 3161 TSA
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-lg font-mono">
                    <div>
                      <span className="text-[9px] text-slate-400 block uppercase">Thuật toán</span>
                      <strong className="text-slate-800">RSA-2048 / SHA-256</strong>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 block uppercase">Nhà cung cấp</span>
                      <strong className="text-indigo-700">{currentUser.digitalSignature?.provider || 'VNPT_SMART_CA'}</strong>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 block uppercase">Serial Cert</span>
                      <strong className="text-slate-800">{currentUser.digitalSignature?.certSerial || 'VNPT-2026-CA'}</strong>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 block uppercase">Thời gian ký</span>
                      <strong className="text-emerald-700">Real-time TSA</strong>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!isLinked || isSigning}
                  className={`w-full py-3 rounded-xl text-xs font-bold text-white transition-all shadow-md flex items-center justify-center gap-2 ${
                    isLinked && !isSigning
                      ? 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/25 cursor-pointer'
                      : 'bg-slate-300 cursor-not-allowed opacity-60'
                  }`}
                >
                  <FileSignature className="w-4 h-4" />
                  <span>{isSigning ? 'Đang thực hiện Ký số từ xa qua SmartCA...' : 'Ký Số Xác Thực Văn Bản Này'}</span>
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: SIGNED DOCUMENTS LOGS */}
          {activeTab === 'history' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                  Danh sách văn bản đã ký số hợp lệ ({digitalSignedDocuments.length}):
                </span>
              </div>

              {digitalSignedDocuments.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 text-slate-400 text-xs">
                  Chưa có văn bản nào được ký số trong phiên làm việc.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {digitalSignedDocuments.map((doc) => (
                    <div
                      key={doc.id}
                      className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-xs font-bold text-slate-900">{doc.docTitle}</h4>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                              {doc.docType}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Hợp lệ</span>
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 leading-relaxed">
                            {doc.documentSummary}
                          </p>
                        </div>
                      </div>

                      {/* Hash & Cert Details */}
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80 text-[10px] font-mono grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-600">
                        <div>
                          <span className="text-slate-400 block">Ký bởi:</span>
                          <span className="font-bold text-slate-800">{doc.signerName} ({doc.signerRoleTitle})</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Dấu thời gian (TSA Token):</span>
                          <span className="text-emerald-700">{doc.timestampToken || 'TSA-VALID-2026'} ({doc.signedAt})</span>
                        </div>
                        <div className="sm:col-span-2">
                          <span className="text-slate-400 block">Mã băm SHA-256:</span>
                          <span className="text-indigo-800 break-all">{doc.sha256Hash}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: CERTIFICATE SETUP */}
          {activeTab === 'setup' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-indigo-600" />
                    <span>Thiết Lập Nhà Cung Cấp Chứng Thư Chữ Ký Số</span>
                  </h4>
                  {isLinked && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      ĐÃ LIÊN KẾT
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nhà cung cấp Chữ ký số từ xa
                    </label>
                    <select
                      value={provider}
                      onChange={(e) => setProvider(e.target.value as DigitalSignProvider)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-semibold"
                    >
                      <option value="VNPT_SMART_CA">VNPT SmartCA (Tập đoàn VNPT)</option>
                      <option value="VIETTEL_CA">Viettel-CA (Tập đoàn Viettel)</option>
                      <option value="FPT_CA">FPT-CA (Tập đoàn FPT)</option>
                      <option value="MISA_ESIGN">MISA eSign (Công ty MISA)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Mã Số Chứng Thư (Cert Serial)
                    </label>
                    <input
                      type="text"
                      value={certSerial}
                      onChange={(e) => setCertSerial(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Mã PIN Ký Số Từ Xa (6 số)
                    </label>
                    <input
                      type="password"
                      maxLength={6}
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Định danh chủ sở hữu
                    </label>
                    <input
                      type="text"
                      disabled
                      value={currentUser.name}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-100 text-slate-600 font-bold"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                  {isLinked ? (
                    <button
                      onClick={handleUnlinkCert}
                      className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200 transition-colors flex items-center gap-1.5"
                    >
                      <Unlink className="w-3.5 h-3.5" />
                      <span>Hủy Liên Kết Chứng Thư</span>
                    </button>
                  ) : (
                    <button
                      onClick={handleLinkCert}
                      className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
                    >
                      <Link className="w-3.5 h-3.5" />
                      <span>Kích Hoạt & Liên Kết Ngay</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
