import { useState } from 'react';
import { ChimneyHearthView } from './components/ChimneyHearthView';
import { DemoTierSwitcher } from './components/DemoTierSwitcher';
import { DispatchQuoteView } from './components/DispatchQuoteView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeatingCoolingView } from './components/HeatingCoolingView';
import { HeroHome } from './components/HeroHome';
import { MechanicalGalleryView } from './components/MechanicalGalleryView';
import { HvacAiConcierge } from './components/HvacAiConcierge';
import { TRIAGE_ISSUES } from './data/studioData';
import type {
  DemoTier,
  QuoteFormState,
  SeasonMode,
  ServiceCategory,
  TabId,
  TriageIssueId,
} from './types';
import { buildTriagePrefill, resolveTabForTier } from './utils/dispatchLogic';

const LIVE_SMS_WEBHOOK_URL = ""; // Paste Make.com or GoHighLevel webhook URL for live SMS

interface DispatchPrefillState {
  category: ServiceCategory;
  systemType: string;
  notes: string;
  urgency: QuoteFormState['urgency'];
  sourceLabel?: string;
}

export default function App() {
  const [tier, setTier] = useState<DemoTier>('tier2');
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [seasonMode, setSeasonMode] = useState<SeasonMode>('heating');
  const [dispatchPrefill, setDispatchPrefill] =
    useState<DispatchPrefillState | null>(null);

  const navigateToTab = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChangeTier = (nextTier: DemoTier) => {
    setTier(nextTier);
    setActiveTab((prev) => resolveTabForTier(prev, nextTier));
  };

  const handleEmergencyDispatch = () => {
    setDispatchPrefill({
      category: 'emergency-repair',
      systemType:
        seasonMode === 'cooling' && tier === 'tier2'
          ? 'Central Heat Pump / Dual-Fuel Hybrid'
          : 'Forced-Air Gas Furnace + Central A/C',
      notes:
        seasonMode === 'cooling' && tier === 'tier2'
          ? '24/7 Priority Cooling / Heat Pump service request.'
          : '24/7 Priority No-Heat / Heating dispatch request.',
      urgency: 'emergency-today',
      sourceLabel: '24/7 Priority Dispatch',
    });
    navigateToTab('dispatch');
  };

  const handleOpenTeardownLab = () => {
    setActiveTab('home');
    window.setTimeout(() => {
      document
        .getElementById('hvac-3d-teardown')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleTriageAction = (issueId: TriageIssueId) => {
    const prefill = buildTriagePrefill(issueId);
    const issue = TRIAGE_ISSUES.find((item) => item.id === issueId);
    setDispatchPrefill({
      ...prefill,
      sourceLabel: issue ? `Symptom Triage: ${issue.label}` : 'Symptom Triage',
    });
    navigateToTab('dispatch');
  };

  const handleServicePrefill = (params: {
    category: ServiceCategory;
    systemType: string;
    notes: string;
  }) => {
    setDispatchPrefill({
      ...params,
      urgency:
        params.category === 'emergency-repair'
          ? 'emergency-today'
          : params.category === 'chimney-service'
            ? 'within-48h'
            : 'planning-upgrade',
      sourceLabel: 'Service Specification',
    });
    navigateToTab('dispatch');
  };

  return (
    <div
      data-demo-tier={tier}
      data-season-mode={tier === 'tier1' ? 'heating' : seasonMode}
      className="min-h-screen flex flex-col bg-[#F4F2EE] text-[#1A1D20]"
    >
      <Header
        activeTab={activeTab}
        tier={tier}
        onSelectTab={navigateToTab}
        onEmergencyDispatch={handleEmergencyDispatch}
      />

      <main className="flex-1">
        {activeTab === 'home' && (
          <HeroHome
            tier={tier}
            seasonMode={seasonMode}
            onChangeSeasonMode={setSeasonMode}
            onSelectTriageAction={handleTriageAction}
            onBookPartRepair={handleServicePrefill}
            onNavigateTab={navigateToTab}
            onEmergencyDispatch={handleEmergencyDispatch}
          />
        )}

        {activeTab === 'hvac' && (
          <HeatingCoolingView
            tier={tier}
            onSelectService={handleServicePrefill}
            onOpenTeardownLab={handleOpenTeardownLab}
          />
        )}

        {activeTab === 'chimney' && (
          <ChimneyHearthView
            tier={tier}
            onBookChimney={handleServicePrefill}
          />
        )}

        {activeTab === 'gallery' && tier === 'tier2' && (
          <MechanicalGalleryView
            tier={tier}
            onRequestEstimate={handleServicePrefill}
          />
        )}

        {activeTab === 'dispatch' && (
          <DispatchQuoteView
            tier={tier}
            initialPrefill={dispatchPrefill}
            liveSmsWebhookUrl={LIVE_SMS_WEBHOOK_URL}
            onClearPrefill={() => setDispatchPrefill(null)}
          />
        )}
      </main>

      <Footer tier={tier} onSelectTab={navigateToTab} />
<HvacAiConcierge
        activeTab={activeTab}
        onNavigateTab={navigateToTab}
        onPrefillDispatch={(payload) => {
          setDispatchPrefill(payload);
        }}
      />
      <DemoTierSwitcher tier={tier} onChangeTier={handleChangeTier} />
    </div>
  );
}
