export type DemoTier = 'tier1' | 'tier2';

export type SeasonMode = 'heating' | 'cooling';

export type TabId = 'home' | 'hvac' | 'chimney' | 'gallery' | 'dispatch';

export type ServiceCategory =
  | 'emergency-repair'
  | 'system-replacement'
  | 'chimney-service';

export type TriageIssueId =
  | 'furnace-cold-air'
  | 'heat-pump-frozen'
  | 'chimney-sweep'
  | 'efficiency-upgrade';

export interface TriageIssue {
  id: TriageIssueId;
  label: string;
  shortSpec: string;
  commonCauses: string[];
  typicalWindow: string;
  safetyNote: string;
  prefillCategory: ServiceCategory;
  prefillSystemType: string;
  prefillNotes: string;
  ctaLabel: string;
}

export interface HvacServiceSpec {
  index: string;
  title: string;
  specLine: string;
  summary: string;
  deliverables: string[];
  warrantyNote: string;
  prefillCategory: ServiceCategory;
  prefillSystemType: string;
  prefillNotes: string;
  ctaLabel: string;
}

export interface ChimneyServiceItem {
  index: string;
  title: string;
  specLine: string;
  description: string;
  highlights: string[];
}

export interface ChimneyTimelineStep {
  step: string;
  title: string;
  duration: string;
  detail: string;
}

export interface CraftGalleryItem {
  id: string;
  title: string;
  location: string;
  specLine: string;
  image: string;
  alt: string;
  caption: string;
  metrics: { label: string; value: string }[];
}

export interface HomeownerReview {
  id: string;
  name: string;
  location: string;
  projectType: string;
  outcomeMetric: string;
  quote: string;
}

export interface QuoteFormState {
  category: ServiceCategory;
  systemType: string;
  urgency: 'emergency-today' | 'within-48h' | 'planning-upgrade';
  fullName: string;
  phone: string;
  email: string;
  zipCode: string;
  notes: string;
  smsOptIn: boolean;
}

export interface QuoteValidationErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  zipCode?: string;
  systemType?: string;
  smsOptIn?: string;
}

export interface QuoteSubmissionRecord {
  ticketId: string;
  submittedAt: string;
  category: ServiceCategory;
  systemType: string;
  fullName: string;
  zipCode: string;
  smsOptIn: boolean;
}

export interface SmsThreadMessage {
  id: string;
  sender: 'studio' | 'homeowner' | 'system';
  text: string;
  timestamp: string;
}
