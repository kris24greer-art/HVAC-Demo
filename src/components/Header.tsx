import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { DemoTier, TabId } from '../types';

interface HeaderProps {
  activeTab: TabId;
  tier: DemoTier;
  onSelectTab: (tab: TabId) => void;
  onEmergencyDispatch: () => void;
}

interface NavItem {
  id: TabId;
  label: string;
  tier2Only?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'hvac', label: 'Heating & Cooling' },
  { id: 'chimney', label: 'Chimney & Hearth' },
  { id: 'gallery', label: 'Mechanical Gallery', tier2Only: true },
  { id: 'dispatch', label: 'Dispatch & Quote' },
];

export function Header({
  activeTab,
  tier,
  onSelectTab,
  onEmergencyDispatch,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const visibleTabs = NAV_ITEMS.filter((item) =>
    tier === 'tier1' ? !item.tier2Only : true
  ).map((item) =>
    tier === 'tier1' && item.id === 'dispatch'
      ? { ...item, label: 'Request Quote' }
      : item
  );

  const handleNavClick = (tabId: TabId) => {
    onSelectTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 bg-[#F4F2EE]/95 backdrop-blur-sm border-b border-[#1A1D20]/10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-[76px] flex items-center justify-between gap-6 lg:gap-8">
        {/* Zone 1: Single-element Architectural Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="font-display text-[19px] sm:text-[21px] font-bold tracking-[-0.025em] text-[#1A1D20] whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C44B27] text-left cursor-pointer"
        >
          Cascade Thermal &amp; Hearth
        </button>

        {/* Zone 2: Clean Single-Line Navigation Tabs */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 xl:gap-8"
        >
          {visibleTabs.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNavClick(item.id)}
                className={`relative py-2 text-[15px] font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C44B27] cursor-pointer ${
                  isActive
                    ? 'text-[#1A1D20] font-semibold'
                    : 'text-[#5F666E] hover:text-[#1A1D20]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-[2px] h-[2px] rounded-full transition-opacity duration-200 ${
                    isActive
                      ? 'bg-[#C44B27] opacity-100'
                      : 'bg-[#1A1D20]/30 opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Terracotta CTA + Mobile Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onEmergencyDispatch();
            }}
            className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-lg bg-[#C44B27] hover:bg-[#A63C1D] text-[#FAF9F6] text-[14px] font-semibold tracking-[-0.01em] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1D20] cursor-pointer"
          >
            24/7 Service Request
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#1A1D20]/15 text-[#1A1D20] hover:bg-[#1A1D20]/5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C44B27] cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[#1A1D20]/10 bg-[#FDFCFA] px-4 py-4 space-y-1.5"
        >
          {visibleTabs.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left min-h-[46px] px-3.5 py-2.5 rounded-lg text-[15px] font-medium flex items-center justify-between transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#1A1D20] text-[#FAF9F6]'
                    : 'text-[#1A1D20] hover:bg-[#1A1D20]/6'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span className="text-[12px] text-[#FAF9F6]/70">
                    Active
                  </span>
                )}
              </button>
            );
          })}
          <div className="pt-3 border-t border-[#1A1D20]/10">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onEmergencyDispatch();
              }}
              className="w-full min-h-[48px] px-4 py-3 rounded-lg bg-[#C44B27] hover:bg-[#A63C1D] text-[#FAF9F6] text-[15px] font-semibold transition-colors cursor-pointer"
            >
              24/7 Service Request
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
