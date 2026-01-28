import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Layout } from '../components/Layout';

interface Project {
  id: number;
  name: string;
  description: string | null;
  createdAt: string;
}

export function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ projects: Project[] }>('/projects?limit=5')
      .then((res) => {
        const data = res.data as any;
        setProjects(data?.projects || data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Dashboard</h1>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>Welcome to Foundry - your data preparation platform</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ backgroundColor: '#fff', borderRadius: 'var(--radius)', padding: '1.25rem', boxShadow: 'var(--shadow)' }}>
          <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--color-text-secondary)', marginBottom: '0.5rem' }}>Projects</div>
          <div style={{ fontSize: '2rem', fontWeight: 700 }}>{projects.length}</div>
        </div>
        <div style={{ backgroundColor: '#fff', borderRadius: 'var(--radius)', padding: '1.25rem', boxShadow: 'var(--shadow)' }}>
          <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--color-text-secondary)', marginBottom: '0.5rem' }}>Quick Actions</div>
          <a href="/projects/new" style={{ fontSize: '0.875rem' }}>Create Project</a>
        </div>
      </div>

      <div style={{ backgroundColor: '#fff', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)' }}>
        <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600 }}>Recent Projects</h2>
          <a href="/projects" style={{ fontSize: '0.8125rem' }}>View all</a>
        </div>
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-secondary)' }}>Loading...</div>
        ) : projects.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
            No projects yet. <a href="/projects/new">Create your first project</a>
          </div>
        ) : (
          <div>
            {projects.map((p) => (
              <a
                key={p.id}
                href={`/projects/${p.id}`}
                style={{ display: 'block', padding: '0.75rem 1.25rem', borderBottom: '1px solid var(--color-border)', color: 'var(--color-text)' }}
              >
                <div style={{ fontWeight: 500 }}>{p.name}</div>
                {p.description && <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', marginTop: '0.125rem' }}>{p.description}</div>}
              </a>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
