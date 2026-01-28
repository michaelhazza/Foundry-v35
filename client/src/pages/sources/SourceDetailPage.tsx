import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Layout } from '../../components/Layout';

interface Source {
  id: number;
  projectId: number;
  filename: string;
  type: string;
  mimetype: string;
  size: number;
  status: string;
  createdAt: string;
}

export function SourceDetailPage() {
  const pathParts = window.location.pathname.split('/');
  const sourceId = pathParts[pathParts.length - 1];
  const [source, setSource] = useState<Source | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<Source>(`/projects/1/sources/${sourceId}`)
      .then((res) => setSource(res.data!))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [sourceId]);

  if (loading) return <Layout><div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div></Layout>;
  if (!source) return <Layout><div style={{ padding: '2rem', textAlign: 'center' }}>Source not found</div></Layout>;

  return (
    <Layout>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{source.filename}</h1>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>
          {source.type} source - {source.mimetype}
        </p>
      </div>

      <div style={{ backgroundColor: '#fff', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', padding: '1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>Status</div>
            <div style={{ fontWeight: 500, marginTop: '0.25rem' }}>{source.status}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>Size</div>
            <div style={{ fontWeight: 500, marginTop: '0.25rem' }}>{(source.size / 1024).toFixed(1)} KB</div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>Type</div>
            <div style={{ fontWeight: 500, marginTop: '0.25rem' }}>{source.type}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>Created</div>
            <div style={{ fontWeight: 500, marginTop: '0.25rem' }}>{new Date(source.createdAt).toLocaleString()}</div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
