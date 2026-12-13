import { ArrowRight } from 'lucide-react';
import {
  BEFORE_AFTER_SPECS,
  CRAFT_GALLERY_ITEMS,
  HOMEOWNER_REVIEWS,
  STUDIO_IMAGES,
} from '../data/studioData';
import type { DemoTier, ServiceCategory } from '../types';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { ResilientImage } from './ResilientImage';

interface MechanicalGalleryViewProps {
  tier: DemoTier;
  onRequestEstimate: (params: {
    category: ServiceCategory;
    systemType: string;
    notes: string;
  }) => void;
}

export function MechanicalGalleryView({
  tier,
  onRequestEstimate,
}: MechanicalGalleryViewProps) {
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 lg:pt-12 space-y-14">
      {/* Page Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-8 border-b border-[#1A1D20]/10">
        <div className="lg:col-span-8 space-y-2.5">
          <p className="font-mono text-[13px] text-[#5F666E]">
            Mechanical Craftsmanship Archive · Interactive Retrofit Inspection
          </p>
          <h1
            className="font-display text-[32px] sm:text-[42px] font-bold tracking-[-0.028em] leading-[1.1] text-[#1A1D20]"
            style={{ textWrap: 'balance' }}
          >
            Showroom-clean mechanical rooms, photographed unedited.
          </h1>
        </div>
        <div className="lg:col-span-4">
          <p className="text-[16px] leading-relaxed text-[#5F666E]">
            Drag across the mechanical closet retrofit below to compare legacy flex-duct clutter
            against custom galvanized plenums and sealed variable-speed air handling.
          </p>
        </div>
      </div>

      {/* Interactive Before / After Mechanical Room Showcase */}
      <section aria-labelledby="before-after-heading" className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-mono text-[13px] text-[#C44B27] font-medium">
              {BEFORE_AFTER_SPECS.location}
            </p>
            <h2
              id="before-after-heading"
              className="font-display text-[26px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#1A1D20]"
            >
              {BEFORE_AFTER_SPECS.title}
            </h2>
            <p className="font-mono text-[13px] text-[#5F666E]">
              {BEFORE_AFTER_SPECS.specLine}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onRequestEstimate({
                category: 'system-replacement',
                systemType: 'Forced-Air Gas Furnace + Central A/C Replacement',
                notes: 'Interested in a full mechanical room and high-efficiency furnace/heat pump retrofit.',
              })
            }
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-lg bg-[#1A1D20] hover:bg-[#C44B27] text-[#FAF9F6] text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <span>Request Retrofit Quote</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div
          className={`p-5 sm:p-7 ${
            tier === 'tier2'
              ? 'arch-card-tier2'
              : 'rounded-2xl bg-[#FDFCFA] border border-[#1A1D20]/10'
          }`}
        >
          <BeforeAfterSlider
            beforeSrc={STUDIO_IMAGES.mechBefore}
            afterSrc={STUDIO_IMAGES.mechAfter}
            beforeAlt="Before remodel: rusted 1984 residential gas furnace with tangled silver flex ductwork inside utility closet"
            afterAlt="After remodel: spotless modern charcoal and brushed steel high-efficiency furnace with straight custom galvanized sheet metal plenum"
            beforeLabel="Before · 1984 Furnace & Flex Ducts"
            afterLabel="After · 98% AFUE Variable-Speed Plenum"
          />

          <div className="mt-6 pt-6 border-t border-[#1A1D20]/10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <p className="lg:col-span-6 text-[15px] leading-relaxed text-[#5F666E]">
              {BEFORE_AFTER_SPECS.summary}
            </p>
            <div className="lg:col-span-6 grid grid-cols-3 gap-4 border-t lg:border-t-0 lg:border-l border-[#1A1D20]/10 pt-4 lg:pt-0 lg:pl-6">
              {BEFORE_AFTER_SPECS.metrics.map((metric) => (
                <div key={metric.label}>
                  <p className="font-mono text-[12px] text-[#5F666E]">{metric.label}</p>
                  <p className="font-display text-[22px] font-bold text-[#1A1D20] mt-1 tabular-nums">
                    {metric.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Precision Craft Photo Pair */}
      <section aria-labelledby="craft-pair-heading" className="space-y-6">
        <div className="space-y-1.5">
          <p className="font-mono text-[13px] text-[#5F666E]">
            Field Photography · Heat Pumps &amp; Mechanical Room Piping
          </p>
          <h2
            id="craft-pair-heading"
            className="font-display text-[26px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#1A1D20]"
          >
            Detail studies from recent Rogue Valley installations
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {CRAFT_GALLERY_ITEMS.map((item) => (
            <article
              key={item.id}
              className={`overflow-hidden flex flex-col justify-between ${
                tier === 'tier2'
                  ? 'arch-card-tier2'
                  : 'rounded-2xl bg-[#FDFCFA] border border-[#1A1D20]/10'
              }`}
            >
              <div>
                <div className="aspect-[4/3] overflow-hidden bg-[#1A1D20]">
                  <ResilientImage
                    src={item.image}
                    alt={item.alt}
                    fallbackLabel={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                  />
                </div>
                <div className="p-7 space-y-3">
                  <p className="font-mono text-[12px] text-[#5F666E]">
                    {item.location} · {item.specLine}
                  </p>
                  <h3 className="font-display text-[22px] font-bold tracking-[-0.02em] text-[#1A1D20]">
                    {item.title}
                  </h3>
                  <p className="text-[15px] leading-relaxed text-[#5F666E]">
                    {item.caption}
                  </p>
                </div>
              </div>

              <div className="px-7 pb-7 pt-5 border-t border-[#1A1D20]/10 grid grid-cols-3 gap-3">
                {item.metrics.map((metric) => (
                  <div key={metric.label}>
                    <p className="font-mono text-[12px] text-[#5F666E]">{metric.label}</p>
                    <p className="font-mono text-[14px] font-semibold text-[#1A1D20] mt-0.5 tabular-nums">
                      {metric.value}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Verified-Style Rogue Valley Homeowner Reviews */}
      <section aria-labelledby="reviews-heading" className="space-y-6 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-[#1A1D20]/10">
          <div className="space-y-1.5">
            <p className="font-mono text-[13px] text-[#5F666E]">
              Rogue Valley Client Dossiers · Ashland, Medford &amp; Grants Pass
            </p>
            <h2
              id="reviews-heading"
              className="font-display text-[26px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#1A1D20]"
            >
              Verified homeowner outcomes
            </h2>
          </div>
          <p className="font-mono text-[13px] text-[#1A1D20] tabular-nums">
            4.9 / 5.0 Avg · 310+ Southern Oregon Projects
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {HOMEOWNER_REVIEWS.map((review) => (
            <blockquote
              key={review.id}
              className={`p-7 flex flex-col justify-between space-y-5 ${
                tier === 'tier2'
                  ? 'arch-card-tier2'
                  : 'rounded-2xl bg-[#FDFCFA] border border-[#1A1D20]/10'
              }`}
            >
              <div className="space-y-3">
                <p className="font-mono text-[12px] text-[#C44B27] font-medium">
                  {review.outcomeMetric}
                </p>
                <p className="text-[15px] leading-[1.68] text-[#1A1D20]">
                  “{review.quote}”
                </p>
              </div>

              <footer className="pt-4 border-t border-[#1A1D20]/10 space-y-1">
                <p className="font-display text-[16px] font-bold text-[#1A1D20]">
                  {review.name}
                </p>
                <p className="font-mono text-[12px] text-[#5F666E]">
                  {review.location}
                </p>
                <p className="font-mono text-[12px] text-[#5F666E]">
                  {review.projectType}
                </p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>
    </div>
  );
}
