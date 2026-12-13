import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bot,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { STUDIO_INFO } from '../data/studioData';
import type { QuoteFormState, ServiceCategory, TabId } from '../types';

export interface HvacConciergePrefill {
  category: ServiceCategory;
  systemType: string;
  notes: string;
  urgency: QuoteFormState['urgency'];
  sourceLabel?: string;
}

interface HvacAiConciergeProps {
  activeTab: TabId;
  onNavigateTab: (tab: TabId) => void;
  onPrefillDispatch: (payload: HvacConciergePrefill) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  suggestedTab?: TabId;
  suggestedLabel?: string;
  prefill?: HvacConciergePrefill;
}

const DEFAULT_AGENT_ENDPOINT = 'https://kcg-agent.kris24greer.workers.dev';

const HVAC_KNOWLEDGE_BASE = `
Business: ${STUDIO_INFO.name} (${STUDIO_INFO.region})
Service Area: ${STUDIO_INFO.serviceTowns}
Phone: ${STUDIO_INFO.phone} | Email: ${STUDIO_INFO.email} | License: ${STUDIO_INFO.ccbLicense}
Hours: ${STUDIO_INFO.hours}
Core Services:
- 24/7 Priority Heating & Cooling Repair (furnaces blowing cold air, frozen/loud heat pumps, ignition/sensor faults, airflow/filter checks)
- High-Efficiency System Replacement & Upgrades (heat pumps, dual-fuel hybrid systems, condensing furnaces, copper/hydronic craft)
- Chimney & Hearth Services (CSIA-style Level 1 & 2 sweeps, video flue inspections, creosote removal, crown/cap/draft checks)
- Interactive 3D HVAC Teardown & Mechanical Gallery (before-and-after mechanical room transformations)
Safety & Pricing Rules: Never invent binding prices or final quotes; explain what drives fit or urgency and guide visitors to the Dispatch / Quote tab.
Valid navigation tabs for suggestedAction.tab: #dispatch, #hvac, #chimney, #gallery
`.trim();

const STARTER_PROMPTS = [
  'Furnace blowing cold air—what should I check?',
  'Heat pump icing up in Medford fog',
  'Chimney sweep & inspection details',
  'Book a dispatch or replacement quote',
];

function mapHvacTab(rawTab?: string): TabId | undefined {
  if (!rawTab) return undefined;
  const cleaned = rawTab.replace(/^#/, '').trim().toLowerCase();
  if (cleaned === 'dispatch' || cleaned === 'quote' || cleaned === 'consultation') return 'dispatch';
  if (cleaned === 'hvac' || cleaned === 'heating' || cleaned === 'cooling' || cleaned === 'services') return 'hvac';
  if (cleaned === 'chimney' || cleaned === 'hearth') return 'chimney';
  if (cleaned === 'gallery' || cleaned === 'projects' || cleaned === 'before-after') return 'gallery';
  return undefined;
}

function buildLocalHvacFallback(input: string): Omit<ChatMessage, 'id' | 'role'> {
  const q = input.toLowerCase();

  if (q.includes('chimney') || q.includes('hearth') || q.includes('creosote') || q.includes('flue') || q.includes('sweep')) {
    return {
      text: `${STUDIO_INFO.name} (${STUDIO_INFO.ccbLicense}) provides chimney sweeps, inspections, and hearth care across ${STUDIO_INFO.serviceTowns}. We can pre-fill a chimney service request on the Dispatch tab.`,
      suggestedTab: 'chimney',
      suggestedLabel: 'Explore Chimney & Hearth',
      prefill: {
        category: 'chimney-service',
        systemType: 'Wood Stove / Fireplace Flue & Chimney',
        urgency: 'within-48h',
        notes: input.trim(),
        sourceLabel: 'Studio AI Concierge',
      },
    };
  }

  if (q.includes('cold') || q.includes('frozen') || q.includes('no heat') || q.includes('emergency') || q.includes('loud') || q.includes('repair')) {
    const isHeatPump = q.includes('heat pump') || q.includes('iced') || q.includes('frost');
    return {
      text: `${STUDIO_INFO.name} offers ${STUDIO_INFO.hours} across ${STUDIO_INFO.serviceTowns}. I can pre-fill a priority diagnostic request on the Dispatch tab so our team has your system details ready.`,
      suggestedTab: 'dispatch',
      suggestedLabel: 'Open Dispatch Form (Pre-Filled)',
      prefill: {
        category: 'emergency-repair',
        systemType: isHeatPump
          ? 'Central Heat Pump / Dual-Fuel Hybrid'
          : 'Forced-Air Gas Furnace + Central A/C',
        urgency: 'emergency-today',
        notes: input.trim(),
        sourceLabel: 'Studio AI Concierge',
      },
    };
  }

  if (q.includes('gallery') || q.includes('before') || q.includes('after') || q.includes('3d') || q.includes('teardown')) {
    return {
      text: `You can explore our mechanical room transformations on the Gallery tab or inspect the interactive 3D HVAC teardown on the Home tab.`,
      suggestedTab: 'gallery',
      suggestedLabel: 'View Mechanical Gallery',
    };
  }

  return {
    text: `I'm the AI Concierge for ${STUDIO_INFO.name} in ${STUDIO_INFO.region}. Ask about heating/cooling triage, system upgrades, or chimney service—or jump straight to the Dispatch & Quote form.`,
    suggestedTab: 'dispatch',
    suggestedLabel: 'Go to Dispatch & Quote',
    prefill: {
      category: 'system-replacement',
      systemType: 'Central Heat Pump / Dual-Fuel Hybrid',
      urgency: 'planning-upgrade',
      notes: input.trim(),
      sourceLabel: 'Studio AI Concierge',
    },
  };
}

export function HvacAiConcierge({
  activeTab,
  onNavigateTab,
  onPrefillDispatch,
}: HvacAiConciergeProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Welcome to ${STUDIO_INFO.name} (${STUDIO_INFO.region}). Ask about heating/cooling issues, system replacements, or chimney service—or pre-fill a dispatch request.`,
      suggestedTab: 'dispatch',
      suggestedLabel: 'Open Dispatch Form',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen, isTyping]);

  const resetChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        text: `Welcome to ${STUDIO_INFO.name} (${STUDIO_INFO.region}). Ask about heating/cooling issues, system replacements, or chimney service—or pre-fill a dispatch request.`,
        suggestedTab: 'dispatch',
        suggestedLabel: 'Open Dispatch Form',
      },
    ]);
    setInput('');
  };

  const handleSend = async (rawText?: string) => {
    const content = (rawText ?? input).trim();
    if (!content || isTyping) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: content,
    };

    const nextConversation = [...messages, userMsg];
    setMessages(nextConversation);
    if (!rawText) setInput('');
    setIsTyping(true);

    const fallback = buildLocalHvacFallback(content);
    const endpoint =
      (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_KCG_AGENT_URL ||
      DEFAULT_AGENT_ENDPOINT;

    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 12000);

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          messages: nextConversation.slice(-10).map((m) => ({
            role: m.role,
            text: m.text,
          })),
          siteContext: {
            businessName: STUDIO_INFO.name,
            location: STUDIO_INFO.region,
            phone: STUDIO_INFO.phone,
            hours: STUDIO_INFO.hours,
            activeTab,
            knowledgeBase: HVAC_KNOWLEDGE_BASE,
          },
        }),
      });

      window.clearTimeout(timeout);

      if (res.ok) {
        const data = (await res.json()) as {
          reply?: string;
          message?: string;
          text?: string;
          suggestedAction?: { label?: string; tab?: string };
          prefillData?: {
            name?: string;
            phone?: string;
            email?: string;
            serviceType?: string;
            notes?: string;
          };
        };

        const remoteText = data.reply || data.message || data.text;
        if (remoteText && typeof remoteText === 'string') {
          const mappedTab = mapHvacTab(data.suggestedAction?.tab) ?? fallback.suggestedTab;
          const mappedLabel =
            data.suggestedAction?.label?.trim() || fallback.suggestedLabel;

          const basePrefill: HvacConciergePrefill = fallback.prefill ?? {
            category: 'system-replacement',
            systemType: 'Central Heat Pump / Dual-Fuel Hybrid',
            urgency: 'planning-upgrade',
            notes: content,
            sourceLabel: 'Studio AI Concierge',
          };

          const mergedPrefill: HvacConciergePrefill = {
            ...basePrefill,
            systemType: data.prefillData?.serviceType?.trim() || basePrefill.systemType,
            notes: data.prefillData?.notes?.trim() || basePrefill.notes || content,
            sourceLabel: 'Studio AI Concierge',
          };

          setMessages((prev) => [
            ...prev,
            {
              id: `a-${Date.now()}`,
              role: 'assistant',
              text: remoteText,
              suggestedTab: mappedTab,
              suggestedLabel: mappedLabel,
              prefill: mergedPrefill,
            },
          ]);
          setIsTyping(false);
          return;
        }
      }
    } catch {
      // Fall back smoothly to local HVAC concierge reply if network times out
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        ...fallback,
      },
    ]);
    setIsTyping(false);
  };

  const applySuggestion = (msg: ChatMessage) => {
    if (msg.prefill) {
      onPrefillDispatch(msg.prefill);
    }
    if (msg.suggestedTab) {
      onNavigateTab(msg.suggestedTab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setIsOpen(false);
  };

  return (
    <div className="fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6">
      {isOpen && (
        <div
          role="dialog"
          aria-label="Ask Thermal AI Concierge"
          className="mb-3 flex h-[470px] w-[calc(100vw-2rem)] max-w-[380px] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#12161F]/95 text-[#F6F7F9] shadow-2xl backdrop-blur-xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 bg-[#0D1017] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C81E2B]/20 text-[#F04452] ring-1 ring-[#C81E2B]/40">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold tracking-wider text-white uppercase">
                  Ask Thermal AI
                </p>
                <p className="text-[11px] text-[#9BA5B4]">
                  Cascade Thermal · Dispatch Concierge
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={resetChat}
                title="Reset conversation"
                className="rounded-lg p-1.5 text-[#9BA5B4] transition hover:bg-white/10 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close concierge"
                className="rounded-lg p-1.5 text-[#9BA5B4] transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto px-4 py-3.5 text-xs leading-relaxed"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 ${
                    m.role === 'user'
                      ? 'bg-[#C81E2B] text-white'
                      : 'border border-white/10 bg-[#1A202C] text-[#E5E9F0]'
                  }`}
                >
                  {m.text}
                </div>

                {m.role === 'assistant' && m.suggestedTab && (
                  <button
                    type="button"
                    onClick={() => applySuggestion(m)}
                    className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-[#C81E2B]/40 bg-[#C81E2B]/15 px-3 py-1 text-[11px] font-medium text-[#FF7A85] transition hover:bg-[#C81E2B]/25"
                  >
                    <span>{m.suggestedLabel ?? 'Continue'}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 text-[11px] text-[#9BA5B4]">
                <Bot className="h-3.5 w-3.5 animate-pulse text-[#F04452]" />
                <span>Checking HVAC & hearth details...</span>
              </div>
            )}
          </div>

          {/* Starter prompts */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-white/10 bg-[#0F131B] px-3 py-2">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void handleSend(prompt)}
                className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-[#C5CDD9] transition hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="flex items-center gap-2 border-t border-white/10 bg-[#0D1017] p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about heat pumps, furnaces, or chimney..."
              className="flex-1 rounded-xl border border-white/10 bg-[#171C27] px-3 py-2 text-xs text-white placeholder-[#7E8796] focus:border-[#C81E2B] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label="Send message"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#C81E2B] text-white transition hover:bg-[#DF2635] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Pill */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="group inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#12161F] px-4 py-2.5 text-xs font-semibold tracking-wide text-white shadow-xl transition hover:border-[#C81E2B]/60 hover:bg-[#181E2A]"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#C81E2B] text-white transition group-hover:scale-105">
          <MessageSquare className="h-3.5 w-3.5" />
        </span>
        <span>Ask Thermal AI</span>
      </button>
    </div>
  );
}
