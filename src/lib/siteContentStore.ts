import type {
  LocalBackupSnapshot,
  ProjectItem,
  PublicSitePayload,
  RexoraBackupBundle,
  SectionKey,
  ServiceItem,
  UploadedMediaItem,
  WebsiteSection,
  WebsiteSettings,
} from '../types.ts';

const SNAPSHOTS_STORAGE_KEY = 'rexoratech_backup_snapshots_v1';
const MAX_SNAPSHOTS = 5;

export const BUNDLED_REPOSITORY_IMAGES = [
  { label: 'Hero Workspace Visual', path: '/images/hero_rexora_workspace.jpg' },
  { label: 'About Systems Visual', path: '/images/about_rexora_systems.jpg' },
  { label: 'Brand Social / OG Image', path: '/images/og_rexora_brand.jpg' },
] as const;

const SECTION_KEYS: SectionKey[] = ['home', 'projects', 'services', 'about', 'contact'];

export function createUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function sanitizeSafeUrl(raw: unknown, allowHash = false): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (allowHash && trimmed.startsWith('#')) return trimmed;
  if (trimmed.startsWith('data:image/')) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) return trimmed;
  if (/^images\/[a-zA-Z0-9._/-]+$/.test(trimmed)) {
    return `/${trimmed}`;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function resolveStaticAssetUrl(raw?: string): string {
  if (!raw) return '';
  const safe = sanitizeSafeUrl(raw, false);
  if (!safe) return '';
  if (safe.startsWith('http://') || safe.startsWith('https://') || safe.startsWith('data:image/')) {
    return safe;
  }
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanRel = safe.replace(/^\/+/, '');
  return `${normalizedBase}${cleanRel}`;
}

export function createFallbackBundle(): RexoraBackupBundle {
  const ts = nowIso();
  return {
    schema: 'rexoratech-backup',
    version: '1.0.0',
    backupId: 'RXB-DEFAULT',
    exportedAt: ts,
    metadata: {
      siteName: 'RexoraTech',
      fullName: 'Rexora Technologies',
    },
    data: {
      settings: {
        site_name: 'RexoraTech',
        full_name: 'Rexora Technologies',
        website_url: 'https://www.rexoratech.in/',
        logo_url: '',
        favicon_url: '',
        primary_color: '#1E40AF',
        accent_color: '#0F172A',
        contact_email: 'rexoratech.dl@gmail.com',
        contact_phone: '',
        location_text: '',
        social_links: [],
        footer_text:
          'Rexora Technologies — Digital presence, workflow automation, and reliable business systems.',
        seo_title: 'RexoraTech | Transforming Businesses Through Technology & Automation',
        seo_description:
          'RexoraTech (Rexora Technologies) helps businesses establish their digital presence, automate operations, improve productivity, and manage business processes efficiently.',
        seo_keywords:
          'RexoraTech, Rexora Technologies, Business Automation, Web Development, Google Apps Script, Excel Automation, AI Integration, Bookkeeping',
        og_image_url: '/images/og_rexora_brand.jpg',
        announcement_text: '',
        announcement_enabled: false,
        updated_at: ts,
      },
      sections: [
        {
          section_key: 'home',
          title: 'Home',
          subtitle: 'Technology & Business Automation',
          description:
            'We help businesses grow smarter with modern websites, digital solutions, business automation, and intelligent technology.',
          is_enabled: true,
          is_published: true,
          is_locked: false,
          display_order: 1,
          updated_at: ts,
          content: {
            headline: 'Transforming Businesses Through Technology & Automation.',
            subheading: 'Rexora Technologies · Digital Systems & Process Automation',
            description:
              'We help businesses grow smarter with modern websites, digital solutions, business automation, and intelligent technology.',
            primaryCtaText: 'Explore Our Services',
            primaryCtaLink: '#services',
            secondaryCtaText: 'Contact Us',
            secondaryCtaLink: '#contact',
            heroImageUrl: '/images/hero_rexora_workspace.jpg',
            backgroundImageUrl: '',
          },
        },
        {
          section_key: 'projects',
          title: 'Projects Delivered',
          subtitle: 'Portfolio & Implementations',
          description:
            'Web platforms, workflow automation pipelines, and operational tooling built and delivered for real business workflows.',
          is_enabled: true,
          is_published: true,
          is_locked: false,
          display_order: 2,
          updated_at: ts,
          content: {
            heading: 'Projects Delivered',
            subheading: 'Verified implementations managed directly by RexoraTech.',
          },
        },
        {
          section_key: 'services',
          title: 'Services',
          subtitle: 'Capabilities & Solutions',
          description:
            'End-to-end digital presence, marketing execution, spreadsheet automation, AI workflows, and business compliance support.',
          is_enabled: true,
          is_published: true,
          is_locked: false,
          display_order: 3,
          updated_at: ts,
          content: {
            heading: 'Services Built for Operational Clarity',
            subheading: 'Practical technology, automation, and compliance under one roof.',
          },
        },
        {
          section_key: 'about',
          title: 'About Us',
          subtitle: 'Rexora Technologies',
          description:
            'RexoraTech is a technology and business automation company that helps businesses establish their digital presence, automate operations, improve productivity, and manage their business processes more efficiently.',
          is_enabled: true,
          is_published: true,
          is_locked: false,
          display_order: 4,
          updated_at: ts,
          content: {
            heading: 'Engineering Dependable Systems for Everyday Operations',
            companyDescription:
              'RexoraTech (Rexora Technologies) partners with businesses to establish a credible digital presence, eliminate repetitive manual work through structured automation, and keep financial and regulatory processes organized.',
            vision:
              'To make modern web technology and practical business automation straightforward, dependable, and accessible for growing organizations.',
            mission:
              'Deliver clean digital platforms, tailored spreadsheet and script automation, and reliable operational support that save time and reduce errors.',
            approach:
              'Every engagement starts by mapping how your team actually works—identifying manual handoffs, reporting bottlenecks, and customer touchpoints before building sustainable solutions.',
            whyChoose: [
              'Process-first engineering focused on measurable time savings',
              'Unified support spanning web development, automation, AI, and compliance',
              'Maintainable tools built on platforms your team already uses',
              'Clear communication and direct accountability from kickoff to handover',
            ],
            expertise: [
              'Custom Websites & Web Applications',
              'Excel, Google Sheets & Apps Script Automation',
              'AI Integration & Business Process Workflows',
              'Digital Marketing & Brand Design Assets',
              'Accounting, Bookkeeping & Filing Assistance',
            ],
            imageUrl: '/images/about_rexora_systems.jpg',
            highlightCards: [
              {
                title: 'Digital Presence',
                description:
                  'Responsive websites, structured brand collateral, and targeted digital campaigns built to convert.',
              },
              {
                title: 'Workflow Automation',
                description:
                  'Custom Excel macros, Google Sheets pipelines, Apps Script integrations, and AI-assisted workflows.',
              },
              {
                title: 'Business Operations',
                description:
                  'Structured bookkeeping, GST/TDS/ITR filing assistance, and business registration support.',
              },
            ],
          },
        },
        {
          section_key: 'contact',
          title: 'Contact Us',
          subtitle: 'Start a Conversation',
          description:
            'Tell us about your project, automation requirement, or service enquiry. Our team responds directly via email.',
          is_enabled: true,
          is_published: true,
          is_locked: false,
          display_order: 5,
          updated_at: ts,
          content: {
            heading: 'Discuss Your Project or Automation Goal',
            description:
              'Complete the details below and submit your enquiry directly. Our team receives your query by email and responds promptly.',
            formEnabled: true,
            responseExpectation:
              'Submits directly to our team — we typically respond within 1 business day.',
            web3formsAccessKey: '8cc8caeb-1545-4405-947e-2208131eec87',
          },
        },
      ],
      projects: [],
      services: [],
      media: [],
    },
  };
}

export function normalizeBackupBundle(
  input: unknown,
  fallbackBase?: RexoraBackupBundle
): RexoraBackupBundle {
  const base = fallbackBase || createFallbackBundle();
  if (!input || typeof input !== 'object') return base;
  const raw = input as Partial<RexoraBackupBundle>;
  const rawData = (raw.data || {}) as Partial<RexoraBackupBundle['data']>;

  const mergedSettings: WebsiteSettings = {
    ...base.data.settings,
    ...(rawData.settings && typeof rawData.settings === 'object' ? rawData.settings : {}),
    social_links: Array.isArray(rawData.settings?.social_links)
      ? rawData.settings.social_links
          .filter((l) => l && typeof l.platform === 'string' && typeof l.url === 'string')
          .map((l) => ({
            platform: l.platform.trim(),
            url: sanitizeSafeUrl(l.url),
          }))
          .filter((l) => l.platform && l.url)
      : base.data.settings.social_links,
    announcement_enabled:
      typeof rawData.settings?.announcement_enabled === 'boolean'
        ? rawData.settings.announcement_enabled
        : base.data.settings.announcement_enabled,
    updated_at: rawData.settings?.updated_at || base.data.settings.updated_at,
  };

  const incomingSections = Array.isArray(rawData.sections) ? rawData.sections : [];
  const mergedSections: WebsiteSection[] = base.data.sections.map((defaultSec) => {
    const found = incomingSections.find((s) => s?.section_key === defaultSec.section_key);
    if (!found) return defaultSec;
    return {
      ...defaultSec,
      ...found,
      section_key: defaultSec.section_key,
      is_enabled: typeof found.is_enabled === 'boolean' ? found.is_enabled : defaultSec.is_enabled,
      is_published:
        typeof found.is_published === 'boolean' ? found.is_published : defaultSec.is_published,
      is_locked: typeof found.is_locked === 'boolean' ? found.is_locked : false,
      display_order:
        typeof found.display_order === 'number' ? found.display_order : defaultSec.display_order,
      content:
        found.content && typeof found.content === 'object'
          ? { ...(defaultSec.content as Record<string, unknown>), ...(found.content as Record<string, unknown>) }
          : defaultSec.content,
    };
  });
  mergedSections.sort((a, b) => a.display_order - b.display_order);

  const normalizedProjects: ProjectItem[] = Array.isArray(rawData.projects)
    ? rawData.projects.map((p, idx) => ({
        id: String(p.id || createUuid()),
        title: String(p.title || 'Untitled Project'),
        category: String(p.category || 'General'),
        short_description: String(p.short_description || ''),
        full_description: String(p.full_description || ''),
        technologies: Array.isArray(p.technologies) ? p.technologies.map(String).filter(Boolean) : [],
        project_url: sanitizeSafeUrl(p.project_url),
        image_url: sanitizeSafeUrl(p.image_url),
        status: String(p.status || 'Completed'),
        is_featured: Boolean(p.is_featured),
        is_published: p.is_published !== false,
        display_order: typeof p.display_order === 'number' ? p.display_order : idx + 1,
        created_at: String(p.created_at || nowIso()),
        updated_at: String(p.updated_at || nowIso()),
      }))
    : base.data.projects;

  const normalizedServices: ServiceItem[] = Array.isArray(rawData.services)
    ? rawData.services.map((svc, idx) => ({
        id: String(svc.id || createUuid()),
        title: String(svc.title || 'Untitled Service'),
        description: String(svc.description || ''),
        icon_name: String(svc.icon_name || 'Layers'),
        image_url: sanitizeSafeUrl(svc.image_url),
        features: Array.isArray(svc.features) ? svc.features.map(String).filter(Boolean) : [],
        starting_price: String(svc.starting_price || ''),
        cta_text: String(svc.cta_text || 'Enquire About Service'),
        is_enabled: svc.is_enabled !== false,
        is_featured: Boolean(svc.is_featured),
        display_order: typeof svc.display_order === 'number' ? svc.display_order : idx + 1,
        created_at: String(svc.created_at || nowIso()),
        updated_at: String(svc.updated_at || nowIso()),
      }))
    : base.data.services;

  const normalizedMedia: UploadedMediaItem[] = Array.isArray(rawData.media)
    ? rawData.media
        .filter((m) => m && typeof m.url === 'string' && typeof m.filename === 'string')
        .map((m) => ({
          id: String(m.id || createUuid()),
          filename: String(m.filename),
          mime_type: String(m.mime_type || 'image/png'),
          size_bytes: Number(m.size_bytes || 0),
          alt_text: String(m.alt_text || ''),
          url: sanitizeSafeUrl(m.url),
          created_at: String(m.created_at || nowIso()),
        }))
        .filter((m) => Boolean(m.url))
    : [];

  return {
    schema: 'rexoratech-backup',
    version: String(raw.version || '1.0.0'),
    backupId: String(raw.backupId || `RXB-${createUuid().slice(0, 8).toUpperCase()}`),
    exportedAt: String(raw.exportedAt || nowIso()),
    metadata: {
      siteName: String(raw.metadata?.siteName || mergedSettings.site_name || 'RexoraTech'),
      fullName: String(
        raw.metadata?.fullName || mergedSettings.full_name || 'Rexora Technologies'
      ),
    },
    data: {
      settings: mergedSettings,
      sections: mergedSections,
      projects: normalizedProjects,
      services: normalizedServices,
      media: normalizedMedia,
    },
  };
}

export async function fetchPublishedSiteBundle(): Promise<RexoraBackupBundle> {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const url = `${normalizedBase}data/site-content.json`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Unable to load static site content (${res.status}).`);
  }
  const json = await res.json();
  return normalizeBackupBundle(json);
}

export function buildPublicPayload(bundle: RexoraBackupBundle): PublicSitePayload {
  const sections = [...bundle.data.sections]
    .filter((sec) => sec.is_enabled && sec.is_published)
    .sort((a, b) => a.display_order - b.display_order);

  const enabledKeys = new Set(sections.map((s) => s.section_key));

  const projects = enabledKeys.has('projects')
    ? [...bundle.data.projects]
        .filter((p) => p.is_published)
        .sort((a, b) => {
          if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
          return a.display_order - b.display_order;
        })
    : [];

  const services = enabledKeys.has('services')
    ? [...bundle.data.services]
        .filter((svc) => svc.is_enabled)
        .sort((a, b) => a.display_order - b.display_order)
    : [];

  return {
    settings: bundle.data.settings,
    sections,
    projects,
    services,
  };
}

export interface BundleValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  summary: {
    sections: number;
    projects: number;
    services: number;
    hasSettings: boolean;
    media: number;
    version: string;
    backupId: string;
    exportedAt: string;
  } | null;
}

export function validateBackupBundle(input: unknown): BundleValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return {
      valid: false,
      errors: ['Root JSON payload must be an object.'],
      warnings: [],
      summary: null,
    };
  }

  const obj = input as Record<string, unknown>;
  if (obj.schema !== 'rexoratech-backup') {
    errors.push('Invalid schema identifier (expected "rexoratech-backup").');
  }
  if (!obj.data || typeof obj.data !== 'object' || Array.isArray(obj.data)) {
    errors.push('Missing required "data" object.');
    return { valid: false, errors, warnings, summary: null };
  }

  const data = obj.data as Record<string, unknown>;

  if (!data.settings || typeof data.settings !== 'object' || Array.isArray(data.settings)) {
    errors.push('Missing required "data.settings" object.');
  } else {
    const settingsObj = data.settings as Record<string, unknown>;
    if (typeof settingsObj.site_name !== 'string' || !settingsObj.site_name.trim()) {
      errors.push('"data.settings.site_name" is required.');
    }
    if (typeof settingsObj.contact_email !== 'string' || !settingsObj.contact_email.trim()) {
      errors.push('"data.settings.contact_email" is required.');
    }
  }

  if (!Array.isArray(data.sections) || data.sections.length === 0) {
    errors.push('"data.sections" must be a non-empty array.');
  } else {
    const seenKeys = new Set<string>();
    for (const sec of data.sections) {
      const sObj = sec as Record<string, unknown>;
      const key = String(sObj?.section_key || '');
      if (!SECTION_KEYS.includes(key as SectionKey)) {
        errors.push(`Unknown section_key "${key || 'empty'}" in "data.sections".`);
        break;
      }
      seenKeys.add(key);
    }
    for (const reqKey of SECTION_KEYS) {
      if (!seenKeys.has(reqKey)) {
        warnings.push(`Optional fallback will be used for missing section "${reqKey}".`);
      }
    }
  }

  if (data.projects !== undefined && !Array.isArray(data.projects)) {
    errors.push('"data.projects" must be an array.');
  } else if (Array.isArray(data.projects)) {
    for (const p of data.projects) {
      const pObj = p as Record<string, unknown>;
      if (!pObj || typeof pObj.title !== 'string' || !pObj.title.trim()) {
        errors.push('Every project must include a valid "title".');
        break;
      }
    }
  }

  if (data.services !== undefined && !Array.isArray(data.services)) {
    errors.push('"data.services" must be an array.');
  } else if (Array.isArray(data.services)) {
    for (const svc of data.services) {
      const sObj = svc as Record<string, unknown>;
      if (!sObj || typeof sObj.title !== 'string' || !sObj.title.trim()) {
        errors.push('Every service must include a valid "title".');
        break;
      }
    }
  }

  const approxBytes = JSON.stringify(obj).length;
  if (approxBytes > 1.5 * 1024 * 1024) {
    warnings.push(
      `Large JSON file (${Math.round(approxBytes / 1024)} KB). Consider storing large images under public/images/ in GitHub instead of Base64.`
    );
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    summary: {
      sections: Array.isArray(data.sections) ? data.sections.length : 0,
      projects: Array.isArray(data.projects) ? data.projects.length : 0,
      services: Array.isArray(data.services) ? data.services.length : 0,
      hasSettings: Boolean(data.settings && typeof data.settings === 'object'),
      media: Array.isArray(data.media) ? data.media.length : 0,
      version: String(obj.version || '1.0.0'),
      backupId: String(obj.backupId || 'Backup'),
      exportedAt: String(obj.exportedAt || ''),
    },
  };
}

export function prepareBundleForExport(bundle: RexoraBackupBundle): RexoraBackupBundle {
  const ts = nowIso();
  const nextId = `RXB-${createUuid().slice(0, 8).toUpperCase()}`;
  return {
    ...bundle,
    schema: 'rexoratech-backup',
    version: bundle.version || '1.0.0',
    backupId: nextId,
    exportedAt: ts,
    metadata: {
      siteName: bundle.data.settings.site_name || 'RexoraTech',
      fullName: bundle.data.settings.full_name || 'Rexora Technologies',
    },
    data: {
      ...bundle.data,
      settings: {
        ...bundle.data.settings,
        updated_at: ts,
      },
      sections: [...bundle.data.sections].sort((a, b) => a.display_order - b.display_order),
      projects: [...bundle.data.projects].sort((a, b) => a.display_order - b.display_order),
      services: [...bundle.data.services].sort((a, b) => a.display_order - b.display_order),
      media: bundle.data.media || [],
    },
  };
}

export function listBackupSnapshots(): LocalBackupSnapshot[] {
  try {
    const raw = window.localStorage.getItem(SNAPSHOTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) => item && typeof item.snapshotId === 'string' && item.bundle?.schema === 'rexoratech-backup'
    );
  } catch {
    return [];
  }
}

export function saveBackupSnapshot(
  bundle: RexoraBackupBundle,
  reason: string
): LocalBackupSnapshot[] {
  const snapshot: LocalBackupSnapshot = {
    snapshotId: `SNAP-${createUuid().slice(0, 6).toUpperCase()}`,
    savedAt: nowIso(),
    reason,
    bundle,
  };
  const next = [snapshot, ...listBackupSnapshots()].slice(0, MAX_SNAPSHOTS);
  try {
    window.localStorage.setItem(SNAPSHOTS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // If localStorage quota is exceeded (e.g. large base64 images), trim older entries and retry once
    try {
      window.localStorage.setItem(SNAPSHOTS_STORAGE_KEY, JSON.stringify([snapshot]));
      return [snapshot];
    } catch {
      return listBackupSnapshots();
    }
  }
  return next;
}

export function deleteBackupSnapshot(snapshotId: string): LocalBackupSnapshot[] {
  const next = listBackupSnapshots().filter((s) => s.snapshotId !== snapshotId);
  try {
    window.localStorage.setItem(SNAPSHOTS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage write errors
  }
  return next;
}
