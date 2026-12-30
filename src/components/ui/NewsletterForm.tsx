import { useState, type FormEvent } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { readStorage, STORAGE_KEYS, writeStorage } from '../../lib/storage';
import { useToast } from '../../context/ToastContext';

export function NewsletterForm({ variant = 'light' }: { variant?: 'light' | 'dark' }) {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const { showToast } = useToast();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    const list = readStorage<string[]>(STORAGE_KEYS.NEWSLETTER, []);
    if (!list.includes(trimmed)) {
      writeStorage(STORAGE_KEYS.NEWSLETTER, [...list, trimmed]);
    }
    setSubmitted(true);
    setEmail('');
    showToast('Subscribed! Welcome to the SEASONLY journal.');
  };

  if (submitted) {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-sm px-4 py-3 text-sm ${
          variant === 'dark'
            ? 'border border-[#383838] bg-[#222222] text-[#FAF9F6]'
            : 'border border-[#D6C2A5] bg-[#EDE4D6]/60 text-[#171717]'
        }`}
      >
        <Check className="h-4 w-4 shrink-0" />
        <span>You are on the list. Use code <strong>FIRST10</strong> for 10% off your first order.</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md" noValidate>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <label htmlFor={`newsletter-${variant}`} className="sr-only">
          Email address
        </label>
        <input
          id={`newsletter-${variant}`}
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError('');
          }}
          placeholder="Enter your email address"
          className={`flex-1 rounded-sm border px-4 py-3 text-sm outline-none transition-colors ${
            variant === 'dark'
              ? 'border-[#333333] bg-[#202020] text-[#FAF9F6] placeholder:text-[#8E8C86] focus:border-[#D6C2A5]'
              : 'border-[#D5D2CA] bg-white text-[#171717] placeholder:text-[#8E8C86] focus:border-[#171717]'
          }`}
        />
        <button
          type="submit"
          className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-sm px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
            variant === 'dark'
              ? 'bg-[#D6C2A5] text-[#171717] hover:bg-[#e1d1b9]'
              : 'bg-[#171717] text-[#FAF9F6] hover:bg-[#2c2c2c]'
          }`}
        >
          Subscribe
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
      {error && (
        <p className="mt-2 text-xs text-red-500">{error}</p>
      )}
    </form>
  );
}
