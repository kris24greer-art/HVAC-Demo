import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Phone } from 'lucide-react';
import { STUDIO_INFO, SYSTEM_TYPE_OPTIONS } from '../data/studioData';
import type {
  DemoTier,
  QuoteFormState,
  QuoteSubmissionRecord,
  QuoteValidationErrors,
  ServiceCategory,
} from '../types';
import {
  formatTicketNumber,
  hasValidationErrors,
  validateQuoteForm,
} from '../utils/dispatchLogic';
import { MissedCallSimulator } from './MissedCallSimulator';

interface DispatchQuoteViewProps {
  tier: DemoTier;
  initialPrefill: {
    category: ServiceCategory;
    systemType: string;
    notes: string;
    urgency: QuoteFormState['urgency'];
    sourceLabel?: string;
  } | null;
  liveSmsWebhookUrl: string;
  onClearPrefill: () => void;
}

const SERVICE_CATEGORIES: {
  id: ServiceCategory;
  title: string;
  spec: string;
  description: string;
}[] = [
  {
    id: 'emergency-repair',
    title: 'Emergency No-Heat / Repair',
    spec: '24/7 Priority Dispatch · Stocked Service Vans',
    description: 'Furnace blowing cold air, frozen heat pump, or immediate climate lockout.',
  },
  {
    id: 'system-replacement',
    title: 'System Replacement Quote',
    spec: 'Manual J Sizing · 98% AFUE & 22 SEER2 Options',
    description: 'Fixed-price architectural proposal for new furnaces, heat pumps, or ductwork.',
  },
  {
    id: 'chimney-service',
    title: 'Chimney Service',
    spec: 'HEPA Sweep · Level 1 & 2 Video Flue Scan',
    description: 'Annual wood/gas hearth maintenance, creosote removal, and winter safety audits.',
  },
];

function createInitialForm(
  prefill: DispatchQuoteViewProps['initialPrefill']
): QuoteFormState {
  const category = prefill?.category ?? 'emergency-repair';
  const defaultSystem =
    prefill?.systemType || SYSTEM_TYPE_OPTIONS[category][0];
  return {
    category,
    systemType: defaultSystem,
    urgency: prefill?.urgency ?? 'emergency-today',
    fullName: '',
    phone: '',
    email: '',
    zipCode: '',
    notes: prefill?.notes ?? '',
    smsOptIn: true,
  };
}

export function DispatchQuoteView({
  tier,
  initialPrefill,
  liveSmsWebhookUrl,
  onClearPrefill,
}: DispatchQuoteViewProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState<QuoteFormState>(() =>
    createInitialForm(initialPrefill)
  );
  const [errors, setErrors] = useState<QuoteValidationErrors>({});
  const [submission, setSubmission] = useState<QuoteSubmissionRecord | null>(null);

  useEffect(() => {
    if (initialPrefill) {
      setForm(createInitialForm(initialPrefill));
      setErrors({});
      setSubmission(null);
      setStep(1);
    }
  }, [initialPrefill]);

  const handleCategoryChange = (nextCategory: ServiceCategory) => {
    const validSystems = SYSTEM_TYPE_OPTIONS[nextCategory];
    setForm((prev) => ({
      ...prev,
      category: nextCategory,
      systemType: validSystems.includes(prev.systemType)
        ? prev.systemType
        : validSystems[0],
      urgency:
        nextCategory === 'emergency-repair'
          ? 'emergency-today'
          : nextCategory === 'chimney-service'
            ? 'within-48h'
            : 'planning-upgrade',
    }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const validationErrors = validateQuoteForm(form);
    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    const ticketId = formatTicketNumber(form.category, Date.now());
    setSubmission({
      ticketId,
      submittedAt: new Date().toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
      }),
      category: form.category,
      systemType: form.systemType,
      fullName: form.fullName.trim(),
      zipCode: form.zipCode.trim(),
      smsOptIn: form.smsOptIn,
    });
  };

  const handleResetForm = () => {
    onClearPrefill();
    setSubmission(null);
    setErrors({});
    setStep(1);
    setForm(createInitialForm(null));
  };

  const availableSystems =
    SYSTEM_TYPE_OPTIONS[form.category] ?? SYSTEM_TYPE_OPTIONS['emergency-repair'];

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 lg:pt-14 space-y-16">
      {/* Page Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-8 border-b border-[#1A1D20]/10">
        <div className="lg:col-span-8 space-y-3">
          <p className="font-mono text-[13px] text-[#C44B27] font-medium">
            {tier === 'tier1'
              ? 'Standard Quote Request · Medford & Ashland, OR'
              : 'Structured Dispatch Intake · 24/7 Priority Scheduling'}
          </p>
          <h1
            className="font-display text-[34px] sm:text-[44px] font-bold tracking-[-0.028em] leading-[1.1] text-[#1A1D20]"
            style={{ textWrap: 'balance' }}
          >
            {tier === 'tier1'
              ? 'Request a service call or written estimate.'
              : 'Dispatch a technician or request a fixed-price quote.'}
          </h1>
        </div>
        <div className="lg:col-span-4 lg:text-right space-y-1">
          <p className="font-mono text-[12px] text-[#5F666E]">24/7 Direct Line</p>
          <a
            href={STUDIO_INFO.phoneHref}
            className="inline-flex items-center gap-2 font-mono text-[19px] font-semibold text-[#1A1D20] hover:text-[#C44B27] transition-colors"
          >
            <Phone className="w-4 h-4 text-[#C44B27]" aria-hidden="true" />
            <span>{STUDIO_INFO.phone}</span>
          </a>
        </div>
      </div>

      {/* Main Intake Section */}
      <section aria-labelledby="intake-heading">
        {submission ? (
          <div
            data-testid="quote-confirmation"
            className={`p-8 sm:p-10 space-y-6 ${
              tier === 'tier2'
                ? 'arch-card-tier2'
                : 'rounded-2xl bg-[#FDFCFA] border border-[#1A1D20]/10'
            }`}
          >
            <div className="flex items-center gap-3 text-[#2B6A8E]">
              <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
              <p className="font-mono text-[13px] font-semibold">
                Dispatch Ticket Logged · {submission.ticketId}
              </p>
            </div>

            <div className="space-y-2">
              <h2
                id="intake-heading"
                className="font-display text-[28px] font-bold tracking-[-0.02em] text-[#1A1D20]"
              >
                Request confirmed for {submission.fullName}.
              </h2>
              <p className="text-[16px] leading-relaxed text-[#5F666E] max-w-2xl">
                Our Rogue Valley dispatch desk received your{' '}
                <span className="text-[#1A1D20] font-medium">
                  {submission.systemType}
                </span>{' '}
                request for zip code <span className="font-mono">{submission.zipCode}</span> at{' '}
                <span className="font-mono">{submission.submittedAt}</span>.
                {submission.smsOptIn
                  ? ' SMS arrival notifications are active for your mobile number.'
                  : ' Confirmation and arrival updates will be sent via email and phone.'}
              </p>
            </div>

            <div className="pt-4 border-t border-[#1A1D20]/10 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleResetForm}
                className="min-h-[46px] px-5 py-2.5 rounded-lg bg-[#1A1D20] hover:bg-[#C44B27] text-[#FAF9F6] text-[14px] font-semibold transition-colors cursor-pointer"
              >
                Submit Another Request
              </button>
              <span className="font-mono text-[13px] text-[#5F666E]">
                Reference ID: {submission.ticketId} · {STUDIO_INFO.ccbLicense}
              </span>
            </div>
          </div>
        ) : tier === 'tier1' ? (
          /* TIER 1: Clean Standard Editorial Email Quote Form */
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-2xl bg-[#FDFCFA] border border-[#1A1D20]/10 p-6 sm:p-8 lg:p-10 space-y-6"
          >
            <div className="space-y-1 pb-4 border-b border-[#1A1D20]/10">
              <p className="font-mono text-[12px] text-[#5F666E]">
                Standard Email Quote Form · {STUDIO_INFO.email}
              </p>
              <h2
                id="intake-heading"
                className="font-display text-[24px] font-bold text-[#1A1D20]"
              >
                Project &amp; Contact Details
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="t1-category"
                  className="block text-[13px] font-medium text-[#5F666E]"
                >
                  Service Type
                </label>
                <select
                  id="t1-category"
                  value={form.category}
                  onChange={(e) =>
                    handleCategoryChange(e.target.value as ServiceCategory)
                  }
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg bg-[#F4F2EE] border border-[#1A1D20]/16 text-[15px] text-[#1A1D20] focus:border-[#C44B27] focus:outline-none"
                >
                  {SERVICE_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="t1-system"
                  className="block text-[13px] font-medium text-[#5F666E]"
                >
                  System Type
                </label>
                <select
                  id="t1-system"
                  value={form.systemType}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, systemType: e.target.value }))
                  }
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg bg-[#F4F2EE] border border-[#1A1D20]/16 text-[15px] text-[#1A1D20] focus:border-[#C44B27] focus:outline-none"
                >
                  {availableSystems.map((sys) => (
                    <option key={sys} value={sys}>
                      {sys}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="t1-name"
                  className="block text-[13px] font-medium text-[#5F666E]"
                >
                  Full Name *
                </label>
                <input
                  id="t1-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, fullName: e.target.value }))
                  }
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg bg-[#F4F2EE] border border-[#1A1D20]/16 text-[15px] text-[#1A1D20] focus:border-[#C44B27] focus:outline-none"
                />
                {errors.fullName && (
                  <p role="alert" className="text-[13px] text-[#C44B27]">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="t1-phone"
                  className="block text-[13px] font-medium text-[#5F666E]"
                >
                  Phone Number *
                </label>
                <input
                  id="t1-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  placeholder="(541) 555-0192"
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg bg-[#F4F2EE] border border-[#1A1D20]/16 text-[15px] text-[#1A1D20] font-mono focus:border-[#C44B27] focus:outline-none"
                />
                {errors.phone && (
                  <p role="alert" className="text-[13px] text-[#C44B27]">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="t1-email"
                  className="block text-[13px] font-medium text-[#5F666E]"
                >
                  Email Address *
                </label>
                <input
                  id="t1-email"
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="name@example.com"
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg bg-[#F4F2EE] border border-[#1A1D20]/16 text-[15px] text-[#1A1D20] focus:border-[#C44B27] focus:outline-none"
                />
                {errors.email && (
                  <p role="alert" className="text-[13px] text-[#C44B27]">
                    {errors.email}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="t1-zip"
                  className="block text-[13px] font-medium text-[#5F666E]"
                >
                  Oregon Zip Code *
                </label>
                <input
                  id="t1-zip"
                  type="text"
                  inputMode="numeric"
                  maxLength={5}
                  value={form.zipCode}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, zipCode: e.target.value }))
                  }
                  placeholder="97504"
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg bg-[#F4F2EE] border border-[#1A1D20]/16 text-[15px] text-[#1A1D20] font-mono focus:border-[#C44B27] focus:outline-none"
                />
                {errors.zipCode && (
                  <p role="alert" className="text-[13px] text-[#C44B27]">
                    {errors.zipCode}
                  </p>
                )}
              </div>

              <div className="md:col-span-2 space-y-1.5">
                <label
                  htmlFor="t1-notes"
                  className="block text-[13px] font-medium text-[#5F666E]"
                >
                  Symptom or Project Notes
                </label>
                <textarea
                  id="t1-notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  className="w-full p-3.5 rounded-lg bg-[#F4F2EE] border border-[#1A1D20]/16 text-[15px] text-[#1A1D20] focus:border-[#C44B27] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-lg bg-[#C44B27] hover:bg-[#A63C1D] text-[#FAF9F6] text-[15px] font-semibold transition-colors cursor-pointer"
            >
              <span>Submit Quote Request</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        ) : (
          /* TIER 2: Multi-Step Structured Service Intake */
          <div className="arch-card-tier2 p-6 sm:p-8 lg:p-10 space-y-8">
            {/* Prefill Context Notice */}
            {initialPrefill?.sourceLabel && (
              <div className="rounded-xl p-4 bg-[#F4F2EE] border border-[#1A1D20]/12 flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[13px] text-[#1A1D20]">
                  Pre-filled from{' '}
                  <span className="font-semibold text-[#C44B27]">
                    {initialPrefill.sourceLabel}
                  </span>{' '}
                  · {form.systemType}
                </p>
                <button
                  type="button"
                  onClick={onClearPrefill}
                  className="font-mono text-[12px] text-[#5F666E] hover:text-[#1A1D20] underline cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Step Indicator */}
            <div className="grid grid-cols-3 rounded-xl overflow-hidden border border-[#1A1D20]/10 bg-[#F4F2EE] divide-x divide-[#1A1D20]/10">
              {[
                { num: 1 as const, label: '01 · Service Track' },
                { num: 2 as const, label: '02 · System Type' },
                { num: 3 as const, label: '03 · Contact & SMS' },
              ].map((s) => {
                const isActive = step === s.num;
                const isDone = step > s.num;
                return (
                  <button
                    key={s.num}
                    type="button"
                    onClick={() => setStep(s.num)}
                    className={`min-h-[48px] px-4 py-2.5 text-left font-mono text-[12px] sm:text-[13px] transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#1A1D20] text-[#FAF9F6] font-semibold'
                        : isDone
                          ? 'bg-[#FDFCFA] text-[#1A1D20]'
                          : 'text-[#5F666E] hover:text-[#1A1D20]'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {/* STEP 1: Service Category */}
              {step === 1 && (
                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <h2
                      id="intake-heading"
                      className="font-display text-[25px] font-bold text-[#1A1D20]"
                    >
                      Select your service track
                    </h2>
                    <p className="text-[15px] text-[#5F666E]">
                      Choose the path that matches your immediate mechanical or hearth need.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {SERVICE_CATEGORIES.map((item) => {
                      const isSelected = form.category === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handleCategoryChange(item.id)}
                          className={`text-left rounded-xl p-6 border min-h-[164px] flex flex-col justify-between transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#1A1D20] text-[#FAF9F6] border-[#1A1D20]'
                              : 'bg-[#F4F2EE] text-[#1A1D20] border-[#1A1D20]/12 hover:border-[#1A1D20]/40'
                          }`}
                        >
                          <div className="space-y-2">
                            <p
                              className={`font-mono text-[12px] ${
                                isSelected ? 'text-[#E68A6B]' : 'text-[#5F666E]'
                              }`}
                            >
                              {item.spec}
                            </p>
                            <p className="font-display text-[20px] font-bold leading-snug">
                              {item.title}
                            </p>
                          </div>
                          <p
                            className={`text-[14px] leading-relaxed pt-3 ${
                              isSelected ? 'text-[#FAF9F6]/80' : 'text-[#5F666E]'
                            }`}
                          >
                            {item.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-2 min-h-[48px] px-6 py-2.5 rounded-lg bg-[#C44B27] hover:bg-[#A63C1D] text-[#FAF9F6] text-[15px] font-semibold transition-colors cursor-pointer"
                    >
                      <span>Continue to System Type</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: System Type & Timing */}
              {step === 2 && (
                <div className="space-y-6">
                  <div className="space-y-1.5">
                    <h2
                      id="intake-heading"
                      className="font-display text-[25px] font-bold text-[#1A1D20]"
                    >
                      Equipment type &amp; dispatch window
                    </h2>
                    <p className="text-[15px] text-[#5F666E]">
                      Helps our dispatcher assign the right senior technician and stocked van.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {availableSystems.map((sys) => {
                      const isSelected = form.systemType === sys;
                      return (
                        <button
                          key={sys}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() =>
                            setForm((prev) => ({ ...prev, systemType: sys }))
                          }
                          className={`text-left rounded-xl min-h-[56px] px-5 py-3.5 border font-medium text-[15px] transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#1A1D20] text-[#FAF9F6] border-[#1A1D20]'
                              : 'bg-[#F4F2EE] text-[#1A1D20] border-[#1A1D20]/12 hover:border-[#1A1D20]/40'
                          }`}
                        >
                          {sys}
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="step2-notes"
                      className="block text-[13px] font-medium text-[#5F666E]"
                    >
                      Symptom Details, Access Gate Code, or Equipment Brand (Optional)
                    </label>
                    <textarea
                      id="step2-notes"
                      rows={3}
                      value={form.notes}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, notes: e.target.value }))
                      }
                      placeholder="e.g. Furnace blower runs continuously without igniting; unit is in garage closet."
                      className="w-full p-3.5 rounded-lg bg-[#F4F2EE] border border-[#1A1D20]/16 text-[15px] text-[#1A1D20] focus:border-[#C44B27] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex items-center gap-2 min-h-[48px] px-5 py-2.5 rounded-lg border border-[#1A1D20]/16 bg-[#F4F2EE] hover:border-[#1A1D20] text-[#1A1D20] text-[14px] font-semibold transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Back</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="inline-flex items-center gap-2 min-h-[48px] px-6 py-2.5 rounded-lg bg-[#C44B27] hover:bg-[#A63C1D] text-[#FAF9F6] text-[15px] font-semibold transition-colors cursor-pointer"
                    >
                      <span>Continue to Contact Info</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: Contact Info + A2P SMS Opt-In */}
              {step === 3 && (
                <div className="space-y-6">
                  <div className="space-y-1.5">
                    <h2
                      id="intake-heading"
                      className="font-display text-[25px] font-bold text-[#1A1D20]"
                    >
                      Homeowner contact &amp; SMS dispatch consent
                    </h2>
                    <p className="font-mono text-[13px] text-[#5F666E]">
                      Selected: {form.systemType}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="intake-name"
                        className="block text-[13px] font-medium text-[#5F666E]"
                      >
                        Full Name *
                      </label>
                      <input
                        id="intake-name"
                        type="text"
                        value={form.fullName}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, fullName: e.target.value }));
                          if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                        }}
                        placeholder="Elena Vance"
                        className="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg bg-[#F4F2EE] border border-[#1A1D20]/16 text-[15px] text-[#1A1D20] focus:border-[#C44B27] focus:outline-none"
                      />
                      {errors.fullName && (
                        <p role="alert" className="text-[13px] text-[#C44B27]">
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="intake-phone"
                        className="block text-[13px] font-medium text-[#5F666E]"
                      >
                        Mobile Phone *
                      </label>
                      <input
                        id="intake-phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, phone: e.target.value }));
                          if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                        }}
                        placeholder="(541) 555-0192"
                        className="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg bg-[#F4F2EE] border border-[#1A1D20]/16 text-[15px] text-[#1A1D20] font-mono focus:border-[#C44B27] focus:outline-none"
                      />
                      {errors.phone && (
                        <p role="alert" className="text-[13px] text-[#C44B27]">
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="intake-email"
                        className="block text-[13px] font-medium text-[#5F666E]"
                      >
                        Email Address *
                      </label>
                      <input
                        id="intake-email"
                        type="email"
                        value={form.email}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, email: e.target.value }));
                          if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                        }}
                        placeholder="elena@example.com"
                        className="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg bg-[#F4F2EE] border border-[#1A1D20]/16 text-[15px] text-[#1A1D20] focus:border-[#C44B27] focus:outline-none"
                      />
                      {errors.email && (
                        <p role="alert" className="text-[13px] text-[#C44B27]">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="intake-zip"
                        className="block text-[13px] font-medium text-[#5F666E]"
                      >
                        Oregon Zip Code *
                      </label>
                      <input
                        id="intake-zip"
                        type="text"
                        inputMode="numeric"
                        maxLength={5}
                        value={form.zipCode}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, zipCode: e.target.value }));
                          if (errors.zipCode) setErrors((prev) => ({ ...prev, zipCode: undefined }));
                        }}
                        placeholder="97504"
                        className="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg bg-[#F4F2EE] border border-[#1A1D20]/16 text-[15px] text-[#1A1D20] font-mono focus:border-[#C44B27] focus:outline-none"
                      />
                      {errors.zipCode && (
                        <p role="alert" className="text-[13px] text-[#C44B27]">
                          {errors.zipCode}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* A2P 10DLC Compliant SMS Opt-In Checkbox */}
                  <div className="rounded-xl p-4 bg-[#F4F2EE] border border-[#1A1D20]/12">
                    <label
                      htmlFor="intake-sms-optin"
                      className="flex items-start gap-3 cursor-pointer"
                    >
                      <input
                        id="intake-sms-optin"
                        type="checkbox"
                        checked={form.smsOptIn}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, smsOptIn: e.target.checked }))
                        }
                        className="mt-1 w-4 h-4 accent-[#C44B27] shrink-0"
                      />
                      <span className="text-[13px] leading-relaxed text-[#5F666E]">
                        <strong className="text-[#1A1D20] font-semibold">
                          A2P SMS Dispatch Updates:
                        </strong>{' '}
                        I agree to receive appointment confirmations, technician en-route ETA texts,
                        and missed-call follow-up messages from Cascade Thermal &amp; Hearth.
                        Message &amp; data rates may apply. Reply STOP at any time to opt out.
                      </span>
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-2 min-h-[48px] px-5 py-2.5 rounded-lg border border-[#1A1D20]/16 bg-[#F4F2EE] hover:border-[#1A1D20] text-[#1A1D20] text-[14px] font-semibold transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Back</span>
                    </button>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 min-h-[48px] px-7 py-3 rounded-lg bg-[#C44B27] hover:bg-[#A63C1D] text-[#FAF9F6] text-[15px] font-semibold transition-colors cursor-pointer"
                    >
                      <span>Confirm Service Request</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        )}
      </section>

      {/* Tier 2 Interactive 60-Second Emergency Missed-Call Text-Back Engine */}
      {tier === 'tier2' && (
        <MissedCallSimulator webhookUrl={liveSmsWebhookUrl} />
      )}
    </div>
  );
}
