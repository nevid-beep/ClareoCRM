'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });

    if (res.ok) {
      router.push('/');
    } else {
      setError('Fel l\u00F6senord');
    }
    setLoading(false);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-oat">
      <div className="w-full max-w-sm rounded-lg border border-sage/20 bg-oat-white p-8 shadow-sm">
        <h1 className="mb-1 text-center font-heading text-2xl font-semibold tracking-tight text-graphite">
          Clar<span className="text-sage-deep">eo</span> CRM
        </h1>
        <p className="mb-8 text-center text-sm text-graphite-muted">
          Logga in f&ouml;r att forts&auml;tta
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="password"
            placeholder="L&#246;senord"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mb-4 w-full rounded-md border border-sage/20 bg-oat-light px-3 py-2 text-sm text-graphite outline-none transition-colors placeholder:text-graphite-muted/50 focus:border-sage focus:ring-1 focus:ring-sage/30"
            autoFocus
          />
          {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading || !password}
            className="w-full rounded-md bg-sage-deep py-2 text-sm font-medium text-white transition-colors hover:bg-sage-deep/90 disabled:opacity-50"
          >
            {loading ? 'Loggar in...' : 'Logga in'}
          </button>
        </form>
      </div>
    </div>
  );
}
