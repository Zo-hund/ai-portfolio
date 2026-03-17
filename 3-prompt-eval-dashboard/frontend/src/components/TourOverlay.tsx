import { useState, useEffect, useLayoutEffect, useRef } from "react";

export interface TourStep {
  id: string;
  title: string;
  context: string;
  problem: string;
  solution: string;
  targetSelector?: string;
}

interface TourOverlayProps {
  steps: TourStep[];
  storageKey: string;
  onDone: () => void;
}

interface Rect { top: number; left: number; width: number; height: number }

const PAD = 12;

export function TourOverlay({ steps, storageKey, onDone }: TourOverlayProps) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [targetRect, setTargetRect] = useState<Rect | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // Only show once per session
  useEffect(() => {
    if (!sessionStorage.getItem(storageKey)) setVisible(true);
  }, [storageKey]);

  // Update spotlight rect when step changes
  useLayoutEffect(() => {
    if (!visible) return;
    const step = steps[index];
    if (!step.targetSelector) { setTargetRect(null); return; }
    const el = document.querySelector(step.targetSelector);
    if (!el) { setTargetRect(null); return; }
    const r = el.getBoundingClientRect();
    setTargetRect({ top: r.top, left: r.left, width: r.width, height: r.height });
  }, [index, visible, steps]);

  if (!visible) return null;

  const step = steps[index];
  const isFirst = index === 0;
  const isLast = index === steps.length - 1;

  function dismiss() {
    sessionStorage.setItem(storageKey, "1");
    setVisible(false);
    onDone();
  }

  function next() {
    if (isLast) dismiss();
    else setIndex(i => i + 1);
  }

  function back() { if (!isFirst) setIndex(i => i - 1); }

  // Card position: below spotlight if target exists and there's room, else centered
  let cardStyle: React.CSSProperties = {
    position: "fixed",
    zIndex: 9999,
    maxWidth: 420,
    width: "calc(100vw - 32px)",
  };

  if (targetRect) {
    const spaceBelow = window.innerHeight - (targetRect.top + targetRect.height + PAD);
    const cardH = 320;
    if (spaceBelow >= cardH) {
      cardStyle.top = targetRect.top + targetRect.height + PAD + 8;
      cardStyle.left = Math.min(
        Math.max(16, targetRect.left),
        window.innerWidth - 436
      );
    } else {
      cardStyle.bottom = window.innerHeight - targetRect.top + 8;
      cardStyle.left = Math.min(
        Math.max(16, targetRect.left),
        window.innerWidth - 436
      );
    }
  } else {
    // Centered
    cardStyle.top = "50%";
    cardStyle.left = "50%";
    cardStyle.transform = "translate(-50%, -50%)";
  }

  const vw = window.innerWidth;
  const vh = window.innerHeight;

  return (
    <>
      {/* Backdrop — 4-quad spotlight cutout */}
      {targetRect ? (
        <>
          {/* Top */}
          <div style={{ position:"fixed", inset:0, top:0, left:0, right:0, height: targetRect.top - PAD, background:"rgba(0,0,0,0.72)", zIndex:9990 }} />
          {/* Bottom */}
          <div style={{ position:"fixed", left:0, right:0, top: targetRect.top + targetRect.height + PAD, bottom:0, background:"rgba(0,0,0,0.72)", zIndex:9990 }} />
          {/* Left */}
          <div style={{ position:"fixed", left:0, top: targetRect.top - PAD, width: targetRect.left - PAD, height: targetRect.height + PAD * 2, background:"rgba(0,0,0,0.72)", zIndex:9990 }} />
          {/* Right */}
          <div style={{ position:"fixed", left: targetRect.left + targetRect.width + PAD, top: targetRect.top - PAD, right:0, height: targetRect.height + PAD * 2, background:"rgba(0,0,0,0.72)", zIndex:9990 }} />
          {/* Spotlight border glow */}
          <div style={{
            position:"fixed",
            top: targetRect.top - PAD,
            left: targetRect.left - PAD,
            width: targetRect.width + PAD * 2,
            height: targetRect.height + PAD * 2,
            borderRadius: 12,
            boxShadow: "0 0 0 2px rgba(99,102,241,0.6), 0 0 24px 4px rgba(99,102,241,0.25)",
            zIndex: 9991,
            pointerEvents: "none",
          }} />
          {/* Animated beacon */}
          <div style={{
            position:"fixed",
            top: targetRect.top - PAD - 6,
            left: targetRect.left + targetRect.width / 2 - 6,
            zIndex: 9992,
            pointerEvents: "none",
          }}>
            <span style={{
              display:"block", width:12, height:12, borderRadius:"50%",
              background:"rgba(99,102,241,1)",
              boxShadow:"0 0 0 0 rgba(99,102,241,0.5)",
              animation:"beacon-ping 1.4s cubic-bezier(0,0,0.2,1) infinite",
            }} />
          </div>
        </>
      ) : (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.75)", zIndex:9990 }} />
      )}

      {/* Tour card */}
      <div ref={cardRef} style={cardStyle} className="bg-gray-900 border border-indigo-500/40 rounded-2xl shadow-2xl p-6 text-gray-100" role="dialog" aria-modal="true">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-medium text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-full">
            {index + 1} of {steps.length}
          </span>
          <button onClick={dismiss} className="text-gray-600 hover:text-gray-400 text-lg leading-none transition-colors" aria-label="Close tour">✕</button>
        </div>

        <h3 className="text-base font-semibold text-white mb-4 leading-snug">{step.title}</h3>

        <div className="space-y-3 text-sm">
          <div className="flex gap-2.5">
            <span className="text-base mt-0.5 shrink-0">🔍</span>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-0.5">Context</p>
              <p className="text-gray-300 leading-relaxed">{step.context}</p>
            </div>
          </div>
          <div className="flex gap-2.5">
            <span className="text-base mt-0.5 shrink-0">⚠️</span>
            <div>
              <p className="text-xs font-semibold text-amber-500/80 uppercase tracking-wide mb-0.5">Problem</p>
              <p className="text-amber-200/80 leading-relaxed">{step.problem}</p>
            </div>
          </div>
          <div className="flex gap-2.5">
            <span className="text-base mt-0.5 shrink-0">✅</span>
            <div>
              <p className="text-xs font-semibold text-emerald-500/80 uppercase tracking-wide mb-0.5">Solution</p>
              <p className="text-emerald-200/80 leading-relaxed">{step.solution}</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between mt-5 pt-4 border-t border-gray-800">
          <button onClick={dismiss} className="text-xs text-gray-600 hover:text-gray-400 transition-colors">
            Skip tour
          </button>
          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                onClick={back}
                className="px-3 py-1.5 rounded-lg text-xs text-gray-400 border border-gray-700 hover:border-gray-500 transition-colors"
              >
                ← Back
              </button>
            )}
            <button
              onClick={next}
              className="px-4 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
            >
              {isLast ? "Done ✓" : "Next →"}
            </button>
          </div>
        </div>
      </div>

      {/* Beacon keyframe injected once */}
      <style>{`
        @keyframes beacon-ping {
          0%   { box-shadow: 0 0 0 0 rgba(99,102,241,0.6); }
          70%  { box-shadow: 0 0 0 10px rgba(99,102,241,0); }
          100% { box-shadow: 0 0 0 0 rgba(99,102,241,0); }
        }
      `}</style>
    </>
  );
}
