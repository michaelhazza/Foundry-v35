import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Layout } from '../../components/Layout';

interface Dataset {
  id: number;
  projectId: number;
  name: string;
  format: string;
  rowCount: number;
  fileUrl: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export function DatasetDetailPage() {
  const datasetId = window.location.pathname.split('/').pop();
  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<Dataset>(`/projects/1/datasets/${datasetId}`)
      .then((res) => setDataset(res.data!))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [datasetId]);

  const handleDelete = async () => {
    if (!dataset || !confirm('Delete this dataset?')) return;
    try {
      await api.delete(`/projects/${dataset.projectId}/datasets/${dataset.id}`);
      window.location.href = '/datasets';
    } catch {}
  };

  if (loading) return <Layout><div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div></Layout>;
  if (!dataset) return <Layout><div style={{ padding: '2rem', textAlign: 'center' }}>Dataset not found</div></Layout>;

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', marginBottom: '0.25rem' }}>
            <a href="/datasets">Datasets</a> / {dataset.name}
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{dataset.name}</h1>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <a href={`/api/projects/${dataset.projectId}/datasets/${dataset.id}/download`} style={{ padding: '0.5rem 1rem', backgroundColor: 'var(--color-primary)', color: '#fff', borderRadius: '6px', fontSize: '0.875rem', textDecoration: 'none' }}>
            Download
          </a>
          <button onClick={handleDelete} style={{ padding: '0.5rem 1rem', backgroundColor: '#fff', color: 'var(--color-danger)', border: '1px solid var(--color-danger)', borderRadius: '6px', fontSize: '0.875rem' }}>
            Delete
          </button>
        </div>
      </div>

      <div style={{ backgroundColor: '#fff', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', padding: '1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>Format</div>
            <div style={{ fontWeight: 500, marginTop: '0.25rem' }}>{dataset.format}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>Rows</div>
            <div style={{ fontWeight: 500, marginTop: '0.25rem' }}>{dataset.rowCount.toLocaleString()}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>Created</div>
            <div style={{ fontWeight: 500, marginTop: '0.25rem' }}>{new Date(dataset.createdAt).toLocaleString()}</div>
          </div>
        </div>

        {dataset.metadata && (
          <div style={{ marginTop: '1rem' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Metadata</h3>
            <pre style={{ fontSize: '0.8125rem', backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '6px', overflow: 'auto' }}>
              {JSON.stringify(dataset.metadata, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </Layout>
  );
}
