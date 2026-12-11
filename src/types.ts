export type SectionKey = 'home' | 'projects' | 'services' | 'about' | 'contact';

export interface HomeSectionContent {
  headline: string;
  subheading: string;
  description: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  secondaryCtaLink: string;
  heroImageUrl: string;
  backgroundImageUrl: string;
}

export interface HighlightCard {
  title: string;
  description: string;
}

export interface AboutSectionContent {
  heading: string;
  companyDescription: string;
  vision: string;
  mission: string;
  approach: string;
  whyChoose: string[];
  expertise: string[];
  imageUrl: string;
  highlightCards: HighlightCard[];
}

export interface ContactSectionContent {
  heading: string;
  description: string;
  formEnabled: boolean;
  responseExpectation: string;
  web3formsAccessKey?: string;
}

export interface GenericSectionContent {
  heading?: string;
  subheading?: string;
  description?: string;
  [key: string]: unknown;
}

export interface WebsiteSection {
  section_key: SectionKey;
  title: string;
  subtitle: string;
  description: string;
  content: HomeSectionContent | AboutSectionContent | ContactSectionContent | GenericSectionContent;
  is_enabled: boolean;
  is_published: boolean;
  is_locked?: boolean;
  display_order: number;
  updated_at: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  short_description: string;
  full_description: string;
  technologies: string[];
  project_url: string;
  image_url: string;
  status: string;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  icon_name: string;
  image_url: string;
  features: string[];
  starting_price: string;
  cta_text: string;
  is_enabled: boolean;
  is_featured: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface SocialLink {
  platform: string;
  url: string;
}

export interface WebsiteSettings {
  site_name: string;
  full_name: string;
  website_url: string;
  logo_url: string;
  favicon_url: string;
  primary_color: string;
  accent_color: string;
  contact_email: string;
  contact_phone: string;
  location_text: string;
  social_links: SocialLink[];
  footer_text: string;
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  og_image_url: string;
  announcement_text: string;
  announcement_enabled: boolean;
  updated_at: string;
}

export interface UploadedMediaItem {
  id: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  alt_text: string;
  url: string;
  created_at: string;
}

export interface PublicSitePayload {
  settings: WebsiteSettings;
  sections: WebsiteSection[];
  projects: ProjectItem[];
  services: ServiceItem[];
}

export interface RexoraBackupBundle {
  schema: 'rexoratech-backup';
  version: string;
  backupId: string;
  exportedAt: string;
  metadata: {
    siteName: string;
    fullName: string;
  };
  data: {
    settings: WebsiteSettings;
    sections: WebsiteSection[];
    projects: ProjectItem[];
    services: ServiceItem[];
    media?: UploadedMediaItem[];
  };
}

export interface LocalBackupSnapshot {
  snapshotId: string;
  savedAt: string;
  reason: string;
  bundle: RexoraBackupBundle;
}
