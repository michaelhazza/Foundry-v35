import React from 'react';
import { useAuth } from '../hooks/useAuth';

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header style={{
        backgroundColor: '#fff',
        borderBottom: '1px solid var(--color-border)',
        padding: '0 1.5rem',
        height: '60px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <a href="/" style={{ fontWeight: 700, fontSize: '1.25rem', color: 'var(--color-text)' }}>
            Foundry
          </a>
          <nav style={{ display: 'flex', gap: '1rem' }}>
            <a href="/projects" style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Projects</a>
            <a href="/datasets" style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Datasets</a>
            <a href="/integrations" style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Integrations</a>
            <a href="/settings/profile" style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Settings</a>
          </nav>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
            {user?.email}
          </span>
          <button
            onClick={logout}
            style={{
              padding: '0.375rem 0.75rem',
              fontSize: '0.8125rem',
              border: '1px solid var(--color-border)',
              borderRadius: '6px',
              backgroundColor: '#fff',
              color: 'var(--color-text)',
            }}
          >
            Logout
          </button>
        </div>
      </header>
      <main style={{ flex: 1, padding: '1.5rem', maxWidth: '1200px', width: '100%', margin: '0 auto' }}>
        {children}
      </main>
    </div>
  );
}
