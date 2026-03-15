'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  }

  const linkClass = (path: string) =>
    `px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
      pathname === path
        ? 'bg-sage-50 text-sage-deep'
        : 'text-graphite-muted hover:text-graphite hover:bg-oat-light'
    }`;

  return (
    <nav className="border-b border-sage/20 bg-oat-white">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="font-heading text-lg font-semibold tracking-tight text-graphite">
            Clar<span className="text-sage-deep">eo</span>
          </span>
          <span className="rounded bg-sage-50 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-sage-deep">
            CRM
          </span>
        </Link>
        <div className="flex items-center gap-1">
          <Link href="/" className={linkClass('/')}>
            Leads
          </Link>
          <Link href="/pipeline" className={linkClass('/pipeline')}>
            Pipeline
          </Link>
        </div>
        <button
          onClick={handleLogout}
          className="rounded-md px-3 py-1.5 text-sm text-graphite-muted transition-colors hover:bg-oat-light hover:text-graphite"
        >
          Logga ut
        </button>
      </div>
    </nav>
  );
}
