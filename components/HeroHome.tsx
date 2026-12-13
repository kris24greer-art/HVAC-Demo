import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Flame,
  Phone,
  ShieldAlert,
  Snowflake,
  Wrench,
} from 'lucide-react';
import { STUDIO_IMAGES, STUDIO_INFO, TRIAGE_ISSUES } from '../data/studioData';
import type {
  DemoTier,
  SeasonMode,
  ServiceCategory,
  TabId,
  TriageIssueId,
} from '../types';
import { HvacTeardown3D } from './HvacTeardown3D';
import { ResilientImage } from './ResilientImage';

interface HeroHomeProps {
  tier: DemoTier;
  seasonMode: SeasonMode;
  onChangeSeasonMode: (mode: SeasonMode) => void;
  onSelectTriageAction: (issueId: TriageIssueId) => void;
  onBookPartRepair: (params: {
    category: ServiceCategory;
    systemType: string;
    notes: string;
  }) => void;
  onNavigateTab: (tab: TabId) => void;
  onEmergencyDispatch: () => void;
}

export function HeroHome({
  tier,
  seasonMode,
  onChangeSeasonMode,
  onSelectTriageAction,
  onBookPartRepair,
  onNavigateTab,
  onEmergencyDispatch,
}: HeroHomeProps) {
  const [selectedIssueId, setSelectedIssueId] =
    useState<TriageIssueId>('furnace-cold-air');
  const [scrollOffset, setScrollOffset] = useState(0);

  const effectiveSeason: SeasonMode = tier === 'tier1' ? 'heating' : seasonMode;
  const isHeating = effectiveSeason === 'heating';
  const activeIssue =
    TRIAGE_ISSUES.find((issue) => issue.id === selectedIssueId) ??
    TRIAGE_ISSUES[0];

  useEffect(() => {
    if (tier !== 'tier2') {
      setScrollOffset(0);
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) return;

    const handleScroll = () => {
      const clamped = Math.min(window.scrollY, 420);
      setScrollOffset(clamped * 0.035);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [tier]);

  const accentTextClass = isHeating ? 'text-[#C44B27]' : 'text-[#2B6A8E]';
  const accentBgClass = isHeating
    ? 'bg-[#C44B27] hover:bg-[#A63C1D]'
    : 'bg-[#2B6A8E] hover:bg-[#215471]';
  const accentBorderClass = isHeating
    ? 'border-[#C44B27]/30'
    : 'border-[#2B6A8E]/30';

  return (
    <div>
      {/* Split-Screen Architectural Comfort Hero */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-12 lg:pt-12 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Refined Editorial Headline, Season Mode Toggle, Dispatch Action */}
          <div className="lg:col-span-6 flex flex-col justify-between py-1 lg:py-2">
            <div className="space-y-5">
              {/* Unboxed Clean Spec Line (Comfortable 13px sizing, Zero Pills) */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] font-medium text-[#5F666E]">
                <span className={`font-semibold ${accentTextClass}`}>
                  24/7 Dispatch
                </span>
                <span aria-hidden="true">·</span>
                <span>Rogue Valley</span>
                <span aria-hidden="true">·</span>
                <span>{isHeating ? '98% AFUE Heating' : '22 SEER2 Inverter Cooling'}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-[13px]">{STUDIO_INFO.ccbLicense}</span>
              </div>

              <h1
                className="font-display font-bold text-[#1A1D20] tracking-[-0.03em] leading-[1.09]"
                style={{
                  fontSize: 'clamp(2.25rem, 3.8vw, 3.45rem)',
                  textWrap: 'balance',
                }}
              >
                {isHeating
                  ? 'Architectural heating & hearth craft built for Oregon winters.'
                  : 'Whisper-quiet heat pump cooling for Rogue Valley summers.'}
              </h1>

              <p className="text-[17px] leading-[1.65] text-[#5F666E] max-w-[52ch]">
                {isHeating
                  ? 'Central heat pumps, ductless mini-splits, forced-air gas furnace repair, and CSIA-style chimney sweeps serving Medford, Ashland, Central Point, and Grants Pass.'
                  : 'High-efficiency inverter heat pumps, zoned ductless mini-splits, and MERV-16 wildfire smoke filtration sized cleanly for 104°F Southern Oregon afternoons.'}
              </p>

              {/* Tier 2 Tactile Season Mode Thermostat Toggle */}
              {tier === 'tier2' && (
                <div className="pt-1">
                  <div className="inline-flex flex-col sm:flex-row sm:items-center gap-3 p-2 rounded-xl bg-[#FDFCFA] border border-[#1A1D20]/12">
                    <span className="text-[13px] font-medium text-[#5F666E] px-2.5 whitespace-nowrap">
                      Season Mode
                    </span>
                    <div
                      role="group"
                      aria-label="Season Mode Thermostat Toggle"
                      className="inline-flex items-center rounded-lg bg-[#F4F2EE] p-1 border border-[#1A1D20]/8"
                    >
                      <button
                        type="button"
                        aria-pressed={isHeating}
                        onClick={() => onChangeSeasonMode('heating')}
                        className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-md text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          isHeating
                            ? 'bg-[#C44B27] text-[#FAF9F6] shadow-xs'
                            : 'text-[#5F666E] hover:text-[#1A1D20]'
                        }`}
                      >
                        <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Winter Heating</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={!isHeating}
                        onClick={() => onChangeSeasonMode('cooling')}
                        className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-md text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          !isHeating
                            ? 'bg-[#2B6A8E] text-[#FAF9F6] shadow-xs'
                            : 'text-[#5F666E] hover:text-[#1A1D20]'
                        }`}
                      >
                        <Snowflake className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Summer Cooling</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Live Seasonal Dispatch Notice */}
              <div
                className={`p-4 rounded-xl bg-[#FDFCFA] border ${accentBorderClass} transition-colors duration-200`}
              >
                <p className="text-[14px] text-[#1A1D20] leading-relaxed">
                  <span className={`font-semibold ${accentTextClass}`}>
                    {isHeating ? 'Heating Dispatch: ' : 'Cooling Dispatch: '}
                  </span>
                  {isHeating
                    ? `Winter No-Heat Priority Dispatch Active — ${STUDIO_INFO.serviceTowns}`
                    : `Summer High-Efficiency Cooling Dispatch Active — ${STUDIO_INFO.serviceTowns}`}
                </p>
              </div>
            </div>

            {/* Primary CTA Row */}
            <div className="pt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onEmergencyDispatch}
                className={`inline-flex items-center justify-center gap-2.5 min-h-[50px] px-6 py-3 rounded-lg ${accentBgClass} text-[#FAF9F6] text-[15px] font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1D20] cursor-pointer`}
              >
                <span>
                  {isHeating
                    ? 'Request Priority Heating Dispatch'
                    : 'Schedule Heat Pump & Cooling Quote'}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <a
                href={STUDIO_INFO.phoneHref}
                className="inline-flex items-center justify-center gap-2 min-h-[50px] px-5 py-3 rounded-lg border border-[#1A1D20]/16 bg-[#FDFCFA] hover:border-[#1A1D20]/45 text-[#1A1D20] font-mono text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors"
              >
                <Phone className="w-4 h-4 text-[#5F666E] shrink-0" aria-hidden="true" />
                <span>{STUDIO_INFO.phone}</span>
              </a>
            </div>
          </div>

          {/* Right Column: Split-Screen Architectural Photography */}
          <div className="lg:col-span-6 flex">
            <div
              className={`w-full flex flex-col ${
                tier === 'tier2' ? 'arch-frame-3d' : ''
              }`}
              style={
                tier === 'tier2'
                  ? { transform: `translate3d(0, ${-scrollOffset}px, 0)` }
                  : undefined
              }
            >
              <div className="relative z-10 w-full min-h-[340px] sm:min-h-[430px] lg:h-full rounded-2xl overflow-hidden bg-[#1A1D20] border border-[#1A1D20]/14">
                <div
                  className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                    isHeating ? 'opacity-100' : 'opacity-0 pointer-events-none'
                  }`}
                >
                  <ResilientImage
                    src={STUDIO_IMAGES.heroHeating}
                    alt="Pacific Northwest modern living room at rainy dusk with flush blackened steel recessed hearth glowing warmly"
                    fallbackLabel="Winter Hearth & Radiant Heating"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div
                  className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                    !isHeating ? 'opacity-100' : 'opacity-0 pointer-events-none'
                  }`}
                >
                  <ResilientImage
                    src={STUDIO_IMAGES.heroCooling}
                    alt="Bright sunlit modern Southern Oregon living room with concealed architectural linear air diffusers and cedar beams"
                    fallbackLabel="Summer Concealed Linear Cooling"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1A1D20]/85 via-[#1A1D20]/40 to-transparent p-5 sm:p-6 pt-16">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 text-[#FAF9F6]">
                    <div>
                      <p className="text-[13px] text-[#FAF9F6]/80">
                        {isHeating
                          ? 'Ashland Foothills Residence · Dusk Envelope'
                          : 'East Medford Custom Home · Solar Peak Load'}
                      </p>
                      <p className="font-display text-[17px] sm:text-[18px] font-semibold tracking-tight mt-0.5">
                        {isHeating
                          ? 'Recessed Linear Hearth · 98% AFUE'
                          : 'Concealed Linear Diffusers · 22 SEER2'}
                      </p>
                    </div>
                    <p className="font-mono text-[13px] text-[#FAF9F6]/90 whitespace-nowrap">
                      {isHeating ? '69.0°F Indoor · 31°F Rain' : '70.0°F Indoor · 102°F Valley'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Architectural Proof Strip */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 rounded-2xl overflow-hidden border border-[#1A1D20]/10 bg-[#FDFCFA] divide-y sm:divide-y-0 divide-x divide-[#1A1D20]/8">
          <div className="p-5 sm:p-6">
            <p className="text-[13px] text-[#5F666E]">Oregon License</p>
            <p className="font-display text-[19px] font-bold text-[#1A1D20] mt-1 tabular-nums">
              {STUDIO_INFO.ccbLicense}
            </p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-[13px] text-[#5F666E]">Rogue Valley Top Systems</p>
            <p className="font-display text-[19px] font-bold text-[#1A1D20] mt-1">
              Heat Pumps &amp; Gas
            </p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-[13px] text-[#5F666E]">First-Visit Fix Rate</p>
            <p className="font-display text-[19px] font-bold text-[#1A1D20] mt-1 tabular-nums">
              88% Stocked Vans
            </p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-[13px] text-[#5F666E]">Service Territory</p>
            <p className="font-display text-[19px] font-bold text-[#1A1D20] mt-1">
              Rogue Valley, OR
            </p>
          </div>
        </div>
      </section>

      {/* Job-Centric Interactive "What's Going On?" Issue Triage Bar */}
      <section
        aria-labelledby="triage-heading"
        className="border-y border-[#1A1D20]/10 bg-[#FDFCFA]/80 py-14 lg:py-20"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="space-y-2">
              <p className="font-mono text-[13px] font-medium text-[#C44B27]">
                Interactive Symptom Diagnostic
              </p>
              <h2
                id="triage-heading"
                className="font-display text-[30px] sm:text-[36px] font-bold tracking-[-0.025em] text-[#1A1D20]"
                style={{ textWrap: 'balance' }}
              >
                What’s going on with your system today?
              </h2>
            </div>
            <p className="text-[16px] text-[#5F666E] max-w-md leading-relaxed">
              Select a common symptom to inspect likely mechanical causes, arrival windows, and
              safety guidance before requesting dispatch.
            </p>
          </div>

          {/* 4 Symptom Selector Buttons */}
          <div
            role="tablist"
            aria-label="Homeowner symptom triage options"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
          >
            {TRIAGE_ISSUES.map((issue, idx) => {
              const isSelected = issue.id === activeIssue.id;
              return (
                <button
                  key={issue.id}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => setSelectedIssueId(issue.id)}
                  className={`text-left min-h-[84px] p-4 sm:p-5 rounded-xl border transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C44B27] cursor-pointer ${
                    isSelected
                      ? 'bg-[#1A1D20] text-[#FAF9F6] border-[#1A1D20] shadow-md'
                      : 'bg-[#F4F2EE] text-[#1A1D20] border-[#1A1D20]/12 hover:border-[#1A1D20]/35'
                  }`}
                >
                  <p
                    className={`font-mono text-[12px] ${
                      isSelected ? 'text-[#FAF9F6]/70' : 'text-[#5F666E]'
                    }`}
                  >
                    0{idx + 1} · {issue.shortSpec.split('·')[0].trim()}
                  </p>
                  <p className="font-display text-[17px] font-semibold tracking-tight mt-1.5 leading-snug">
                    {issue.label}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Diagnostic Sheet */}
          <div
            role="tabpanel"
            aria-label={activeIssue.label}
            className={`mt-5 p-6 sm:p-8 ${
              tier === 'tier2'
                ? 'arch-card-tier2'
                : 'rounded-2xl bg-[#FDFCFA] border border-[#1A1D20]/12'
            }`}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-5">
                <div className="space-y-1.5 pb-4 border-b border-[#1A1D20]/10">
                  <p className="font-mono text-[13px] text-[#5F666E]">
                    {activeIssue.shortSpec}
                  </p>
                  <h3 className="font-display text-[26px] font-bold tracking-tight text-[#1A1D20]">
                    {activeIssue.label}
                  </h3>
                </div>

                <div>
                  <p className="text-[14px] font-semibold text-[#5F666E] mb-3">
                    Most Common Mechanical Causes
                  </p>
                  <ol className="space-y-3">
                    {activeIssue.commonCauses.map((cause, index) => (
                      <li
                        key={cause}
                        className="flex items-start gap-3 text-[16px] leading-relaxed text-[#1A1D20]"
                      >
                        <span className="font-mono text-[13px] text-[#C44B27] font-medium pt-1 shrink-0">
                          0{index + 1}.
                        </span>
                        <span>{cause}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between gap-5 lg:border-l lg:border-[#1A1D20]/10 lg:pl-8">
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-[#F4F2EE] border border-[#1A1D20]/10">
                    <div className="flex items-center gap-2 text-[13px] font-semibold text-[#1A1D20] mb-1.5">
                      <Wrench className="w-4 h-4 text-[#2B6A8E]" aria-hidden="true" />
                      <span>Typical Repair / Service Window</span>
                    </div>
                    <p className="text-[15px] text-[#1A1D20]/90 leading-relaxed">
                      {activeIssue.typicalWindow}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F4F2EE] border border-[#C44B27]/25">
                    <div className="flex items-center gap-2 text-[13px] font-semibold text-[#C44B27] mb-1.5">
                      <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Homeowner Safety Note</span>
                    </div>
                    <p className="text-[14px] text-[#1A1D20]/85 leading-relaxed">
                      {activeIssue.safetyNote}
                    </p>
                  </div>
                </div>

                <div className="pt-1 space-y-2">
                  <button
                    type="button"
                    onClick={() => onSelectTriageAction(activeIssue.id)}
                    className="w-full inline-flex items-center justify-center gap-2.5 min-h-[50px] px-6 py-3 rounded-lg bg-[#C44B27] hover:bg-[#A63C1D] text-[#FAF9F6] text-[15px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1D20] cursor-pointer"
                  >
                    <span>{activeIssue.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                  <p className="text-[13px] text-[#5F666E] text-center">
                    Pre-fills {activeIssue.prefillSystemType} in Dispatch &amp; Quote
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 3D HVAC System Tear-Down & Rebuild Studio */}
      <HvacTeardown3D onBookPartRepair={onBookPartRepair} />

      {/* Southern Oregon Studio Capabilities Bridge */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-4">
        <div className="rounded-2xl bg-[#1A1D20] text-[#F4F2EE] p-8 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-3">
              <p className="font-mono text-[13px] text-[#F4F2EE]/65">
                Rogue Valley Engineering · Southern Oregon
              </p>
              <h2
                className="font-display text-[28px] sm:text-[34px] font-bold tracking-[-0.025em] leading-[1.15] text-[#FAF9F6]"
                style={{ textWrap: 'balance' }}
              >
                Built for 104°F valley summers &amp; 20°F winter inversions.
              </h2>
              <p className="text-[16px] leading-relaxed text-[#F4F2EE]/75 pt-1">
                We focus exclusively on the heating, cooling, and hearth systems proven across
                Medford, Ashland, and Grants Pass—verified with digital airflow and combustion
                instruments on every job.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => onNavigateTab('hvac')}
                className="text-left p-5 rounded-xl bg-[#25292E] hover:bg-[#2E3339] border border-[#F4F2EE]/12 transition-colors flex flex-col justify-between min-h-[186px] cursor-pointer"
              >
                <div>
                  <p className="font-mono text-[12px] text-[#F4F2EE]/60">01 · Climate</p>
                  <h3 className="font-display text-[19px] font-semibold text-[#FAF9F6] mt-2">
                    Heating &amp; Cooling
                  </h3>
                  <p className="text-[14px] text-[#F4F2EE]/75 mt-2 leading-relaxed">
                    Central heat pumps, ductless mini-splits, and gas furnace + A/C systems.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#F08A68] mt-4">
                  <span>View Systems</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('chimney')}
                className="text-left p-5 rounded-xl bg-[#25292E] hover:bg-[#2E3339] border border-[#F4F2EE]/12 transition-colors flex flex-col justify-between min-h-[186px] cursor-pointer"
              >
                <div>
                  <p className="font-mono text-[12px] text-[#F4F2EE]/60">02 · Flue &amp; Fire</p>
                  <h3 className="font-display text-[19px] font-semibold text-[#FAF9F6] mt-2">
                    Chimney &amp; Hearth
                  </h3>
                  <p className="text-[14px] text-[#F4F2EE]/75 mt-2 leading-relaxed">
                    HEPA chimney sweeps, HD flue camera scans, and wood/gas fireplace service.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#F08A68] mt-4">
                  <span>View 4-Step Audit</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onNavigateTab(tier === 'tier2' ? 'gallery' : 'dispatch')
                }
                className="text-left p-5 rounded-xl bg-[#25292E] hover:bg-[#2E3339] border border-[#F4F2EE]/12 transition-colors flex flex-col justify-between min-h-[186px] cursor-pointer"
              >
                <div>
                  <p className="font-mono text-[12px] text-[#F4F2EE]/60">
                    {tier === 'tier2' ? '03 · Proof of Craft' : '03 · Fast Estimates'}
                  </p>
                  <h3 className="font-display text-[19px] font-semibold text-[#FAF9F6] mt-2">
                    {tier === 'tier2' ? 'Mechanical Gallery' : 'Request Quote'}
                  </h3>
                  <p className="text-[14px] text-[#F4F2EE]/75 mt-2 leading-relaxed">
                    {tier === 'tier2'
                      ? 'Drag across our 1984-to-98% AFUE mechanical room transformation.'
                      : 'Direct written estimates and emergency service booking across Rogue Valley.'}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#F08A68] mt-4">
                  <span>{tier === 'tier2' ? 'Inspect Work' : 'Open Form'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
