import { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { clampSliderPercent } from '../utils/dispatchLogic';
import { ResilientImage } from './ResilientImage';

interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeAlt: string;
  afterAlt: string;
  beforeLabel: string;
  afterLabel: string;
}

export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeAlt,
  afterAlt,
  beforeLabel,
  afterLabel,
}: BeforeAfterSliderProps) {
  const [percent, setPercent] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = ((clientX - rect.left) / rect.width) * 100;
    setPercent(clampSliderPercent(ratio));
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    updateFromClientX(event.clientX);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(event.clientX);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setIsDragging(false);
  };

  return (
    <div className="space-y-4">
      <div
        ref={containerRef}
        data-testid="before-after-stage"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative w-full aspect-[16/9] rounded-xl overflow-hidden select-none touch-none bg-[#1A1D20] border border-[#1A1D20]/15 cursor-ew-resize"
      >
        {/* Base Layer: AFTER (Spotless Modern Mechanical Room) */}
        <ResilientImage
          src={afterSrc}
          alt={afterAlt}
          fallbackLabel="After: Showroom Mechanical Install"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />

        {/* Clipped Layer: BEFORE (1984 Rusted Furnace & Flex Ducts) */}
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none"
          style={{ clipPath: `inset(0 ${100 - percent}% 0 0)` }}
        >
          <ResilientImage
            src={beforeSrc}
            alt={beforeAlt}
            fallbackLabel="Before: Legacy 1984 Furnace Closet"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Corner Architectural Captions */}
        <div className="absolute top-3.5 left-3.5 z-10 rounded-lg bg-[#1A1D20]/88 backdrop-blur-xs text-[#FAF9F6] px-3.5 py-1.5 font-mono text-[12px] pointer-events-none">
          {beforeLabel}
        </div>
        <div className="absolute top-3.5 right-3.5 z-10 rounded-lg bg-[#1A1D20]/88 backdrop-blur-xs text-[#FAF9F6] px-3.5 py-1.5 font-mono text-[12px] pointer-events-none">
          {afterLabel}
        </div>

        {/* Vertical Divider Hairline & Tactile Handle */}
        <div
          aria-hidden="true"
          className="absolute top-0 bottom-0 z-20 w-[2px] bg-[#FAF9F6] shadow-[0_0_12px_rgba(26,29,32,0.65)] pointer-events-none"
          style={{ left: `${percent}%` }}
        >
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-11 h-11 rounded-full bg-[#1A1D20] border-2 border-[#FAF9F6] text-[#FAF9F6] flex items-center justify-center shadow-lg">
            <MoveHorizontal className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Accessible Range Control & Quick Presets */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-3 flex-1">
          <label
            htmlFor="mechanical-comparison-range"
            className="font-mono text-[13px] text-[#5F666E] whitespace-nowrap"
          >
            Compare Split
          </label>
          <input
            id="mechanical-comparison-range"
            type="range"
            min={4}
            max={96}
            value={percent}
            aria-label="Before and after mechanical room comparison slider"
            onChange={(e) => setPercent(clampSliderPercent(Number(e.target.value)))}
            className="w-full h-2 accent-[#C44B27] cursor-pointer"
          />
          <span className="font-mono text-[13px] text-[#1A1D20] font-semibold w-12 text-right tabular-nums">
            {percent}%
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setPercent(92)}
            className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-[#1A1D20]/15 bg-[#FDFCFA] hover:border-[#1A1D20] font-mono text-[12px] text-[#1A1D20] transition-colors cursor-pointer"
          >
            Show Before
          </button>
          <button
            type="button"
            onClick={() => setPercent(50)}
            className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-[#1A1D20]/15 bg-[#FDFCFA] hover:border-[#1A1D20] font-mono text-[12px] text-[#1A1D20] transition-colors cursor-pointer"
          >
            50 / 50
          </button>
          <button
            type="button"
            onClick={() => setPercent(8)}
            className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-[#1A1D20]/15 bg-[#FDFCFA] hover:border-[#1A1D20] font-mono text-[12px] text-[#1A1D20] transition-colors cursor-pointer"
          >
            Show After
          </button>
        </div>
      </div>
    </div>
  );
}
