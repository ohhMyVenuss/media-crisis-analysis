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
      className="m-auto w-[92%] max-w-md rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-xl"
    >
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-6 py-4 text-white">
        <div className="flex items-center gap-2.5">
          <Lock className="h-5 w-5 text-amber-400" aria-hidden="true" />
          <h1 id="login-dialog-title" className="font-heading text-lg font-bold">
            Đăng nhập Phân quyền Nội bộ
          </h1>
        </div>
        <button
          type="button"
          onClick={handleClose}
          aria-label="Đóng hộp thoại đăng nhập"
          className="cursor-pointer rounded-lg p-1 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 p-6" noValidate>
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-3.5 text-xs text-blue-900">
          <div className="mb-1 flex items-center gap-1.5 font-semibold">
            <ShieldCheck className="h-4 w-4 text-blue-700" aria-hidden="true" />
            <span>Chính sách bảo mật: Không mở tự đăng ký công khai</span>
          </div>
          <p className="leading-relaxed text-blue-800">
            Người dân xem <strong>Radar Đô thị</strong> không cần đăng nhập. Tài khoản{' '}
            <code className="font-mono font-semibold">analyst</code> (PR) và{' '}
            <code className="font-mono font-semibold">admin</code> được cấp từ Quản trị viên.
          </p>
        </div>

        <div>
          <label htmlFor="login-username" className="mb-1.5 block text-sm font-medium text-slate-800">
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
            placeholder="vd: analyst_01 hoặc admin"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:border-blue-700 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="login-password" className="mb-1.5 block text-sm font-medium text-slate-800">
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
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:border-blue-700 focus:outline-none"
          />
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Quick demo helpers */}
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <KeyRound className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
            <span>Điền nhanh tài khoản Demo kiểm thử phân quyền:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fillDemo('analyst_01', 'Nhom7Analyst@2026')}
              className="cursor-pointer rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              Chuyên viên PR (analyst)
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin', 'Nhom7Admin@2026')}
              className="cursor-pointer rounded-md border border-blue-300 bg-white px-2.5 py-1 text-xs font-medium text-blue-800 hover:bg-blue-50"
            >
              Quản trị viên (admin)
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={handleClose}
            className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="cursor-pointer rounded-lg bg-amber-500 px-5 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Đang xác thực...' : 'Đăng nhập'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
