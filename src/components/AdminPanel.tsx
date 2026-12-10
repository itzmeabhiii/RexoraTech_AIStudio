import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  Edit3,
  ExternalLink,
  FileJson,
  FolderKanban,
  History,
  Home as HomeIcon,
  Info,
  Layers,
  LayoutDashboard,
  Lock,
  Mail,
  Menu,
  Plus,
  RotateCcw,
  Save,
  Settings,
  Trash2,
  Unlock,
  Upload,
  X,
} from 'lucide-react';
import {
  BUNDLED_REPOSITORY_IMAGES,
  createUuid,
  deleteBackupSnapshot,
  listBackupSnapshots,
  normalizeBackupBundle,
  nowIso,
  prepareBundleForExport,
  resolveStaticAssetUrl,
  sanitizeSafeUrl,
  saveBackupSnapshot,
  validateBackupBundle,
  type BundleValidationResult,
} from '../lib/siteContentStore.ts';
import type {
  AboutSectionContent,
  ContactSectionContent,
  HomeSectionContent,
  LocalBackupSnapshot,
  ProjectItem,
  RexoraBackupBundle,
  SectionKey,
  ServiceItem,
  UploadedMediaItem,
  WebsiteSection,
  WebsiteSettings,
} from '../types.ts';
import { SERVICE_ICON_OPTIONS, ServiceIcon } from './ServiceIcon.tsx';

type AdminTab = 'overview' | 'content' | 'projects' | 'services' | 'contact' | 'settings';

function MediaField({
  label,
  value,
  onChange,
  mediaList,
  onAddedMedia,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  mediaList: UploadedMediaItem[];
  onAddedMedia: (m: UploadedMediaItem) => void;
  disabled?: boolean;
}) {
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [sizeNotice, setSizeNotice] = useState('');

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setSizeNotice('');

    const allowed = new Set([
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/webp',
      'image/gif',
      'image/x-icon',
      'image/vnd.microsoft.icon',
    ]);
    if (!allowed.has(file.type.toLowerCase())) {
      setError('Unsupported image format. Allowed: PNG, JPEG, WebP, GIF, ICO.');
      e.target.value = '';
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      setError(
        `File is ${Math.round(file.size / 1024)} KB. Files over 1.5 MB make site-content.json too large. Place large images in public/images/ in your GitHub repository and enter /images/${file.name} instead.`
      );
      e.target.value = '';
      return;
    }

    setProcessing(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read image file.'));
        reader.readAsDataURL(file);
      });

      const item: UploadedMediaItem = {
        id: createUuid(),
        filename: file.name,
        mime_type: file.type || 'image/png',
        size_bytes: file.size,
        alt_text: label,
        url: dataUrl,
        created_at: nowIso(),
      };
      onAddedMedia(item);
      onChange(dataUrl);

      if (file.size > 250 * 1024) {
        setSizeNotice(
          `Embedded as Base64 (${Math.round(
            file.size / 1024
          )} KB). For faster page loads on GitHub Pages, consider adding this file to public/images/${
            file.name
          } in GitHub and referencing /images/${file.name}.`
        );
      } else {
        setSizeNotice(
          `Embedded small image (${Math.round(file.size / 1024)} KB) for local preview and JSON export.`
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read image.');
    } finally {
      setProcessing(false);
      e.target.value = '';
    }
  }

  const previewUrl = resolveStaticAssetUrl(value);

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-slate-700">{label}</label>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/your-image.jpg or https://..."
          className="flex-1 min-w-[200px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
        />
        <label
          className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer ${
            disabled ? 'opacity-50 pointer-events-none' : ''
          }`}
        >
          <Upload className="w-3.5 h-3.5" />
          <span>{processing ? 'Reading...' : 'Select Local Image'}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/x-icon"
            onChange={handleFile}
            disabled={disabled || processing}
            className="hidden"
          />
        </label>
        <select
          value=""
          disabled={disabled}
          onChange={(e) => e.target.value && onChange(e.target.value)}
          className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-700"
        >
          <option value="">Choose Asset ({BUNDLED_REPOSITORY_IMAGES.length + mediaList.length})</option>
          <optgroup label="Repository Public Images (public/images/)">
            {BUNDLED_REPOSITORY_IMAGES.map((img) => (
              <option key={img.path} value={img.path}>
                {img.label} ({img.path})
              </option>
            ))}
          </optgroup>
          {mediaList.length > 0 ? (
            <optgroup label="Locally Embedded Small Images">
              {mediaList.map((m) => (
                <option key={m.id} value={m.url}>
                  {m.filename} ({Math.round(m.size_bytes / 1024)} KB)
                </option>
              ))}
            </optgroup>
          ) : null}
        </select>
      </div>
      <p className="text-[11px] text-slate-500">
        For GitHub Pages, place permanent images in <code className="text-slate-700">public/images/</code> and reference{' '}
        <code className="text-slate-700">/images/filename.jpg</code>, or select a small image (&le;250 KB) to embed in JSON.
      </p>
      {previewUrl ? (
        <div className="flex items-center gap-3">
          <img
            src={previewUrl}
            alt={label}
            referrerPolicy="no-referrer"
            className="h-12 w-20 object-cover rounded border border-slate-200 bg-slate-100"
          />
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange('')}
            className="text-xs text-slate-500 hover:text-red-600 cursor-pointer"
          >
            Clear
          </button>
        </div>
      ) : null}
      {sizeNotice ? <p className="text-xs text-blue-700">{sizeNotice}</p> : null}
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
    </div>
  );
}

export default function AdminPanel({
  bundle,
  publishedBundle,
  hasLocalEdits,
  loading,
  loadError,
  onUpdateBundle,
  onDiscardLocalEdits,
  onNavigatePublic,
}: {
  bundle: RexoraBackupBundle | null;
  publishedBundle: RexoraBackupBundle | null;
  hasLocalEdits: boolean;
  loading: boolean;
  loadError: string;
  onUpdateBundle: (next: RexoraBackupBundle) => void;
  onDiscardLocalEdits: () => void;
  onNavigatePublic: () => void;
}) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; isError: boolean } | null>(null);

  function notify(msg: string, isError = false) {
    setToast({ msg, isError });
    window.setTimeout(() => {
      setToast((prev) => (prev?.msg === msg ? null : prev));
    }, 4500);
  }

  if (loading || !bundle) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-6 text-center">
          <p className="text-sm text-slate-600">
            {loadError ? loadError : 'Loading Local Content Editor...'}
          </p>
        </div>
      </div>
    );
  }

  const { settings, sections, projects, services } = bundle.data;
  const mediaList = bundle.data.media || [];

  function mutateBundle(updater: (prev: RexoraBackupBundle) => RexoraBackupBundle) {
    if (!bundle) return;
    const next = updater(bundle);
    onUpdateBundle(next);
  }

  function addLocalMedia(item: UploadedMediaItem) {
    mutateBundle((prev) => ({
      ...prev,
      data: {
        ...prev.data,
        media: [item, ...(prev.data.media || [])],
      },
    }));
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: 'Overview & Sections', icon: LayoutDashboard },
    { id: 'content', label: 'Home & About', icon: HomeIcon },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'services', label: 'Services', icon: Layers },
    { id: 'contact', label: 'Contact Setup', icon: Mail },
    { id: 'settings', label: 'Settings & JSON', icon: Settings },
  ];

  const activeLabel = navItems.find((n) => n.id === activeTab)?.label || 'Overview';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[240px] lg:flex-col lg:fixed lg:inset-y-0 bg-slate-950 text-slate-200 border-r border-slate-800">
        <div className="h-16 px-5 flex flex-col justify-center border-b border-slate-800">
          <span className="text-sm font-bold tracking-tight text-white">RexoraTech Editor</span>
          <span className="text-[11px] text-amber-300">Local Editing Mode</span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800 space-y-2">
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-blue-800 hover:bg-blue-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={onNavigatePublic}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-900 hover:text-white cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Website</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative w-64 bg-slate-950 text-slate-200 flex flex-col h-full">
            <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800">
              <span className="text-base font-bold text-white">RexoraTech Editor</span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-2 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium text-left cursor-pointer ${
                      activeTab === item.id ? 'bg-blue-700 text-white' : 'text-slate-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-slate-800">
              <button
                type="button"
                onClick={onNavigatePublic}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium text-slate-300 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                <span>View Website</span>
              </button>
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main Viewport */}
      <div className="flex-1 lg:pl-[240px] flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-sm font-semibold text-slate-900 truncate">{activeLabel}</span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {hasLocalEdits ? (
              <button
                type="button"
                onClick={() => {
                  onDiscardLocalEdits();
                  notify('Local changes discarded. Restored published site-content.json.');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset to Published</span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={onNavigatePublic}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
            >
              <span>View Website</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* Required Local Editing Mode Banner */}
        <div className="px-4 sm:px-8 pt-4 max-w-[1120px] w-full">
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs text-amber-950">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">
                  Local Editing Mode — Export your changes and update the GitHub repository to publish them.
                </p>
                <p className="text-amber-800 mt-0.5">
                  This is a browser-only static content editor (not a secured production login). Changes stay in browser memory for preview until you export{' '}
                  <code className="font-mono">site-content.json</code> and commit it to{' '}
                  <code className="font-mono">public/data/site-content.json</code> on GitHub.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-900 text-white text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-amber-950 cursor-pointer self-start sm:self-center"
            >
              <FileJson className="w-3.5 h-3.5" />
              <span>Export / Import JSON</span>
            </button>
          </div>
        </div>

        {toast ? (
          <div className="px-4 sm:px-8 pt-3 max-w-[1120px] w-full">
            <div
              role="status"
              className={`px-4 py-3 rounded-lg border text-xs sm:text-sm flex items-center justify-between gap-3 ${
                toast.isError
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              <span>{toast.msg}</span>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="text-xs opacity-75 hover:opacity-100 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        ) : null}

        <main className="flex-1 p-4 sm:p-8 max-w-[1120px] w-full">
          {activeTab === 'overview' ? (
            <OverviewAndSectionsTab
              sections={sections}
              projects={projects}
              services={services}
              hasLocalEdits={hasLocalEdits}
              onNavigateTab={setActiveTab}
              onUpdateSections={(nextSections) =>
                mutateBundle((prev) => ({
                  ...prev,
                  data: { ...prev.data, sections: nextSections },
                }))
              }
              onNotify={notify}
            />
          ) : null}

          {activeTab === 'content' ? (
            <HomeAndAboutTab
              sections={sections}
              mediaList={mediaList}
              onMediaAdded={addLocalMedia}
              onUpdateSection={(key, patch) =>
                mutateBundle((prev) => ({
                  ...prev,
                  data: {
                    ...prev.data,
                    sections: prev.data.sections.map((s) =>
                      s.section_key === key
                        ? {
                            ...s,
                            ...patch,
                            content: patch.content
                              ? { ...(s.content as Record<string, unknown>), ...patch.content }
                              : s.content,
                            updated_at: nowIso(),
                          }
                        : s
                    ),
                  },
                }))
              }
              onNotify={notify}
            />
          ) : null}

          {activeTab === 'projects' ? (
            <ProjectsTab
              projects={projects}
              sectionLocked={Boolean(sections.find((s) => s.section_key === 'projects')?.is_locked)}
              mediaList={mediaList}
              onMediaAdded={addLocalMedia}
              onUpdateProjects={(nextProjects) =>
                mutateBundle((prev) => ({
                  ...prev,
                  data: { ...prev.data, projects: nextProjects },
                }))
              }
              onNotify={notify}
            />
          ) : null}

          {activeTab === 'services' ? (
            <ServicesTab
              services={services}
              sectionLocked={Boolean(sections.find((s) => s.section_key === 'services')?.is_locked)}
              mediaList={mediaList}
              onMediaAdded={addLocalMedia}
              onUpdateServices={(nextServices) =>
                mutateBundle((prev) => ({
                  ...prev,
                  data: { ...prev.data, services: nextServices },
                }))
              }
              onNotify={notify}
            />
          ) : null}

          {activeTab === 'contact' ? (
            <ContactSetupTab
              contactSection={sections.find((s) => s.section_key === 'contact') || null}
              settings={settings}
              onSaveContact={(settingsPatch, contactContentPatch) =>
                mutateBundle((prev) => ({
                  ...prev,
                  data: {
                    ...prev.data,
                    settings: {
                      ...prev.data.settings,
                      ...settingsPatch,
                      updated_at: nowIso(),
                    },
                    sections: prev.data.sections.map((s) =>
                      s.section_key === 'contact'
                        ? {
                            ...s,
                            description: contactContentPatch.description || s.description,
                            content: {
                              ...(s.content as Record<string, unknown>),
                              ...contactContentPatch,
                            },
                            updated_at: nowIso(),
                          }
                        : s
                    ),
                  },
                }))
              }
              onNotify={notify}
            />
          ) : null}

          {activeTab === 'settings' ? (
            <SettingsAndJsonTab
              bundle={bundle}
              publishedBundle={publishedBundle}
              settings={settings}
              mediaList={mediaList}
              onMediaAdded={addLocalMedia}
              onUpdateSettings={(nextSettings) =>
                mutateBundle((prev) => ({
                  ...prev,
                  data: { ...prev.data, settings: { ...nextSettings, updated_at: nowIso() } },
                }))
              }
              onReplaceBundle={(nextBundle) => onUpdateBundle(nextBundle)}
              onNotify={notify}
            />
          ) : null}
        </main>
      </div>
    </div>
  );
}

// ============================================================================
// 1. OVERVIEW & SECTION ACCESS / ORDER
// ============================================================================
function OverviewAndSectionsTab({
  sections,
  projects,
  services,
  hasLocalEdits,
  onNavigateTab,
  onUpdateSections,
  onNotify,
}: {
  sections: WebsiteSection[];
  projects: ProjectItem[];
  services: ServiceItem[];
  hasLocalEdits: boolean;
  onNavigateTab: (t: AdminTab) => void;
  onUpdateSections: (next: WebsiteSection[]) => void;
  onNotify: (msg: string, err?: boolean) => void;
}) {
  const ordered = useMemo(
    () => [...sections].sort((a, b) => a.display_order - b.display_order),
    [sections]
  );
  const publishedCount = ordered.filter((s) => s.is_enabled && s.is_published).length;

  function toggleSectionField(sec: WebsiteSection, field: 'is_enabled' | 'is_published' | 'is_locked') {
    const next = ordered.map((s) =>
      s.section_key === sec.section_key ? { ...s, [field]: !s[field], updated_at: nowIso() } : s
    );
    onUpdateSections(next);
    onNotify(`Updated ${sec.title} in local session.`);
  }

  function moveSection(index: number, delta: -1 | 1) {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= ordered.length) return;
    const copy = [...ordered];
    const [item] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, item);
    const reordered = copy.map((s, idx) => ({
      ...s,
      display_order: idx + 1,
      updated_at: nowIso(),
    }));
    onUpdateSections(reordered);
    onNotify('Section order updated in local session.');
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab('projects')}
          className="bg-white border border-slate-200 rounded-xl p-5 text-left hover:border-slate-300 cursor-pointer"
        >
          <p className="text-xs font-medium text-slate-500">Projects</p>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-slate-900">
            {projects.length}
          </p>
        </button>
        <button
          type="button"
          onClick={() => onNavigateTab('services')}
          className="bg-white border border-slate-200 rounded-xl p-5 text-left hover:border-slate-300 cursor-pointer"
        >
          <p className="text-xs font-medium text-slate-500">Services</p>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-slate-900">
            {services.length}
          </p>
        </button>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Live Sections</p>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-slate-900">
            {publishedCount} / {ordered.length}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab('settings')}
          className="bg-white border border-slate-200 rounded-xl p-5 text-left hover:border-slate-300 cursor-pointer"
        >
          <p className="text-xs font-medium text-slate-500">Editing State</p>
          <p className="mt-2 text-sm font-bold text-slate-900">
            {hasLocalEdits ? 'Unsaved Local Edits' : 'Matches Published JSON'}
          </p>
        </button>
      </div>

      {/* Publishing Instructions Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-blue-700" />
          <h2 className="text-sm font-bold text-slate-900">
            GitHub Pages Static Publishing Workflow
          </h2>
        </div>
        <ol className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs text-slate-600 list-decimal list-inside">
          <li className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            Edit sections, projects, services, or settings here in your browser.
          </li>
          <li className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            Click <strong className="text-slate-900">Export JSON</strong> in Settings to download{' '}
            <code className="font-mono text-slate-800">site-content.json</code>.
          </li>
          <li className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            Replace <code className="font-mono text-slate-800">public/data/site-content.json</code>{' '}
            in your GitHub repository.
          </li>
          <li className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            Commit and push to <code className="font-mono text-slate-800">main</code> — GitHub Actions rebuilds &amp; publishes automatically.
          </li>
        </ol>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">
            Section Visibility, Local Lock &amp; Ordering
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Hide, publish, lock editing, or reorder any section in your exported website configuration.
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {ordered.map((sec, idx) => (
            <div
              key={sec.section_key}
              className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  0{idx + 1}. {sec.title}
                </p>
                <p className="text-xs text-slate-500">
                  {sec.is_enabled && sec.is_published ? 'Visible on Website' : 'Hidden from Public'}
                  {sec.is_locked ? ' · Editing Locked' : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveSection(idx, -1)}
                  aria-label="Move up"
                  className="p-2 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === ordered.length - 1}
                  onClick={() => moveSection(idx, 1)}
                  aria-label="Move down"
                  className="p-2 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => toggleSectionField(sec, 'is_enabled')}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                    sec.is_enabled
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  {sec.is_enabled ? 'Enabled' : 'Disabled'}
                </button>

                <button
                  type="button"
                  onClick={() => toggleSectionField(sec, 'is_published')}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                    sec.is_published
                      ? 'border-blue-200 bg-blue-50 text-blue-800'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  {sec.is_published ? 'Published' : 'Unpublished'}
                </button>

                <button
                  type="button"
                  onClick={() => toggleSectionField(sec, 'is_locked')}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                    sec.is_locked
                      ? 'border-amber-200 bg-amber-50 text-amber-800'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  {sec.is_locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  <span>{sec.is_locked ? 'Locked' : 'Unlocked'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 2. HOME & ABOUT MANAGEMENT
// ============================================================================
function HomeAndAboutTab({
  sections,
  mediaList,
  onMediaAdded,
  onUpdateSection,
  onNotify,
}: {
  sections: WebsiteSection[];
  mediaList: UploadedMediaItem[];
  onMediaAdded: (m: UploadedMediaItem) => void;
  onUpdateSection: (
    key: SectionKey,
    patch: { subtitle?: string; description?: string; content?: Record<string, unknown> }
  ) => void;
  onNotify: (msg: string, err?: boolean) => void;
}) {
  const homeSec = sections.find((s) => s.section_key === 'home');
  const aboutSec = sections.find((s) => s.section_key === 'about');

  const [homeContent, setHomeContent] = useState<HomeSectionContent>(
    (homeSec?.content || {}) as HomeSectionContent
  );
  const [aboutContent, setAboutContent] = useState<AboutSectionContent>(
    (aboutSec?.content || {}) as AboutSectionContent
  );

  useEffect(() => {
    if (homeSec) setHomeContent(homeSec.content as HomeSectionContent);
    if (aboutSec) setAboutContent(aboutSec.content as AboutSectionContent);
  }, [homeSec, aboutSec]);

  function saveHome(e: FormEvent) {
    e.preventDefault();
    if (homeSec?.is_locked) return;
    onUpdateSection('home', {
      subtitle: homeContent.subheading,
      description: homeContent.description,
      content: homeContent as unknown as Record<string, unknown>,
    });
    onNotify('Home section updated in local session. Export JSON when ready to publish.');
  }

  function saveAbout(e: FormEvent) {
    e.preventDefault();
    if (aboutSec?.is_locked) return;
    onUpdateSection('about', {
      description: aboutContent.companyDescription,
      content: aboutContent as unknown as Record<string, unknown>,
    });
    onNotify('About Us section updated in local session. Export JSON when ready to publish.');
  }

  return (
    <div className="space-y-8">
      {/* Home Editor */}
      <form
        onSubmit={saveHome}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Home Hero Section</h2>
            {homeSec?.is_locked ? (
              <p className="text-xs text-amber-700 mt-0.5">Section is locked in Overview.</p>
            ) : null}
          </div>
          <button
            type="submit"
            disabled={homeSec?.is_locked}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Apply Home Changes</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Subheading</label>
            <input
              disabled={homeSec?.is_locked}
              value={homeContent.subheading || ''}
              onChange={(e) => setHomeContent((p) => ({ ...p, subheading: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Headline</label>
            <input
              disabled={homeSec?.is_locked}
              value={homeContent.headline || ''}
              onChange={(e) => setHomeContent((p) => ({ ...p, headline: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
          <textarea
            rows={2}
            disabled={homeSec?.is_locked}
            value={homeContent.description || ''}
            onChange={(e) => setHomeContent((p) => ({ ...p, description: e.target.value }))}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Primary CTA</label>
            <input
              disabled={homeSec?.is_locked}
              value={homeContent.primaryCtaText || ''}
              onChange={(e) => setHomeContent((p) => ({ ...p, primaryCtaText: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Secondary CTA</label>
            <input
              disabled={homeSec?.is_locked}
              value={homeContent.secondaryCtaText || ''}
              onChange={(e) => setHomeContent((p) => ({ ...p, secondaryCtaText: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </div>

        <MediaField
          label="Hero Image"
          value={homeContent.heroImageUrl || ''}
          onChange={(url) => setHomeContent((p) => ({ ...p, heroImageUrl: url }))}
          mediaList={mediaList}
          onAddedMedia={onMediaAdded}
          disabled={homeSec?.is_locked}
        />
      </form>

      {/* About Editor */}
      <form
        onSubmit={saveAbout}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">About Us Section</h2>
            {aboutSec?.is_locked ? (
              <p className="text-xs text-amber-700 mt-0.5">Section is locked in Overview.</p>
            ) : null}
          </div>
          <button
            type="submit"
            disabled={aboutSec?.is_locked}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Apply About Us Changes</span>
          </button>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">About Heading</label>
          <input
            disabled={aboutSec?.is_locked}
            value={aboutContent.heading || ''}
            onChange={(e) => setAboutContent((p) => ({ ...p, heading: e.target.value }))}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Company Description
          </label>
          <textarea
            rows={2}
            disabled={aboutSec?.is_locked}
            value={aboutContent.companyDescription || ''}
            onChange={(e) =>
              setAboutContent((p) => ({ ...p, companyDescription: e.target.value }))
            }
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Vision</label>
            <textarea
              rows={2}
              disabled={aboutSec?.is_locked}
              value={aboutContent.vision || ''}
              onChange={(e) => setAboutContent((p) => ({ ...p, vision: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Mission</label>
            <textarea
              rows={2}
              disabled={aboutSec?.is_locked}
              value={aboutContent.mission || ''}
              onChange={(e) => setAboutContent((p) => ({ ...p, mission: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Our Approach</label>
          <textarea
            rows={2}
            disabled={aboutSec?.is_locked}
            value={aboutContent.approach || ''}
            onChange={(e) => setAboutContent((p) => ({ ...p, approach: e.target.value }))}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Why Choose RexoraTech (one per line)
            </label>
            <textarea
              rows={4}
              disabled={aboutSec?.is_locked}
              value={(aboutContent.whyChoose || []).join('\n')}
              onChange={(e) =>
                setAboutContent((p) => ({
                  ...p,
                  whyChoose: e.target.value.split('\n').map((l) => l.trim()).filter(Boolean),
                }))
              }
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Core Areas of Expertise (one per line)
            </label>
            <textarea
              rows={4}
              disabled={aboutSec?.is_locked}
              value={(aboutContent.expertise || []).join('\n')}
              onChange={(e) =>
                setAboutContent((p) => ({
                  ...p,
                  expertise: e.target.value.split('\n').map((l) => l.trim()).filter(Boolean),
                }))
              }
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </div>

        <MediaField
          label="About Visual"
          value={aboutContent.imageUrl || ''}
          onChange={(url) => setAboutContent((p) => ({ ...p, imageUrl: url }))}
          mediaList={mediaList}
          onAddedMedia={onMediaAdded}
          disabled={aboutSec?.is_locked}
        />
      </form>
    </div>
  );
}

// ============================================================================
// 3. PROJECTS TAB
// ============================================================================
function ProjectsTab({
  projects,
  sectionLocked,
  mediaList,
  onMediaAdded,
  onUpdateProjects,
  onNotify,
}: {
  projects: ProjectItem[];
  sectionLocked: boolean;
  mediaList: UploadedMediaItem[];
  onMediaAdded: (m: UploadedMediaItem) => void;
  onUpdateProjects: (next: ProjectItem[]) => void;
  onNotify: (msg: string, err?: boolean) => void;
}) {
  const orderedProjects = useMemo(
    () => [...projects].sort((a, b) => a.display_order - b.display_order),
    [projects]
  );

  const [editing, setEditing] = useState<ProjectItem | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'Web Development',
    short_description: '',
    full_description: '',
    technologiesText: '',
    project_url: '',
    image_url: '',
    status: 'Completed',
    is_featured: false,
    is_published: true,
  });

  function openCreate() {
    setEditing(null);
    setCreating(true);
    setForm({
      title: '',
      category: 'Web Development',
      short_description: '',
      full_description: '',
      technologiesText: '',
      project_url: '',
      image_url: '',
      status: 'Completed',
      is_featured: false,
      is_published: true,
    });
  }

  function openEdit(p: ProjectItem) {
    setCreating(false);
    setEditing(p);
    setForm({
      title: p.title,
      category: p.category,
      short_description: p.short_description,
      full_description: p.full_description,
      technologiesText: p.technologies.join(', '),
      project_url: p.project_url,
      image_url: p.image_url,
      status: p.status,
      is_featured: p.is_featured,
      is_published: p.is_published,
    });
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (sectionLocked) return;
    const technologies = form.technologiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const ts = nowIso();

    if (editing) {
      const next = orderedProjects.map((p) =>
        p.id === editing.id
          ? {
              ...p,
              title: form.title.trim(),
              category: form.category.trim(),
              short_description: form.short_description.trim(),
              full_description: form.full_description.trim(),
              technologies,
              project_url: sanitizeSafeUrl(form.project_url),
              image_url: sanitizeSafeUrl(form.image_url),
              status: form.status,
              is_featured: form.is_featured,
              is_published: form.is_published,
              updated_at: ts,
            }
          : p
      );
      onUpdateProjects(next);
      onNotify(`Updated "${form.title}" in local session.`);
    } else {
      const maxOrder = orderedProjects.reduce((m, p) => Math.max(m, p.display_order), 0);
      const created: ProjectItem = {
        id: createUuid(),
        title: form.title.trim(),
        category: form.category.trim(),
        short_description: form.short_description.trim(),
        full_description: form.full_description.trim(),
        technologies,
        project_url: sanitizeSafeUrl(form.project_url),
        image_url: sanitizeSafeUrl(form.image_url),
        status: form.status,
        is_featured: form.is_featured,
        is_published: form.is_published,
        display_order: maxOrder + 1,
        created_at: ts,
        updated_at: ts,
      };
      onUpdateProjects([...orderedProjects, created]);
      onNotify(`Added "${form.title}" in local session.`);
    }
    setCreating(false);
    setEditing(null);
  }

  function handleDelete(p: ProjectItem) {
    if (sectionLocked) return;
    onUpdateProjects(orderedProjects.filter((item) => item.id !== p.id));
    onNotify(`Deleted "${p.title}" in local session.`);
  }

  function handleMove(index: number, delta: -1 | 1) {
    if (sectionLocked) return;
    const target = index + delta;
    if (target < 0 || target >= orderedProjects.length) return;
    const copy = [...orderedProjects];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onUpdateProjects(copy.map((p, idx) => ({ ...p, display_order: idx + 1, updated_at: nowIso() })));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Projects Delivered</h2>
          <p className="text-xs text-slate-500">
            {sectionLocked ? 'Locked in Overview.' : 'Add and manage client projects locally, then export JSON.'}
          </p>
        </div>
        <button
          type="button"
          disabled={sectionLocked}
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-50 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Project</span>
        </button>
      </div>

      {creating || editing ? (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              required
              placeholder="Project Title"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
            <input
              required
              placeholder="Category"
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
            <select
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
            >
              <option value="Completed">Completed</option>
              <option value="Active">Active</option>
              <option value="Delivered">Delivered</option>
            </select>
          </div>
          <textarea
            required
            rows={2}
            placeholder="Short description"
            value={form.short_description}
            onChange={(e) => setForm((p) => ({ ...p, short_description: e.target.value }))}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
          <textarea
            rows={2}
            placeholder="Detailed description (optional)"
            value={form.full_description}
            onChange={(e) => setForm((p) => ({ ...p, full_description: e.target.value }))}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              placeholder="Technologies (comma-separated)"
              value={form.technologiesText}
              onChange={(e) => setForm((p) => ({ ...p, technologiesText: e.target.value }))}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
            <input
              type="url"
              placeholder="Project URL (https://...)"
              value={form.project_url}
              onChange={(e) => setForm((p) => ({ ...p, project_url: e.target.value }))}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <MediaField
            label="Project Image"
            value={form.image_url}
            onChange={(url) => setForm((p) => ({ ...p, image_url: url }))}
            mediaList={mediaList}
            onAddedMedia={onMediaAdded}
          />
          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm((p) => ({ ...p, is_featured: e.target.checked }))}
              />
              <span>Featured</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => setForm((p) => ({ ...p, is_published: e.target.checked }))}
              />
              <span>Published</span>
            </label>
          </div>
          <div className="flex gap-3">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-blue-800 cursor-pointer"
            >
              {editing ? 'Update Project' : 'Save Project'}
            </button>
            <button
              type="button"
              onClick={() => {
                setCreating(false);
                setEditing(null);
              }}
              className="px-4 py-2 rounded-lg text-xs border border-slate-200 text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {orderedProjects.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No projects added yet.
          </div>
        ) : (
          orderedProjects.map((p, idx) => (
            <div
              key={p.id}
              className="p-4 flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">{p.title}</p>
                <p className="text-xs text-slate-500">
                  {p.category} · {p.status} · {p.is_published ? 'Published' : 'Hidden'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={sectionLocked || idx === 0}
                  onClick={() => handleMove(idx, -1)}
                  className="p-2 rounded border border-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={sectionLocked || idx === orderedProjects.length - 1}
                  onClick={() => handleMove(idx, 1)}
                  className="p-2 rounded border border-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={sectionLocked}
                  onClick={() => openEdit(p)}
                  className="px-3 py-1.5 rounded border border-slate-200 text-xs font-medium cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  disabled={sectionLocked}
                  onClick={() => handleDelete(p)}
                  className="px-3 py-1.5 rounded border border-red-200 text-xs font-medium text-red-700 cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 4. SERVICES TAB
// ============================================================================
function ServicesTab({
  services,
  sectionLocked,
  mediaList,
  onMediaAdded,
  onUpdateServices,
  onNotify,
}: {
  services: ServiceItem[];
  sectionLocked: boolean;
  mediaList: UploadedMediaItem[];
  onMediaAdded: (m: UploadedMediaItem) => void;
  onUpdateServices: (next: ServiceItem[]) => void;
  onNotify: (msg: string, err?: boolean) => void;
}) {
  const orderedServices = useMemo(
    () => [...services].sort((a, b) => a.display_order - b.display_order),
    [services]
  );

  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    icon_name: 'Layers',
    image_url: '',
    featuresText: '',
    starting_price: '',
    cta_text: 'Enquire About Service',
    is_enabled: true,
    is_featured: false,
  });

  function openCreate() {
    setEditing(null);
    setCreating(true);
    setForm({
      title: '',
      description: '',
      icon_name: 'Layers',
      image_url: '',
      featuresText: '',
      starting_price: '',
      cta_text: 'Enquire About Service',
      is_enabled: true,
      is_featured: false,
    });
  }

  function openEdit(s: ServiceItem) {
    setCreating(false);
    setEditing(s);
    setForm({
      title: s.title,
      description: s.description,
      icon_name: s.icon_name,
      image_url: s.image_url,
      featuresText: s.features.join('\n'),
      starting_price: s.starting_price,
      cta_text: s.cta_text,
      is_enabled: s.is_enabled,
      is_featured: s.is_featured,
    });
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (sectionLocked) return;
    const features = form.featuresText
      .split('\n')
      .map((x) => x.trim())
      .filter(Boolean);
    const ts = nowIso();

    if (editing) {
      const next = orderedServices.map((svc) =>
        svc.id === editing.id
          ? {
              ...svc,
              title: form.title.trim(),
              description: form.description.trim(),
              icon_name: form.icon_name,
              image_url: sanitizeSafeUrl(form.image_url),
              features,
              starting_price: form.starting_price.trim(),
              cta_text: form.cta_text.trim() || 'Enquire About Service',
              is_enabled: form.is_enabled,
              is_featured: form.is_featured,
              updated_at: ts,
            }
          : svc
      );
      onUpdateServices(next);
      onNotify(`Updated "${form.title}" in local session.`);
    } else {
      const maxOrder = orderedServices.reduce((m, s) => Math.max(m, s.display_order), 0);
      const created: ServiceItem = {
        id: createUuid(),
        title: form.title.trim(),
        description: form.description.trim(),
        icon_name: form.icon_name,
        image_url: sanitizeSafeUrl(form.image_url),
        features,
        starting_price: form.starting_price.trim(),
        cta_text: form.cta_text.trim() || 'Enquire About Service',
        is_enabled: form.is_enabled,
        is_featured: form.is_featured,
        display_order: maxOrder + 1,
        created_at: ts,
        updated_at: ts,
      };
      onUpdateServices([...orderedServices, created]);
      onNotify(`Added "${form.title}" in local session.`);
    }
    setCreating(false);
    setEditing(null);
  }

  function toggleEnabled(s: ServiceItem) {
    if (sectionLocked) return;
    onUpdateServices(
      orderedServices.map((svc) =>
        svc.id === s.id ? { ...svc, is_enabled: !svc.is_enabled, updated_at: nowIso() } : svc
      )
    );
  }

  function handleDelete(s: ServiceItem) {
    if (sectionLocked) return;
    onUpdateServices(orderedServices.filter((svc) => svc.id !== s.id));
    onNotify(`Deleted "${s.title}" in local session.`);
  }

  function handleMove(index: number, delta: -1 | 1) {
    if (sectionLocked) return;
    const target = index + delta;
    if (target < 0 || target >= orderedServices.length) return;
    const copy = [...orderedServices];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onUpdateServices(
      copy.map((svc, idx) => ({ ...svc, display_order: idx + 1, updated_at: nowIso() }))
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Services ({orderedServices.length})</h2>
          <p className="text-xs text-slate-500">
            {sectionLocked ? 'Locked in Overview.' : 'Edit, add, enable, reorder, or remove services locally.'}
          </p>
        </div>
        <button
          type="button"
          disabled={sectionLocked}
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-50 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Service</span>
        </button>
      </div>

      {creating || editing ? (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              required
              placeholder="Service Title"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
            <select
              value={form.icon_name}
              onChange={(e) => setForm((p) => ({ ...p, icon_name: e.target.value }))}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
            >
              {SERVICE_ICON_OPTIONS.map((ic) => (
                <option key={ic} value={ic}>
                  {ic}
                </option>
              ))}
            </select>
          </div>
          <textarea
            required
            rows={2}
            placeholder="Service Description"
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <textarea
              rows={2}
              placeholder="Features (one per line)"
              value={form.featuresText}
              onChange={(e) => setForm((p) => ({ ...p, featuresText: e.target.value }))}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
            <input
              placeholder="Starting price (optional)"
              value={form.starting_price}
              onChange={(e) => setForm((p) => ({ ...p, starting_price: e.target.value }))}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg h-10"
            />
            <input
              placeholder="CTA label"
              value={form.cta_text}
              onChange={(e) => setForm((p) => ({ ...p, cta_text: e.target.value }))}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg h-10"
            />
          </div>
          <MediaField
            label="Optional Image"
            value={form.image_url}
            onChange={(url) => setForm((p) => ({ ...p, image_url: url }))}
            mediaList={mediaList}
            onAddedMedia={onMediaAdded}
          />
          <div className="flex gap-6">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.is_enabled}
                onChange={(e) => setForm((p) => ({ ...p, is_enabled: e.target.checked }))}
              />
              <span>Visible</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm((p) => ({ ...p, is_featured: e.target.checked }))}
              />
              <span>Core Solution</span>
            </label>
          </div>
          <div className="flex gap-3">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-blue-800 cursor-pointer"
            >
              {editing ? 'Update Service' : 'Save Service'}
            </button>
            <button
              type="button"
              onClick={() => {
                setCreating(false);
                setEditing(null);
              }}
              className="px-4 py-2 rounded-lg text-xs border border-slate-200 text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {orderedServices.map((svc, idx) => (
          <div
            key={svc.id}
            className="p-4 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded border border-slate-200 flex items-center justify-center text-slate-700 shrink-0">
                <ServiceIcon name={svc.icon_name} className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {String(idx + 1).padStart(2, '0')}. {svc.title}
                </p>
                <p className="text-xs text-slate-500">
                  {svc.is_enabled ? 'Visible' : 'Hidden'}
                  {svc.starting_price ? ` · From ${svc.starting_price}` : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={sectionLocked || idx === 0}
                onClick={() => handleMove(idx, -1)}
                aria-label="Move up"
                className="p-2 rounded border border-slate-200 disabled:opacity-40 cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={sectionLocked || idx === orderedServices.length - 1}
                onClick={() => handleMove(idx, 1)}
                aria-label="Move down"
                className="p-2 rounded border border-slate-200 disabled:opacity-40 cursor-pointer"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={sectionLocked}
                onClick={() => toggleEnabled(svc)}
                className="px-3 py-1.5 rounded border border-slate-200 text-xs font-medium cursor-pointer"
              >
                {svc.is_enabled ? 'Hide' : 'Show'}
              </button>
              <button
                type="button"
                disabled={sectionLocked}
                onClick={() => openEdit(svc)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-slate-200 text-xs font-medium cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                disabled={sectionLocked}
                onClick={() => handleDelete(svc)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-red-200 text-xs font-medium text-red-700 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 5. CONTACT SETUP TAB (STATIC MAILTO COMPATIBLE)
// ============================================================================
function ContactSetupTab({
  contactSection,
  settings,
  onSaveContact,
  onNotify,
}: {
  contactSection: WebsiteSection | null;
  settings: WebsiteSettings;
  onSaveContact: (
    settingsPatch: Partial<WebsiteSettings>,
    contactContentPatch: Partial<ContactSectionContent>
  ) => void;
  onNotify: (msg: string, err?: boolean) => void;
}) {
  const c = (contactSection?.content || {}) as ContactSectionContent;
  const [email, setEmail] = useState(settings.contact_email || 'rexoratech.dl@gmail.com');
  const [phone, setPhone] = useState(settings.contact_phone || '');
  const [locationText, setLocationText] = useState(settings.location_text || '');
  const [heading, setHeading] = useState(c.heading || '');
  const [description, setDescription] = useState(c.description || '');
  const [responseExpectation, setResponseExpectation] = useState(c.responseExpectation || '');
  const [formEnabled, setFormEnabled] = useState(c.formEnabled !== false);

  useEffect(() => {
    setEmail(settings.contact_email);
    setPhone(settings.contact_phone);
    setLocationText(settings.location_text);
    const content = (contactSection?.content || {}) as ContactSectionContent;
    setHeading(content.heading || '');
    setDescription(content.description || '');
    setResponseExpectation(content.responseExpectation || '');
    setFormEnabled(content.formEnabled !== false);
  }, [settings, contactSection]);

  function saveContact(e: FormEvent) {
    e.preventDefault();
    if (contactSection?.is_locked) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      onNotify('Please enter a valid contact email address.', true);
      return;
    }
    onSaveContact(
      {
        contact_email: email.trim(),
        contact_phone: phone.trim(),
        location_text: locationText.trim(),
      },
      {
        heading: heading.trim(),
        description: description.trim(),
        responseExpectation: responseExpectation.trim(),
        formEnabled,
      }
    );
    onNotify('Contact details updated in local session. Export JSON when ready to publish.');
  }

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 text-xs text-blue-950 space-y-1.5">
        <p className="font-semibold">Static Contact Delivery (GitHub Pages)</p>
        <p className="text-blue-900 leading-relaxed">
          GitHub Pages hosts static files only and cannot run a backend server or database inbox. Visitor enquiries from the Contact Us section validate inputs and open the visitor&apos;s email application addressed directly to{' '}
          <strong>{email || 'rexoratech.dl@gmail.com'}</strong> with a pre-filled subject and message.
        </p>
      </div>

      <form
        onSubmit={saveContact}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Contact Section &amp; Recipient Details</h2>
            {contactSection?.is_locked ? (
              <p className="text-xs text-amber-700 mt-0.5">Contact section is locked in Overview.</p>
            ) : null}
          </div>
          <button
            type="submit"
            disabled={contactSection?.is_locked}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-blue-800 disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Apply Contact Changes</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Recipient Email (mailto:)
            </label>
            <input
              type="email"
              required
              disabled={contactSection?.is_locked}
              placeholder="rexoratech.dl@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Phone (optional)
            </label>
            <input
              disabled={contactSection?.is_locked}
              placeholder="Leave blank to keep hidden"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Office / Location (optional)
            </label>
            <input
              disabled={contactSection?.is_locked}
              placeholder="City, Country"
              value={locationText}
              onChange={(e) => setLocationText(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Section Heading</label>
            <input
              disabled={contactSection?.is_locked}
              value={heading}
              onChange={(e) => setHeading(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Helper Note Below Form
            </label>
            <input
              disabled={contactSection?.is_locked}
              value={responseExpectation}
              onChange={(e) => setResponseExpectation(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Section Description</label>
          <textarea
            rows={2}
            disabled={contactSection?.is_locked}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
          <input
            type="checkbox"
            disabled={contactSection?.is_locked}
            checked={formEnabled}
            onChange={(e) => setFormEnabled(e.target.checked)}
          />
          <span>Enable Public Contact Composer Form (mailto:)</span>
        </label>
      </form>
    </div>
  );
}

// ============================================================================
// 6. SETTINGS & JSON IMPORT / EXPORT + BACKUP SNAPSHOTS
// ============================================================================
function SettingsAndJsonTab({
  bundle,
  publishedBundle,
  settings,
  mediaList,
  onMediaAdded,
  onUpdateSettings,
  onReplaceBundle,
  onNotify,
}: {
  bundle: RexoraBackupBundle;
  publishedBundle: RexoraBackupBundle | null;
  settings: WebsiteSettings;
  mediaList: UploadedMediaItem[];
  onMediaAdded: (m: UploadedMediaItem) => void;
  onUpdateSettings: (next: WebsiteSettings) => void;
  onReplaceBundle: (next: RexoraBackupBundle) => void;
  onNotify: (msg: string, err?: boolean) => void;
}) {
  const [form, setForm] = useState<WebsiteSettings>(settings);

  // JSON Import + Validation + Snapshots
  const [parsedRawImport, setParsedRawImport] = useState<unknown>(null);
  const [validation, setValidation] = useState<BundleValidationResult | null>(null);
  const [importError, setImportError] = useState('');
  const [snapshots, setSnapshots] = useState<LocalBackupSnapshot[]>(() => listBackupSnapshots());

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  function saveSettings(e: FormEvent) {
    e.preventDefault();
    onUpdateSettings({
      ...form,
      website_url: sanitizeSafeUrl(form.website_url) || 'https://www.rexoratech.in/',
      logo_url: sanitizeSafeUrl(form.logo_url),
      favicon_url: sanitizeSafeUrl(form.favicon_url),
      og_image_url: sanitizeSafeUrl(form.og_image_url),
    });
    onNotify('Settings applied in local session. Export JSON when ready to publish.');
  }

  function downloadBundleJson(targetBundle: RexoraBackupBundle, filename: string) {
    const exported = prepareBundleForExport(targetBundle);
    const check = validateBackupBundle(exported);
    if (!check.valid) {
      onNotify(`Export validation failed: ${check.errors.join(' ')}`, true);
      return;
    }

    const jsonText = JSON.stringify(exported, null, 2);
    const blob = new Blob([jsonText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    if (check.warnings.length > 0) {
      onNotify(`Exported ${filename}. Note: ${check.warnings[0]}`);
    } else {
      onNotify(
        `Exported ${filename}. Replace public/data/site-content.json in GitHub and push to main to publish.`
      );
    }
  }

  function handleExportSiteContent() {
    downloadBundleJson(bundle, 'site-content.json');
  }

  function handleExportBackupSnapshot() {
    const nextSnaps = saveBackupSnapshot(bundle, 'Manual local restore point');
    setSnapshots(nextSnaps);
    downloadBundleJson(bundle, `rexoratech-backup-${bundle.backupId || 'manual'}.json`);
  }

  async function handleSelectJson(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    setParsedRawImport(null);
    setValidation(null);
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const res = validateBackupBundle(json);
      if (!res.valid) {
        setImportError(res.errors.join(' '));
      } else {
        setParsedRawImport(json);
        setValidation(res);
      }
    } catch {
      setImportError('Invalid JSON syntax. Please check the file and try again.');
    } finally {
      e.target.value = '';
    }
  }

  function confirmImport() {
    if (!parsedRawImport) return;
    // Save automatic backup snapshot before replacing current editing data
    const nextSnaps = saveBackupSnapshot(bundle, 'Auto-backup before JSON import');
    setSnapshots(nextSnaps);

    const normalized = normalizeBackupBundle(parsedRawImport, publishedBundle || bundle);
    onReplaceBundle(normalized);
    onNotify('JSON configuration imported into local session (previous state backed up below).');
    setParsedRawImport(null);
    setValidation(null);
  }

  function handleRestoreSnapshot(snap: LocalBackupSnapshot) {
    const nextSnaps = saveBackupSnapshot(bundle, `Auto-backup before restoring ${snap.snapshotId}`);
    setSnapshots(nextSnaps);
    const normalized = normalizeBackupBundle(snap.bundle, publishedBundle || bundle);
    onReplaceBundle(normalized);
    onNotify(`Restored backup ${snap.snapshotId} into local editing session.`);
  }

  function handleDeleteSnapshot(snapshotId: string) {
    setSnapshots(deleteBackupSnapshot(snapshotId));
  }

  return (
    <div className="space-y-8">
      {/* General Settings */}
      <form
        onSubmit={saveSettings}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Website Settings &amp; SEO</h2>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-blue-800 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Apply Settings</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Brand Name</label>
            <input
              placeholder="RexoraTech"
              value={form.site_name}
              onChange={(e) => setForm((p) => ({ ...p, site_name: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Full Company Name</label>
            <input
              placeholder="Rexora Technologies"
              value={form.full_name}
              onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Website URL</label>
            <input
              placeholder="https://www.rexoratech.in/"
              value={form.website_url}
              onChange={(e) => setForm((p) => ({ ...p, website_url: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div className="flex items-center gap-4 pt-5">
            <label className="text-xs font-medium text-slate-700">Primary Color</label>
            <input
              type="color"
              value={form.primary_color}
              onChange={(e) => setForm((p) => ({ ...p, primary_color: e.target.value }))}
              className="h-9 w-16 border border-slate-200 rounded p-0.5 cursor-pointer"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">SEO Title</label>
          <input
            placeholder="SEO Title"
            value={form.seo_title}
            onChange={(e) => setForm((p) => ({ ...p, seo_title: e.target.value }))}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">SEO Description</label>
          <textarea
            rows={2}
            placeholder="SEO Description"
            value={form.seo_description}
            onChange={(e) => setForm((p) => ({ ...p, seo_description: e.target.value }))}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Footer Text</label>
          <input
            placeholder="Footer summary text"
            value={form.footer_text}
            onChange={(e) => setForm((p) => ({ ...p, footer_text: e.target.value }))}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>

        <MediaField
          label="Logo (optional)"
          value={form.logo_url}
          onChange={(url) => setForm((p) => ({ ...p, logo_url: url }))}
          mediaList={mediaList}
          onAddedMedia={onMediaAdded}
        />

        <div className="pt-2 border-t border-slate-200 space-y-2">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.announcement_enabled}
              onChange={(e) => setForm((p) => ({ ...p, announcement_enabled: e.target.checked }))}
            />
            <span>Show Announcement Banner</span>
          </label>
          <input
            placeholder="Announcement banner message..."
            value={form.announcement_text}
            onChange={(e) => setForm((p) => ({ ...p, announcement_text: e.target.value }))}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>
      </form>

      {/* JSON Import / Export */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <FileJson className="w-4 h-4 text-slate-700" />
          <h2 className="text-base font-bold text-slate-900">JSON Import / Export &amp; Publishing</h2>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Export <code className="font-mono text-slate-900">site-content.json</code>, replace{' '}
          <code className="font-mono text-slate-900">public/data/site-content.json</code> in your GitHub repository, and push to{' '}
          <code className="font-mono text-slate-900">main</code> so GitHub Actions deploys your updates live.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportSiteContent}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download site-content.json</span>
          </button>

          <button
            type="button"
            onClick={handleExportBackupSnapshot}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium border border-slate-300 text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            <History className="w-3.5 h-3.5" />
            <span>Save &amp; Download Timestamped Backup</span>
          </button>

          <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium border border-slate-300 text-slate-800 hover:bg-slate-50 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON File</span>
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleSelectJson}
              className="hidden"
            />
          </label>
        </div>

        {importError ? (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
            {importError}
          </div>
        ) : null}

        {parsedRawImport && validation?.summary ? (
          <div className="p-4 rounded-lg bg-blue-50 border border-blue-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-blue-950">
                <p className="font-semibold">
                  Ready to import {validation.summary.backupId} (v{validation.summary.version})
                </p>
                <p className="mt-0.5">
                  {validation.summary.sections} sections · {validation.summary.projects} projects ·{' '}
                  {validation.summary.services} services · {validation.summary.media} embedded media
                </p>
                <p className="mt-1 text-blue-800">
                  Your current editing state will be automatically saved to Local Backup History before replacing.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setParsedRawImport(null);
                    setValidation(null);
                  }}
                  className="px-3 py-1.5 rounded bg-white border border-slate-200 text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmImport}
                  className="px-3 py-1.5 rounded bg-blue-800 text-white text-xs font-semibold cursor-pointer"
                >
                  Confirm Import
                </button>
              </div>
            </div>
            {validation.warnings.length > 0 ? (
              <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded p-2.5">
                {validation.warnings.join(' ')}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Local Backup History */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-slate-700" />
          <h2 className="text-base font-bold text-slate-900">
            Previous JSON Backups ({snapshots.length})
          </h2>
        </div>
        <p className="text-xs text-slate-500">
          Restore points saved in your browser before imports or when saving manual backups.
        </p>

        {snapshots.length === 0 ? (
          <p className="text-xs text-slate-500 py-2">
            No local restore points saved yet. A backup is saved automatically before every JSON import.
          </p>
        ) : (
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
            {snapshots.map((snap) => (
              <div
                key={snap.snapshotId}
                className="p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-slate-900">
                    {snap.snapshotId} · {snap.reason}
                  </p>
                  <p className="text-slate-500 mt-0.5">
                    {new Date(snap.savedAt).toLocaleString()} · {snap.bundle.data.projects.length} projects ·{' '}
                    {snap.bundle.data.services.length} services
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleRestoreSnapshot(snap)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-blue-200 bg-blue-50 text-blue-800 font-medium cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Restore</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadBundleJson(snap.bundle, `rexoratech-${snap.snapshotId}.json`)
                    }
                    className="px-2.5 py-1.5 rounded border border-slate-200 text-slate-700 cursor-pointer"
                  >
                    Download
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSnapshot(snap.snapshotId)}
                    className="px-2.5 py-1.5 rounded border border-red-200 text-red-700 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
