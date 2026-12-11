import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  FolderKanban,
  Layers,
  Lock,
  Mail,
  MapPin,
  Menu,
  Phone,
  Search,
  Send,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { resolveStaticAssetUrl } from '../lib/siteContentStore.ts';
import type {
  AboutSectionContent,
  ContactSectionContent,
  HomeSectionContent,
  ProjectItem,
  PublicSitePayload,
  SectionKey,
  ServiceItem,
} from '../types.ts';
import { ServiceIcon } from './ServiceIcon.tsx';

const COLOR_SWATCHES = [
  { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100', bar: 'bg-blue-600' },
  { bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-100', bar: 'bg-indigo-600' },
  { bg: 'bg-teal-50', text: 'text-teal-600', border: 'border-teal-100', bar: 'bg-teal-600' },
  { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-100', bar: 'bg-amber-500' },
  { bg: 'bg-rose-50', text: 'text-rose-600', border: 'border-rose-100', bar: 'bg-rose-600' },
  { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100', bar: 'bg-emerald-600' },
];

function getSwatch(index: number) {
  return COLOR_SWATCHES[index % COLOR_SWATCHES.length];
}

function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = resolveStaticAssetUrl(src);

  useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

  if (!resolvedSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-slate-200 p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Layers className="w-8 h-8 text-blue-400 mb-2" />
        {fallbackTitle ? (
          <span className="text-xs font-medium text-slate-200 text-center line-clamp-2">
            {fallbackTitle}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

// ============================================================================
// STACKED IMAGE WHEEL FOR PROJECTS DELIVERED
// ============================================================================
function ProjectImageWheel({
  projects,
  primaryColor,
  onSelectProject,
}: {
  projects: ProjectItem[];
  primaryColor: string;
  onSelectProject: (p: ProjectItem) => void;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (activeIndex >= projects.length) {
      setActiveIndex(0);
    }
  }, [projects.length, activeIndex]);

  const count = projects.length;
  if (count === 0) return null;

  function step(delta: number) {
    setActiveIndex((prev) => (prev + delta + count) % count);
  }

  function getCircularOffset(index: number): number {
    let diff = index - activeIndex;
    if (count > 2) {
      if (diff > count / 2) diff -= count;
      if (diff < -count / 2) diff += count;
    }
    return diff;
  }

  const activeProject = projects[activeIndex];

  return (
    <div className="space-y-8">
      {/* 3D Stacked Image Wheel Stage */}
      <div
        className="relative h-[410px] sm:h-[450px] flex items-center justify-center select-none overflow-hidden py-4"
        style={{ perspective: '1200px' }}
      >
        {projects.map((project, idx) => {
          const offset = getCircularOffset(idx);
          const absOffset = Math.abs(offset);
          const isVisible = count <= 3 || absOffset <= 2;
          if (!isVisible) return null;

          const isCenter = offset === 0;
          const translateX = offset * 175;
          const translateY = absOffset * 10;
          const scale = isCenter ? 1 : absOffset === 1 ? 0.86 : 0.74;
          const rotateY = offset * -14;
          const zIndex = 30 - absOffset * 10;
          const opacity = isCenter ? 1 : absOffset === 1 ? 0.88 : 0.55;
          const swatch = getSwatch(idx);

          return (
            <div
              key={project.id}
              onClick={() => {
                if (isCenter) {
                  onSelectProject(project);
                } else {
                  setActiveIndex(idx);
                }
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (isCenter) onSelectProject(project);
                  else setActiveIndex(idx);
                }
              }}
              aria-label={
                isCenter
                  ? `Open project details for ${project.title}`
                  : `Focus project ${project.title}`
              }
              style={{
                transform: `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale}) rotateY(${rotateY}deg)`,
                zIndex,
                opacity,
                transition:
                  'transform 380ms cubic-bezier(0.16, 1, 0.3, 1), opacity 280ms ease',
              }}
              className={`absolute w-[290px] sm:w-[400px] md:w-[440px] bg-white rounded-2xl overflow-hidden cursor-pointer border ${
                isCenter
                  ? 'border-blue-300 shadow-2xl shadow-blue-950/15'
                  : 'border-slate-200 shadow-lg hover:opacity-95'
              }`}
            >
              <div className={`h-1.5 w-full ${swatch.bar}`} />
              <div className="aspect-[16/10] bg-slate-900 relative overflow-hidden">
                <ResilientImage
                  src={project.image_url}
                  alt={project.title}
                  fallbackTitle={project.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <p className="text-xs text-blue-200 font-medium">
                    {project.category} · {project.status}
                  </p>
                  <h3 className="text-base sm:text-lg font-bold leading-snug line-clamp-1 mt-0.5">
                    {project.title}
                  </h3>
                </div>
              </div>

              <div className="p-4 sm:p-5 bg-white">
                <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                  {project.short_description}
                </p>
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 truncate">
                    {project.technologies.length > 0
                      ? project.technologies.slice(0, 3).join(' · ')
                      : project.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 whitespace-nowrap shrink-0">
                    <span>{isCenter ? 'Inspect Project' : 'Bring to Front'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Wheel Controls & Active Project Summary Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="font-mono-tabular text-xs text-slate-500">
            Project {String(activeIndex + 1).padStart(2, '0')} of{' '}
            {String(count).padStart(2, '0')} · {activeProject.category}
          </p>
          <p className="text-sm sm:text-base font-bold text-slate-900 truncate mt-0.5">
            {activeProject.title}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous project"
              className="w-10 h-10 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next project"
              className="w-10 h-10 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onSelectProject(activeProject)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
            style={{ backgroundColor: primaryColor || '#1E40AF' }}
          >
            <span>Open Details</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Quick Wheel Selector Strip */}
      {count > 1 ? (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {projects.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                idx === activeIndex
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              {String(idx + 1).padStart(2, '0')}. {p.title}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

// ============================================================================
// MAIN PUBLIC WEBSITE
// ============================================================================
export default function PublicWebsite({
  siteData,
  loading,
  loadError,
  hasLocalEdits = false,
  onDiscardLocalEdits,
  initialSection = 'home',
  onSectionRouteChange,
  onNavigateAdmin,
}: {
  siteData: PublicSitePayload | null;
  loading: boolean;
  loadError: string;
  hasLocalEdits?: boolean;
  onDiscardLocalEdits?: () => void;
  initialSection?: SectionKey;
  onSectionRouteChange?: (section: SectionKey) => void;
  onNavigateAdmin: () => void;
}) {
  const [activeSection, setActiveSection] = useState<SectionKey>(initialSection);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Top Ribbon Hover Mega-Menu
  const [openMenuKey, setOpenMenuKey] = useState<SectionKey | null>(null);
  const closeMenuTimer = useRef<number | null>(null);

  // Projects state
  const [projectCategory, setProjectCategory] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  // Services state
  const [serviceFilter, setServiceFilter] = useState<'all' | 'featured'>('all');
  const [serviceQuery, setServiceQuery] = useState('');

  // Contact form state (static mailto compose)
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    service_interest: '',
    message: '',
  });
  const [enquiryMailtoUrl, setEnquiryMailtoUrl] = useState('');
  const [enquiryCopyText, setEnquiryCopyText] = useState('');
  const [enquiryCopied, setEnquiryCopied] = useState(false);
  const [enquirySuccess, setEnquirySuccess] = useState(false);
  const [submittingEnquiry, setSubmittingEnquiry] = useState(false);
  const [enquiryError, setEnquiryError] = useState('');

  useEffect(() => {
    setActiveSection(initialSection);
  }, [initialSection]);

  useEffect(() => {
    if (!siteData || siteData.sections.length === 0) return;
    const available = siteData.sections.some((s) => s.section_key === activeSection);
    if (!available) {
      setActiveSection(siteData.sections[0].section_key);
    }
  }, [siteData, activeSection]);

  useEffect(() => {
    if (!siteData) return;
    const { settings } = siteData;
    if (settings.seo_title) document.title = settings.seo_title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && settings.seo_description) {
      metaDesc.setAttribute('content', settings.seo_description);
    }
    document.documentElement.style.setProperty('--brand-primary', settings.primary_color || '#1E40AF');
    document.documentElement.style.setProperty('--brand-accent', settings.accent_color || '#0F172A');

    if (settings.favicon_url) {
      let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = resolveStaticAssetUrl(settings.favicon_url);
    }
  }, [siteData]);

  const projectCategories = useMemo(() => {
    if (!siteData) return ['All'];
    const cats = Array.from(new Set(siteData.projects.map((p) => p.category).filter(Boolean)));
    return ['All', ...cats];
  }, [siteData]);

  const filteredProjects = useMemo(() => {
    if (!siteData) return [];
    if (projectCategory === 'All') return siteData.projects;
    return siteData.projects.filter((p) => p.category === projectCategory);
  }, [siteData, projectCategory]);

  const filteredServices = useMemo(() => {
    if (!siteData) return [];
    const q = serviceQuery.trim().toLowerCase();
    return siteData.services.filter((s) => {
      if (serviceFilter === 'featured' && !s.is_featured) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.features.some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [siteData, serviceFilter, serviceQuery]);

  function openHoverMenu(key: SectionKey) {
    if (closeMenuTimer.current) {
      window.clearTimeout(closeMenuTimer.current);
      closeMenuTimer.current = null;
    }
    if (key === 'projects' || key === 'services' || key === 'about') {
      setOpenMenuKey(key);
    } else {
      setOpenMenuKey(null);
    }
  }

  function scheduleCloseMenu() {
    if (closeMenuTimer.current) window.clearTimeout(closeMenuTimer.current);
    closeMenuTimer.current = window.setTimeout(() => {
      setOpenMenuKey(null);
    }, 140);
  }

  function scrollToSection(key: string) {
    setMobileMenuOpen(false);
    setOpenMenuKey(null);
    const cleanKey = key.replace(/^#/, '').replace(/^\/+/, '').toLowerCase() as SectionKey;
    const matched = siteData?.sections.find((s) => s.section_key === cleanKey);
    if (matched) {
      setActiveSection(matched.section_key);
      onSectionRouteChange?.(matched.section_key);
      window.scrollTo({ top: 0 });
    }
  }

  function handleSelectServiceForEnquiry(service: ServiceItem) {
    setOpenMenuKey(null);
    setContactForm((prev) => ({
      ...prev,
      service_interest: service.title,
    }));
    scrollToSection('contact');
  }

  async function handleContactSubmit(e: FormEvent, web3formsKey?: string) {
    e.preventDefault();
    setEnquiryError('');
    setEnquiryMailtoUrl('');
    setEnquiryCopied(false);
    setEnquirySuccess(false);

    const name = contactForm.name.trim();
    const email = contactForm.email.trim();
    const phone = contactForm.phone.trim();
    const company = contactForm.company.trim();
    const serviceInterest = contactForm.service_interest.trim();
    const message = contactForm.message.trim();

    if (name.length < 2) {
      setEnquiryError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setEnquiryError('Please enter a valid email address.');
      return;
    }
    if (message.length < 10) {
      setEnquiryError('Please enter a message of at least 10 characters.');
      return;
    }

    const recipient = (siteData?.settings.contact_email || 'rexoratech.dl@gmail.com').trim();
    const subject = `RexoraTech Enquiry: ${serviceInterest || 'General'} — ${name}`;
    const bodyLines = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone || 'Not provided'}`,
      `Company: ${company || 'Not provided'}`,
      `Service Interested In: ${serviceInterest || 'General Enquiry'}`,
      '',
      'Enquiry Details:',
      message,
    ];
    const bodyText = bodyLines.join('\n');
    const mailtoHref = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(bodyText)}`;
    const copyPayload = `To: ${recipient}\nSubject: ${subject}\n\n${bodyText}`;

    const activeKey = (web3formsKey || import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || '').trim();
    if (activeKey) {
      setSubmittingEnquiry(true);
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            access_key: activeKey,
            subject,
            from_name: siteData?.settings.site_name || 'RexoraTech',
            replyto: email,
            name,
            email,
            phone: phone || 'Not provided',
            company: company || 'Not provided',
            service_interest: serviceInterest || 'General Enquiry',
            message,
          }),
        });
        const data = (await res.json()) as { success?: boolean; message?: string };
        if (res.ok && data.success) {
          setEnquirySuccess(true);
          setContactForm({
            name: '',
            email: '',
            phone: '',
            company: '',
            service_interest: '',
            message: '',
          });
          return;
        }
        setEnquiryError(
          data.message || 'Unable to submit enquiry via Web3Forms. You can still send via email below.'
        );
        setEnquiryCopyText(copyPayload);
        setEnquiryMailtoUrl(mailtoHref);
      } catch {
        setEnquiryError(
          'Network error while submitting form. Use the direct email button or copy details below.'
        );
        setEnquiryCopyText(copyPayload);
        setEnquiryMailtoUrl(mailtoHref);
      } finally {
        setSubmittingEnquiry(false);
      }
      return;
    }

    setEnquiryCopyText(copyPayload);
    setEnquiryMailtoUrl(mailtoHref);
    window.location.href = mailtoHref;
  }

  async function handleCopyEnquiry() {
    if (!enquiryCopyText) return;
    try {
      await navigator.clipboard.writeText(enquiryCopyText);
      setEnquiryCopied(true);
      window.setTimeout(() => setEnquiryCopied(false), 3000);
    } catch {
      // Clipboard blocked in some browser contexts
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAFC] flex items-center justify-center px-6">
        <div className="w-full max-w-md space-y-4">
          <div className="h-6 w-36 bg-slate-200 rounded animate-pulse" />
          <div className="h-12 w-full bg-slate-200 rounded animate-pulse" />
          <div className="h-4 w-2/3 bg-slate-200 rounded animate-pulse" />
        </div>
      </div>
    );
  }

  if (loadError || !siteData) {
    return (
      <div className="min-h-screen bg-[#FAFAFC] flex items-center justify-center px-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center">
          <h1 className="text-xl font-semibold text-slate-900">Unable to Load Website</h1>
          <p className="mt-2 text-sm text-slate-600">{loadError || 'Please refresh the page.'}</p>
        </div>
      </div>
    );
  }

  const { settings, sections, projects, services } = siteData;
  const contactAvailable = sections.some((s) => s.section_key === 'contact');

  const navLabelFor = (key: SectionKey, title: string) => {
    switch (key) {
      case 'home':
        return 'Home';
      case 'projects':
        return 'Projects';
      case 'services':
        return 'Services';
      case 'about':
        return 'About';
      case 'contact':
        return 'Contact';
      default:
        return title;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 overflow-x-hidden">
      {/* Local Editing Session Preview Notice */}
      {hasLocalEdits ? (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-950 flex flex-wrap items-center justify-center gap-3">
          <span className="font-medium">
            Local Editing Mode Preview — Changes are in browser memory only until exported to GitHub.
          </span>
          <button
            type="button"
            onClick={onNavigateAdmin}
            className="font-semibold underline hover:text-amber-800 cursor-pointer"
          >
            Back to Local Editor
          </button>
          {onDiscardLocalEdits ? (
            <button
              type="button"
              onClick={onDiscardLocalEdits}
              className="text-amber-800 hover:underline cursor-pointer"
            >
              Discard Edits
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Announcement Banner */}
      {settings.announcement_enabled && settings.announcement_text ? (
        <div
          className="text-white text-xs sm:text-sm py-2 px-4 text-center font-medium"
          style={{ backgroundColor: settings.primary_color || '#1E40AF' }}
        >
          {settings.announcement_text}
        </div>
      ) : null}

      {/* Top Bar Contract + Hover Mega-Dropdowns */}
      <header
        className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur border-b border-slate-200"
        onMouseLeave={scheduleCloseMenu}
      >
        <div className="max-w-[1200px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8 relative">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection(sections[0]?.section_key || 'home');
            }}
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
          >
            {settings.logo_url ? (
              <img
                src={resolveStaticAssetUrl(settings.logo_url)}
                alt={settings.site_name}
                referrerPolicy="no-referrer"
                className="h-7 w-7 object-contain rounded"
              />
            ) : null}
            <span>{settings.site_name}</span>
          </a>

          {/* Zone 2: Clean single-line text nav links with hover menus */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            {sections.map((sec) => {
              const isActive = activeSection === sec.section_key;
              const hasDropdown =
                sec.section_key === 'projects' ||
                sec.section_key === 'services' ||
                sec.section_key === 'about';
              const isMenuOpen = openMenuKey === sec.section_key;

              return (
                <div
                  key={sec.section_key}
                  className="relative flex items-center"
                  onMouseEnter={() => openHoverMenu(sec.section_key)}
                >
                  <a
                    href={sec.section_key === 'home' ? '#/' : `#/${sec.section_key}`}
                    onFocus={() => openHoverMenu(sec.section_key)}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(sec.section_key);
                    }}
                    className={`relative inline-flex items-center gap-1 py-2 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded ${
                      isActive || isMenuOpen ? 'text-slate-950 font-semibold' : 'hover:text-slate-950'
                    }`}
                  >
                    <span>{navLabelFor(sec.section_key, sec.title)}</span>
                    {hasDropdown ? (
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-150 ${
                          isMenuOpen ? 'rotate-180 text-blue-700' : 'text-slate-400'
                        }`}
                      />
                    ) : null}
                    <span
                      className={`absolute left-0 right-0 bottom-0.5 h-0.5 transition-opacity duration-150 ${
                        isActive ? 'opacity-100' : 'opacity-0'
                      }`}
                      style={{ backgroundColor: settings.primary_color || '#1E40AF' }}
                    />
                  </a>
                </div>
              );
            })}
          </nav>

          {/* Zone 3: Admin access + primary action + mobile trigger */}
          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href="#/admin"
              onClick={(e) => {
                e.preventDefault();
                onNavigateAdmin();
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:text-slate-950 rounded-lg border border-slate-200 hover:border-slate-300 bg-white transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              <Lock className="w-3.5 h-3.5 text-slate-500" />
              <span>Admin</span>
            </a>
            <button
              type="button"
              onClick={() => scrollToSection(contactAvailable ? 'contact' : 'services')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs sm:text-sm font-semibold text-white rounded-lg transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-700"
              style={{
                background: `linear-gradient(135deg, ${settings.primary_color || '#1E40AF'}, #4F46E5)`,
              }}
            >
              Contact Us
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Rich Hover Mega-Menu Panel (Desktop) */}
        {openMenuKey ? (
          <div
            onMouseEnter={() => openHoverMenu(openMenuKey)}
            onMouseLeave={scheduleCloseMenu}
            className="hidden md:block absolute left-0 right-0 top-16 z-50 px-4 sm:px-6 pt-2"
          >
            <div className="max-w-[1040px] mx-auto bg-white border border-slate-200 rounded-2xl shadow-2xl shadow-slate-900/12 overflow-hidden">
              {openMenuKey === 'services' ? (
                <div>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                      <div>
                        <p className="text-xs font-semibold text-blue-700">
                          Services Offered by {settings.site_name}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Select any service below to enquire directly or browse full details.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => scrollToSection('services')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
                      >
                        <span>View All Services ({services.length})</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[360px] overflow-y-auto pr-1">
                      {services.map((svc, idx) => {
                        const swatch = getSwatch(idx);
                        return (
                          <button
                            key={svc.id}
                            type="button"
                            onClick={() => handleSelectServiceForEnquiry(svc)}
                            className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 text-left transition-colors cursor-pointer group"
                          >
                            <div
                              className={`w-9 h-9 rounded-lg ${swatch.bg} ${swatch.text} border ${swatch.border} flex items-center justify-center shrink-0 mt-0.5`}
                            >
                              <ServiceIcon name={svc.icon_name} className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-slate-900 group-hover:text-blue-700 leading-snug">
                                {svc.title}
                              </p>
                              <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5 leading-relaxed">
                                {svc.description}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-slate-50 border-t border-slate-200 px-6 py-3 flex items-center justify-between text-xs">
                    <span className="text-slate-600">
                      Need custom business automation or web engineering?
                    </span>
                    <button
                      type="button"
                      onClick={() => scrollToSection('contact')}
                      className="font-semibold text-blue-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Request Consultation</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : null}

              {openMenuKey === 'projects' ? (
                <div>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                      <div>
                        <p className="text-xs font-semibold text-indigo-700">
                          Projects Delivered
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Explore our client systems in the interactive project wheel.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => scrollToSection('projects')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900 cursor-pointer"
                      >
                        <span>Open Project Wheel</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {projects.length === 0 ? (
                      <div className="py-6 text-center">
                        <p className="text-sm font-medium text-slate-800">
                          No public projects listed yet
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          Projects published from the RexoraTech Admin Panel appear automatically in this menu and in the stacked wheel.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 max-h-[320px] overflow-y-auto">
                        {projects.map((proj, idx) => {
                          const swatch = getSwatch(idx);
                          return (
                            <button
                              key={proj.id}
                              type="button"
                              onClick={() => {
                                setOpenMenuKey(null);
                                setSelectedProject(proj);
                              }}
                              className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 text-left transition-colors cursor-pointer group"
                            >
                              <div
                                className={`w-10 h-10 rounded-lg overflow-hidden ${swatch.bg} ${swatch.text} border ${swatch.border} flex items-center justify-center shrink-0`}
                              >
                                {proj.image_url ? (
                                  <img
                                    src={resolveStaticAssetUrl(proj.image_url)}
                                    alt={proj.title}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <FolderKanban className="w-4 h-4" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-slate-900 group-hover:text-indigo-700 truncate">
                                  {proj.title}
                                </p>
                                <p className="text-[11px] text-slate-500 mt-0.5">
                                  {proj.category} · {proj.status}
                                </p>
                                <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                                  {proj.short_description}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              ) : null}

              {openMenuKey === 'about' ? (
                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <button
                    type="button"
                    onClick={() => scrollToSection('about')}
                    className="p-3 rounded-xl hover:bg-slate-50 text-left transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-slate-900">Company Overview</p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      How RexoraTech helps businesses modernize operations and digital presence.
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('about')}
                    className="p-3 rounded-xl hover:bg-slate-50 text-left transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-slate-900">Vision &amp; Mission</p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Our process-first engineering principles and delivery accountability.
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('contact')}
                    className="p-3 rounded-xl hover:bg-slate-50 text-left transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-blue-700">Work With Us</p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Connect directly with our team at {settings.contact_email}.
                    </p>
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Mobile Drawer */}
        {mobileMenuOpen ? (
          <div className="md:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-1 shadow-sm max-h-[75vh] overflow-y-auto">
            {sections.map((sec) => (
              <a
                key={sec.section_key}
                href={sec.section_key === 'home' ? '#/' : `#/${sec.section_key}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(sec.section_key);
                }}
                className={`block px-3 py-3 rounded-lg text-sm font-medium ${
                  activeSection === sec.section_key
                    ? 'bg-blue-50 text-blue-900 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {sec.title}
              </a>
            ))}
            <div className="pt-2 space-y-2">
              <a
                href="#/admin"
                onClick={(e) => {
                  e.preventDefault();
                  setMobileMenuOpen(false);
                  onNavigateAdmin();
                }}
                className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg text-sm font-medium border border-slate-200 text-slate-700 hover:bg-slate-50"
              >
                <Lock className="w-4 h-4 text-slate-500" />
                <span>Admin Panel</span>
              </a>
              <button
                type="button"
                onClick={() => scrollToSection(contactAvailable ? 'contact' : 'services')}
                className="w-full py-3 px-4 rounded-lg text-sm font-medium text-white text-center cursor-pointer"
                style={{ backgroundColor: settings.primary_color || '#1E40AF' }}
              >
                Contact Us
              </button>
            </div>
          </div>
        ) : null}
      </header>

      {/* Main Content View: Home shows all content; specific tabs show their dedicated view */}
      <main className="flex-1">
        {sections.length === 0 ? (
          <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-24 text-center">
            <h1 className="text-2xl font-bold text-slate-900">{settings.full_name}</h1>
            <p className="mt-3 text-slate-600 max-w-lg mx-auto">
              All public sections are currently hidden. Enable sections from the Admin Panel.
            </p>
          </section>
        ) : null}

        {(() => {
          const filtered =
            activeSection === 'home'
              ? sections
              : sections.filter((s) => s.section_key === activeSection);
          return filtered.length > 0 ? filtered : sections.slice(0, 1);
        })().map((section) => {
          // ------------------------------------------------------------------
          // SECTION 1: HOME
          // ------------------------------------------------------------------
          if (section.section_key === 'home') {
            const c = section.content as HomeSectionContent;
            const primaryTarget = c.primaryCtaLink || '#services';
            const secondaryTarget = c.secondaryCtaLink || '#contact';

            return (
              <section
                key="home"
                id="home"
                className="relative bg-[#070B19] text-slate-100 border-b border-slate-800/80 overflow-hidden"
              >
                {/* Colorful subtle ambient light field */}
                <div
                  aria-hidden="true"
                  className="absolute -top-24 -left-24 w-[480px] h-[480px] rounded-full opacity-25 blur-3xl pointer-events-none"
                  style={{ background: 'radial-gradient(circle, #2563EB 0%, transparent 70%)' }}
                />
                <div
                  aria-hidden="true"
                  className="absolute -bottom-24 right-0 w-[460px] h-[460px] rounded-full opacity-20 blur-3xl pointer-events-none"
                  style={{ background: 'radial-gradient(circle, #0D9488 0%, transparent 70%)' }}
                />

                {c.backgroundImageUrl ? (
                  <div className="absolute inset-0 opacity-20 pointer-events-none">
                    <ResilientImage
                      src={c.backgroundImageUrl}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : null}

                <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 py-16 sm:py-24 lg:py-28">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      className="lg:col-span-6 flex flex-col justify-center"
                    >
                      <p className="text-xs sm:text-sm font-semibold text-cyan-300 tracking-wide mb-4">
                        {c.subheading || section.subtitle}
                      </p>
                      <h1
                        className="font-bold tracking-tight text-white leading-[1.12] [text-wrap:balance]"
                        style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
                      >
                        {c.headline || 'Transforming Businesses Through Technology & Automation.'}
                      </h1>
                      <p className="mt-6 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                        {c.description || section.description}
                      </p>

                      <div className="mt-8 flex flex-wrap items-center gap-4">
                        <a
                          href={primaryTarget.startsWith('#') ? `#/${primaryTarget.slice(1)}` : primaryTarget}
                          onClick={(e) => {
                            if (primaryTarget.startsWith('#') || primaryTarget.startsWith('/')) {
                              e.preventDefault();
                              scrollToSection(primaryTarget);
                            }
                          }}
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold text-white transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0 min-h-[44px] shadow-lg shadow-blue-900/30"
                          style={{
                            background: `linear-gradient(135deg, ${settings.primary_color || '#2563EB'}, #4F46E5)`,
                          }}
                        >
                          <span>{c.primaryCtaText || 'Explore Our Services'}</span>
                          <ArrowRight className="w-4 h-4" />
                        </a>

                        <a
                          href={secondaryTarget.startsWith('#') ? `#/${secondaryTarget.slice(1)}` : secondaryTarget}
                          onClick={(e) => {
                            if (secondaryTarget.startsWith('#') || secondaryTarget.startsWith('/')) {
                              e.preventDefault();
                              scrollToSection(secondaryTarget);
                            }
                          }}
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold text-slate-100 border border-slate-700 hover:border-cyan-400/60 hover:bg-slate-800/80 transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[44px]"
                        >
                          <span>{c.secondaryCtaText || 'Contact Us'}</span>
                        </a>
                      </div>

                      <div className="mt-10 pt-6 border-t border-slate-800 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-300">
                        <span className="text-blue-300 font-medium">{settings.full_name}</span>
                        <span aria-hidden="true" className="text-slate-600">·</span>
                        <span>Digital Presence &amp; Web Systems</span>
                        <span aria-hidden="true" className="text-slate-600">·</span>
                        <span>Process &amp; AI Automation</span>
                      </div>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                      className="lg:col-span-6 flex"
                    >
                      <div className="w-full rounded-2xl overflow-hidden border border-indigo-500/30 bg-slate-900 min-h-[260px] lg:min-h-[420px] relative shadow-2xl shadow-blue-950/50">
                        <ResilientImage
                          src={c.heroImageUrl}
                          alt={`${settings.site_name} engineering and automation workspace`}
                          fallbackTitle={settings.full_name}
                          className="w-full h-full lg:h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent pointer-events-none" />
                      </div>
                    </motion.div>
                  </div>
                </div>
              </section>
            );
          }

          // ------------------------------------------------------------------
          // SECTION 2: PROJECTS DELIVERED (STACKED IMAGE WHEEL)
          // ------------------------------------------------------------------
          if (section.section_key === 'projects') {
            return (
              <section
                key="projects"
                id="projects"
                className="py-16 sm:py-24 bg-gradient-to-b from-indigo-50/60 via-[#F8FAFC] to-white border-b border-slate-200"
              >
                <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                    <div className="max-w-2xl">
                      <p className="text-xs font-semibold text-indigo-700 mb-2">
                        {section.subtitle || 'Selected Work'}
                      </p>
                      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                        {section.title || 'Projects Delivered'}
                      </h2>
                      <p className="mt-3 text-base text-slate-600 leading-relaxed">
                        {section.description}
                      </p>
                    </div>

                    {projects.length > 0 && projectCategories.length > 1 ? (
                      <div
                        role="tablist"
                        aria-label="Filter projects by category"
                        className="inline-flex flex-wrap items-center gap-1 p-1 bg-white rounded-lg border border-slate-200 self-start"
                      >
                        {projectCategories.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setProjectCategory(cat)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              projectCategory === cat
                                ? 'bg-indigo-600 text-white'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  {filteredProjects.length === 0 ? (
                    <div className="bg-white border border-indigo-100 rounded-2xl p-10 sm:p-14 text-center">
                      <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
                        <FolderKanban className="w-6 h-6" />
                      </div>
                      <h3 className="text-base font-semibold text-slate-900">
                        Project Wheel Ready for Your Portfolio
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
                        Projects added and published in the RexoraTech Admin Panel appear here as an interactive stacked image wheel.
                      </p>
                      {contactAvailable ? (
                        <button
                          type="button"
                          onClick={() => scrollToSection('contact')}
                          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white cursor-pointer"
                          style={{ backgroundColor: settings.primary_color || '#1E40AF' }}
                        >
                          <span>Discuss Your Requirement</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      ) : null}
                    </div>
                  ) : (
                    <ProjectImageWheel
                      projects={filteredProjects}
                      primaryColor={settings.primary_color || '#1E40AF'}
                      onSelectProject={setSelectedProject}
                    />
                  )}
                </div>
              </section>
            );
          }

          // ------------------------------------------------------------------
          // SECTION 3: SERVICES
          // ------------------------------------------------------------------
          if (section.section_key === 'services') {
            return (
              <section
                key="services"
                id="services"
                className="py-16 sm:py-24 bg-white border-b border-slate-200"
              >
                <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
                  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
                    <div className="max-w-2xl">
                      <p className="text-xs font-semibold text-teal-700 mb-2">
                        {section.subtitle || 'Capabilities & Solutions'}
                      </p>
                      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                        {section.title || 'Services'}
                      </h2>
                      <p className="mt-3 text-base text-slate-600 leading-relaxed">
                        {section.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="relative">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="search"
                          value={serviceQuery}
                          onChange={(e) => setServiceQuery(e.target.value)}
                          placeholder="Search services..."
                          aria-label="Search services"
                          className="pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700 w-52"
                        />
                      </div>

                      <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                        <button
                          type="button"
                          onClick={() => setServiceFilter('all')}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            serviceFilter === 'all'
                              ? 'bg-white text-slate-900 shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          All ({services.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setServiceFilter('featured')}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            serviceFilter === 'featured'
                              ? 'bg-white text-slate-900 shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Core Solutions
                        </button>
                      </div>
                    </div>
                  </div>

                  {filteredServices.length === 0 ? (
                    <div className="border border-slate-200 rounded-xl p-10 text-center bg-slate-50">
                      <p className="text-sm text-slate-600">
                        No services match your current filter.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredServices.map((service, index) => {
                        const swatch = getSwatch(index);
                        return (
                          <article
                            key={service.id}
                            className="bg-[#FAFAFC] border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-blue-300 hover:bg-white transition-colors duration-150"
                          >
                            <div className={`h-1 w-full ${swatch.bar}`} />
                            <div className="p-6 flex-1 flex flex-col">
                              <div className="flex items-start justify-between gap-4 mb-4">
                                {service.image_url ? (
                                  <img
                                    src={resolveStaticAssetUrl(service.image_url)}
                                    alt={service.title}
                                    referrerPolicy="no-referrer"
                                    className="w-11 h-11 rounded-lg object-cover border border-slate-200"
                                  />
                                ) : (
                                  <div
                                    className={`w-11 h-11 rounded-lg ${swatch.bg} ${swatch.text} border ${swatch.border} flex items-center justify-center shrink-0`}
                                  >
                                    <ServiceIcon name={service.icon_name} className="w-5 h-5" />
                                  </div>
                                )}

                                <span className="font-mono-tabular text-xs text-slate-400">
                                  {String(index + 1).padStart(2, '0')}
                                </span>
                              </div>

                              <h3 className="text-lg font-semibold text-slate-900 leading-snug">
                                {service.title}
                              </h3>
                              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                                {service.description}
                              </p>

                              {service.features.length > 0 ? (
                                <ul className="mt-4 pt-4 border-t border-slate-200/80 space-y-1.5 flex-1">
                                  {service.features.slice(0, 4).map((feat, fIdx) => (
                                    <li
                                      key={fIdx}
                                      className="flex items-start gap-2 text-xs text-slate-600"
                                    >
                                      <Check className={`w-3.5 h-3.5 ${swatch.text} mt-0.5 shrink-0`} />
                                      <span>{feat}</span>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <div className="flex-1" />
                              )}

                              <div className="mt-6 pt-4 border-t border-slate-200/80 flex items-center justify-between gap-3">
                                {service.starting_price ? (
                                  <span className="font-mono-tabular text-xs font-medium text-slate-700">
                                    From {service.starting_price}
                                  </span>
                                ) : (
                                  <span className="text-xs text-slate-500">Custom scope</span>
                                )}

                                <button
                                  type="button"
                                  onClick={() => handleSelectServiceForEnquiry(service)}
                                  className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold ${swatch.text} hover:opacity-80 transition-opacity whitespace-nowrap shrink-0 cursor-pointer`}
                                >
                                  <span>{service.cta_text || 'Enquire'}</span>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>
            );
          }

          // ------------------------------------------------------------------
          // SECTION 4: ABOUT US
          // ------------------------------------------------------------------
          if (section.section_key === 'about') {
            const c = section.content as AboutSectionContent;
            return (
              <section
                key="about"
                id="about"
                className="py-16 sm:py-24 bg-gradient-to-b from-slate-50 to-blue-50/40 border-b border-slate-200"
              >
                <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-14">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                    <div className="lg:col-span-5 flex">
                      <div className="w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 min-h-[260px] shadow-sm">
                        <ResilientImage
                          src={c.imageUrl}
                          alt="Rexora Technologies team and engineering environment"
                          fallbackTitle={settings.full_name}
                          className="w-full h-full lg:h-full object-cover"
                        />
                      </div>
                    </div>

                    <div className="lg:col-span-7 flex flex-col justify-center">
                      <p className="text-xs font-semibold text-blue-700 mb-2">
                        {section.subtitle || settings.full_name}
                      </p>
                      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                        {c.heading || section.title}
                      </h2>
                      <p className="mt-4 text-base text-slate-600 leading-relaxed">
                        {c.companyDescription || section.description}
                      </p>

                      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-slate-200">
                        <div>
                          <h3 className="text-sm font-semibold text-blue-900">Our Vision</h3>
                          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                            {c.vision}
                          </p>
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-indigo-900">Our Mission</h3>
                          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                            {c.mission}
                          </p>
                        </div>
                      </div>

                      {c.approach ? (
                        <div className="mt-6 pt-6 border-t border-slate-200">
                          <h3 className="text-sm font-semibold text-teal-900">Our Approach</h3>
                          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                            {c.approach}
                          </p>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {/* Highlight Cards */}
                  {Array.isArray(c.highlightCards) && c.highlightCards.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {c.highlightCards.map((card, idx) => {
                        const swatch = getSwatch(idx);
                        return (
                          <div
                            key={idx}
                            className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                          >
                            <div className={`h-1 w-full ${swatch.bar}`} />
                            <div className="p-6">
                              <span className={`font-mono-tabular text-xs font-semibold ${swatch.text}`}>
                                0{idx + 1}
                              </span>
                              <h3 className="mt-2 text-base font-semibold text-slate-900">
                                {card.title}
                              </h3>
                              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                                {card.description}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : null}

                  {/* Why Choose & Expertise */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-200">
                    {Array.isArray(c.whyChoose) && c.whyChoose.length > 0 ? (
                      <div>
                        <h3 className="text-base font-semibold text-slate-900 mb-4">
                          Why Choose {settings.site_name}
                        </h3>
                        <ul className="space-y-2.5">
                          {c.whyChoose.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-600">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {Array.isArray(c.expertise) && c.expertise.length > 0 ? (
                      <div>
                        <h3 className="text-base font-semibold text-slate-900 mb-4">
                          Core Areas of Expertise
                        </h3>
                        <ul className="space-y-2.5">
                          {c.expertise.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-600">
                              <Check className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                </div>
              </section>
            );
          }

          // ------------------------------------------------------------------
          // SECTION 5: CONTACT US
          // ------------------------------------------------------------------
          if (section.section_key === 'contact') {
            const c = section.content as ContactSectionContent;
            const formEnabled = c.formEnabled !== false;
            const hasWeb3FormsKey = Boolean(
              (c.web3formsAccessKey || import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || '').trim()
            );
            return (
              <section key="contact" id="contact" className="py-16 sm:py-24 bg-white">
                <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
                    <div className="lg:col-span-5">
                      <p className="text-xs font-semibold text-blue-700 mb-2">
                        {section.subtitle || 'Contact Us'}
                      </p>
                      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                        {c.heading || section.title}
                      </h2>
                      <p className="mt-3 text-base text-slate-600 leading-relaxed">
                        {c.description || section.description}
                      </p>

                      <div className="mt-8 space-y-5 pt-6 border-t border-slate-200">
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                            <Mail className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-medium text-slate-500">Email</p>
                            <a
                              href={`mailto:${settings.contact_email}`}
                              className="text-sm font-medium text-slate-900 hover:text-blue-800 break-all"
                            >
                              {settings.contact_email}
                            </a>
                          </div>
                        </div>

                        {settings.contact_phone ? (
                          <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                              <Phone className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-xs font-medium text-slate-500">Phone</p>
                              <p className="text-sm font-medium text-slate-900">
                                {settings.contact_phone}
                              </p>
                            </div>
                          </div>
                        ) : null}

                        {settings.location_text ? (
                          <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
                              <MapPin className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-xs font-medium text-slate-500">Office</p>
                              <p className="text-sm font-medium text-slate-900">
                                {settings.location_text}
                              </p>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    </div>

                    <div className="lg:col-span-7">
                      {!formEnabled ? (
                        <div className="bg-[#FAFAFC] border border-slate-200 rounded-xl p-8">
                          <h3 className="text-base font-semibold text-slate-900">
                            Direct Email Enquiries
                          </h3>
                          <p className="mt-2 text-sm text-slate-600">
                            The web form is currently paused. Please reach us directly at{' '}
                            <a
                              href={`mailto:${settings.contact_email}`}
                              className="font-medium text-blue-800 underline"
                            >
                              {settings.contact_email}
                            </a>
                            .
                          </p>
                        </div>
                      ) : (
                        <form
                          onSubmit={(e) => handleContactSubmit(e, c.web3formsAccessKey)}
                          noValidate
                          className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label
                                htmlFor="contact-name"
                                className="block text-xs font-medium text-slate-700 mb-1.5"
                              >
                                Full Name <span className="text-red-600">*</span>
                              </label>
                              <input
                                id="contact-name"
                                type="text"
                                required
                                value={contactForm.name}
                                onChange={(e) =>
                                  setContactForm((p) => ({ ...p, name: e.target.value }))
                                }
                                placeholder="Your full name"
                                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                              />
                            </div>

                            <div>
                              <label
                                htmlFor="contact-email"
                                className="block text-xs font-medium text-slate-700 mb-1.5"
                              >
                                Email Address <span className="text-red-600">*</span>
                              </label>
                              <input
                                id="contact-email"
                                type="email"
                                required
                                value={contactForm.email}
                                onChange={(e) =>
                                  setContactForm((p) => ({ ...p, email: e.target.value }))
                                }
                                placeholder="name@company.com"
                                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label
                                htmlFor="contact-phone"
                                className="block text-xs font-medium text-slate-700 mb-1.5"
                              >
                                Phone Number (optional)
                              </label>
                              <input
                                id="contact-phone"
                                type="tel"
                                value={contactForm.phone}
                                onChange={(e) =>
                                  setContactForm((p) => ({ ...p, phone: e.target.value }))
                                }
                                placeholder="+91 ..."
                                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                              />
                            </div>

                            <div>
                              <label
                                htmlFor="contact-company"
                                className="block text-xs font-medium text-slate-700 mb-1.5"
                              >
                                Company Name (optional)
                              </label>
                              <input
                                id="contact-company"
                                type="text"
                                value={contactForm.company}
                                onChange={(e) =>
                                  setContactForm((p) => ({ ...p, company: e.target.value }))
                                }
                                placeholder="Organization name"
                                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                              />
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor="contact-service"
                              className="block text-xs font-medium text-slate-700 mb-1.5"
                            >
                              Service Interested In
                            </label>
                            <select
                              id="contact-service"
                              value={contactForm.service_interest}
                              onChange={(e) =>
                                setContactForm((p) => ({ ...p, service_interest: e.target.value }))
                              }
                              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                            >
                              <option value="">Select a service or general enquiry</option>
                              {services.map((svc) => (
                                <option key={svc.id} value={svc.title}>
                                  {svc.title}
                                </option>
                              ))}
                              <option value="Custom Project / Other">
                                Custom Project / Other
                              </option>
                            </select>
                          </div>

                          <div>
                            <label
                              htmlFor="contact-message"
                              className="block text-xs font-medium text-slate-700 mb-1.5"
                            >
                              Project or Enquiry Details <span className="text-red-600">*</span>
                            </label>
                            <textarea
                              id="contact-message"
                              rows={4}
                              required
                              value={contactForm.message}
                              onChange={(e) =>
                                setContactForm((p) => ({ ...p, message: e.target.value }))
                              }
                              placeholder="Describe your workflow, project timeline, or support needs..."
                              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700 resize-y"
                            />
                          </div>

                          {enquiryError ? (
                            <div
                              role="alert"
                              className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800"
                            >
                              {enquiryError}
                            </div>
                          ) : null}

                          {enquirySuccess ? (
                            <div
                              role="status"
                              className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-950 flex items-start gap-3"
                            >
                              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                              <div>
                                <p className="font-semibold">Enquiry Sent Successfully</p>
                                <p className="mt-1 text-emerald-800">
                                  Thank you for contacting {settings.site_name}. Your message has been sent to our team and we will reply shortly.
                                </p>
                              </div>
                            </div>
                          ) : null}

                          {enquiryMailtoUrl ? (
                            <div
                              role="status"
                              className="p-4 rounded-lg bg-blue-50 border border-blue-200 text-xs sm:text-sm text-blue-950 space-y-2.5"
                            >
                              <p className="font-medium">
                                Your email application is ready with this enquiry addressed to{' '}
                                <span className="font-semibold">{settings.contact_email}</span>.
                              </p>
                              <p className="text-xs text-blue-800">
                                Complete sending inside your email app. If your email client did not open automatically, use the link below or copy your enquiry text.
                              </p>
                              <div className="flex flex-wrap items-center gap-3 pt-1">
                                <a
                                  href={enquiryMailtoUrl}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800"
                                >
                                  <Mail className="w-3.5 h-3.5" />
                                  <span>Open Email App</span>
                                </a>
                                <button
                                  type="button"
                                  onClick={handleCopyEnquiry}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-blue-200 text-blue-900 text-xs font-medium hover:bg-blue-100/60 cursor-pointer"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>{enquiryCopied ? 'Copied!' : 'Copy Enquiry Details'}</span>
                                </button>
                              </div>
                            </div>
                          ) : null}

                          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                            <p className="text-xs text-slate-500">
                              {hasWeb3FormsKey
                                ? c.responseExpectation &&
                                  !c.responseExpectation.toLowerCase().includes('email app')
                                  ? c.responseExpectation
                                  : 'Submits directly to our team — we typically respond within 1 business day.'
                                : c.responseExpectation ||
                                  `Opens your email app addressed to ${settings.contact_email}.`}
                            </p>
                            <button
                              type="submit"
                              disabled={submittingEnquiry}
                              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold text-white transition-opacity duration-150 hover:opacity-95 disabled:opacity-60 whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
                              style={{
                                background: `linear-gradient(135deg, ${settings.primary_color || '#2563EB'}, #4F46E5)`,
                              }}
                            >
                              <Send className="w-4 h-4" />
                              <span>
                                {submittingEnquiry
                                  ? 'Sending Enquiry...'
                                  : hasWeb3FormsKey
                                    ? 'Send Enquiry'
                                    : 'Compose in Email App'}
                              </span>
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          return null;
        })}
      </main>

      {/* Quiet Footer */}
      <footer className="bg-[#070B19] text-slate-300 border-t border-slate-800">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-slate-800">
            <div>
              <p className="text-base font-bold text-white">{settings.site_name}</p>
              <p className="mt-1 text-sm text-slate-400 max-w-md">
                {settings.footer_text || settings.full_name}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm">
              {sections.map((sec) => (
                <a
                  key={sec.section_key}
                  href={sec.section_key === 'home' ? '#/' : `#/${sec.section_key}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(sec.section_key);
                  }}
                  className="text-slate-400 hover:text-white transition-colors whitespace-nowrap"
                >
                  {navLabelFor(sec.section_key, sec.title)}
                </a>
              ))}
              {settings.social_links.map((link, idx) => (
                <a
                  key={idx}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-white transition-colors whitespace-nowrap"
                >
                  {link.platform}
                </a>
              ))}
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-500">
            <p>
              © {new Date().getFullYear()} {settings.full_name}. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <a
                href={`mailto:${settings.contact_email}`}
                className="hover:text-slate-300 transition-colors"
              >
                {settings.contact_email}
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="#/admin"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateAdmin();
                }}
                className="hover:text-slate-300 transition-colors"
              >
                Admin Panel
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Project Details Modal */}
      {selectedProject ? (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[16/9] bg-slate-900 overflow-hidden relative">
              <ResilientImage
                src={selectedProject.image_url}
                alt={selectedProject.title}
                fallbackTitle={selectedProject.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-slate-950/75 text-white flex items-center justify-center hover:bg-slate-950 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs text-indigo-700 font-medium mb-2">
                <span>{selectedProject.category}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedProject.status}</span>
              </div>
              <h3 id="project-modal-title" className="text-xl sm:text-2xl font-bold text-slate-900">
                {selectedProject.title}
              </h3>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-line">
                {selectedProject.full_description || selectedProject.short_description}
              </p>

              {selectedProject.technologies.length > 0 ? (
                <div className="mt-6 pt-5 border-t border-slate-200">
                  <p className="text-xs font-semibold text-slate-900 mb-1.5">
                    Technologies &amp; Stack
                  </p>
                  <p className="text-sm text-slate-600">
                    {selectedProject.technologies.join(' · ')}
                  </p>
                </div>
              ) : null}

              <div className="mt-6 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                {selectedProject.project_url ? (
                  <a
                    href={selectedProject.project_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white"
                    style={{ backgroundColor: settings.primary_color || '#1E40AF' }}
                  >
                    <span>Visit Project</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                ) : (
                  <span className="text-xs text-slate-500">Internal / Client Deployment</span>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
