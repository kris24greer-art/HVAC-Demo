import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import type { DemoTier } from '../types';

interface DemoTierSwitcherProps {
  tier: DemoTier;
  onChangeTier: (tier: DemoTier) => void;
}

export function DemoTierSwitcher({ tier, onChangeTier }: DemoTierSwitcherProps) {
  const [collapsed, setCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setCollapsed(true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (collapsed) {
    return (
      <div className="fixed bottom-3 left-3 sm:bottom-4 sm:left-4 z-40">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          aria-label="Expand KCG Demo tier switcher"
          className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-1.5 rounded-full bg-[#1A1D20]/95 backdrop-blur-md text-[#FAF9F6] border border-[#FAF9F6]/18 shadow-lg text-[11px] font-mono hover:bg-[#25292E] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C44B27] cursor-pointer"
        >
          <Layers className="w-3.5 h-3.5 text-[#C44B27] shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">
            KCG Demo: {tier === 'tier2' ? 'Tier 2' : 'Tier 1'}
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-[#FAF9F6]/65 shrink-0" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="KCG Demo tier switcher"
      className="fixed bottom-3 left-3 sm:bottom-4 sm:left-4 z-40 max-w-[calc(100vw-1.5rem)] rounded-full bg-[#1A1D20]/94 backdrop-blur-md text-[#FAF9F6] border border-[#FAF9F6]/18 shadow-xl px-2.5 py-1.5"
    >
      <div className="flex items-center gap-2">
        <span className="font-mono text-[11px] text-[#FAF9F6]/70 pl-1.5 whitespace-nowrap shrink-0">
          KCG Demo:
        </span>

        <div
          role="group"
          aria-label="Select website tier"
          className="inline-flex items-center rounded-full bg-[#FAF9F6]/8 p-0.5 border border-[#FAF9F6]/12"
        >
          <button
            type="button"
            aria-pressed={tier === 'tier1'}
            onClick={() => onChangeTier('tier1')}
            className={`min-h-[32px] px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              tier === 'tier1'
                ? 'bg-[#FAF9F6] text-[#1A1D20] font-semibold'
                : 'text-[#FAF9F6]/75 hover:text-white'
            }`}
          >
            Tier 1
          </button>
          <button
            type="button"
            aria-pressed={tier === 'tier2'}
            onClick={() => onChangeTier('tier2')}
            className={`min-h-[32px] px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              tier === 'tier2'
                ? 'bg-[#C44B27] text-[#FAF9F6] font-semibold'
                : 'text-[#FAF9F6]/75 hover:text-white'
            }`}
          >
            Tier 2 Bespoke 3D
          </button>
        </div>

        <span className="hidden lg:inline font-mono text-[11px] text-[#FAF9F6]/65 pl-0.5 pr-1 whitespace-nowrap shrink-0">
          {tier === 'tier1' ? '$995 + $149/mo' : '$1,495 + $349/mo'}
        </span>

        <button
          type="button"
          onClick={() => setCollapsed(true)}
          aria-label="Collapse KCG Demo tier switcher"
          className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[#FAF9F6]/65 hover:text-white hover:bg-[#FAF9F6]/10 transition-colors shrink-0 cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
