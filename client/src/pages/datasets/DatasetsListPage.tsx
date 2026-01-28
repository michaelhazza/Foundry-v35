import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Layout } from '../../components/Layout';

interface Dataset {
  id: number;
  projectId: number;
  name: string;
  format: string;
  rowCount: number;
  createdAt: string;
}

export function DatasetsListPage() {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<any>('/projects/1/datasets')
      .then((res) => {
        const d = res.data as any;
        setDatasets(d?.datasets || d || []);
      })
      .catch(() => setDatasets([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Datasets</h1>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>Browse processed output datasets</p>
      </div>

      <div style={{ backgroundColor: '#fff', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)' }}>
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-secondary)' }}>Loading...</div>
        ) : datasets.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
            No datasets yet. Process a source to generate datasets.
          </div>
        ) : (
          datasets.map((d) => (
            <a key={d.id} href={`/datasets/${d.id}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1.25rem', borderBottom: '1px solid var(--color-border)', color: 'var(--color-text)', textDecoration: 'none' }}>
              <div>
                <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{d.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{d.format} - {d.rowCount} rows</div>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                {new Date(d.createdAt).toLocaleDateString()}
              </div>
            </a>
          ))
        )}
      </div>
    </Layout>
  );
}
