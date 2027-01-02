import React, { useEffect, useRef, useState } from 'react';

interface ClickBurst {
  id: number;
  x: number;
  y: number;
}

const SPARKLE_PARTICLES = [
  { angle: -65, dist: 28, color: '#EAB308', size: 5.5 },
  { angle: -15, dist: 32, color: '#0F766E', size: 5 },
  { angle: 35, dist: 26, color: '#F59E0B', size: 4.5 },
  { angle: 115, dist: 28, color: '#10B981', size: 5 },
  { angle: 175, dist: 30, color: '#FBBF24', size: 4.5 },
  { angle: 235, dist: 25, color: '#0D9488', size: 4.5 },
] as const;

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  if (target.closest('[contenteditable="true"]')) return true;
  return false;
}

/**
 * Lightweight mouse click ripple & sparkle micro-interaction.
 * Automatically disabled when clicking inside form inputs/editable fields
 * or when `prefers-reduced-motion: reduce` is active.
 */
export const HornbillCursorFollower: React.FC = () => {
  const [canRun, setCanRun] = useState<boolean>(false);
  const [bursts, setBursts] = useState<ClickBurst[]>([]);
  const burstIdRef = useRef<number>(0);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const sync = () => {
      setCanRun(!reducedMotion.matches);
    };
    sync();

    reducedMotion.addEventListener('change', sync);
    return () => {
      reducedMotion.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    if (!canRun) {
      setBursts([]);
      return;
    }

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      if (isEditableTarget(e.target)) return;

      const id = ++burstIdRef.current;
      setBursts((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY }]);

      window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 480);
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [canRun]);

  if (!canRun || bursts.length === 0) return null;

  return (
    <>
      <style>{`
        @keyframes clickRippleBurst {
          0% { transform: translate(-50%, -50%) scale(0.35); opacity: 0.72; }
          100% { transform: translate(-50%, -50%) scale(1.85); opacity: 0; }
        }
        @keyframes clickSparklePop {
          0% { transform: translate(-50%, -50%) translate(0px, 0px) scale(1) rotate(0deg); opacity: 0.95; }
          100% { transform: translate(-50%, -50%) translate(var(--fx), var(--fy)) scale(0.35) rotate(65deg); opacity: 0; }
        }
      `}</style>

      {bursts.map((burst) => (
        <div
          key={burst.id}
          aria-hidden="true"
          style={{
            position: 'fixed',
            left: burst.x,
            top: burst.y,
            zIndex: 9998,
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              position: 'absolute',
              width: 22,
              height: 22,
              borderRadius: '9999px',
              border: '1.5px solid #D97706',
              animation: 'clickRippleBurst 450ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
            }}
          />
          {SPARKLE_PARTICLES.map((p, i) => {
            const rad = (p.angle * Math.PI) / 180;
            const fx = `${(Math.cos(rad) * p.dist).toFixed(1)}px`;
            const fy = `${(Math.sin(rad) * p.dist).toFixed(1)}px`;
            return (
              <span
                key={i}
                style={
                  {
                    position: 'absolute',
                    width: p.size,
                    height: p.size * 1.45,
                    borderRadius: '60% 60% 45% 45%',
                    backgroundColor: p.color,
                    '--fx': fx,
                    '--fy': fy,
                    animation: 'clickSparklePop 450ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
                  } as React.CSSProperties
                }
              />
            );
          })}
        </div>
      ))}
    </>
  );
};
