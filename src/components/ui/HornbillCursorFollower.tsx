import React, { useEffect, useRef, useState } from 'react';

export interface HornbillCursorFollowerProps {
  enabled?: boolean;
}

interface ClickBurst {
  id: number;
  x: number;
  y: number;
}

const FEATHER_PARTICLES = [
  { angle: -65, dist: 28, color: '#EAB308', size: 6 },
  { angle: -15, dist: 32, color: '#0F766E', size: 5.5 },
  { angle: 35, dist: 26, color: '#F59E0B', size: 5 },
  { angle: 115, dist: 28, color: '#10B981', size: 5.5 },
  { angle: 175, dist: 30, color: '#FBBF24', size: 5 },
  { angle: 235, dist: 25, color: '#0D9488', size: 5 },
] as const;

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  if (target.closest('[contenteditable="true"]')) return true;
  return false;
}

export const HornbillCursorFollower: React.FC<HornbillCursorFollowerProps> = ({
  enabled = true,
}) => {
  const [canRun, setCanRun] = useState<boolean>(false);
  const [visible, setVisible] = useState<boolean>(false);
  const [gliding, setGliding] = useState<boolean>(false);
  const [swooping, setSwooping] = useState<boolean>(false);
  const [bursts, setBursts] = useState<ClickBurst[]>([]);

  const birdRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef({ x: -120, y: -120 });
  const targetRef = useRef({ x: -120, y: -120 });
  const facingRef = useRef<1 | -1>(1);
  const bankRef = useRef<number>(0);
  const lastMoveTimeRef = useRef<number>(0);
  const hasMovedRef = useRef<boolean>(false);
  const hiddenForTypingRef = useRef<boolean>(false);
  const lastTypingMouseRef = useRef({ x: 0, y: 0 });
  const burstIdRef = useRef<number>(0);
  const swoopTimerRef = useRef<number | null>(null);

  // Detect fine pointer & reduced-motion preference
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const finePointer = window.matchMedia('(pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const sync = () => {
      setCanRun(enabled && finePointer.matches && !reducedMotion.matches);
    };
    sync();

    finePointer.addEventListener('change', sync);
    reducedMotion.addEventListener('change', sync);
    return () => {
      finePointer.removeEventListener('change', sync);
      reducedMotion.removeEventListener('change', sync);
    };
  }, [enabled]);

  useEffect(() => {
    if (!canRun) {
      setVisible(false);
      setBursts([]);
      return;
    }

    let rafId = 0;
    let glideState = false;

    const tick = () => {
      const curr = posRef.current;
      const target = targetRef.current;
      const dx = target.x - curr.x;
      const dy = target.y - curr.y;

      curr.x += dx * 0.14;
      curr.y += dy * 0.14;

      if (Math.abs(dx) > 1.2) {
        facingRef.current = dx >= 0 ? 1 : -1;
      }

      const targetBank = Math.max(-14, Math.min(14, dy * 0.35 * facingRef.current));
      bankRef.current += (targetBank - bankRef.current) * 0.18;

      if (birdRef.current) {
        birdRef.current.style.transform = `translate3d(${curr.x.toFixed(1)}px, ${curr.y.toFixed(
          1
        )}px, 0) scaleX(${facingRef.current}) rotate(${bankRef.current.toFixed(1)}deg)`;
      }

      const now = performance.now();
      const speed = Math.hypot(dx, dy);
      const nextGlide = speed > 1.4 || now - lastMoveTimeRef.current < 160;
      if (nextGlide !== glideState) {
        glideState = nextGlide;
        setGliding(nextGlide);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const handleMouseMove = (e: MouseEvent) => {
      const nextX = e.clientX + 22;
      const nextY = e.clientY - 18;

      if (!hasMovedRef.current) {
        hasMovedRef.current = true;
        posRef.current = { x: nextX, y: nextY };
      }

      targetRef.current = { x: nextX, y: nextY };
      lastMoveTimeRef.current = performance.now();

      if (hiddenForTypingRef.current) {
        // Reappear smoothly once user intentionally moves the mouse away from typing
        const movedDist = Math.hypot(
          e.clientX - lastTypingMouseRef.current.x,
          e.clientY - lastTypingMouseRef.current.y
        );
        if (movedDist > 12 && !isEditableTarget(e.target)) {
          hiddenForTypingRef.current = false;
          setVisible(true);
        }
      } else {
        setVisible(true);
      }
    };

    const handleFocusIn = (e: FocusEvent) => {
      if (isEditableTarget(e.target)) {
        hiddenForTypingRef.current = true;
        lastTypingMouseRef.current = {
          x: targetRef.current.x - 22,
          y: targetRef.current.y + 18,
        };
        setVisible(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const isTypingKey =
        (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) ||
        e.key === 'Backspace' ||
        e.key === 'Delete';
      if (isEditableTarget(e.target) || isTypingKey) {
        hiddenForTypingRef.current = true;
        lastTypingMouseRef.current = {
          x: targetRef.current.x - 22,
          y: targetRef.current.y + 18,
        };
        setVisible(false);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      if (isEditableTarget(e.target)) return;

      const id = ++burstIdRef.current;
      setBursts((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY }]);

      setSwooping(true);
      if (swoopTimerRef.current) window.clearTimeout(swoopTimerRef.current);
      swoopTimerRef.current = window.setTimeout(() => setSwooping(false), 320);

      window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 480);
    };

    const handleMouseLeave = () => {
      setVisible(false);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('focusin', handleFocusIn, true);
    window.addEventListener('keydown', handleKeyDown, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.documentElement.addEventListener('mouseleave', handleMouseLeave);

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (swoopTimerRef.current) window.clearTimeout(swoopTimerRef.current);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('focusin', handleFocusIn, true);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [canRun]);

  if (!canRun) return null;

  return (
    <>
      <style>{`
        @keyframes enggangWingFlap {
          0%, 100% { transform: rotate(0deg) scaleY(1); }
          50% { transform: rotate(-18deg) scaleY(0.82); }
        }
        @keyframes enggangSwoop {
          0% { transform: translateY(0) scale(1); }
          45% { transform: translateY(-5px) scale(1.12); }
          100% { transform: translateY(0) scale(1); }
        }
        @keyframes enggangRingBurst {
          0% { transform: translate(-50%, -50%) scale(0.35); opacity: 0.72; }
          100% { transform: translate(-50%, -50%) scale(1.85); opacity: 0; }
        }
        @keyframes enggangFeatherPop {
          0% { transform: translate(-50%, -50%) translate(0px, 0px) scale(1) rotate(0deg); opacity: 0.95; }
          100% { transform: translate(-50%, -50%) translate(var(--fx), var(--fy)) scale(0.35) rotate(65deg); opacity: 0; }
        }
      `}</style>

      {/* Click Feather-Sparkle & Expanding Ring Bursts */}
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
              animation: 'enggangRingBurst 450ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
            }}
          />
          {FEATHER_PARTICLES.map((p, i) => {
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
                    height: p.size * 1.55,
                    borderRadius: '60% 60% 45% 45%',
                    backgroundColor: p.color,
                    '--fx': fx,
                    '--fy': fy,
                    animation: 'enggangFeatherPop 450ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
                  } as React.CSSProperties
                }
              />
            );
          })}
        </div>
      ))}

      {/* Burung Enggang Papua (Julang Papua) Follower */}
      <div
        ref={birdRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: 44,
          height: 32,
          zIndex: 9999,
          pointerEvents: 'none',
          opacity: visible ? 0.94 : 0,
          transition: 'opacity 180ms ease-out',
          willChange: 'transform, opacity',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            animation: swooping ? 'enggangSwoop 320ms cubic-bezier(0.22, 1, 0.36, 1)' : undefined,
          }}
        >
          <svg
            viewBox="0 0 64 46"
            width="44"
            height="32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ filter: 'drop-shadow(0 2px 3px rgba(17, 24, 39, 0.22))' }}
          >
            {/* Cream-white banded tail */}
            <path d="M5 24 L19 20 L18 28 L4 30 Z" fill="#F8FAFC" stroke="#1F2937" strokeWidth="1.2" />
            <path d="M8.5 23.2 L12.2 22.3 L11.7 28.9 L8 29.4 Z" fill="#1F2937" />

            {/* Back wing */}
            <g
              style={{
                transformOrigin: '28px 22px',
                animation: gliding ? 'enggangWingFlap 320ms ease-in-out infinite' : undefined,
              }}
            >
              <path
                d="M23 20 C25 10, 34 6, 40 12 C36 16, 32 19, 28 22 Z"
                fill="#111827"
              />
            </g>

            {/* Charcoal body */}
            <ellipse cx="29" cy="24" rx="12" ry="6.2" fill="#1F2937" />

            {/* Front flapping wing with warm gold feather tip */}
            <g
              style={{
                transformOrigin: '29px 23px',
                animation: gliding ? 'enggangWingFlap 280ms ease-in-out infinite' : undefined,
              }}
            >
              <path
                d="M19 22 C24 13, 35 12, 39 18 C34 22, 26 25, 19 24 Z"
                fill="#111827"
                stroke="#374151"
                strokeWidth="0.9"
              />
              <path d="M23 19 C28 16, 33 16, 36 18.5" stroke="#F59E0B" strokeWidth="1.2" strokeLinecap="round" />
            </g>

            {/* Rufous-gold neck & head (Julang Papua) */}
            <path
              d="M37 22 C40 17, 44 15, 47 17 C49 19, 48 23, 44 25 L38 25 Z"
              fill="#D97706"
            />
            <circle cx="45.2" cy="18.6" r="1.15" fill="#111827" />
            <circle cx="45.6" cy="18.3" r="0.38" fill="#FFFFFF" />

            {/* Iconic Golden-Yellow Ribbed Casque & Curved Beak */}
            <path
              d="M46.5 16.5 C50 13.5, 56 14.2, 58 17.2 C54.5 17.4, 50.5 17.8, 46.8 18.2 Z"
              fill="#EAB308"
              stroke="#B45309"
              strokeWidth="0.8"
            />
            <path
              d="M46.8 18 C52.5 17.4, 58.8 18.8, 62 22.8 C57 22.4, 51.8 22.1, 46.8 21.8 Z"
              fill="#FEF3C7"
              stroke="#B45309"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
            {/* Casque ridges */}
            <path d="M50 15.6 L50.5 17.6 M52.6 15.4 L53 17.5 M55 15.8 L55.2 17.4" stroke="#B45309" strokeWidth="0.7" />
          </svg>
        </div>
      </div>
    </>
  );
};
