import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Layout } from '../../components/Layout';
import { useAuth } from '../../hooks/useAuth';

interface Organization {
  id: number;
  name: string;
  slug: string;
  createdAt: string;
}

export function OrganizationSettingsPage() {
  const { user } = useAuth();
  const [org, setOrg] = useState<Organization | null>(null);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!user) return;
    api.get<Organization>(`/organizations/${user.organizationId}`)
      .then((res) => {
        setOrg(res.data!);
        setName(res.data!.name);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const res = await api.patch<Organization>(`/organizations/${user.organizationId}`, { name });
      setOrg(res.data!);
      setSuccess('Organization updated');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout>
      <div style={{ maxWidth: '600px' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
          <a href="/settings/profile" style={{ fontSize: '0.875rem', padding: '0.5rem 0', color: 'var(--color-text-secondary)' }}>Profile</a>
          <a href="/settings/organization" style={{ fontWeight: 600, fontSize: '0.875rem', padding: '0.5rem 0', borderBottom: '2px solid var(--color-primary)', color: 'var(--color-primary)' }}>Organization</a>
        </div>

        <div style={{ backgroundColor: '#fff', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>Organization Settings</h2>

          {loading ? (
            <div style={{ color: 'var(--color-text-secondary)' }}>Loading...</div>
          ) : (
            <>
              {error && <div style={{ padding: '0.75rem', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '6px', color: 'var(--color-danger)', marginBottom: '1rem', fontSize: '0.875rem' }}>{error}</div>}
              {success && <div style={{ padding: '0.75rem', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '6px', color: 'var(--color-success)', marginBottom: '1rem', fontSize: '0.875rem' }}>{success}</div>}

              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.25rem' }}>Organization Name</label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} required style={{ width: '100%', padding: '0.5rem 0.75rem', border: '1px solid var(--color-border)', borderRadius: '6px', fontSize: '0.875rem' }} />
                </div>
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.25rem' }}>Slug</label>
                  <input type="text" value={org?.slug || ''} disabled style={{ width: '100%', padding: '0.5rem 0.75rem', border: '1px solid var(--color-border)', borderRadius: '6px', fontSize: '0.875rem', backgroundColor: '#f8fafc' }} />
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>Slug cannot be changed</p>
                </div>
                <button type="submit" disabled={saving} style={{ padding: '0.5rem 1.5rem', backgroundColor: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 500, fontSize: '0.875rem' }}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
