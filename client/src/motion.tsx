import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

export const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Fade + rise + blur-in when scrolled into view. variant "wipe" uses a clip-path reveal. */
export function Reveal({ children, delay = 0, as: Tag = 'div', className = '', variant = 'rise', style }: { children: ReactNode; delay?: number; as?: 'div' | 'section' | 'li' | 'article' | 'h2' | 'p'; className?: string; variant?: 'rise' | 'wipe'; style?: CSSProperties }) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reducedMotion() || !('IntersectionObserver' in window)) { setShown(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    // A fully clipped element has no visible area, so for wipes we observe the (unclipped) parent.
    io.observe(variant === 'wipe' && el.parentElement ? el.parentElement : el);
    return () => io.disconnect();
  }, [variant]);
  const T = Tag as 'div';
  return <T ref={ref as React.Ref<HTMLDivElement>} className={`${variant === 'wipe' ? 'wipe' : 'reveal'} ${shown ? 'in' : ''} ${className}`} style={{ ...style, transitionDelay: `${delay}ms` }}>{children}</T>;
}

export function CountUp({ value, duration = 900 }: { value: number; duration?: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (reducedMotion()) { setShown(value); from.current = value; return; }
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / duration);
      const e = 1 - Math.pow(1 - k, 3);
      setShown(Math.round(a + (value - a) * e));
      if (k < 1) raf = requestAnimationFrame(tick); else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); from.current = value; };
  }, [value, duration]);
  return <>{shown.toLocaleString('en-US')}</>;
}

/** Segmented pill toggle with a sliding indicator. */
export function Segmented<T extends string>({ options, value, onChange, label }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  const i = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <div className="seg" role="radiogroup" aria-label={label} style={{ '--n': options.length, '--i': i } as CSSProperties}>
      <span className="seg-ind" aria-hidden="true" />
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={o.value === value} className={o.value === value ? 'on' : ''} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  );
}

/** Button that leans slightly towards the cursor. */
export function Magnetic({ children, className = '', ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const ref = useRef<HTMLButtonElement>(null);
  const move = (e: React.PointerEvent) => {
    if (reducedMotion() || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * 0.18, y = (e.clientY - r.top - r.height / 2) * 0.25;
    ref.current.style.transform = `translate(${x}px, ${y}px)`;
  };
  const leave = () => { if (ref.current) ref.current.style.transform = ''; };
  return <button ref={ref} className={`btn magnetic ${className}`} onPointerMove={move} onPointerLeave={leave} {...rest}>{children}</button>;
}
