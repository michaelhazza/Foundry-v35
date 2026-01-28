import React, { useState } from 'react';
import { api } from '../../lib/api';
import { Layout } from '../../components/Layout';

export function SourceUploadPage() {
  const projectId = window.location.pathname.split('/')[2];
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setError('');
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', 'file');
      await api.upload(`/projects/${projectId}/sources`, formData);
      window.location.href = `/projects/${projectId}`;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div style={{ maxWidth: '600px' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', marginBottom: '0.25rem' }}>
            <a href="/projects">Projects</a> / <a href={`/projects/${projectId}`}>Project</a> / Upload Source
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Upload Data Source</h1>
        </div>

        <div style={{ backgroundColor: '#fff', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', padding: '1.5rem' }}>
          {error && (
            <div style={{ padding: '0.75rem', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '6px', color: 'var(--color-danger)', marginBottom: '1rem', fontSize: '0.875rem' }}>{error}</div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>Select File</label>
              <div style={{ border: '2px dashed var(--color-border)', borderRadius: '8px', padding: '2rem', textAlign: 'center' }}>
                <input
                  type="file"
                  accept=".csv,.xlsx,.xls,.png,.jpg,.jpeg"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  style={{ display: 'block', margin: '0 auto' }}
                />
                <p style={{ marginTop: '0.5rem', fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
                  Supported: CSV, Excel, PNG, JPEG (max 100MB)
                </p>
              </div>
              {file && (
                <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                  Selected: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="submit" disabled={loading || !file} style={{ padding: '0.5rem 1.5rem', backgroundColor: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 500, fontSize: '0.875rem', opacity: !file ? 0.5 : 1 }}>
                {loading ? 'Uploading...' : 'Upload'}
              </button>
              <a href={`/projects/${projectId}`} style={{ padding: '0.5rem 1.5rem', border: '1px solid var(--color-border)', borderRadius: '6px', fontSize: '0.875rem', color: 'var(--color-text)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
                Cancel
              </a>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
