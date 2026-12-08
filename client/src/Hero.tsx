import { useEffect, useRef } from 'react';
import { reducedMotion } from './motion';

/**
 * Interactive kite masthead: the kite steers towards the cursor, can be grabbed and flung,
 * and climbs as you scroll. Its altitude is read out as a "projected score" on the HUD,
 * and its tail sheds little +10 point sparks.
 */
const COLORS = ['#6FA8F5', '#F9D65C', '#F26B5B', '#F7A8D8'];

interface Spark { x: number; y: number; vx: number; vy: number; life: number; c: string; label: boolean }

export function KiteHero({ onAltitude }: { onAltitude: (score: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cb = useRef(onAltitude);
  cb.current = onAltitude;

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const still = reducedMotion();
    let w = 0, h = 0, dpr = 1, raf = 0, t = 0;
    const kite = { x: 0, y: 0, vx: 0, vy: 0, angle: 0 };
    const target = { x: 0, y: 0 };
    let dragging = false;
    let last = { x: 0, y: 0 };
    const tail: { x: number; y: number }[] = Array.from({ length: 14 }, () => ({ x: 0, y: 0 }));
    const sparks: Spark[] = [];
    const clouds = Array.from({ length: 6 }, (_, i) => ({ x: Math.random(), y: 0.12 + (i % 3) * 0.22 + Math.random() * 0.08, s: 0.6 + Math.random() * 0.8, depth: 0.3 + (i % 3) * 0.35 }));

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!kite.x) { kite.x = target.x = w * (w < 700 ? 0.62 : 0.7); kite.y = target.y = w < 700 ? 190 : h * 0.36; tail.forEach((p) => { p.x = kite.x; p.y = kite.y; }); }
    };
    const anchor = () => ({ x: w < 700 ? w * 0.96 : w * 0.5, y: w < 700 ? 330 : h + 10 });
    const maxY = () => (w < 700 ? 250 : h * 0.8);
    const minX = () => (w < 700 ? 60 : w * 0.5);
    const scrollLift = () => Math.min(1, window.scrollY / Math.max(1, h)) * h * 0.25;

    const local = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const onMove = (e: PointerEvent) => {
      const p = local(e);
      if (p.y < -50 || p.y > h + 50) return;
      if (dragging) { kite.vx = p.x - last.x; kite.vy = p.y - last.y; kite.x = p.x; kite.y = p.y; last = p; }
      target.x = Math.max(minX(), Math.min(w - 60, p.x));
      target.y = Math.max(110, Math.min(maxY(), p.y));
      if (still) draw();
    };
    const onDown = (e: PointerEvent) => {
      const p = local(e);
      target.x = Math.max(minX(), Math.min(w - 60, p.x)); target.y = Math.max(110, Math.min(maxY(), p.y));
      if (Math.hypot(p.x - kite.x, p.y - kite.y) < 70) { dragging = true; last = p; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; }
    };
    const onUp = () => { dragging = false; canvas.style.cursor = 'grab'; };

    const altitudeScore = () => {
      const y = kite.y - scrollLift();
      const k = Math.max(0, Math.min(1, 1 - (y - (w < 700 ? 90 : 60)) / ((w < 700 ? 380 : h * 0.85) - (w < 700 ? 90 : 60))));
      return Math.round((400 + 1200 * k) / 10) * 10;
    };

    function drawCloud(x: number, y: number, s: number) {
      ctx.beginPath();
      ctx.arc(x, y, 26 * s, Math.PI * 0.5, Math.PI * 1.5);
      ctx.arc(x + 30 * s, y - 20 * s, 30 * s, Math.PI, Math.PI * 2);
      ctx.arc(x + 66 * s, y - 6 * s, 22 * s, Math.PI * 1.3, Math.PI * 0.5);
      ctx.closePath();
      ctx.fill();
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const lift = scrollLift();
      // clouds with scroll + cursor parallax
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (const c of clouds) {
        const x = ((c.x * (w + 200) + t * 0.15 * c.depth * 60) % (w + 200)) - 100 - (target.x - w / 2) * 0.03 * c.depth;
        drawCloud(x, c.y * h + lift * c.depth * 0.8, c.s);
      }
      const a = anchor();
      const kx = kite.x, ky = kite.y - lift;
      // string
      ctx.strokeStyle = 'rgba(22,22,58,0.55)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo((a.x + kx) / 2 + 40, (a.y + ky) / 2 + 80, kx, ky + 30);
      ctx.stroke();
      // tail
      ctx.strokeStyle = '#16163A'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(kx, ky + 46);
      tail.forEach((p) => ctx.lineTo(p.x, p.y - lift));
      ctx.stroke();
      tail.forEach((p, i) => {
        if (i % 3 !== 2) return;
        ctx.fillStyle = COLORS[(i / 3) % 4 | 0];
        ctx.beginPath(); ctx.moveTo(p.x, p.y - lift); ctx.lineTo(p.x - 9, p.y - lift - 6); ctx.lineTo(p.x - 9, p.y - lift + 6); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(p.x, p.y - lift); ctx.lineTo(p.x + 9, p.y - lift - 6); ctx.lineTo(p.x + 9, p.y - lift + 6); ctx.closePath(); ctx.fill();
      });
      // sparks
      for (const s of sparks) {
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.fillStyle = s.c;
        if (s.label) { ctx.font = '600 13px "JetBrains Mono", monospace'; ctx.fillStyle = '#16163A'; ctx.fillText('+10', s.x, s.y - lift); }
        else { ctx.beginPath(); ctx.arc(s.x, s.y - lift, 4, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
      // kite body
      ctx.save();
      ctx.translate(kx, ky);
      ctx.rotate(kite.angle);
      const W = 52, Hk = 46, Hb = 50;
      const quads: [number, number, number, number, string][] = [
        [0, -Hk, -W, 0, COLORS[0]], [0, -Hk, W, 0, COLORS[1]], [-W, 0, 0, Hb, COLORS[2]], [W, 0, 0, Hb, COLORS[3]],
      ];
      for (const [x1, y1, x2, y2, c] of quads) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.closePath(); ctx.fill(); }
      ctx.strokeStyle = '#16163A'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(0, -Hk); ctx.lineTo(W, 0); ctx.lineTo(0, Hb); ctx.lineTo(-W, 0); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -Hk); ctx.lineTo(0, Hb); ctx.moveTo(-W, 0); ctx.lineTo(W, 0); ctx.stroke();
      // googly eyes looking at the cursor
      const look = Math.atan2(target.y - kite.y, target.x - kite.x);
      for (const ex of [-17, 17]) {
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, -12, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#16163A'; ctx.beginPath(); ctx.arc(ex + Math.cos(look - kite.angle) * 3.5, -12 + Math.sin(look - kite.angle) * 3.5, 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.beginPath(); ctx.lineWidth = 2.5; ctx.arc(0, 8, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      ctx.restore();
      cb.current(altitudeScore());
    }

    function step() {
      t += 1;
      if (!dragging) {
        const bob = Math.sin(t / 40) * 14;
        kite.vx += (target.x - kite.x) * 0.012; kite.vy += (target.y + bob - kite.y) * 0.012;
        kite.vx *= 0.9; kite.vy *= 0.9;
        kite.x += kite.vx; kite.y += kite.vy;
      }
      kite.angle += (Math.max(-0.5, Math.min(0.5, kite.vx * 0.04)) - kite.angle) * 0.1;
      // tail follows like a chain
      let px = kite.x, py = kite.y + 46;
      tail.forEach((p, i) => {
        const wind = Math.sin(t / 18 + i * 0.6) * 1.6;
        p.x += (px - p.x) * 0.35 + wind * 0.3 - kite.vx * 0.05; p.y += (py + 10 - p.y) * 0.35;
        px = p.x; py = p.y;
      });
      const speed = Math.hypot(kite.vx, kite.vy);
      if (t % (speed > 3 ? 4 : 14) === 0 && sparks.length < 60) {
        const end = tail[tail.length - 1];
        sparks.push({ x: end.x, y: end.y, vx: (Math.random() - 0.5) * 1.2, vy: 0.6 + Math.random(), life: 1, c: COLORS[(Math.random() * 4) | 0], label: Math.random() < 0.25 });
      }
      for (const s of sparks) { s.x += s.vx; s.y += s.vy; s.life -= 0.012; }
      while (sparks.length && sparks[0].life <= 0) sparks.shift();
      draw();
      raf = requestAnimationFrame(step);
    }

    resize();
    tail.forEach((p, i) => { p.x = kite.x - i * 3; p.y = kite.y + 46 + i * 10; });
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    const onScroll = () => { if (still) draw(); };
    window.addEventListener('scroll', onScroll, { passive: true });
    if (still) draw(); else raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-canvas" aria-label="Interactive kite: move your cursor to steer it, drag it to fling it, scroll to make it climb" role="img" />;
}
