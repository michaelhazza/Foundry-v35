import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Layout } from '../../components/Layout';

interface Run {
  id: number;
  sourceId: number;
  status: string;
  createdAt: string;
}

export function ProcessingRunsListPage() {
  const projectId = window.location.pathname.split('/')[2];
  const [runs, setRuns] = useState<Run[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<any>(`/projects/${projectId}/processing-runs`)
      .then((res) => {
        const d = res.data as any;
        setRuns(d?.runs || d || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [projectId]);

  const statusColors: Record<string, { bg: string; color: string }> = {
    queued: { bg: '#f3f4f6', color: '#6b7280' },
    processing: { bg: '#dbeafe', color: '#2563eb' },
    completed: { bg: '#f0fdf4', color: '#16a34a' },
    failed: { bg: '#fef2f2', color: '#dc2626' },
  };

  return (
    <Layout>
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', marginBottom: '0.25rem' }}>
          <a href={`/projects/${projectId}`}>Project</a> / Processing Runs
        </div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Processing Runs</h1>
      </div>

      <div style={{ backgroundColor: '#fff', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)' }}>
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-secondary)' }}>Loading...</div>
        ) : runs.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-secondary)' }}>No processing runs yet</div>
        ) : (
          runs.map((r) => {
            const sc = statusColors[r.status] || statusColors.queued;
            return (
              <a key={r.id} href={`/processing/${r.id}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1.25rem', borderBottom: '1px solid var(--color-border)', color: 'var(--color-text)', textDecoration: 'none' }}>
                <div>
                  <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>Run #{r.id}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>Source #{r.sourceId} - {new Date(r.createdAt).toLocaleString()}</div>
                </div>
                <span style={{ fontSize: '0.75rem', padding: '0.125rem 0.625rem', borderRadius: '999px', backgroundColor: sc.bg, color: sc.color, fontWeight: 500 }}>
                  {r.status}
                </span>
              </a>
            );
          })
        )}
      </div>
    </Layout>
  );
}
