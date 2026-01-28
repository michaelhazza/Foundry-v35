import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Layout } from '../../components/Layout';
import { useAuth } from '../../hooks/useAuth';

interface Integration {
  id: number;
  type: string;
  name: string;
  status: string;
  lastSyncAt: string | null;
  createdAt: string;
}

export function IntegrationDetailPage() {
  const { user } = useAuth();
  const integrationId = window.location.pathname.split('/').pop();
  const isNew = integrationId === 'new';

  const [integration, setIntegration] = useState<Integration | null>(null);
  const [form, setForm] = useState({ name: '', type: 'teamwork', apiKey: '', domain: '' });
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [testResult, setTestResult] = useState<string | null>(null);

  useEffect(() => {
    if (isNew || !user) return;
    api.get<Integration>(`/organizations/${user.organizationId}/integrations/${integrationId}`)
      .then((res) => {
        const i = res.data!;
        setIntegration(i);
        setForm({ name: i.name, type: i.type, apiKey: '', domain: '' });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [integrationId, isNew, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError('');
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        type: form.type,
        credentials: { apiKey: form.apiKey, domain: form.domain },
      };
      if (isNew) {
        await api.post(`/organizations/${user.organizationId}/integrations`, payload);
      } else {
        await api.patch(`/organizations/${user.organizationId}/integrations/${integrationId}`, payload);
      }
      window.location.href = '/integrations';
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    if (!user || isNew) return;
    try {
      const res = await api.get<{ status: string; message: string }>(`/organizations/${user.organizationId}/integrations/${integrationId}/test`);
      setTestResult(res.data!.message);
    } catch (err) {
      setTestResult(err instanceof Error ? err.message : 'Test failed');
    }
  };

  const handleDelete = async () => {
    if (!user || isNew || !confirm('Delete this integration?')) return;
    try {
      await api.delete(`/organizations/${user.organizationId}/integrations/${integrationId}`);
      window.location.href = '/integrations';
    } catch {}
  };

  if (loading) return <Layout><div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div></Layout>;

  return (
    <Layout>
      <div style={{ maxWidth: '600px' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', marginBottom: '0.25rem' }}>
            <a href="/integrations">Integrations</a> / {isNew ? 'New' : integration?.name}
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{isNew ? 'Add Integration' : 'Edit Integration'}</h1>
        </div>

        <div style={{ backgroundColor: '#fff', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', padding: '1.5rem' }}>
          {error && (
            <div style={{ padding: '0.75rem', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '6px', color: 'var(--color-danger)', marginBottom: '1rem', fontSize: '0.875rem' }}>{error}</div>
          )}
          {testResult && (
            <div style={{ padding: '0.75rem', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.875rem' }}>{testResult}</div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.25rem' }}>Name</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required style={{ width: '100%', padding: '0.5rem 0.75rem', border: '1px solid var(--color-border)', borderRadius: '6px', fontSize: '0.875rem' }} />
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.25rem' }}>Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} style={{ width: '100%', padding: '0.5rem 0.75rem', border: '1px solid var(--color-border)', borderRadius: '6px', fontSize: '0.875rem' }}>
                <option value="teamwork">Teamwork Desk</option>
              </select>
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.25rem' }}>API Key</label>
              <input type="password" value={form.apiKey} onChange={(e) => setForm({ ...form, apiKey: e.target.value })} placeholder={isNew ? '' : 'Leave blank to keep current'} style={{ width: '100%', padding: '0.5rem 0.75rem', border: '1px solid var(--color-border)', borderRadius: '6px', fontSize: '0.875rem' }} />
            </div>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.25rem' }}>Domain</label>
              <input type="text" value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} placeholder="company.teamwork.com" style={{ width: '100%', padding: '0.5rem 0.75rem', border: '1px solid var(--color-border)', borderRadius: '6px', fontSize: '0.875rem' }} />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="submit" disabled={saving} style={{ padding: '0.5rem 1.5rem', backgroundColor: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 500, fontSize: '0.875rem' }}>
                {saving ? 'Saving...' : isNew ? 'Create' : 'Save Changes'}
              </button>
              {!isNew && (
                <>
                  <button type="button" onClick={handleTest} style={{ padding: '0.5rem 1rem', border: '1px solid var(--color-border)', borderRadius: '6px', fontSize: '0.875rem', backgroundColor: '#fff' }}>
                    Test Connection
                  </button>
                  <button type="button" onClick={handleDelete} style={{ padding: '0.5rem 1rem', border: '1px solid var(--color-danger)', borderRadius: '6px', fontSize: '0.875rem', backgroundColor: '#fff', color: 'var(--color-danger)' }}>
                    Delete
                  </button>
                </>
              )}
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
