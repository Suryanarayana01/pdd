'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const pathname = usePathname();

  const isActive = (path: string) => {
    return pathname === path ? 'active' : '';
  };

  return (
    <nav className="navbar animate-fade-in">
      <div className="container nav-container">
        <Link href="/" className="nav-logo">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <polyline points="10 9 9 9 8 9"/>
          </svg>
          <span style={{ fontWeight: 800 }}>IntelliResume</span>
        </Link>
        <div className="nav-links">
          <Link href="/dashboard" className={`nav-link ${isActive('/dashboard')}`}>Dashboard</Link>
          <Link href="/analysis" className={`nav-link ${isActive('/analysis')}`}>Analyze Resume</Link>
          <Link href="/jobs" className={`nav-link ${isActive('/jobs')}`}>Find Jobs</Link>
          <Link href="/about" className={`nav-link ${isActive('/about')}`}>About Project</Link>
        </div>
      </div>
    </nav>
  );
}

