import { STUDIO_INFO } from '../data/studioData';
import type { DemoTier, TabId } from '../types';

interface FooterProps {
  tier: DemoTier;
  onSelectTab: (tab: TabId) => void;
}

export function Footer({ tier, onSelectTab }: FooterProps) {
  return (
    <footer className="bg-[#1A1D20] text-[#F4F2EE] border-t border-[#F4F2EE]/10 mt-20 pb-24 lg:pb-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#F4F2EE]/12">
          <div className="md:col-span-5 space-y-4">
            <p className="font-display text-[23px] font-bold tracking-[-0.02em] text-[#FAF9F6]">
              {STUDIO_INFO.name}
            </p>
            <p className="text-[15px] leading-relaxed text-[#F4F2EE]/78 max-w-md">
              Central heat pumps, ductless mini-splits, forced-air gas furnaces, and
              CSIA-style chimney service built for Southern Oregon homes.
            </p>
            <p className="font-mono text-[13px] text-[#F4F2EE]/65 tracking-[0.01em]">
              {STUDIO_INFO.region} · {STUDIO_INFO.ccbLicense}
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="font-mono text-[12px] text-[#F4F2EE]/55">Navigation</p>
            <ul className="space-y-2.5 text-[15px]">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('home')}
                  className="text-[#F4F2EE]/82 hover:text-white transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('hvac')}
                  className="text-[#F4F2EE]/82 hover:text-white transition-colors cursor-pointer"
                >
                  Heating &amp; Cooling
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('chimney')}
                  className="text-[#F4F2EE]/82 hover:text-white transition-colors cursor-pointer"
                >
                  Chimney &amp; Hearth
                </button>
              </li>
              {tier === 'tier2' && (
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectTab('gallery')}
                    className="text-[#F4F2EE]/82 hover:text-white transition-colors cursor-pointer"
                  >
                    Mechanical Gallery
                  </button>
                </li>
              )}
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('dispatch')}
                  className="text-[#F4F2EE]/82 hover:text-white transition-colors cursor-pointer"
                >
                  {tier === 'tier1' ? 'Request Quote' : 'Dispatch & Quote'}
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <p className="font-mono text-[12px] text-[#F4F2EE]/55">Rogue Valley Dispatch</p>
            <div className="space-y-2 text-[15px] text-[#F4F2EE]/85">
              <p>
                <a
                  href={STUDIO_INFO.phoneHref}
                  className="font-mono text-[16px] text-[#FAF9F6] hover:text-[#E68A6B] transition-colors"
                >
                  {STUDIO_INFO.phone}
                </a>
              </p>
              <p className="font-mono text-[14px] text-[#F4F2EE]/75">
                {STUDIO_INFO.email}
              </p>
              <p className="text-[14px] text-[#F4F2EE]/70">
                Serving {STUDIO_INFO.serviceTowns}
              </p>
              <p className="font-mono text-[12px] text-[#F4F2EE]/60 pt-1">
                {STUDIO_INFO.hours}
              </p>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[13px] text-[#F4F2EE]/60">
          <p>
            © {new Date().getFullYear()} {STUDIO_INFO.name}. Fictional Southern Oregon
            studio demonstration.
          </p>
          <p className="font-mono">
            Licensed · Bonded · Insured · {STUDIO_INFO.ccbLicense}
          </p>
        </div>
      </div>
    </footer>
  );
}
