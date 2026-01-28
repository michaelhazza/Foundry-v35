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

export function IntegrationsListPage() {
  const { user } = useAuth();
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    api.get<any>(`/organizations/${user.organizationId}/integrations`)
      .then((res) => {
        const d = res.data as any;
        setIntegrations(d?.integrations || d || []);
      })
      .catch(() => setIntegrations([]))
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Integrations</h1>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>Connect external data sources</p>
        </div>
        <a href="/integrations/new" style={{ padding: '0.5rem 1rem', backgroundColor: 'var(--color-primary)', color: '#fff', borderRadius: '6px', fontSize: '0.875rem', textDecoration: 'none' }}>
          Add Integration
        </a>
      </div>

      <div style={{ backgroundColor: '#fff', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)' }}>
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-secondary)' }}>Loading...</div>
        ) : integrations.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>No integrations configured</p>
            <a href="/integrations/new" style={{ padding: '0.5rem 1rem', backgroundColor: 'var(--color-primary)', color: '#fff', borderRadius: '6px', fontSize: '0.875rem', textDecoration: 'none' }}>
              Add Integration
            </a>
          </div>
        ) : (
          integrations.map((i) => (
            <a key={i.id} href={`/integrations/${i.id}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1.25rem', borderBottom: '1px solid var(--color-border)', color: 'var(--color-text)', textDecoration: 'none' }}>
              <div>
                <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{i.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{i.type}</div>
              </div>
              <span style={{ fontSize: '0.75rem', padding: '0.125rem 0.625rem', borderRadius: '999px', backgroundColor: i.status === 'active' ? '#f0fdf4' : '#fef2f2', color: i.status === 'active' ? 'var(--color-success)' : 'var(--color-danger)', fontWeight: 500 }}>
                {i.status}
              </span>
            </a>
          ))
        )}
      </div>
    </Layout>
  );
}
