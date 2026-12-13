import { TRIAGE_ISSUES } from '../data/studioData';
import type {
  DemoTier,
  QuoteFormState,
  QuoteValidationErrors,
  ServiceCategory,
  TabId,
  TriageIssueId,
} from '../types';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_DIGITS_MIN = 10;
const ZIP_PATTERN = /^\d{5}$/;

export function normalizeDigits(input: string): string {
  return input.replace(/\D/g, '');
}

export function formatPhoneDisplay(raw: string): string {
  const digits = normalizeDigits(raw);
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  if (digits.length === 11 && digits.startsWith('1')) {
    return `(${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
  }
  return raw.trim() || '(541) 555-0192';
}

export function validateQuoteForm(form: QuoteFormState): QuoteValidationErrors {
  const errors: QuoteValidationErrors = {};

  if (!form.fullName.trim() || form.fullName.trim().length < 2) {
    errors.fullName = 'Enter your full name so dispatch knows who to ask for.';
  }

  const phoneDigits = normalizeDigits(form.phone);
  if (phoneDigits.length < PHONE_DIGITS_MIN) {
    errors.phone = 'Enter a valid 10-digit phone number for dispatch updates.';
  }

  if (!form.email.trim() || !EMAIL_PATTERN.test(form.email.trim())) {
    errors.email = 'Enter a valid email address for your written estimate or report.';
  }

  if (!ZIP_PATTERN.test(form.zipCode.trim())) {
    errors.zipCode = 'Enter a 5-digit Oregon zip code (e.g., 97504 or 97520).';
  }

  if (!form.systemType.trim()) {
    errors.systemType = 'Select the heating, cooling, or hearth system type.';
  }

  return errors;
}

export function hasValidationErrors(errors: QuoteValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function formatTicketNumber(category: ServiceCategory, seed: number): string {
  const prefixMap: Record<ServiceCategory, string> = {
    'emergency-repair': 'EMG',
    'system-replacement': 'EST',
    'chimney-service': 'CHM',
  };
  const code = String(Math.abs(Math.floor(seed)) % 9000 + 1000);
  return `CTH-${prefixMap[category]}-${code}`;
}

export function buildTriagePrefill(issueId: TriageIssueId): {
  category: ServiceCategory;
  systemType: string;
  notes: string;
  urgency: QuoteFormState['urgency'];
} {
  const found = TRIAGE_ISSUES.find((item) => item.id === issueId);
  if (!found) {
    return {
      category: 'emergency-repair',
      systemType: 'Forced-Air Gas Furnace + Central A/C',
      notes: '',
      urgency: 'emergency-today',
    };
  }

  const urgency: QuoteFormState['urgency'] =
    found.prefillCategory === 'emergency-repair'
      ? 'emergency-today'
      : found.prefillCategory === 'chimney-service'
        ? 'within-48h'
        : 'planning-upgrade';

  return {
    category: found.prefillCategory,
    systemType: found.prefillSystemType,
    notes: found.prefillNotes,
    urgency,
  };
}

export function clampSliderPercent(value: number): number {
  if (!Number.isFinite(value)) return 50;
  return Math.min(96, Math.max(4, Math.round(value)));
}

export function resolveTabForTier(currentTab: TabId, targetTier: DemoTier): TabId {
  if (targetTier === 'tier1' && currentTab === 'gallery') {
    return 'home';
  }
  return currentTab;
}

export function buildMissedCallHomeownerSms(prospectName: string): string {
  const cleanName = prospectName.trim() || 'there';
  return `Hi ${cleanName}, sorry we missed your call at Cascade Thermal—our tech is on a service call right now. Is this an urgent no-heat issue? Reply YES and your zip code so we can prioritize you!`;
}

export function buildOwnerDispatchAlert(params: {
  prospectName: string;
  phoneDisplay: string;
  replyText: string;
  isUrgent: boolean;
}): {
  headline: string;
  summary: string;
  payload: {
    event: string;
    studio: string;
    prospectName: string;
    phone: string;
    replyText: string;
    priority: 'URGENT_NO_HEAT' | 'STANDARD_CALLBACK';
    timestamp: string;
  };
} {
  const cleanName = params.prospectName.trim() || 'Homeowner';
  const priority = params.isUrgent ? 'URGENT_NO_HEAT' : 'STANDARD_CALLBACK';

  return {
    headline: params.isUrgent
      ? 'PRIORITY NO-HEAT DISPATCH ALERT'
      : 'MORNING CALLBACK QUEUED',
    summary: params.isUrgent
      ? `${cleanName} (${params.phoneDisplay}) confirmed urgent no-heat: "${params.replyText}". Target callback < 10 min.`
      : `${cleanName} (${params.phoneDisplay}) replied: "${params.replyText}". Scheduled for 7:30 AM dispatch desk.`,
    payload: {
      event: 'missed_call_text_back_reply',
      studio: 'Cascade Thermal & Hearth',
      prospectName: cleanName,
      phone: params.phoneDisplay,
      replyText: params.replyText,
      priority,
      timestamp: new Date().toISOString(),
    },
  };
}
