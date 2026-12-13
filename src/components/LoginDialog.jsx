import { useEffect, useRef, useState } from 'react';
import { AlertCircle, KeyRound, Lock, ShieldCheck, X } from 'lucide-react';
import { loginAccount } from '../services/api';

export function LoginDialog({ open, onClose, onSuccess }) {
  const dialogRef = useRef(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleClose = () => {
    setErrorMsg('');
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!username.trim() || password.length < 4) {
      setErrorMsg('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu hợp lệ.');
      return;
    }
    setSubmitting(true);
    try {
      const result = await loginAccount(username.trim(), password);
      onSuccess(result.user);
      setUsername('');
      setPassword('');
      onClose();
    } catch (err) {
      setErrorMsg(err?.message || 'Sai tên đăng nhập hoặc mật khẩu.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoUser, demoPass) => {
    setUsername(demoUser);
    setPassword(demoPass);
    setErrorMsg('');
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="login-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      onClick={(e) => {
        const rect = dialogRef.current?.getBoundingClientRect();
        if (!rect) return;
        const outside =
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom;
        if (outside) handleClose();
      }}
      className="m-auto w-[92%] max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-0 text-[#123458] shadow-xl"
    >
      <div className="flex items-center justify-between border-b border-white/15 bg-[#123458] px-6 py-4 text-white">
        <div className="flex items-center gap-2.5">
          <Lock className="h-5 w-5 text-[#C18652]" aria-hidden="true" />
          <h1 id="login-dialog-title" className="font-heading text-lg font-bold">
            Đăng nhập Phân quyền Nội bộ
          </h1>
        </div>
        <button
          type="button"
          onClick={handleClose}
          aria-label="Đóng hộp thoại đăng nhập"
          className="cursor-pointer rounded-lg p-1 text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 p-6" noValidate>
        <div className="rounded-xl border border-[#4E8D9C]/35 bg-[#4E8D9C]/10 p-3.5 text-xs text-[#123458]">
          <div className="mb-1 flex items-center gap-1.5 font-semibold">
            <ShieldCheck className="h-4 w-4 text-[#4E8D9C]" aria-hidden="true" />
            <span>Chính sách bảo mật: Không mở tự đăng ký công khai</span>
          </div>
          <p className="leading-relaxed text-[#475569]">
            Người dân xem <strong className="text-[#123458]">Radar Đô thị</strong> không cần đăng nhập. Tài khoản{' '}
            <code className="font-mono font-semibold text-[#123458]">analyst</code> (PR) và{' '}
            <code className="font-mono font-semibold text-[#123458]">admin</code> được cấp từ Quản trị viên.
          </p>
        </div>

        <div>
          <label htmlFor="login-username" className="mb-1.5 block text-sm font-medium text-[#123458]">
            Tên đăng nhập
          </label>
          <input
            id="login-username"
            type="text"
            required
            minLength={3}
            autoFocus
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="vd: pr_vietjet hoặc admin"
            className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-[#123458] transition-colors focus:border-[#4E8D9C] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="login-password" className="mb-1.5 block text-sm font-medium text-[#123458]">
            Mật khẩu
          </label>
          <input
            id="login-password"
            type="password"
            required
            minLength={4}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Nhập mật khẩu được cấp"
            className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-[#123458] transition-colors focus:border-[#4E8D9C] focus:outline-none"
          />
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-[#C18652]/40 bg-[#C18652]/15 px-3 py-2 text-xs font-medium text-[#123458]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#C18652]" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Quick demo helpers (chỉ hiển thị ở chế độ dev localhost) */}
        {import.meta.env.DEV && (
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#475569]">
              <KeyRound className="h-3.5 w-3.5 text-[#C18652]" aria-hidden="true" />
              <span>Điền nhanh tài khoản Demo kiểm thử localhost:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillDemo('pr_vietjet', 'VietjetPR@2026')}
                className="cursor-pointer rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#475569] hover:bg-[#F1F5F9] hover:text-[#123458]"
              >
                Chuyên viên PR (pr_vietjet)
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin', 'Nhom7JwtSuperSecret2026')}
                className="cursor-pointer rounded-md border border-[#4E8D9C]/40 bg-white px-2.5 py-1 text-xs font-medium text-[#123458] hover:bg-[#4E8D9C]/10"
              >
                Quản trị viên (admin)
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={handleClose}
            className="cursor-pointer rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#475569] transition-colors hover:bg-[#F1F5F9] hover:text-[#123458]"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="cursor-pointer rounded-lg bg-[#C18652] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#C18652]/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Đang xác thực...' : 'Đăng nhập'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
