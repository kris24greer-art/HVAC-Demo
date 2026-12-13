import { ArrowRight, Check } from 'lucide-react';
import {
  CHIMNEY_SERVICES,
  CHIMNEY_TIMELINE,
  STUDIO_IMAGES,
} from '../data/studioData';
import type { DemoTier, ServiceCategory } from '../types';
import { ResilientImage } from './ResilientImage';

interface ChimneyHearthViewProps {
  tier: DemoTier;
  onBookChimney: (params: {
    category: ServiceCategory;
    systemType: string;
    notes: string;
  }) => void;
}

export function ChimneyHearthView({
  tier,
  onBookChimney,
}: ChimneyHearthViewProps) {
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 lg:pt-14 space-y-16">
      {/* Editorial Header + Hearth Feature */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch pb-10 border-b border-[#1A1D20]/10">
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <p className="font-mono text-[13px] text-[#C44B27] font-medium">
              Chimney &amp; Hearth Studio · HEPA Zero-Soot Protocol · Rogue Valley
            </p>
            <h1
              className="font-display text-[34px] sm:text-[44px] font-bold tracking-[-0.028em] leading-[1.1] text-[#1A1D20]"
              style={{ textWrap: 'balance' }}
            >
              Wood &amp; gas fireplace care, sweeps, and winter flue safety.
            </h1>
            <p className="text-[16px] leading-[1.68] text-[#5F666E]">
              Southern Oregon’s pine and oak heating season builds hidden Stage 2 creosote quickly.
              Our chimney specialists pair negative-pressure HEPA containment with high-definition
              internal video scoping so your hearth burns safely and cleanly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() =>
                onBookChimney({
                  category: 'chimney-service',
                  systemType: 'Wood Fireplace / Chimney Flue',
                  notes: 'Requesting CSIA-style chimney sweep and Level 2 winter safety inspection.',
                })
              }
              className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-lg bg-[#C44B27] hover:bg-[#A63C1D] text-[#FAF9F6] text-[15px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1D20] cursor-pointer"
            >
              <span>Schedule Chimney Sweep &amp; Scan</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
            <span className="font-mono text-[13px] text-[#5F666E]">
              75–90 Min On-Site · Written Insurance Report
            </span>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full min-h-[300px] rounded-2xl overflow-hidden border border-[#1A1D20]/12 bg-[#1A1D20] relative">
            <ResilientImage
              src={STUDIO_IMAGES.heroHeating}
              alt="Architectural wood-burning recessed hearth glowing inside modern Oregon home"
              fallbackLabel="Architectural Hearth & Chimney Craft"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1A1D20]/88 via-[#1A1D20]/35 to-transparent p-6 pt-16 text-[#FAF9F6]">
              <p className="font-mono text-[12px] text-[#FAF9F6]/80">
                NFPA 211 Standards · Wood &amp; Direct-Vent Gas Hearths
              </p>
              <p className="font-display text-[19px] font-semibold mt-1">
                Verified draft draw, clean ceramic glass, zero indoor ash fallout.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Dedicated Chimney & Hearth Pillars */}
      <section aria-label="Chimney and Hearth Services">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {CHIMNEY_SERVICES.map((service) => (
            <article
              key={service.index}
              className={`p-7 sm:p-8 flex flex-col justify-between space-y-5 ${
                tier === 'tier2'
                  ? 'arch-card-tier2'
                  : 'rounded-2xl bg-[#FDFCFA] border border-[#1A1D20]/10'
              }`}
            >
              <div className="space-y-4">
                <div className="pb-4 border-b border-[#1A1D20]/10 space-y-1.5">
                  <p className="font-mono text-[12px] text-[#5F666E]">
                    {service.index}. {service.specLine}
                  </p>
                  <h2 className="font-display text-[23px] font-bold tracking-[-0.02em] text-[#1A1D20]">
                    {service.title}
                  </h2>
                </div>
                <p className="text-[15px] leading-[1.68] text-[#5F666E]">
                  {service.description}
                </p>
                <ul className="space-y-2.5 pt-1">
                  {service.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-[15px] text-[#1A1D20]"
                    >
                      <Check
                        className="w-4 h-4 text-[#C44B27] shrink-0 mt-1"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Calm 4-Step Winter Safety Inspection Timeline */}
      <section
        aria-labelledby="chimney-timeline-heading"
        className="rounded-2xl bg-[#1A1D20] text-[#F4F2EE] p-8 sm:p-10 lg:p-12"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#F4F2EE]/12">
          <div className="space-y-2">
            <p className="font-mono text-[13px] text-[#E68A6B]">
              CSIA-Style Winter Safety Protocol · Total Time ~80 Minutes
            </p>
            <h2
              id="chimney-timeline-heading"
              className="font-display text-[28px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#FAF9F6]"
            >
              Our 4-step chimney inspection timeline
            </h2>
          </div>
          <button
            type="button"
            onClick={() =>
              onBookChimney({
                category: 'chimney-service',
                systemType: 'Real Estate Level 2 Chimney Inspection',
                notes: 'Scheduling the 4-step winter chimney sweep & HD camera safety inspection.',
              })
            }
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-lg bg-[#FAF9F6] hover:bg-[#C44B27] text-[#1A1D20] hover:text-[#FAF9F6] text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <span>Book 4-Step Inspection</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 pt-8">
          {CHIMNEY_TIMELINE.map((item) => (
            <li
              key={item.step}
              className="rounded-xl p-6 bg-[#25292E] border border-[#F4F2EE]/10 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 font-mono text-[12px] pb-3 border-b border-[#F4F2EE]/10">
                  <span className="text-[#E68A6B] font-medium">{item.step}</span>
                  <span className="text-[#F4F2EE]/65">{item.duration}</span>
                </div>
                <h3 className="font-display text-[19px] font-semibold text-[#FAF9F6] leading-snug">
                  {item.title}
                </h3>
                <p className="text-[14px] leading-relaxed text-[#F4F2EE]/80">
                  {item.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
