import { useEffect, useMemo, useState } from 'react';
import PublicWebsite from './components/PublicWebsite.tsx';
import AdminPanel from './components/AdminPanel.tsx';
import {
  buildPublicPayload,
  fetchPublishedSiteBundle,
} from './lib/siteContentStore.ts';
import type { RexoraBackupBundle, SectionKey } from './types.ts';

const SECTION_PATHS = new Set<SectionKey>(['home', 'projects', 'services', 'about', 'contact']);

function parseRoute(): { mode: 'public' | 'admin'; section: SectionKey } {
  const hashRaw = window.location.hash.replace(/^#\/?/, '').replace(/\/+$/, '').toLowerCase();
  const pathRaw = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  const raw = hashRaw || pathRaw;

  if (raw === 'admin' || raw.startsWith('admin/')) {
    return { mode: 'admin', section: 'home' };
  }
  if (SECTION_PATHS.has(raw as SectionKey)) {
    return { mode: 'public', section: raw as SectionKey };
  }
  return { mode: 'public', section: 'home' };
}

export default function App() {
  const [route, setRoute] = useState(parseRoute);
  const [publishedBundle, setPublishedBundle] = useState<RexoraBackupBundle | null>(null);
  const [editorBundle, setEditorBundle] = useState<RexoraBackupBundle | null>(null);
  const [hasLocalEdits, setHasLocalEdits] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const bundle = await fetchPublishedSiteBundle();
        if (!active) return;
        setPublishedBundle(bundle);
      } catch (err) {
        if (active) {
          setLoadError(
            err instanceof Error ? err.message : 'Failed to load published website content.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const syncRoute = () => setRoute(parseRoute());
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const activeBundle = editorBundle || publishedBundle;
  const publicSiteData = useMemo(
    () => (activeBundle ? buildPublicPayload(activeBundle) : null),
    [activeBundle]
  );

  function navigateToAdmin() {
    window.location.hash = '#/admin';
    setRoute({ mode: 'admin', section: 'home' });
    window.scrollTo({ top: 0 });
  }

  function navigateToPublicSection(section: SectionKey = 'home') {
    window.location.hash = section === 'home' ? '#/' : `#/${section}`;
    setRoute({ mode: 'public', section });
    window.scrollTo({ top: 0 });
  }

  function handleUpdateEditorBundle(nextBundle: RexoraBackupBundle) {
    setEditorBundle(nextBundle);
    setHasLocalEdits(true);
  }

  function handleDiscardLocalEdits() {
    setEditorBundle(null);
    setHasLocalEdits(false);
  }

  if (route.mode === 'admin') {
    return (
      <AdminPanel
        bundle={activeBundle}
        publishedBundle={publishedBundle}
        hasLocalEdits={hasLocalEdits}
        loading={loading}
        loadError={loadError}
        onUpdateBundle={handleUpdateEditorBundle}
        onDiscardLocalEdits={handleDiscardLocalEdits}
        onNavigatePublic={() => navigateToPublicSection('home')}
      />
    );
  }

  return (
    <PublicWebsite
      siteData={publicSiteData}
      loading={loading}
      loadError={loadError}
      hasLocalEdits={hasLocalEdits}
      onDiscardLocalEdits={handleDiscardLocalEdits}
      initialSection={route.section}
      onSectionRouteChange={(sec) => {
        const targetHash = sec === 'home' ? '#/' : `#/${sec}`;
        if (window.location.hash !== targetHash) {
          window.location.hash = targetHash;
        }
        setRoute({ mode: 'public', section: sec });
      }}
      onNavigateAdmin={navigateToAdmin}
    />
  );
}
