'use client';

import Link from 'next/link';
import { useState } from 'react';
import api from '@/lib/api';
import Logo from '@/components/Logo';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      document.cookie = `token=${data.accessToken}; path=/; max-age=86400`;
      document.cookie = `user=${JSON.stringify(data.user)}; path=/; max-age=86400`;
      window.location.href = '/dashboard';
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || 'Login failed';
      setError(Array.isArray(message) ? message[0] : message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-900 via-primary-700 to-primary-500 p-4">
      <div className="card w-full max-w-md">
        <div className="flex justify-center mb-8">
          <Logo width={200} height={200} priority />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Email
            </label>
            <input
              type="email"
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="teacher@smartstudent.edu"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Password
            </label>
            <input
              type="password"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-500 space-y-2">
          <p>
            <Link href="/register" className="text-primary-600 hover:underline">
              Create an account
            </Link>
            {' · '}
            <Link
              href="/forgot-password"
              className="text-primary-600 hover:underline"
            >
              Forgot password?
            </Link>
          </p>
          <p className="text-xs">
            Demo: admin@smartstudent.edu / Admin@123
          </p>
        </div>
      </div>
    </div>
  );
}
