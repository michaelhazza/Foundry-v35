import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Layout } from '../../components/Layout';

interface Run {
  id: number;
  projectId: number;
  sourceId: number;
  status: string;
  config: Record<string, unknown>;
  stats: Record<string, unknown> | null;
  error: string | null;
  createdAt: string;
  updatedAt: string;
}

export function ProcessingRunDetailPage() {
  const runId = window.location.pathname.split('/').pop();
  const [run, setRun] = useState<Run | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<Run>(`/projects/1/processing-runs/${runId}`)
      .then((res) => setRun(res.data!))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [runId]);

  if (loading) return <Layout><div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div></Layout>;
  if (!run) return <Layout><div style={{ padding: '2rem', textAlign: 'center' }}>Processing run not found</div></Layout>;

  return (
    <Layout>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Processing Run #{run.id}</h1>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>Status: {run.status}</p>
      </div>

      <div style={{ backgroundColor: '#fff', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', padding: '1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>Status</div>
            <div style={{ fontWeight: 500, marginTop: '0.25rem' }}>{run.status}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>Source ID</div>
            <div style={{ fontWeight: 500, marginTop: '0.25rem' }}>{run.sourceId}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>Created</div>
            <div style={{ fontWeight: 500, marginTop: '0.25rem' }}>{new Date(run.createdAt).toLocaleString()}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>Updated</div>
            <div style={{ fontWeight: 500, marginTop: '0.25rem' }}>{new Date(run.updatedAt).toLocaleString()}</div>
          </div>
        </div>

        {run.error && (
          <div style={{ marginTop: '1rem', padding: '0.75rem', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '6px', color: 'var(--color-danger)', fontSize: '0.875rem' }}>
            {run.error}
          </div>
        )}

        {run.stats && (
          <div style={{ marginTop: '1rem' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Statistics</h3>
            <pre style={{ fontSize: '0.8125rem', backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '6px', overflow: 'auto' }}>
              {JSON.stringify(run.stats, null, 2)}
            </pre>
          </div>
        )}

        {run.config && Object.keys(run.config).length > 0 && (
          <div style={{ marginTop: '1rem' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Configuration</h3>
            <pre style={{ fontSize: '0.8125rem', backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '6px', overflow: 'auto' }}>
              {JSON.stringify(run.config, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </Layout>
  );
}
