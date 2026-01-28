import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Layout } from '../../components/Layout';

interface Project {
  id: number;
  name: string;
  description: string | null;
  createdAt: string;
}

interface Source {
  id: number;
  filename: string;
  type: string;
  status: string;
  size: number;
  createdAt: string;
}

export function ProjectDetailPage() {
  const projectId = window.location.pathname.split('/')[2];
  const [project, setProject] = useState<Project | null>(null);
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'sources' | 'processing' | 'datasets'>('sources');

  useEffect(() => {
    Promise.all([
      api.get<Project>(`/projects/${projectId}`),
      api.get<any>(`/projects/${projectId}/sources`),
    ])
      .then(([projectRes, sourcesRes]) => {
        setProject(projectRes.data!);
        const d = sourcesRes.data as any;
        setSources(d?.sources || d || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [projectId]);

  const handleDelete = async () => {
    if (!confirm('Delete this project? This action cannot be undone.')) return;
    try {
      await api.delete(`/projects/${projectId}`);
      window.location.href = '/projects';
    } catch {}
  };

  if (loading) return <Layout><div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div></Layout>;
  if (!project) return <Layout><div style={{ padding: '2rem', textAlign: 'center' }}>Project not found</div></Layout>;

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', marginBottom: '0.25rem' }}>
            <a href="/projects">Projects</a> / {project.name}
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{project.name}</h1>
          {project.description && <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>{project.description}</p>}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <a href={`/projects/${projectId}/sources/upload`} style={{ padding: '0.5rem 1rem', backgroundColor: 'var(--color-primary)', color: '#fff', borderRadius: '6px', fontSize: '0.875rem', textDecoration: 'none' }}>
            Upload Source
          </a>
          <button onClick={handleDelete} style={{ padding: '0.5rem 1rem', backgroundColor: '#fff', color: 'var(--color-danger)', border: '1px solid var(--color-danger)', borderRadius: '6px', fontSize: '0.875rem' }}>
            Delete
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0', borderBottom: '1px solid var(--color-border)', marginBottom: '1rem' }}>
        {(['sources', 'processing', 'datasets'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} style={{ padding: '0.75rem 1rem', border: 'none', backgroundColor: 'transparent', fontSize: '0.875rem', fontWeight: tab === t ? 600 : 400, borderBottom: tab === t ? '2px solid var(--color-primary)' : '2px solid transparent', color: tab === t ? 'var(--color-primary)' : 'var(--color-text-secondary)', cursor: 'pointer', textTransform: 'capitalize' }}>
            {t}
          </button>
        ))}
      </div>

      <div style={{ backgroundColor: '#fff', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)' }}>
        {tab === 'sources' && (
          sources.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
              No sources yet. <a href={`/projects/${projectId}/sources/upload`}>Upload a source</a>
            </div>
          ) : (
            sources.map((s) => (
              <div key={s.id} style={{ padding: '0.75rem 1.25rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{s.filename}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{s.type} - {(s.size / 1024).toFixed(1)} KB</div>
                </div>
                <span style={{ fontSize: '0.75rem', padding: '0.125rem 0.5rem', borderRadius: '999px', backgroundColor: s.status === 'ready' ? '#f0fdf4' : '#fef3c7', color: s.status === 'ready' ? 'var(--color-success)' : 'var(--color-warning)' }}>
                  {s.status}
                </span>
              </div>
            ))
          )
        )}
        {tab === 'processing' && (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
            <a href={`/projects/${projectId}/processing`}>View processing runs</a>
          </div>
        )}
        {tab === 'datasets' && (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
            <a href="/datasets">View datasets</a>
          </div>
        )}
      </div>
    </Layout>
  );
}
