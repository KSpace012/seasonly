import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { SeoMeta } from '../components/ui/SeoMeta';

export function AdminLoginPage() {
  const { loginAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = loginAdmin(email, password);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    showToast(res.message);
    navigate('/admin/dashboard');
  };

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4 py-14">
      <SeoMeta title="Admin Portal Login" />
      <div className="w-full max-w-md rounded-sm border border-[#2C2C2C] bg-[#171717] p-8 text-[#FAF9F6] shadow-2xl">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-sm bg-[#D6C2A5]/15 text-[#D6C2A5]">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D6C2A5]">
          Protected Access
        </p>
        <h1 className="mt-1 font-[Manrope] text-2xl font-bold text-[#FAF9F6]">
          SEASONLY Admin Console
        </h1>
        <p className="mt-1.5 text-xs text-[#A8A59E]">
          Separate from customer accounts. Manage catalog, seasonal categories, stock, and orders.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#D6D3CD]">Admin Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@seasonly.in"
              className="w-full rounded-sm border border-[#333333] bg-[#222222] px-3.5 py-2.5 text-sm text-[#FAF9F6] outline-none focus:border-[#D6C2A5]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#D6D3CD]">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-sm border border-[#333333] bg-[#222222] px-3.5 py-2.5 text-sm text-[#FAF9F6] outline-none focus:border-[#D6C2A5]"
            />
          </div>
          {error && <p className="text-xs text-red-400">{error}</p>}
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-sm bg-[#D6C2A5] py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#171717] hover:bg-[#e4d4bc]"
          >
            <Lock className="h-3.5 w-3.5" />
            Sign In to Admin
          </button>
        </form>

        <div className="mt-5 rounded-sm border border-[#2C2C2C] bg-[#1E1E1E] p-3 text-xs text-[#A8A59E]">
          <p className="font-medium text-[#FAF9F6]">Local Demo Credentials</p>
          <p className="mt-0.5">admin@seasonly.in / seasonly2026</p>
          <button
            type="button"
            onClick={() => {
              setEmail('admin@seasonly.in');
              setPassword('seasonly2026');
            }}
            className="mt-1.5 text-[#D6C2A5] underline underline-offset-4"
          >
            Autofill demo credentials
          </button>
        </div>

        <div className="mt-5 text-center">
          <Link to="/" className="text-xs text-[#A8A59E] hover:text-[#FAF9F6]">
            ← Return to storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
