import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  PhoneMissed,
  RotateCcw,
  Send,
  Smartphone,
} from 'lucide-react';
import {
  buildMissedCallHomeownerSms,
  buildOwnerDispatchAlert,
  formatPhoneDisplay,
} from '../utils/dispatchLogic';
import type { SmsThreadMessage } from '../types';

interface MissedCallSimulatorProps {
  webhookUrl: string;
}

const QUICK_REPLIES = [
  { id: 'urgent-medford', label: 'YES 97504 — No heat', isUrgent: true },
  { id: 'urgent-ashland', label: 'YES 97520 — Furnace out', isUrgent: true },
  { id: 'morning-callback', label: 'Not urgent — Call tomorrow', isUrgent: false },
] as const;

type SimulationPhase = 'idle' | 'ringing' | 'sms-sent' | 'replied';

export function MissedCallSimulator({ webhookUrl }: MissedCallSimulatorProps) {
  const [prospectName, setProspectName] = useState('');
  const [prospectPhone, setProspectPhone] = useState('');
  const [inputError, setInputError] = useState('');

  const [phase, setPhase] = useState<SimulationPhase>('idle');
  const [secondsLeft, setSecondsLeft] = useState(8);
  const [homeownerMessages, setHomeownerMessages] = useState<SmsThreadMessage[]>([]);
  const [ownerAlert, setOwnerAlert] = useState<{
    headline: string;
    summary: string;
    isUrgent: boolean;
    timestamp: string;
  } | null>(null);
  const [webhookStatus, setWebhookStatus] = useState<string>('');

  const activeNameRef = useRef('Hannah');
  const activePhoneRef = useRef('(541) 555-0192');

  useEffect(() => {
    if (phase !== 'ringing' && phase !== 'sms-sent') return;
    if (secondsLeft <= 0) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        const next = Math.max(0, prev - 1);
        if (next === 5 && phase === 'ringing') {
          setPhase('sms-sent');
          setHomeownerMessages([
            {
              id: 'auto-text-1',
              sender: 'studio',
              text: buildMissedCallHomeownerSms(activeNameRef.current),
              timestamp: '9:15 PM · 00:42s after missed call',
            },
          ]);
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase, secondsLeft]);

  const fireWebhookIfConfigured = async (payload: Record<string, unknown>) => {
    if (!webhookUrl.trim()) {
      setWebhookStatus('Simulation Mode (set LIVE_SMS_WEBHOOK_URL for live Make/GHL POST)');
      return;
    }

    try {
      setWebhookStatus('Dispatching JSON webhook...');
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        setWebhookStatus('Live webhook POST delivered (HTTP 200)');
      } else {
        setWebhookStatus(`Webhook returned HTTP ${response.status} — simulation continued`);
      }
    } catch {
      setWebhookStatus('Webhook unreachable from browser CORS — simulation continued');
    }
  };

  const handleStartSimulation = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanedName = prospectName.trim();
    if (!cleanedName) {
      setInputError('Enter a name (for example, Hannah) to personalize the missed-call SMS.');
      return;
    }

    setInputError('');
    const formattedPhone = formatPhoneDisplay(prospectPhone);
    activeNameRef.current = cleanedName;
    activePhoneRef.current = formattedPhone;

    setHomeownerMessages([]);
    setOwnerAlert(null);
    setSecondsLeft(8);
    setPhase('ringing');

    void fireWebhookIfConfigured({
      event: 'missed_call_triggered',
      studio: 'Cascade Thermal & Hearth',
      prospectName: cleanedName,
      phone: formattedPhone,
      callTime: '9:15 PM',
      timestamp: new Date().toISOString(),
    });
  };

  const handleQuickReply = (replyLabel: string, isUrgent: boolean) => {
    if (phase === 'idle' || phase === 'ringing') return;

    const alertData = buildOwnerDispatchAlert({
      prospectName: activeNameRef.current,
      phoneDisplay: activePhoneRef.current,
      replyText: replyLabel,
      isUrgent,
    });

    setHomeownerMessages((prev) => [
      ...prev,
      {
        id: `reply-${Date.now()}`,
        sender: 'homeowner',
        text: replyLabel,
        timestamp: '9:16 PM · Delivered',
      },
      {
        id: `confirm-${Date.now() + 1}`,
        sender: 'studio',
        text: isUrgent
          ? `Confirmed, ${activeNameRef.current}. Our on-call Medford lead tech has been alerted and will call you within 10 minutes with a firm arrival ETA.`
          : `Got it, ${activeNameRef.current}. We logged your request for our 7:30 AM dispatch desk and will text before calling.`,
        timestamp: '9:16 PM · Auto-Confirm',
      },
    ]);

    setOwnerAlert({
      headline: alertData.headline,
      summary: alertData.summary,
      isUrgent,
      timestamp: '9:16 PM · Instant Push + SMS',
    });

    setPhase('replied');
    setSecondsLeft(0);
    void fireWebhookIfConfigured(alertData.payload);
  };

  const handleReset = () => {
    setPhase('idle');
    setSecondsLeft(8);
    setHomeownerMessages([]);
    setOwnerAlert(null);
    setWebhookStatus('');
    setInputError('');
  };

  return (
    <section
      id="sms-engine-section"
      aria-labelledby="sms-engine-heading"
      className="scroll-mt-24 rounded-2xl bg-[#1A1D20] text-[#F4F2EE] border border-[#1A1D20] p-6 sm:p-8 lg:p-10 space-y-8"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#F4F2EE]/12">
        <div className="space-y-2">
          <p className="font-mono text-[13px] text-[#E68A6B]">
            Tier 2 Automation Engine · 60-Second Missed-Call Recovery
          </p>
          <h2
            id="sms-engine-heading"
            className="font-display text-[28px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#FAF9F6]"
            style={{ textWrap: 'balance' }}
          >
            Simulate a 9:15 PM No-Heat Missed Call
          </h2>
          <p className="text-[15px] leading-relaxed text-[#F4F2EE]/78 max-w-2xl">
            When a freezing homeowner calls while technicians are on a job, Cascade Thermal texts
            back automatically before they dial the next contractor on Google.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {phase !== 'idle' && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border border-[#F4F2EE]/25 hover:border-[#F4F2EE]/60 text-[#FAF9F6] font-mono text-[13px] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Demo</span>
            </button>
          )}
        </div>
      </div>

      {/* Prospect Input Controls */}
      <form
        onSubmit={handleStartSimulation}
        noValidate
        className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-xl bg-[#25292E] p-5 border border-[#F4F2EE]/10"
      >
        <div className="md:col-span-4 space-y-1.5">
          <label
            htmlFor="sim-prospect-name"
            className="block text-[13px] font-medium text-[#F4F2EE]/80"
          >
            Your First Name *
          </label>
          <input
            id="sim-prospect-name"
            type="text"
            value={prospectName}
            onChange={(e) => {
              setProspectName(e.target.value);
              if (inputError) setInputError('');
            }}
            placeholder="e.g. Elena"
            className="w-full min-h-[46px] px-3.5 py-2 rounded-lg bg-[#1A1D20] border border-[#F4F2EE]/20 focus:border-[#C44B27] focus:outline-none text-[15px] text-[#FAF9F6] placeholder:text-[#F4F2EE]/35"
          />
        </div>

        <div className="md:col-span-4 space-y-1.5">
          <label
            htmlFor="sim-prospect-phone"
            className="block text-[13px] font-medium text-[#F4F2EE]/80"
          >
            Mobile Number (Optional)
          </label>
          <input
            id="sim-prospect-phone"
            type="tel"
            value={prospectPhone}
            onChange={(e) => setProspectPhone(e.target.value)}
            placeholder="(541) 555-0192"
            className="w-full min-h-[46px] px-3.5 py-2 rounded-lg bg-[#1A1D20] border border-[#F4F2EE]/20 focus:border-[#C44B27] focus:outline-none text-[15px] text-[#FAF9F6] placeholder:text-[#F4F2EE]/35 font-mono"
          />
        </div>

        <div className="md:col-span-4">
          <button
            type="submit"
            disabled={phase === 'ringing'}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-lg bg-[#C44B27] hover:bg-[#A63C1D] disabled:opacity-60 text-[#FAF9F6] text-[14px] font-semibold whitespace-nowrap transition-colors cursor-pointer"
          >
            <PhoneMissed className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {phase === 'idle'
                ? 'Trigger 9:15 PM Missed Call'
                : phase === 'ringing'
                  ? `Sending Text-Back (${secondsLeft}s)...`
                  : 'Re-Run Missed Call Demo'}
            </span>
          </button>
        </div>

        {inputError && (
          <p
            role="alert"
            className="md:col-span-12 font-mono text-[13px] text-[#F2A087] pt-1"
          >
            {inputError}
          </p>
        )}

        {/* Live 8-Second Sequence Readout */}
        <div className="md:col-span-12 flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-[#F4F2EE]/10 font-mono text-[12px] text-[#F4F2EE]/70">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#E68A6B] shrink-0" aria-hidden="true" />
            <span>
              {phase === 'idle' && 'Ready · 8-second live countdown simulates full 60-second recovery window'}
              {phase === 'ringing' &&
                `Live Countdown: 00:0${secondsLeft} remaining · Missed call detected, firing instant SMS...`}
              {phase === 'sms-sent' &&
                (secondsLeft > 0
                  ? `Live Countdown: 00:0${secondsLeft} remaining · Auto-SMS delivered — tap a quick reply on Homeowner’s Phone`
                  : 'Auto-SMS delivered · Tap a quick reply on Homeowner’s Phone to alert dispatch')}
              {phase === 'replied' && 'Recovery Complete · Priority Dispatch Alert delivered to Owner’s Phone'}
            </span>
          </div>
          {webhookStatus && <span className="text-[#F4F2EE]/60">{webhookStatus}</span>}
        </div>
      </form>

      {/* Dual Smartphone Visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Smartphone 1: Homeowner's Phone */}
        <div className="rounded-xl bg-[#121417] border border-[#F4F2EE]/14 p-6 flex flex-col justify-between min-h-[410px]">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3.5 border-b border-[#F4F2EE]/12">
              <div className="flex items-center gap-2.5">
                <Smartphone className="w-4 h-4 text-[#FAF9F6]/70" aria-hidden="true" />
                <div>
                  <p className="font-display text-[16px] font-semibold text-[#FAF9F6]">
                    Homeowner’s Phone
                  </p>
                  <p className="font-mono text-[12px] text-[#F4F2EE]/60">
                    {phase === 'idle'
                      ? prospectPhone.trim() || '(541) 555-0192'
                      : activePhoneRef.current}
                  </p>
                </div>
              </div>
              <span className="font-mono text-[12px] text-[#F4F2EE]/60">9:15 PM</span>
            </div>

            {phase === 'idle' && (
              <div className="py-12 text-center space-y-2">
                <p className="font-mono text-[13px] text-[#F4F2EE]/65">
                  Awaiting Missed Call Trigger
                </p>
                <p className="text-[14px] text-[#F4F2EE]/55 max-w-xs mx-auto">
                  Enter a name above and click “Trigger 9:15 PM Missed Call” to watch the instant
                  SMS recovery flow.
                </p>
              </div>
            )}

            {phase !== 'idle' && (
              <div className="space-y-3">
                <div className="rounded-lg p-3.5 bg-[#25292E] border border-[#C44B27]/40 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <PhoneMissed className="w-4 h-4 text-[#E68A6B] shrink-0" aria-hidden="true" />
                    <span className="text-[14px] text-[#FAF9F6] font-medium">
                      Missed Call · Cascade Thermal &amp; Hearth
                    </span>
                  </div>
                  <span className="font-mono text-[12px] text-[#F4F2EE]/60">9:15 PM</span>
                </div>

                {phase === 'ringing' && (
                  <div className="rounded-lg p-3.5 bg-[#1A1D20] border border-[#F4F2EE]/12 font-mono text-[13px] text-[#F4F2EE]/75">
                    Voicemail detected · Automated SMS firing in {Math.max(1, secondsLeft - 5)}s...
                  </div>
                )}

                {homeownerMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-xl p-4 text-[14px] leading-relaxed ${
                      msg.sender === 'studio'
                        ? 'bg-[#25292E] border border-[#F4F2EE]/12 text-[#FAF9F6] mr-4'
                        : 'bg-[#2B6A8E] text-[#FAF9F6] ml-8'
                    }`}
                  >
                    <p>{msg.text}</p>
                    <p className="font-mono text-[11px] text-[#FAF9F6]/65 mt-1.5">
                      {msg.timestamp}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Interactive Quick-Reply Buttons on Homeowner's Phone */}
          {(phase === 'sms-sent' || phase === 'replied') && (
            <div className="pt-4 mt-4 border-t border-[#F4F2EE]/12 space-y-2.5">
              <p className="font-mono text-[12px] text-[#F4F2EE]/70">
                {phase === 'sms-sent'
                  ? 'Tap a Quick Reply as the Homeowner:'
                  : 'Try another Quick Reply:'}
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_REPLIES.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleQuickReply(option.label, option.isUrgent)}
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-lg bg-[#25292E] hover:bg-[#C44B27] border border-[#F4F2EE]/20 text-[#FAF9F6] text-[13px] font-medium transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{option.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Smartphone 2: Owner's / On-Call Dispatch Phone */}
        <div className="rounded-xl bg-[#121417] border border-[#F4F2EE]/14 p-6 flex flex-col justify-between min-h-[410px]">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3.5 border-b border-[#F4F2EE]/12">
              <div className="flex items-center gap-2.5">
                <Smartphone className="w-4 h-4 text-[#E68A6B]" aria-hidden="true" />
                <div>
                  <p className="font-display text-[16px] font-semibold text-[#FAF9F6]">
                    Owner’s Phone · On-Call Dispatch
                  </p>
                  <p className="font-mono text-[12px] text-[#F4F2EE]/60">
                    Cascade Thermal Lead Tech · Medford
                  </p>
                </div>
              </div>
              <span className="font-mono text-[12px] text-[#F4F2EE]/60">
                {ownerAlert ? '9:16 PM' : '9:15 PM'}
              </span>
            </div>

            {phase === 'idle' && (
              <div className="py-12 text-center space-y-2">
                <p className="font-mono text-[13px] text-[#F4F2EE]/65">
                  On-Call Standby
                </p>
                <p className="text-[14px] text-[#F4F2EE]/55 max-w-xs mx-auto">
                  When a homeowner replies YES to an urgent no-heat text, the owner receives an
                  escalated priority alert here immediately.
                </p>
              </div>
            )}

            {(phase === 'ringing' || phase === 'sms-sent') && (
              <div className="space-y-3">
                <div className="rounded-xl p-4 bg-[#25292E] border border-[#F4F2EE]/12 space-y-1.5">
                  <p className="font-mono text-[12px] text-[#F4F2EE]/65">
                    Auto-Responder Log · 9:15 PM
                  </p>
                  <p className="text-[15px] font-medium text-[#FAF9F6]">
                    {phase === 'ringing'
                      ? `Missed call logged from ${activeNameRef.current} (${activePhoneRef.current}). Preparing instant text-back...`
                      : `Calming text-back delivered to ${activeNameRef.current}. Monitoring for urgent YES reply...`}
                  </p>
                </div>
              </div>
            )}

            {ownerAlert && (
              <div
                data-testid="owner-priority-alert"
                className={`rounded-xl p-5 border space-y-3 ${
                  ownerAlert.isUrgent
                    ? 'bg-[#C44B27]/16 border-[#C44B27]'
                    : 'bg-[#2B6A8E]/18 border-[#2B6A8E]'
                }`}
              >
                <div className="flex items-center gap-2 font-mono text-[13px] font-semibold text-[#FAF9F6]">
                  {ownerAlert.isUrgent ? (
                    <AlertTriangle className="w-4 h-4 text-[#E68A6B] shrink-0" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-[#7BB8D8] shrink-0" aria-hidden="true" />
                  )}
                  <span>{ownerAlert.headline}</span>
                </div>

                <p className="text-[15px] leading-relaxed text-[#FAF9F6]">
                  {ownerAlert.summary}
                </p>

                <div className="pt-3 border-t border-[#FAF9F6]/15 flex items-center justify-between font-mono text-[12px] text-[#FAF9F6]/75">
                  <span>{ownerAlert.timestamp}</span>
                  <span>Lead Captured · Zero Lost Call</span>
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 mt-4 border-t border-[#F4F2EE]/12 flex items-center justify-between font-mono text-[12px] text-[#F4F2EE]/60">
            <span>Webhook Target: {webhookUrl.trim() ? 'Live URL Configured' : 'Local Simulation'}</span>
            <span>A2P 10DLC Compliant</span>
          </div>
        </div>
      </div>
    </section>
  );
}
