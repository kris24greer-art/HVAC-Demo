import { ArrowRight, Box, Check } from 'lucide-react';
import { HVAC_SERVICES, STUDIO_IMAGES } from '../data/studioData';
import type { DemoTier, ServiceCategory } from '../types';
import { ResilientImage } from './ResilientImage';

interface HeatingCoolingViewProps {
  tier: DemoTier;
  onSelectService: (params: {
    category: ServiceCategory;
    systemType: string;
    notes: string;
  }) => void;
  onOpenTeardownLab: () => void;
}

export function HeatingCoolingView({
  tier,
  onSelectService,
  onOpenTeardownLab,
}: HeatingCoolingViewProps) {
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 lg:pt-14 space-y-16">
      {/* Section Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-8 border-b border-[#1A1D20]/12">
        <div className="lg:col-span-8 space-y-3">
          <p className="font-mono text-[13px] font-medium text-[#2B6A8E]">
            Southern Oregon’s 3 Most Popular Climate Systems · Medford &amp; Ashland
          </p>
          <h1
            className="font-display text-[34px] sm:text-[44px] font-bold tracking-[-0.03em] leading-[1.1] text-[#1A1D20]"
            style={{ textWrap: 'balance' }}
          >
            Proven heating &amp; cooling built for the Rogue Valley.
          </h1>
        </div>
        <div className="lg:col-span-4 space-y-4">
          <p className="text-[16px] leading-relaxed text-[#5F666E]">
            We specialize exclusively in the three systems Southern Oregon homeowners rely on
            most—central heat pumps, ductless mini-splits, and forced-air gas + A/C.
          </p>
          <button
            type="button"
            onClick={onOpenTeardownLab}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border border-[#1A1D20]/18 bg-[#FDFCFA] hover:border-[#C44B27] hover:text-[#C44B27] text-[#1A1D20] text-[14px] font-semibold transition-colors cursor-pointer"
          >
            <Box className="w-4 h-4 text-[#C44B27]" aria-hidden="true" />
            <span>Explore 3D HVAC Tear-Down Lab</span>
          </button>
        </div>
      </div>

      {/* 3-Column Southern Oregon Popular Systems Showcase */}
      <section aria-label="Most Popular Southern Oregon Heating and Cooling Systems">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {HVAC_SERVICES.map((service) => (
            <article
              key={service.index}
              className={`flex flex-col justify-between p-6 sm:p-7 ${
                tier === 'tier2'
                  ? 'arch-card-tier2'
                  : 'rounded-2xl bg-[#FDFCFA] border border-[#1A1D20]/12'
              }`}
            >
              <div className="space-y-5">
                <div className="pb-4 border-b border-[#1A1D20]/10 space-y-2">
                  <p className="font-mono text-[12px] text-[#5F666E] leading-relaxed">
                    {service.index}. {service.specLine}
                  </p>
                  <h2 className="font-display text-[24px] font-bold tracking-tight text-[#1A1D20] leading-snug">
                    {service.title}
                  </h2>
                </div>

                <p className="text-[15px] leading-[1.65] text-[#5F666E]">
                  {service.summary}
                </p>

                <ul className="space-y-3 pt-1">
                  {service.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-[15px] text-[#1A1D20] leading-snug"
                    >
                      <Check
                        className="w-4 h-4 text-[#2B6A8E] shrink-0 mt-1"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6 mt-6 border-t border-[#1A1D20]/10 space-y-4">
                <p className="text-[13px] font-medium text-[#1A1D20]/80">
                  {service.warrantyNote}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onSelectService({
                      category: service.prefillCategory,
                      systemType: service.prefillSystemType,
                      notes: service.prefillNotes,
                    })
                  }
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-lg bg-[#1A1D20] hover:bg-[#C44B27] text-[#FAF9F6] text-[14px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C44B27] cursor-pointer"
                >
                  <span>{service.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Installation Proof Pair */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pt-2">
        <div
          className={`lg:col-span-6 overflow-hidden flex flex-col ${
            tier === 'tier2'
              ? 'arch-card-tier2'
              : 'rounded-2xl border border-[#1A1D20]/12 bg-[#FDFCFA]'
          }`}
        >
          <div className="aspect-[4/3] overflow-hidden bg-[#1A1D20]">
            <ResilientImage
              src={STUDIO_IMAGES.craftHeatPump}
              alt="Clean high-efficiency inverter heat pump outdoor installation on concrete pad"
              fallbackLabel="Inverter Heat Pump Installation"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 sm:p-7 space-y-2 flex-1 flex flex-col justify-between">
            <div>
              <p className="font-mono text-[13px] text-[#2B6A8E] font-medium">
                Cold-Climate Inverter Heat Pumps · -15°F Rated
              </p>
              <h3 className="font-display text-[22px] font-bold text-[#1A1D20] mt-1.5">
                Architectural exterior placement &amp; concealed line sets.
              </h3>
            </div>
            <p className="text-[15px] text-[#5F666E] leading-relaxed pt-1">
              Outdoor condensers sit on poured level concrete pads with vibration isolation risers
              and matte line-hide channels matched cleanly to cedar and dark-metal siding.
            </p>
          </div>
        </div>

        <div
          className={`lg:col-span-6 overflow-hidden flex flex-col ${
            tier === 'tier2'
              ? 'arch-card-tier2'
              : 'rounded-2xl border border-[#1A1D20]/12 bg-[#FDFCFA]'
          }`}
        >
          <div className="aspect-[4/3] overflow-hidden bg-[#1A1D20]">
            <ResilientImage
              src={STUDIO_IMAGES.craftCopperHydronic}
              alt="Precision soldered copper piping manifold with brass isolation valves"
              fallbackLabel="Precision Copper Mechanical Work"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 sm:p-7 space-y-2 flex-1 flex flex-col justify-between">
            <div>
              <p className="font-mono text-[13px] text-[#C44B27] font-medium">
                Wildfire Smoke Filtration &amp; Clean Mechanicals
              </p>
              <h3 className="font-display text-[22px] font-bold text-[#1A1D20] mt-1.5">
                Serviceable copper manifolds &amp; MERV-16 air cabinets.
              </h3>
            </div>
            <p className="text-[15px] text-[#5F666E] leading-relaxed pt-1">
              Every forced-air and dual-fuel install is pressure-tested, balanced for low noise,
              and prepped to accept high-capacity MERV-13/16 filters for late-summer smoke season.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
