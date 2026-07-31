import { useState, useEffect, useRef, useCallback } from "react";

/* ═══════════════════════════════════════════════════════════════
   JOZIAH LOPEZ — GALAXY PORTFOLIO (MULTI-PAGE)
   True black · Galaxy stars · 3D Logo · Mobile-first · Routed
   ═══════════════════════════════════════════════════════════════ */

const G = {
  black: "#000000", bg: "#000000", surface: "#060609", card: "#08080d",
  cardHover: "#0c0c14", border: "#151520", borderGlow: "#1f1f35",
  nebula1: "#6d28d9", nebula2: "#7c3aed", nebula3: "#a855f7",
  nebula4: "#3b82f6", nebula5: "#ec4899",
  accent: "#a78bfa", accentBright: "#c4b5fd", cyan: "#67e8f9",
  green: "#4ade80", pink: "#f472b6",
  text: "#f1f0f8", textSoft: "#908ca8", textDim: "#4e4a65",
};

const PAGES = ["Home", "Projects", "About", "Services", "Skills", "Contact"];

/* ─── Touch detection ─── */
function useIsTouch() {
  const [t, setT] = useState(false);
  useEffect(() => {
    const check = () => setT("ontouchstart" in window || navigator.maxTouchPoints > 0);
    check(); window.addEventListener("resize", check); return () => window.removeEventListener("resize", check);
  }, []);
  return t;
}

/* ─── Galaxy Star Canvas (mobile-optimized) ─── */
function GalaxyField() {
  const canvasRef = useRef(null);
  const mouse = useRef({ x: -9999, y: -9999 });
  const starsRef = useRef([]);
  const shootRef = useRef([]);
  const frameRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const isMobile = window.innerWidth < 768 || "ontouchstart" in window;
    let w, h;
    const resize = () => {
      const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.width = w + "px"; canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = isMobile ? Math.min(Math.floor((w * h) / 8000), 80) : Math.min(Math.floor((w * h) / 2500), 350);
      starsRef.current = Array.from({ length: count }, () => {
        const layer = Math.random();
        return {
          x: Math.random() * w, y: Math.random() * h,
          r: layer < 0.7 ? Math.random() * 0.8 + 0.3 : Math.random() * 1.4 + 0.6,
          baseAlpha: layer < 0.7 ? Math.random() * 0.3 + 0.1 : Math.random() * 0.5 + 0.25,
          speed: isMobile ? 0.008 : (layer < 0.6 ? 0.015 : 0.04),
          twinkle: Math.random() * 0.015 + 0.003, offset: Math.random() * Math.PI * 2,
          hue: Math.random() > 0.9 ? (Math.random() > 0.5 ? 260 : 210) : 0,
          sat: Math.random() > 0.9 ? 70 : 0,
        };
      });
    };
    const onMove = (e) => { mouse.current = { x: e.clientX, y: e.clientY }; };
    let lastDraw = 0;
    const targetInterval = isMobile ? 33 : 16; // 30fps mobile, 60fps desktop
    const draw = (timestamp) => {
      if (timestamp - lastDraw < targetInterval) { requestAnimationFrame(draw); return; }
      lastDraw = timestamp;
      ctx.clearRect(0, 0, w, h);
      const t = frameRef.current++;
      const mx = mouse.current.x, my = mouse.current.y;
      for (const s of starsRef.current) {
        const tw = Math.sin(t * s.twinkle + s.offset) * 0.35 + 0.65;
        let alpha = s.baseAlpha * tw, r = s.r;
        if (!isMobile) {
          const dx = mx - s.x, dy = my - s.y, dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 180) { const f = 1 - dist / 180; alpha = Math.min(alpha + f * 0.6, 1); r += f * 2; }
        }
        s.x += Math.sin(t * 0.0003 + s.offset) * s.speed;
        if (s.x < -4) s.x = w + 4; if (s.x > w + 4) s.x = -4;
        if (alpha < 0.02) continue;
        // No shadowBlur on mobile — huge perf killer
        if (!isMobile && r > 1.4) { ctx.shadowBlur = r * 3; ctx.shadowColor = s.hue ? `hsla(${s.hue},${s.sat}%,75%,0.4)` : "rgba(255,255,255,0.3)"; }
        ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        ctx.fillStyle = s.hue ? `hsla(${s.hue},${s.sat}%,80%,${alpha})` : `rgba(255,255,255,${alpha})`;
        ctx.fill();
        if (!isMobile) ctx.shadowBlur = 0;
      }
      // Shooting stars — desktop only
      if (!isMobile) {
        if (Math.random() < 0.003 && shootRef.current.length < 2) {
          shootRef.current.push({ x: Math.random() * w * 0.6, y: Math.random() * h * 0.3, vx: 5 + Math.random() * 4, vy: 2 + Math.random() * 2, life: 1, decay: 0.012 + Math.random() * 0.008 });
        }
        for (let i = shootRef.current.length - 1; i >= 0; i--) {
          const sh = shootRef.current[i]; sh.x += sh.vx; sh.y += sh.vy; sh.life -= sh.decay;
          if (sh.life <= 0) { shootRef.current.splice(i, 1); continue; }
          const grad = ctx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * 12 * sh.life, sh.y - sh.vy * 12 * sh.life);
          grad.addColorStop(0, `rgba(255,255,255,${sh.life * 0.9})`); grad.addColorStop(0.3, `rgba(167,139,250,${sh.life * 0.5})`); grad.addColorStop(1, "rgba(109,40,217,0)");
          ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.lineTo(sh.x - sh.vx * 12 * sh.life, sh.y - sh.vy * 12 * sh.life);
          ctx.strokeStyle = grad; ctx.lineWidth = 2 * sh.life; ctx.stroke();
          ctx.beginPath(); ctx.arc(sh.x, sh.y, 2 * sh.life, 0, Math.PI * 2); ctx.fillStyle = `rgba(255,255,255,${sh.life})`; ctx.fill();
        }
      }
      requestAnimationFrame(draw);
    };
    resize();
    window.addEventListener("resize", resize);
    if (!isMobile) window.addEventListener("mousemove", onMove, { passive: true });
    requestAnimationFrame(draw);
    return () => { window.removeEventListener("resize", resize); window.removeEventListener("mousemove", onMove); };
  }, []);
  return <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }} />;
}

/* ─── Nebula (no blur() on mobile — uses wider, softer gradients instead) ─── */
function Nebula() {
  const isTouch = useIsTouch();
  const blur = isTouch ? "none" : "blur(80px)";
  const spread = isTouch ? "45%" : "60%";
  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", top: "-15%", right: "-10%", width: isTouch ? "70vw" : "55vw", height: isTouch ? "70vw" : "55vw", maxWidth: 800, borderRadius: "50%", background: `radial-gradient(ellipse,${G.nebula1}${isTouch ? "08" : "10"} 0%,${G.nebula2}04 35%,transparent ${spread})`, filter: blur }} />
      <div style={{ position: "absolute", top: "45%", left: "-12%", width: isTouch ? "60vw" : "45vw", height: isTouch ? "60vw" : "45vw", maxWidth: 700, borderRadius: "50%", background: `radial-gradient(ellipse,${G.nebula4}06 0%,transparent ${spread})`, filter: blur }} />
      <div style={{ position: "absolute", bottom: "-8%", right: "15%", width: isTouch ? "50vw" : "35vw", height: isTouch ? "50vw" : "35vw", maxWidth: 550, borderRadius: "50%", background: `radial-gradient(ellipse,${G.nebula5}04 0%,transparent ${spread})`, filter: blur }} />
    </div>
  );
}

/* ─── Custom Cursor (desktop only) ─── */
function Cursor() {
  const isTouch = useIsTouch();
  const dot = useRef(null), ring = useRef(null);
  const pos = useRef({ x: -100, y: -100 }), rp = useRef({ x: -100, y: -100 });
  useEffect(() => {
    if (isTouch) return;
    const onM = (e) => { pos.current = { x: e.clientX, y: e.clientY }; };
    const anim = () => {
      rp.current.x += (pos.current.x - rp.current.x) * 0.14;
      rp.current.y += (pos.current.y - rp.current.y) * 0.14;
      if (dot.current) dot.current.style.transform = `translate(${pos.current.x - 4}px,${pos.current.y - 4}px)`;
      if (ring.current) ring.current.style.transform = `translate(${rp.current.x - 18}px,${rp.current.y - 18}px)`;
      requestAnimationFrame(anim);
    };
    window.addEventListener("mousemove", onM, { passive: true });
    requestAnimationFrame(anim);
    return () => window.removeEventListener("mousemove", onM);
  }, [isTouch]);
  if (isTouch) return null;
  return (
    <>
      <div ref={dot} style={{ position: "fixed", top: 0, left: 0, width: 8, height: 8, borderRadius: "50%", background: G.accent, boxShadow: `0 0 14px ${G.accent},0 0 28px ${G.nebula2}80`, pointerEvents: "none", zIndex: 10000, mixBlendMode: "screen" }} />
      <div ref={ring} style={{ position: "fixed", top: 0, left: 0, width: 36, height: 36, borderRadius: "50%", border: `1.5px solid ${G.accent}40`, pointerEvents: "none", zIndex: 9999 }} />
    </>
  );
}

/* ─── 3D Logo (mobile: CSS animation, no RAF; desktop: mouse-tracking) ─── */
function GalaxyLogo({ compact }) {
  const isTouch = useIsTouch();
  const ref = useRef(null);
  const [rot, setRot] = useState({ x: 0, y: 0 });
  const autoRef = useRef(0), hovRef = useRef(false), rafRef = useRef(null);
  useEffect(() => {
    if (isTouch) return; // Mobile uses pure CSS animation — no JS loop
    const tick = () => {
      if (!hovRef.current) { autoRef.current += 0.35; setRot({ x: Math.sin(autoRef.current * 0.012) * 10, y: autoRef.current }); }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isTouch]);
  const onMove = useCallback((e) => {
    if (isTouch) return;
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();
    setRot({ x: -((e.clientY - r.top - r.height / 2) / (r.height / 2)) * 22, y: ((e.clientX - r.left - r.width / 2) / (r.width / 2)) * 22 + autoRef.current });
  }, [isTouch]);
  const face = (transform, bg) => ({ position: "absolute", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", backfaceVisibility: "hidden", transform, background: bg, border: `1px solid ${G.accent}15` });
  const sz = compact ? 80 : (isTouch ? 85 : 105);
  const fs = compact ? "clamp(36px,6vw,56px)" : "clamp(44px,8vw,84px)";

  return (
    <div ref={ref} onMouseEnter={() => { hovRef.current = true; }} onMouseLeave={() => { hovRef.current = false; }} onMouseMove={onMove}
      style={{ width: "100%", maxWidth: compact ? 220 : (isTouch ? 260 : 380), aspectRatio: "1", perspective: isTouch ? 600 : 800, margin: "0 auto" }}>
      <div style={{
        width: "62%", height: "62%", margin: "19%", position: "relative", transformStyle: "preserve-3d",
        ...(isTouch
          ? { animation: "spinLogo 20s linear infinite" }
          : { transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`, transition: hovRef.current ? "none" : "transform 0.06s linear" }
        ),
      }}>
        {/* No blur glow on mobile */}
        {!isTouch && <div style={{ position: "absolute", inset: "-30%", borderRadius: "50%", background: `radial-gradient(circle,${G.nebula2}1a 0%,transparent 60%)`, filter: "blur(40px)", transform: "translateZ(-50px)" }} />}
        <div style={face(`translateZ(${sz}px)`, `linear-gradient(135deg,#000f,${G.surface}e0)`)}>
          <span style={{ fontFamily: "'Inter',system-ui,sans-serif", fontWeight: 900, fontSize: fs, fontStyle: "italic", letterSpacing: "-0.04em", background: `linear-gradient(135deg,#fff,${G.accentBright},${G.accent},${G.pink})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", ...(isTouch ? {} : { filter: `drop-shadow(0 0 20px ${G.nebula2}80)` }) }}>JL</span>
        </div>
        <div style={face(`rotateY(180deg) translateZ(${sz}px)`, `linear-gradient(135deg,${G.surface}e0,#000f)`)}>
          <span style={{ fontFamily: "'Inter',system-ui,sans-serif", fontWeight: 900, fontSize: fs, fontStyle: "italic", letterSpacing: "-0.04em", background: `linear-gradient(135deg,${G.pink},${G.accent},${G.cyan})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", ...(isTouch ? {} : { filter: `drop-shadow(0 0 20px ${G.nebula5}80)` }) }}>JL</span>
        </div>
        {[`rotateY(90deg) translateZ(${sz}px)`, `rotateY(-90deg) translateZ(${sz}px)`, `rotateX(90deg) translateZ(${sz}px)`, `rotateX(-90deg) translateZ(${sz}px)`].map((t, i) => (
          <div key={i} style={face(t, `linear-gradient(180deg,${G.nebula1}15,transparent)`)} />
        ))}
        {/* Orbital rings — only 1 on mobile, 2 on desktop */}
        <div style={{ position: "absolute", inset: "-20%", border: `1px solid ${G.accent}15`, borderRadius: "50%", transform: "rotateX(72deg) rotateZ(25deg)", animation: "spin 10s linear infinite" }} />
        {!isTouch && <div style={{ position: "absolute", inset: "-30%", border: `1px solid ${G.nebula4}0c`, borderRadius: "50%", transform: "rotateX(58deg) rotateZ(-35deg)", animation: "spin 14s linear infinite reverse" }} />}
        {!compact && !isTouch && <text style={{ position: "absolute", bottom: "-16%", left: "50%", transform: "translateX(-50%) translateZ(30px)", whiteSpace: "nowrap", fontFamily: "'Georgia',serif", fontStyle: "italic", fontSize: "clamp(16px,2.2vw,26px)", color: G.accent, opacity: 0.45, filter: `drop-shadow(0 0 8px ${G.accent}40)` }}>Joziah Lopez</text>}
      </div>
    </div>
  );
}

/* ─── Scroll Reveal ─── */
function useInView(thr = 0.08) {
  const ref = useRef(null); const [v, setV] = useState(false);
  useEffect(() => { const el = ref.current; if (!el) return; const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setV(true); obs.disconnect(); } }, { threshold: thr }); obs.observe(el); return () => obs.disconnect(); }, [thr]);
  return [ref, v];
}
function Reveal({ children, delay = 0 }) {
  const [ref, v] = useInView();
  return <div ref={ref} style={{ opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(30px)", transition: `all 0.65s cubic-bezier(0.16,1,0.3,1) ${delay}s` }}>{children}</div>;
}
function Counter({ value, suffix = "" }) {
  const [count, setCount] = useState(0); const [ref, inView] = useInView(0.3);
  useEffect(() => { if (!inView) return; const n = parseInt(value), start = performance.now(); const step = (now) => { const p = Math.min((now - start) / 1800, 1); setCount(Math.floor((1 - Math.pow(1 - p, 4)) * n)); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }, [inView, value]);
  return <span ref={ref}>{count}{suffix}</span>;
}

/* ─── Tilt Card (disabled on touch) ─── */
function TiltCard({ children, style = {}, glowColor = G.accent }) {
  const isTouch = useIsTouch();
  const ref = useRef(null);
  const [t, setT] = useState({ x: 0, y: 0, active: false });
  const onMove = (e) => { if (isTouch) return; const el = ref.current; if (!el) return; const r = el.getBoundingClientRect(); setT({ x: ((e.clientY - r.top) / r.height - 0.5) * -10, y: ((e.clientX - r.left) / r.width - 0.5) * 10, active: true }); };
  return (
    <div ref={ref} onMouseMove={onMove} onMouseLeave={() => setT({ x: 0, y: 0, active: false })} style={{ perspective: isTouch ? "none" : 800 }}>
      <div style={{
        transform: isTouch ? "none" : `rotateX(${t.x}deg) rotateY(${t.y}deg) scale(${t.active ? 1.012 : 1})`,
        transition: t.active ? "none" : "transform 0.5s cubic-bezier(0.16,1,0.3,1)",
        position: "relative", ...style,
      }}>
        {!isTouch && <div style={{ position: "absolute", inset: -1, borderRadius: "inherit", padding: 1, background: t.active ? `linear-gradient(${135 + t.y * 6}deg,${G.cyan}35,${G.accent}35,${G.pink}35,${G.cyan}35)` : `linear-gradient(135deg,${G.border},${G.border})`, WebkitMask: "linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0)", WebkitMaskComposite: "xor", maskComposite: "exclude", transition: t.active ? "none" : "background 0.5s", zIndex: -1 }} />}
        {t.active && !isTouch && <div style={{ position: "absolute", inset: 0, borderRadius: "inherit", overflow: "hidden", pointerEvents: "none", background: `radial-gradient(circle at ${(t.y / 10 + 0.5) * 100}% ${(-t.x / 10 + 0.5) * 100}%,${glowColor}0a 0%,transparent 50%)` }} />}
        {children}
      </div>
    </div>
  );
}

/* ─── Helpers ─── */
function Eyebrow({ text }) {
  return <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 18, padding: "6px 16px 6px 12px", borderRadius: 100, background: `linear-gradient(135deg,${G.nebula2}0a,${G.nebula4}06)`, border: `1px solid ${G.accent}18` }}><div style={{ width: 7, height: 7, borderRadius: "50%", background: G.green, boxShadow: `0 0 8px ${G.green}` }} /><span style={{ fontSize: 11.5, fontWeight: 600, color: G.accentBright, letterSpacing: "0.1em", textTransform: "uppercase" }}>{text}</span></div>;
}
function H({ children }) { return <h2 style={{ fontSize: "clamp(26px,4.5vw,46px)", fontWeight: 800, color: G.text, letterSpacing: "-0.035em", lineHeight: 1.1, margin: "0 0 18px" }}>{children}</h2>; }
function PageWrap({ children }) { return <div style={{ minHeight: "calc(100vh - 72px)", paddingTop: 100, paddingBottom: 60, paddingLeft: "clamp(16px,4vw,32px)", paddingRight: "clamp(16px,4vw,32px)", position: "relative", zIndex: 1 }}><div style={{ maxWidth: 1280, margin: "0 auto" }}>{children}</div></div>; }

/* ─── Data ─── */
const projects = [
  { title: "Capalot Gaming", desc: "E-commerce platform for premium game services and digital products.", tags: ["Next.js", "Stripe", "Tailwind"], hl: "LEVEL UP YOUR", ha: "GAME EXPERIENCE", ac: G.green, grad: "linear-gradient(145deg,#02060e,#040a16,#060e1e)" },
  { title: "CapVault App", desc: "Mobile companion app built with React Native for game inventory management.", tags: ["React Native", "Expo", "TypeScript"], hl: "STORE. ACCESS.", ha: "PLAY.", ac: G.cyan, grad: "linear-gradient(145deg,#020810,#040c18,#061020)" },
  { title: "Lopez Digital", desc: "Full-service web agency — design, development, branding, and SEO.", tags: ["Next.js", "Framer Motion", "Figma"], hl: "BUILDING BRANDS", ha: "THAT STAND OUT", ac: G.pink, grad: "linear-gradient(145deg,#08020e,#0c0416,#10061e)" },
];
const services = [
  { i: "⬡", t: "Custom Websites", d: "Bespoke sites that convert visitors into paying customers." },
  { i: "◈", t: "E-commerce", d: "High-performance storefronts with seamless checkout." },
  { i: "△", t: "Landing Pages", d: "Conversion-focused pages that turn clicks into clients." },
  { i: "◇", t: "Web Applications", d: "Full-stack apps built for scale and complexity." },
  { i: "○", t: "UI/UX Design", d: "Interfaces designed around how people decide." },
  { i: "□", t: "Redesigns", d: "Outdated sites transformed into modern experiences." },
  { i: "⬢", t: "Maintenance", d: "Ongoing support, updates, and security monitoring." },
  { i: "◎", t: "Performance", d: "Speed optimization — every ms counts." },
  { i: "⌘", t: "SEO Foundations", d: "Technical SEO architecture from day one." },
];
const tech = [
  { cat: "Frontend", items: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "Framer Motion"] },
  { cat: "Backend", items: ["Node.js", "Python", "PostgreSQL", "MongoDB", "GraphQL", "Firebase"] },
  { cat: "Design", items: ["Figma", "UI/UX", "Responsive Design", "Prototyping", "Design Systems"] },
  { cat: "Infrastructure", items: ["Vercel", "AWS", "Docker", "Git", "CI/CD", "Cloudflare"] },
];

/* ═══ NAV ═══ */
function Nav({ page, setPage }) {
  const isTouch = useIsTouch();
  const [scrolled, setScrolled] = useState(false);
  const [mob, setMob] = useState(false);
  useEffect(() => { const fn = () => setScrolled(window.scrollY > 40); window.addEventListener("scroll", fn, { passive: true }); return () => window.removeEventListener("scroll", fn); }, []);
  useEffect(() => { setMob(false); window.scrollTo({ top: 0, behavior: "instant" }); }, [page]);

  return (
    <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000, background: scrolled ? "rgba(0,0,0,0.85)" : "rgba(0,0,0,0.4)", backdropFilter: "blur(24px) saturate(180%)", borderBottom: `1px solid ${scrolled ? G.border : "transparent"}`, transition: "all 0.35s" }}>
      <div style={{ maxWidth: 1300, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 72, padding: "0 clamp(16px,4vw,28px)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }} onClick={() => setPage("Home")}>
          <div style={{ width: 42, height: 42, borderRadius: 11, position: "relative", overflow: "hidden", background: `linear-gradient(135deg,${G.nebula2}18,${G.nebula4}0a)`, border: `1px solid ${G.accent}28`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ position: "absolute", inset: 0, background: `conic-gradient(from 0deg,${G.nebula2}12,${G.nebula4}12,${G.nebula5}12,${G.nebula2}12)`, animation: "spin 5s linear infinite", opacity: 0.5 }} />
            <span style={{ fontWeight: 900, fontSize: 17, fontStyle: "italic", color: "#fff", position: "relative", zIndex: 1, textShadow: `0 0 10px ${G.accent}` }}>JL</span>
          </div>
          <div className="jl-brand-text">
            <div style={{ fontWeight: 700, fontSize: 14, color: G.text, letterSpacing: "0.06em" }}>JOZIAH LOPEZ</div>
            <div style={{ fontSize: 9.5, color: G.textDim, letterSpacing: "0.14em", textTransform: "uppercase" }}>Developer & Designer</div>
          </div>
        </div>

        {/* Desktop nav */}
        <div className="jl-nd" style={{ display: "flex", alignItems: "center", gap: 2 }}>
          {PAGES.map(p => (
            <button key={p} onClick={() => setPage(p)} style={{
              background: "none", border: "none", color: page === p ? G.text : G.textSoft,
              fontSize: 13.5, fontWeight: page === p ? 600 : 500, padding: "8px 14px",
              cursor: "pointer", fontFamily: "inherit", transition: "color 0.2s", position: "relative",
            }}>
              {p}
              {page === p && <div style={{ position: "absolute", bottom: 0, left: "50%", transform: "translateX(-50%)", width: 20, height: 2, borderRadius: 2, background: `linear-gradient(90deg,${G.accent},${G.nebula4})` }} />}
            </button>
          ))}
          <button onClick={() => setPage("Contact")} style={{
            background: `linear-gradient(135deg,${G.nebula2},${G.nebula1})`, border: "none", borderRadius: 100,
            color: "#fff", fontSize: 13, fontWeight: 600, padding: "10px 22px", cursor: "pointer",
            fontFamily: "inherit", marginLeft: 10, boxShadow: `0 0 30px ${G.nebula2}25`,
            display: "flex", alignItems: "center", gap: 8, transition: "all 0.3s",
          }}>Start a Project ↗</button>
        </div>

        {/* Mobile hamburger */}
        <button className="jl-mb" onClick={() => setMob(!mob)} style={{ display: "none", background: "none", border: "none", color: G.text, fontSize: 26, cursor: "pointer", padding: 8, minWidth: 44, minHeight: 44 }}>
          {mob ? "✕" : "☰"}
        </button>
      </div>

      {mob && (
        <div style={{ background: "rgba(0,0,0,0.97)", backdropFilter: "blur(20px)", padding: "8px clamp(16px,4vw,28px) 24px", borderTop: `1px solid ${G.border}` }}>
          {PAGES.map(p => (
            <button key={p} onClick={() => setPage(p)} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              width: "100%", background: "none", border: "none",
              color: page === p ? G.accentBright : G.textSoft,
              fontSize: 17, fontWeight: page === p ? 600 : 400, padding: "16px 0",
              cursor: "pointer", fontFamily: "inherit", borderBottom: `1px solid ${G.border}`,
              minHeight: 52,
            }}>
              {p}
              {page === p && <div style={{ width: 6, height: 6, borderRadius: "50%", background: G.accent }} />}
            </button>
          ))}
          <div style={{ marginTop: 20, padding: "16px 0", borderTop: `1px solid ${G.border}` }}>
            <a href="mailto:joziahvlopez@gmail.com" style={{ color: G.textSoft, fontSize: 14, textDecoration: "none", display: "block", marginBottom: 8 }}>joziahvlopez@gmail.com</a>
            <a href="tel:4323267190" style={{ color: G.textSoft, fontSize: 14, textDecoration: "none" }}>(432) 326-7190</a>
          </div>
        </div>
      )}
    </nav>
  );
}

/* ═══ PAGE: HOME ═══ */
function HomePage({ setPage }) {
  return (
    <div style={{ minHeight: "calc(100vh - 72px)", display: "flex", alignItems: "center", paddingTop: 90, paddingBottom: 60, paddingLeft: "clamp(16px,4vw,32px)", paddingRight: "clamp(16px,4vw,32px)", position: "relative", zIndex: 1 }}>
      <div className="jl-hg" style={{ maxWidth: 1300, margin: "0 auto", width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "clamp(24px,4vw,48px)", alignItems: "center" }}>
        <div>
          <Reveal><Eyebrow text="Full Stack Developer & Designer" /></Reveal>
          <Reveal delay={0.1}>
            <h1 style={{ fontSize: "clamp(32px,5.5vw,68px)", fontWeight: 800, lineHeight: 1.06, letterSpacing: "-0.04em", marginBottom: 24 }}>
              Building Digital Experiences That{" "}
              <span style={{ background: `linear-gradient(135deg,${G.cyan},${G.accent},${G.pink},${G.cyan})`, backgroundSize: "300% 300%", animation: "holoShift 6s ease infinite", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Leave an Impact.</span>
            </h1>
          </Reveal>
          <Reveal delay={0.2}>
            <p style={{ fontSize: "clamp(15px,1.6vw,18px)", color: G.textSoft, lineHeight: 1.75, marginBottom: 36, maxWidth: 480 }}>
              I'm Joziah Lopez — I design and build websites so good, they become your business's strongest asset. Fast, responsive, and unforgettable.
            </p>
          </Reveal>
          <Reveal delay={0.3}>
            <div className="jl-hb" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <button onClick={() => setPage("Projects")} style={{ background: `linear-gradient(135deg,${G.nebula2},${G.nebula1})`, border: "none", borderRadius: 100, color: "#fff", padding: "clamp(13px,1.5vw,16px) clamp(24px,3vw,36px)", fontSize: "clamp(13px,1.2vw,15px)", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", boxShadow: `0 0 36px ${G.nebula2}30`, display: "flex", alignItems: "center", gap: 10, transition: "all 0.3s", minHeight: 48 }}>View My Work →</button>
              <button onClick={() => setPage("About")} style={{ background: "rgba(255,255,255,0.03)", border: `1.5px solid ${G.border}`, borderRadius: 100, color: G.text, padding: "clamp(13px,1.5vw,16px) clamp(24px,3vw,36px)", fontSize: "clamp(13px,1.2vw,15px)", fontWeight: 500, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 10, transition: "all 0.3s", minHeight: 48 }}>About Me</button>
            </div>
          </Reveal>
          <Reveal delay={0.4}>
            <div className="jl-ht" style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 48, flexWrap: "wrap" }}>
              <span style={{ fontSize: 10, color: G.textDim, letterSpacing: "0.14em", fontWeight: 700, textTransform: "uppercase" }}>Tech I Use</span>
              {["React", "Next", "TS", "TW", "Node", "Figma"].map(t => (
                <div key={t} style={{ width: 34, height: 34, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.02)", border: `1px solid ${G.border}`, fontSize: 9.5, color: G.textSoft, fontWeight: 700 }}>{t.slice(0, 2)}</div>
              ))}
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.15}><div className="jl-mono"><GalaxyLogo /></div></Reveal>
      </div>
    </div>
  );
}

/* ═══ PAGE: PROJECTS ═══ */
function ProjectsPage() {
  return (
    <PageWrap>
      <Reveal><Eyebrow text="Featured Projects" /><H>Websites I've Built</H><p style={{ color: G.textSoft, fontSize: 16, lineHeight: 1.7, maxWidth: 520, marginBottom: 40 }}>A selection of recent work across e-commerce, mobile apps, and agency websites.</p></Reveal>
      <div className="jl-pg" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,340px),1fr))", gap: 20 }}>
        {projects.map((p, i) => (
          <Reveal key={p.title} delay={i * 0.1}>
            <TiltCard glowColor={p.ac} style={{ background: G.card, borderRadius: 18, overflow: "hidden", border: `1px solid ${G.border}` }}>
              <div style={{ height: "clamp(180px,25vw,225px)", background: p.grad, position: "relative", padding: "28px 22px", display: "flex", flexDirection: "column", justifyContent: "center", borderBottom: `1px solid ${G.border}` }}>
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 30, display: "flex", alignItems: "center", padding: "0 12px", background: "rgba(0,0,0,0.4)", borderBottom: "1px solid rgba(255,255,255,0.03)", gap: 5 }}>
                  {[1,2,3].map(n => <div key={n} style={{ width: 6, height: 6, borderRadius: "50%", background: "rgba(255,255,255,0.08)" }} />)}
                  <span style={{ marginLeft: 8, fontSize: 8, color: "rgba(255,255,255,0.18)" }}>{p.title}</span>
                </div>
                <div style={{ marginTop: 8 }}><h3 style={{ fontSize: "clamp(18px,2.5vw,22px)", fontWeight: 900, color: "#fff", lineHeight: 1.15 }}>{p.hl}<br /><span style={{ color: p.ac }}>{p.ha}</span></h3></div>
              </div>
              <div style={{ padding: "18px 22px 16px" }}>
                <h4 style={{ color: G.text, fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{p.title}</h4>
                <p style={{ color: G.textSoft, fontSize: 13, lineHeight: 1.55, marginBottom: 14 }}>{p.desc}</p>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {p.tags.map(t => <span key={t} style={{ padding: "4px 12px", borderRadius: 100, fontSize: 11, fontWeight: 500, color: p.ac, background: `${p.ac}0c`, border: `1px solid ${p.ac}18` }}>{t}</span>)}
                </div>
              </div>
            </TiltCard>
          </Reveal>
        ))}
      </div>
    </PageWrap>
  );
}

/* ═══ PAGE: ABOUT ═══ */
function AboutPage({ setPage }) {
  return (
    <PageWrap>
      <div style={{ maxWidth: 880, margin: "0 auto" }}>
        <Reveal><Eyebrow text="About Me" /><H>I build websites that make businesses money.</H></Reveal>
        <Reveal delay={0.1}>
          <TiltCard glowColor={G.cyan} style={{ background: G.card, borderRadius: 22, padding: "clamp(24px,4vw,48px)", border: `1px solid ${G.border}` }}>
            <p style={{ color: G.textSoft, fontSize: "clamp(15px,1.4vw,17px)", lineHeight: 1.8, marginBottom: 16 }}>I'm a full stack developer and designer who builds premium websites for businesses that take their online presence seriously. Clean design meets solid engineering — sites that look exceptional and perform under pressure.</p>
            <p style={{ color: G.textSoft, fontSize: "clamp(15px,1.4vw,17px)", lineHeight: 1.8, marginBottom: 32 }}>Every project is a product launch. Design, frontend, backend, deployment — one point of contact, one standard, zero friction. The result is a website that converts visitors and becomes your strongest marketing asset.</p>
            <div style={{ display: "flex", gap: "clamp(28px,5vw,48px)", flexWrap: "wrap", marginBottom: 32 }}>
              {[{ v: "50", s: "+", l: "Projects Delivered" }, { v: "100", s: "%", l: "Client Satisfaction" }, { v: "3", s: "+", l: "Years Experience" }].map(s => (
                <div key={s.l}><div style={{ fontSize: "clamp(28px,3.5vw,36px)", fontWeight: 800, letterSpacing: "-0.03em", background: `linear-gradient(135deg,#fff,${G.accent})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}><Counter value={s.v} suffix={s.s} /></div><div style={{ fontSize: 13, color: G.textDim, marginTop: 4 }}>{s.l}</div></div>
              ))}
            </div>
            <button onClick={() => setPage("Contact")} style={{ background: `linear-gradient(135deg,${G.nebula2},${G.nebula1})`, border: "none", borderRadius: 100, color: "#fff", padding: "13px 30px", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", boxShadow: `0 0 30px ${G.nebula2}25`, minHeight: 48 }}>Get In Touch →</button>
          </TiltCard>
        </Reveal>
      </div>
    </PageWrap>
  );
}

/* ═══ PAGE: SERVICES ═══ */
function ServicesPage({ setPage }) {
  return (
    <PageWrap>
      <Reveal><Eyebrow text="Services" /><H>Everything your business needs online.</H><p style={{ color: G.textSoft, fontSize: 16, lineHeight: 1.7, maxWidth: 500, marginBottom: 40 }}>From concept to deployment — I handle every layer of your web presence.</p></Reveal>
      <div className="jl-sg" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,280px),1fr))", gap: 14 }}>
        {services.map((s, i) => (
          <Reveal key={s.t} delay={i * 0.04}>
            <TiltCard glowColor={G.accent} style={{ background: G.card, borderRadius: 16, padding: "clamp(20px,2.5vw,28px)", height: "100%", border: `1px solid ${G.border}` }}>
              <div style={{ fontSize: 22, marginBottom: 12, color: G.accent, filter: `drop-shadow(0 0 6px ${G.accent}40)` }}>{s.i}</div>
              <h3 style={{ color: G.text, fontSize: 15.5, fontWeight: 650, marginBottom: 7 }}>{s.t}</h3>
              <p style={{ color: G.textSoft, fontSize: 13, lineHeight: 1.6, margin: 0 }}>{s.d}</p>
            </TiltCard>
          </Reveal>
        ))}
      </div>
      <Reveal delay={0.4}>
        <div style={{ marginTop: 64 }}>
          <Eyebrow text="Pricing" />
          <H>Transparent pricing. No surprises.</H>
          <p style={{ color: G.textSoft, fontSize: 16, lineHeight: 1.7, maxWidth: 520, marginBottom: 40 }}>Every project is different — pricing scales with complexity. Here's where most projects land.</p>
        </div>
      </Reveal>

      {/* Pricing Tiers */}
      <div className="jl-pricing" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,300px),1fr))", gap: 16, marginBottom: 24 }}>
        {[
          {
            name: "Starter", price: "$500", sub: "Starting at", desc: "Perfect for small businesses that need a clean, professional online presence.",
            features: ["Single-page or landing page", "Mobile responsive design", "Contact form integration", "Basic SEO setup", "1 round of revisions", "1-2 week delivery"],
            accent: G.accent,
          },
          {
            name: "Professional", price: "$1,500", sub: "Starting at", desc: "For businesses ready to scale with a multi-page site that converts visitors.",
            features: ["Multi-page website (up to 7 pages)", "Custom UI/UX design", "Animations & interactions", "Advanced SEO foundations", "CMS integration", "2-4 week delivery"],
            accent: G.cyan, pop: true,
          },
          {
            name: "Premium", price: "$3,000+", sub: "Starting at", desc: "Full-scale builds — e-commerce, web apps, or complex custom platforms.",
            features: ["E-commerce or web application", "Custom backend / database", "Payment processing", "User authentication", "Admin dashboard", "4-8 week delivery"],
            accent: G.pink,
          },
        ].map((tier, i) => (
          <Reveal key={tier.name} delay={0.5 + i * 0.08}>
            <TiltCard glowColor={tier.accent} style={{
              background: G.card, borderRadius: 20, padding: "clamp(24px,3vw,36px)",
              border: `1px solid ${tier.pop ? tier.accent + "30" : G.border}`,
              position: "relative", overflow: "hidden", height: "100%",
              display: "flex", flexDirection: "column",
            }}>
              {tier.pop && <div style={{ position: "absolute", top: 14, right: 14, background: `linear-gradient(135deg,${G.cyan},${G.nebula4})`, borderRadius: 100, padding: "4px 14px", fontSize: 10.5, fontWeight: 700, color: "#fff", letterSpacing: "0.06em", textTransform: "uppercase" }}>Most Popular</div>}
              <div style={{ fontSize: 12, color: G.textDim, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 6 }}>{tier.sub}</div>
              <div style={{ fontSize: "clamp(32px,4vw,42px)", fontWeight: 800, letterSpacing: "-0.03em", color: tier.accent, marginBottom: 4 }}>{tier.price}</div>
              <h3 style={{ fontSize: 20, fontWeight: 700, color: G.text, marginBottom: 10 }}>{tier.name}</h3>
              <p style={{ color: G.textSoft, fontSize: 13.5, lineHeight: 1.6, marginBottom: 24 }}>{tier.desc}</p>
              <div style={{ flex: 1 }}>
                {tier.features.map(f => (
                  <div key={f} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                    <div style={{ width: 18, height: 18, borderRadius: "50%", background: `${tier.accent}12`, border: `1px solid ${tier.accent}20`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <span style={{ fontSize: 10, color: tier.accent }}>✓</span>
                    </div>
                    <span style={{ color: G.textSoft, fontSize: 13.5 }}>{f}</span>
                  </div>
                ))}
              </div>
              <button onClick={() => setPage("Contact")} style={{
                width: "100%", marginTop: 24,
                background: tier.pop ? `linear-gradient(135deg,${G.nebula2},${G.nebula1})` : "rgba(255,255,255,0.03)",
                border: tier.pop ? "none" : `1.5px solid ${G.border}`,
                borderRadius: 12, padding: "14px", color: tier.pop ? "#fff" : G.text,
                fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                boxShadow: tier.pop ? `0 0 30px ${G.nebula2}20` : "none",
                transition: "all 0.3s", minHeight: 48,
              }}>Get Started →</button>
            </TiltCard>
          </Reveal>
        ))}
      </div>

      {/* Monthly Maintenance Plan */}
      <Reveal delay={0.7}>
        <TiltCard glowColor={G.green} style={{
          background: G.card, borderRadius: 20,
          padding: "clamp(24px,3vw,36px)",
          border: `1px solid ${G.border}`,
          display: "flex", flexWrap: "wrap", alignItems: "center", gap: "clamp(20px,3vw,40px)",
        }}>
          <div style={{ flex: "1 1 320px" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 14, padding: "5px 14px", borderRadius: 100, background: `${G.green}10`, border: `1px solid ${G.green}18` }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: G.green, boxShadow: `0 0 6px ${G.green}` }} />
              <span style={{ fontSize: 11, fontWeight: 600, color: G.green, letterSpacing: "0.08em", textTransform: "uppercase" }}>Ongoing Support</span>
            </div>
            <h3 style={{ fontSize: "clamp(22px,3vw,28px)", fontWeight: 800, color: G.text, marginBottom: 8, letterSpacing: "-0.02em" }}>Website Maintenance</h3>
            <p style={{ color: G.textSoft, fontSize: 14.5, lineHeight: 1.7, marginBottom: 16 }}>Keep your site fast, secure, and up to date. I handle content updates, bug fixes, performance monitoring, security patches, and backups — so you can focus on running your business.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {["Content updates", "Bug fixes", "Security patches", "Performance monitoring", "Monthly backups", "Priority support"].map(f => (
                <span key={f} style={{ padding: "5px 14px", borderRadius: 100, fontSize: 12, fontWeight: 500, color: G.green, background: `${G.green}08`, border: `1px solid ${G.green}15` }}>{f}</span>
              ))}
            </div>
          </div>
          <div style={{ flex: "0 0 auto", textAlign: "center", minWidth: 180 }}>
            <div style={{ fontSize: 12, color: G.textDim, fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.06em" }}>Monthly</div>
            <div style={{ fontSize: "clamp(36px,5vw,48px)", fontWeight: 800, color: G.green, letterSpacing: "-0.03em" }}>$50</div>
            <div style={{ fontSize: 13, color: G.textSoft, marginBottom: 16 }}>per month</div>
            <button onClick={() => setPage("Contact")} style={{
              background: `linear-gradient(135deg,${G.green},#16a34a)`, border: "none", borderRadius: 100,
              padding: "12px 32px", color: "#fff", fontSize: 14, fontWeight: 600,
              cursor: "pointer", fontFamily: "inherit", boxShadow: `0 0 28px ${G.green}25`,
              transition: "all 0.3s", minHeight: 44, whiteSpace: "nowrap",
            }}>Subscribe →</button>
          </div>
        </TiltCard>
      </Reveal>

      {/* Price note */}
      <Reveal delay={0.8}>
        <TiltCard glowColor={G.accent} style={{ background: G.card, borderRadius: 20, padding: "clamp(24px,3vw,36px)", border: `1px solid ${G.border}`, textAlign: "center", marginTop: 28 }}>
          <div style={{ fontSize: 28, marginBottom: 12 }}>🤝</div>
          <h3 style={{ fontSize: "clamp(18px,2.5vw,22px)", fontWeight: 700, color: G.text, marginBottom: 12, letterSpacing: "-0.02em" }}>Your budget is welcome here.</h3>
          <p style={{ color: G.textSoft, fontSize: "clamp(14px,1.3vw,15.5px)", lineHeight: 1.8, maxWidth: 600, margin: "0 auto 16px" }}>
            All prices listed above are estimates — every project is unique, and I'm happy to work with your budget to find the right fit. I believe every business deserves a website that does them justice, regardless of size.
          </p>
          <p style={{ color: G.textSoft, fontSize: "clamp(14px,1.3vw,15.5px)", lineHeight: 1.8, maxWidth: 600, margin: "0 auto 20px" }}>
            I'm a local Texas business, born and raised — and my mission is to help the businesses that make our communities special. Whether you're a family-owned shop in West Texas, a growing startup in Austin, or a beloved local spot that's been around for decades, I'm here to give you the online presence you deserve. Let's build something great together.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10, marginBottom: 20 }}>
            {["Flexible payment plans", "Free consultation", "No hidden fees", "Texas proud"].map(t => (
              <span key={t} style={{ padding: "6px 16px", borderRadius: 100, fontSize: 12, fontWeight: 500, color: G.accentBright, background: `${G.accent}0a`, border: `1px solid ${G.accent}15` }}>{t}</span>
            ))}
          </div>
          <button onClick={() => setPage("Contact")} style={{
            background: `linear-gradient(135deg,${G.nebula2},${G.nebula1})`, border: "none", borderRadius: 100,
            padding: "14px 36px", color: "#fff", fontSize: 15, fontWeight: 600,
            cursor: "pointer", fontFamily: "inherit", boxShadow: `0 0 30px ${G.nebula2}20`,
            transition: "all 0.3s", minHeight: 48,
          }}>Let's Talk About Your Project →</button>
        </TiltCard>
      </Reveal>
    </PageWrap>
  );
}

/* ═══ PAGE: SKILLS ═══ */
function SkillsPage() {
  return (
    <PageWrap>
      <div style={{ maxWidth: 960, margin: "0 auto" }}>
        <Reveal><Eyebrow text="Tech Stack" /><H>The tools behind the work.</H></Reveal>
        <Reveal delay={0.1}>
          <div style={{ marginTop: 32 }}>
            {tech.map(cat => (
              <div key={cat.cat} style={{ marginBottom: 28 }}>
                <div style={{ fontSize: 11, color: G.textDim, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 12 }}>{cat.cat}</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {cat.items.map(sk => (
                    <span key={sk} style={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: 10, padding: "10px 18px", fontSize: 13, fontWeight: 500, color: G.textSoft, transition: "all 0.3s" }}>{sk}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Reveal>
        {/* Why Work With Me */}
        <Reveal delay={0.2}><div style={{ marginTop: 56 }}><Eyebrow text="Why Work With Me" /><H>What sets me apart.</H></div></Reveal>
        <div className="jl-wg" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,400px),1fr))", gap: 14, marginTop: 24 }}>
          {[
            { t: "Pixel-Perfect Execution", d: "Every detail intentional. Spacing, color, timing — nothing accidental." },
            { t: "Performance Obsessed", d: "Core Web Vitals, lazy loading, minimal bundles. Fast sites win." },
            { t: "Full Stack Ownership", d: "Design through deployment. One person, one vision, zero friction." },
            { t: "Clear Communication", d: "No jargon, no vanishing. You always know where things stand." },
          ].map((r, i) => (
            <Reveal key={r.t} delay={0.3 + i * 0.06}>
              <TiltCard glowColor={G.cyan} style={{ background: G.card, borderRadius: 16, padding: "clamp(20px,2.5vw,26px)", display: "flex", gap: 16, alignItems: "flex-start", border: `1px solid ${G.border}` }}>
                <div style={{ width: 40, height: 40, minWidth: 40, borderRadius: 10, background: `linear-gradient(135deg,${G.accent}10,${G.nebula4}08)`, border: `1px solid ${G.accent}15`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 800, color: G.accentBright }}>0{i + 1}</div>
                <div><h3 style={{ color: G.text, fontSize: 15.5, fontWeight: 650, marginBottom: 5 }}>{r.t}</h3><p style={{ color: G.textSoft, fontSize: 13, lineHeight: 1.6, margin: 0 }}>{r.d}</p></div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </PageWrap>
  );
}

/* ═══ PAGE: CONTACT ═══ */
function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", project: "", message: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error

  const send = async () => {
    if (!form.name || !form.email || !form.message) { setStatus("error"); setTimeout(() => setStatus("idle"), 2500); return; }
    setStatus("sending");
    try {
      // ─── FORMSPREE: Replace YOUR_FORM_ID with your real Formspree form ID ───
      // 1. Go to https://formspree.io and sign up free
      // 2. Create a new form → copy the form ID (looks like "xrgvqkdl")
      // 3. Replace "YOUR_FORM_ID" below with that ID
      // Messages will then land directly in your email: joziahvlopez@gmail.com
      const res = await fetch("https://formspree.io/f/mnjekaoa", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          project_type: form.project,
          message: form.message,
          _subject: `New project inquiry from ${form.name}`,
        }),
      });
      if (res.ok) {
        setStatus("sent");
        setForm({ name: "", email: "", project: "", message: "" });
      } else { setStatus("error"); setTimeout(() => setStatus("idle"), 3000); }
    } catch {
      setStatus("error"); setTimeout(() => setStatus("idle"), 3000);
    }
  };

  const sent = status === "sent";
  const inputStyle = { width: "100%", background: "rgba(255,255,255,0.02)", border: `1px solid ${G.border}`, borderRadius: 12, padding: "clamp(12px,1.5vw,14px) 16px", color: G.text, fontSize: 15, fontFamily: "inherit", transition: "all 0.3s", minHeight: 48 };

  return (
    <PageWrap>
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        <Reveal><Eyebrow text="Get In Touch" /><H>Let's build something great.</H><p style={{ color: G.textSoft, fontSize: 16, lineHeight: 1.7, marginBottom: 36 }}>Have a project in mind? Reach out — I respond within 24 hours.</p></Reveal>

        {/* Contact Methods */}
        <Reveal delay={0.1}>
          <div className="jl-contact-methods" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,280px),1fr))", gap: 14, marginBottom: 32 }}>
            <a href="mailto:joziahvlopez@gmail.com" style={{ textDecoration: "none" }}>
              <div style={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: 16, padding: "clamp(20px,2.5vw,28px)", display: "flex", alignItems: "center", gap: 16, transition: "border-color 0.3s, background 0.3s", minHeight: 80 }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = G.accent + "30"; e.currentTarget.style.background = G.cardHover; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = G.border; e.currentTarget.style.background = G.card; }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: `${G.accent}10`, border: `1px solid ${G.accent}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>✉</div>
                <div>
                  <div style={{ fontSize: 12, color: G.textDim, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 4 }}>Email</div>
                  <div style={{ color: G.text, fontSize: 15, fontWeight: 500 }}>joziahvlopez@gmail.com</div>
                </div>
              </div>
            </a>
            <a href="tel:4323267190" style={{ textDecoration: "none" }}>
              <div style={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: 16, padding: "clamp(20px,2.5vw,28px)", display: "flex", alignItems: "center", gap: 16, transition: "border-color 0.3s, background 0.3s", minHeight: 80 }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = G.accent + "30"; e.currentTarget.style.background = G.cardHover; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = G.border; e.currentTarget.style.background = G.card; }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: `${G.green}10`, border: `1px solid ${G.green}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>☏</div>
                <div>
                  <div style={{ fontSize: 12, color: G.textDim, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 4 }}>Phone</div>
                  <div style={{ color: G.text, fontSize: 15, fontWeight: 500 }}>(432) 326-7190</div>
                </div>
              </div>
            </a>
          </div>
        </Reveal>

        {/* Contact Form */}
        <Reveal delay={0.15}>
          <TiltCard glowColor={G.accent} style={{ background: G.card, borderRadius: 22, padding: "clamp(24px,4vw,40px)", border: `1px solid ${G.border}` }}>
            {sent ? (
              <div style={{ textAlign: "center", padding: "40px 0" }}>
                <div style={{ width: 56, height: 56, borderRadius: "50%", background: `${G.green}12`, border: `1px solid ${G.green}25`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 24, color: G.green }}>✓</div>
                <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Message sent.</h3>
                <p style={{ color: G.textSoft, fontSize: 15 }}>I'll be in touch within 24 hours.</p>
              </div>
            ) : (
              <>
                <h3 style={{ color: G.text, fontSize: 18, fontWeight: 700, marginBottom: 24 }}>Send me a message</h3>
                <div className="jl-form-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
                  {[{ l: "Name", k: "name", p: "Your name" }, { l: "Email", k: "email", p: "you@company.com" }].map(f => (
                    <div key={f.k}>
                      <label style={{ display: "block", fontSize: 12, color: G.textDim, fontWeight: 600, marginBottom: 7 }}>{f.l}</label>
                      <input value={form[f.k]} onChange={e => setForm(p => ({ ...p, [f.k]: e.target.value }))} placeholder={f.p} style={inputStyle} />
                    </div>
                  ))}
                </div>
                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: "block", fontSize: 12, color: G.textDim, fontWeight: 600, marginBottom: 7 }}>Project Type</label>
                  <input value={form.project} onChange={e => setForm(p => ({ ...p, project: e.target.value }))} placeholder="e.g. Business website, E-commerce store" style={inputStyle} />
                </div>
                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: "block", fontSize: 12, color: G.textDim, fontWeight: 600, marginBottom: 7 }}>Message</label>
                  <textarea rows={5} value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} placeholder="Tell me about your project..." style={{ ...inputStyle, resize: "vertical", minHeight: 130 }} />
                </div>
                {status === "error" && <p style={{ color: "#f87171", fontSize: 13, marginBottom: 12 }}>Please fill in your name, email, and message.</p>}
                <button onClick={send} disabled={status === "sending"} style={{ width: "100%", background: status === "sending" ? G.textDim : `linear-gradient(135deg,${G.nebula2},${G.nebula1})`, border: "none", borderRadius: 12, padding: "15px", color: "#fff", fontSize: 15, fontWeight: 600, cursor: status === "sending" ? "wait" : "pointer", fontFamily: "inherit", boxShadow: `0 0 30px ${G.nebula2}25`, transition: "all 0.3s", minHeight: 52, opacity: status === "sending" ? 0.7 : 1 }}>
                  {status === "sending" ? "Sending..." : "Send Message →"}
                </button>
              </>
            )}
          </TiltCard>
        </Reveal>
      </div>
    </PageWrap>
  );
}

/* ═══ FOOTER ═══ */
function Footer({ setPage }) {
  return (
    <footer style={{ borderTop: `1px solid ${G.border}`, padding: "clamp(36px,5vw,56px) clamp(16px,4vw,32px) clamp(24px,3vw,36px)", position: "relative", zIndex: 1 }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <div className="jl-footer-grid" style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr 1fr", gap: "clamp(24px,4vw,48px)", marginBottom: 36 }}>
          {/* Brand */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
              <div style={{ width: 36, height: 36, borderRadius: 9, background: `linear-gradient(135deg,${G.accent}15,${G.nebula4}08)`, border: `1px solid ${G.accent}20`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ fontWeight: 900, fontSize: 14, fontStyle: "italic", color: "#fff", textShadow: `0 0 8px ${G.accent}` }}>JL</span>
              </div>
              <span style={{ fontWeight: 700, fontSize: 14.5, letterSpacing: "0.04em" }}>Joziah Lopez</span>
            </div>
            <p style={{ color: G.textSoft, fontSize: 13, lineHeight: 1.6, maxWidth: 260 }}>Full stack developer & designer building premium websites that help businesses grow.</p>
          </div>
          {/* Nav */}
          <div>
            <div style={{ fontSize: 10.5, fontWeight: 700, color: G.textDim, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 14 }}>Pages</div>
            {PAGES.map(p => <div key={p} style={{ marginBottom: 8 }}><button onClick={() => setPage(p)} style={{ background: "none", border: "none", color: G.textSoft, fontSize: 13, cursor: "pointer", padding: 0, fontFamily: "inherit" }}>{p}</button></div>)}
          </div>
          {/* Contact */}
          <div>
            <div style={{ fontSize: 10.5, fontWeight: 700, color: G.textDim, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 14 }}>Contact</div>
            <a href="mailto:joziahvlopez@gmail.com" style={{ color: G.textSoft, fontSize: 13, textDecoration: "none", display: "block", marginBottom: 8, wordBreak: "break-all" }}>joziahvlopez@gmail.com</a>
            <a href="tel:4323267190" style={{ color: G.textSoft, fontSize: 13, textDecoration: "none", display: "block" }}>(432) 326-7190</a>
          </div>
          {/* Social */}
          <div>
            <div style={{ fontSize: 10.5, fontWeight: 700, color: G.textDim, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 14 }}>Connect</div>
            {["GitHub", "LinkedIn", "Twitter"].map(l => <div key={l} style={{ marginBottom: 8 }}><span style={{ color: G.textSoft, fontSize: 13 }}>{l}</span></div>)}
          </div>
        </div>
        <div style={{ borderTop: `1px solid ${G.border}`, paddingTop: 20, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
          <span style={{ color: G.textDim, fontSize: 12 }}>© 2026 Joziah Lopez. All rights reserved.</span>
          <span style={{ color: G.textDim, fontSize: 12 }}>Designed & built by Joziah Lopez</span>
        </div>
      </div>
    </footer>
  );
}

/* ═══ MAIN APP W/ ROUTER ═══ */
export default function Portfolio() {
  const [page, setPage] = useState("Home");
  const isTouch = useIsTouch();

  const renderPage = () => {
    switch (page) {
      case "Home": return <HomePage setPage={setPage} />;
      case "Projects": return <ProjectsPage />;
      case "About": return <AboutPage setPage={setPage} />;
      case "Services": return <ServicesPage setPage={setPage} />;
      case "Skills": return <SkillsPage />;
      case "Contact": return <ContactPage />;
      default: return <HomePage setPage={setPage} />;
    }
  };

  return (
    <div style={{ fontFamily: "'Inter',-apple-system,BlinkMacSystemFont,system-ui,sans-serif", background: G.bg, color: G.text, minHeight: "100vh", overflowX: "hidden", cursor: isTouch ? "auto" : "none" }}>
      <style>{`
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
        body{background:#000;${isTouch ? "" : "cursor:none;"}-webkit-font-smoothing:antialiased}
        ::selection{background:${G.accent}35;color:#fff}
        ${isTouch ? "" : "a,button,input,textarea{cursor:none}"}
        input,textarea{-webkit-appearance:none;appearance:none}
        input:focus,textarea:focus{outline:none;border-color:${G.accent}!important;box-shadow:0 0 0 3px ${G.accent}22!important}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes spinLogo{to{transform:rotateY(360deg)}}
        @keyframes orbitDot{0%{transform:rotate(0deg) translateX(110px)}100%{transform:rotate(360deg) translateX(110px)}}
        @keyframes holoShift{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}

        /* ── RESPONSIVE ── */
        @media(max-width:960px){
          .jl-hg{grid-template-columns:1fr!important;text-align:center}
          .jl-mono{order:-1!important;max-width:240px!important;margin:0 auto 8px!important}
          .jl-hb{justify-content:center!important}
          .jl-ht{justify-content:center!important}
          .jl-nd{display:none!important}
          .jl-mb{display:block!important}
          .jl-footer-grid{grid-template-columns:1fr 1fr!important}
        }
        @media(max-width:600px){
          .jl-footer-grid{grid-template-columns:1fr!important}
          .jl-form-grid{grid-template-columns:1fr!important}
          .jl-brand-text{display:none!important}
        }
        @media(prefers-reduced-motion:reduce){
          *{animation-duration:0.01ms!important;transition-duration:0.01ms!important}
        }

        /* Touch-friendly tap targets + GPU acceleration */
        @media(pointer:coarse){
          button,a{min-height:44px;min-width:44px}
          input,textarea{font-size:16px!important}
          *{-webkit-tap-highlight-color:transparent}
          canvas{will-change:auto}
        }
      `}</style>

      <GalaxyField />
      <Nebula />
      <Cursor />
      <Nav page={page} setPage={setPage} />

      <div key={page} style={{ animation: "fadeUp 0.4s cubic-bezier(0.16,1,0.3,1)" }}>
        {renderPage()}
      </div>

      <Footer setPage={setPage} />
    </div>
  );
}
