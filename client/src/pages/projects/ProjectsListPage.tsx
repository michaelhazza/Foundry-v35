import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Layout } from '../../components/Layout';

interface Project {
  id: number;
  name: string;
  description: string | null;
  createdAt: string;
}

export function ProjectsListPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: '20' });
    if (search) params.set('search', search);

    api.get<any>(`/projects?${params}`)
      .then((res) => {
        const data = res.data as any;
        setProjects(data?.projects || data || []);
        if (res.pagination) setTotalPages(res.pagination.totalPages);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, search]);

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Projects</h1>
        <a href="/projects/new" style={{ padding: '0.5rem 1rem', backgroundColor: 'var(--color-primary)', color: '#fff', borderRadius: '6px', fontSize: '0.875rem', textDecoration: 'none' }}>
          New Project
        </a>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <input
          type="text"
          placeholder="Search projects..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          style={{ width: '100%', maxWidth: '300px', padding: '0.5rem 0.75rem', border: '1px solid var(--color-border)', borderRadius: '6px', fontSize: '0.875rem' }}
        />
      </div>

      <div style={{ backgroundColor: '#fff', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)' }}>
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-secondary)' }}>Loading...</div>
        ) : projects.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>No projects found</p>
            <a href="/projects/new" style={{ padding: '0.5rem 1rem', backgroundColor: 'var(--color-primary)', color: '#fff', borderRadius: '6px', fontSize: '0.875rem', textDecoration: 'none' }}>
              Create Project
            </a>
          </div>
        ) : (
          <>
            {projects.map((p) => (
              <a key={p.id} href={`/projects/${p.id}`} style={{ display: 'block', padding: '1rem 1.25rem', borderBottom: '1px solid var(--color-border)', color: 'var(--color-text)' }}>
                <div style={{ fontWeight: 500 }}>{p.name}</div>
                {p.description && <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', marginTop: '0.125rem' }}>{p.description}</div>}
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>
                  Created {new Date(p.createdAt).toLocaleDateString()}
                </div>
              </a>
            ))}
            {totalPages > 1 && (
              <div style={{ padding: '0.75rem 1.25rem', display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                <button disabled={page <= 1} onClick={() => setPage(page - 1)} style={{ padding: '0.25rem 0.75rem', border: '1px solid var(--color-border)', borderRadius: '4px', backgroundColor: '#fff', fontSize: '0.8125rem' }}>Previous</button>
                <span style={{ fontSize: '0.8125rem', padding: '0.25rem 0.5rem' }}>Page {page} of {totalPages}</span>
                <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} style={{ padding: '0.25rem 0.75rem', border: '1px solid var(--color-border)', borderRadius: '4px', backgroundColor: '#fff', fontSize: '0.8125rem' }}>Next</button>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
