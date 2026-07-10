import { useState, useEffect, useRef } from 'react';
import './index.css';

const marqueeItemsBase = [
  'VOTE ESABU', 'RECEIPTS > PROMISES', '6× HACKATHON WINNER',
  'STRUCTURE. SERVICE. SEES.', 'VOTE ESABU', 'WORK SPEAKS', 'SHE DELIVERS'
];
const cardsData = [
  { tag: 'Competitions', title: '6× Hackathon Winner', text: "Six wins and counting — including 1st Place at the Microsoft AI Skills Hackathon 2026 and the Technovation Girls Nigeria Regional Pitch. I don't just enter rooms. I take them." },
  { tag: 'Current Role', title: 'IEEE UNILAG — Asst. General Secretary', text: "— Took and managed minutes of meetings\n— Active contributor at general meetings\n— Major publicizer of IEEE UNILAG and its events\n— Competed in IEEE Xtreme, the IEEE Research Competition and the IES Hardware Hackathon, and pulled others in with me\n— Drove member registrations\n— Volunteered for the IES Buildathon: drafted emails, secured speakers\n— Panelist at the IEEE UNILAG WIE program during IEEE Week\n— Industrial visits + speaker at IEEE pre-university outreach" },
  { tag: 'Service', title: 'APWEN UNILAG — Welfare Secretary', text: "— Attended almost every APWEN Lagos program and event, and coordinated several of them\n— Designed and built the APWEN UNILAG website myself" },
  { tag: 'Teaching', title: 'ECX Tutor — 60+ Students', text: "Led tutoring sessions on backend architecture and Node.js for 60+ students as an ECX tutor. Teaching is service — and I show up for it." },
  { tag: 'Home Ground', title: 'SEES Innovation Hub — Brand & Experience', text: "— Core team, Brand & Experience Manager\n— Led the publicity, content and design teams\n— Community manager through the pre-launch stage\n— Contributed to the SEES tech resources as a developer\n— Currently building another major society under SEES" },
  { tag: 'Industry', title: 'Backend Intern — Nithub', text: "Backend Engineer Intern at Nithub UNILAG — shipping real production code while holding a First Class. The engineering is not theoretical." },
];

const plansData = [
  { title: 'A Secretariat That Actually Works', desc: 'Clean minutes, organized records, documentation every member can find. Institutional memory that outlives any single tenure — I already run this playbook at IEEE.' },
  { title: 'One SEES, Connected', desc: "The exec, the Innovation Hub, the tech community — I've worked inside all of them. I'll build the collaboration pipeline so our events and projects compound instead of clash." },
  { title: 'Every Opportunity, Publicized', desc: "Hackathons, internships, competitions, scholarships — reaching all 500+ members on time, not after deadlines. I'm living proof of what happens when students actually hear about opportunities." },
  { title: 'Selfless Service, Again', desc: 'I have given myself to people before — as a tutor, a coordinator, a builder of communities. This role is simply the next place I do it, with structure behind it.' },
];

function App() {
  const [scrollPct, setScrollPct] = useState(0);
  const [isTouch, setIsTouch] = useState(false);
  const [openCards, setOpenCards] = useState<Record<number, boolean>>({});
  const [typedTexts, setTypedTexts] = useState<Record<number, string>>({});
  const [checkedPlans, setCheckedPlans] = useState<Record<number, boolean>>({});
  const [showStamp, setShowStamp] = useState(false);

  const cursorRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<HTMLCanvasElement>(null);
  const heroNameRef = useRef<HTMLHeadingElement>(null);
  const spawnRef = useRef<((x: number, y: number, n?: number) => void) | null>(null);

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Handle Scroll
  useEffect(() => {
    const handleScroll = () => {
      const h = document.documentElement;
      const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
      setScrollPct(isFinite(pct) ? pct : 0);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Custom Cursor
  useEffect(() => {
    setIsTouch(matchMedia('(hover:none)').matches);
    let rafId: number;
    let cx = window.innerWidth / 2;
    let cy = window.innerHeight / 2;
    let tx = cx;
    let ty = cy;

    const handleMouseMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };

    if (!isTouch && cursorRef.current) {
      window.addEventListener('mousemove', handleMouseMove);
      const loop = () => {
        cx += (tx - cx) * 0.2;
        cy += (ty - cy) * 0.2;
        if (cursorRef.current) {
          cursorRef.current.style.left = `${cx}px`;
          cursorRef.current.style.top = `${cy}px`;
        }
        rafId = requestAnimationFrame(loop);
      };
      loop();

      const hotEls = document.querySelectorAll('.esb-card, .esb-vote-btn, .esb-plan-item, .esb-photo-card, .esb-socials a');
      const hotEnter = () => cursorRef.current?.classList.add('hot');
      const hotLeave = () => cursorRef.current?.classList.remove('hot');

      hotEls.forEach(el => {
        el.addEventListener('mouseenter', hotEnter);
        el.addEventListener('mouseleave', hotLeave);
      });

      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        cancelAnimationFrame(rafId);
        hotEls.forEach(el => {
          el.removeEventListener('mouseenter', hotEnter);
          el.removeEventListener('mouseleave', hotLeave);
        });
      };
    }
  }, [isTouch]);

  // Ink Particles
  useEffect(() => {
    const cvs = inkRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;

    let parts: any[] = [];
    const shades = ['rgba(245,244,240,.9)', 'rgba(245,244,240,.55)', 'rgba(160,160,160,.6)', 'rgba(120,120,120,.5)'];

    const resize = () => {
      cvs.width = window.innerWidth;
      cvs.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const spawn = (x: number, y: number, n = 2) => {
      if (reducedMotion) return;
      for (let i = 0; i < n; i++) {
        parts.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 3,
          vy: (Math.random() - 0.5) * 3 - 0.5,
          r: Math.random() * 4.5 + 1.5,
          life: 1,
          c: shades[Math.random() * shades.length | 0]
        });
      }
      if (parts.length > 380) parts.splice(0, parts.length - 380);
    };
    spawnRef.current = spawn;

    const onMoveSpawn = (e: MouseEvent) => spawn(e.clientX, e.clientY, 2);
    const onTouchMove = (e: TouchEvent) => { const t = e.touches[0]; if (t) spawn(t.clientX, t.clientY, 2); };
    const onTouchStart = (e: TouchEvent) => { const t = e.touches[0]; if (t) spawn(t.clientX, t.clientY, 10); };

    window.addEventListener('mousemove', onMoveSpawn);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });

    let rafId: number;
    const draw = () => {
      ctx.clearRect(0, 0, cvs.width, cvs.height);
      parts.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.014;
        p.life -= 0.016;
        ctx.globalAlpha = Math.max(p.life, 0);
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(p.r * p.life, 0), 0, 7);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      parts = parts.filter(p => p.life > 0);
      rafId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMoveSpawn);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchstart', onTouchStart);
      cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  // Name Scramble
  useEffect(() => {
    if (heroNameRef.current && !reducedMotion) {
      const glyphs = '#$%&@!?/\\<>0123456789';
      const spans = heroNameRef.current.querySelectorAll('.esb-row span');
      spans.forEach(el => {
        const target = el as HTMLElement;
        const original = target.textContent || '';
        let busy = false;

        const handleEnter = () => {
          if (busy) return;
          busy = true;
          let frame = 0;
          const iv = setInterval(() => {
            target.textContent = original.split('').map((ch, i) => i < frame ? ch : glyphs[Math.random() * glyphs.length | 0]).join('');
            frame += 0.8;
            if (frame >= original.length) {
              target.textContent = original;
              clearInterval(iv);
              busy = false;
            }
          }, 38);
        };
        
        if (target.parentElement) {
          target.parentElement.addEventListener('mouseenter', handleEnter);
        }
      });
    }
  }, [reducedMotion]);

  const buzz = (pattern: number | number[]) => {
    if (navigator.vibrate) {
      try { navigator.vibrate(pattern); } catch (e) {}
    }
  };

  const getCardCenter = (i: number) => {
    const els = document.querySelectorAll('.esb-card');
    const el = els[i];
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  const openCard = (i: number) => {
    if (openCards[i]) return;
    setOpenCards(s => ({ ...s, [i]: true }));
    const text = cardsData[i].text;
    const step = Math.max(2, Math.round(text.length / 90));
    let pos = 0;
    const iv = setInterval(() => {
      pos += step;
      const slice = text.slice(0, pos);
      setTypedTexts(s => ({ ...s, [i]: slice }));
      if (pos >= text.length) {
        clearInterval(iv);
        setTypedTexts(s => ({ ...s, [i]: text }));
      }
    }, 16);

    if (spawnRef.current) {
      const c = getCardCenter(i);
      if (c) spawnRef.current(c.x, c.y, 24);
    }
    buzz(25);
  };

  const toggleChecked = (i: number) => {
    setCheckedPlans(s => ({ ...s, [i]: !s[i] }));
    buzz(15);
  };

  const vote = () => {
    buzz([30, 50, 30]);
    setShowStamp(true);
    setTimeout(() => setShowStamp(false), 1600);
    
    if (!reducedMotion) {
      for (let i = 0; i < 60; i++) {
        const s = document.createElement('div');
        s.textContent = Math.random() > 0.3 ? '✓' : '✦';
        const grey = ['#F5F4F0', '#C9C8C3', '#8E8E8E'][Math.random() * 3 | 0];
        Object.assign(s.style, {
          position: 'fixed', left: Math.random() * 100 + 'vw', top: '-5vh',
          fontSize: (Math.random() * 22 + 14) + 'px', color: grey, zIndex: '997',
          pointerEvents: 'none', transition: `transform ${1.4 + Math.random()}s cubic-bezier(.2,.6,.4,1), opacity 1.8s`,
          transform: 'translateY(0) rotate(0deg)', opacity: '1', fontWeight: '700'
        });
        document.body.appendChild(s);
        requestAnimationFrame(() => {
          s.style.transform = `translateY(115vh) rotate(${(Math.random() - 0.5) * 720}deg)`;
          s.style.opacity = '0';
        });
        setTimeout(() => s.remove(), 2600);
      }
    }
  };

  const allChecked = plansData.every((_, i) => checkedPlans[i]);
  const marqueeItems = [...marqueeItemsBase, ...marqueeItemsBase];

  return (
    <div className="esb-root" data-tabs="on" data-stack="stacked">
      <div className="esb-progress" style={{ width: `${scrollPct}%` }}></div>
      
      {!isTouch && <div className="esb-cursor" ref={cursorRef}>✓</div>}
      
      <canvas className="esb-ink" ref={inkRef}></canvas>

      <section className="esb-hero" data-screen-label="Hero">
        <div className="esb-hero-top">
          <img className="esb-sees-logo" src="/uploads/logo-cropped.png" alt="Society of Electrical/Electronics and Computer Engineering Students" />
          <span className="esb-ballot-tag esb-mono">BALLOT OPEN</span>
        </div>

        <div className="esb-hero-main">
          <div>
            <h1 className="esb-hero-name" ref={heroNameRef}>
              <span className="esb-row"><span>Esabu</span></span>
              <span className="esb-row"><span>Blessing</span></span>
            </h1>
            <p className="esb-hero-role">For <b>Assistant General Secretary</b><br />Society of Electrical/Electronics &amp; Computer<br />Engineering Students</p>
            <div className="esb-seal" aria-label="6 times hackathon winner">
              <svg viewBox="0 0 120 120">
                <defs><path id="esbRing" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0"/></defs>
                <circle cx="60" cy="60" r="58" className="esb-seal-bg"/>
                <circle cx="60" cy="60" r="34" className="esb-seal-inner"/>
                <g className="esb-seal-spin">
                  <text className="esb-seal-text"><textPath href="#esbRing">6× HACKATHON WINNER ✦ 6× HACKATHON WINNER ✦ </textPath></text>
                </g>
                <text x="60" y="60" className="esb-seal-n" textAnchor="middle" dominantBaseline="central">6×</text>
              </svg>
            </div>
          </div>

          <div className="esb-photo-wrap">
            <div className="esb-photo-card">
              <img src="/uploads/my image.jpg" alt="Esabu Blessing" />
              <div className="esb-photo-cap">ESABU BLESSING · CANDIDATE</div>
              <div className="esb-stamp">APPROVED BY WORK</div>
            </div>
          </div>
        </div>
      </section>

      <div className="esb-marquee">
        <div className="esb-marquee-inner">
          {marqueeItems.map((item, i) => (
            <span key={i}>✦ {item}</span>
          ))}
        </div>
      </div>

      <section className="esb-receipts" data-screen-label="Track Record">
        <div className="esb-sec-head esb-reveal in">
          <span className="esb-eyebrow">Exhibit A — Track Record</span>
          <h2 className="esb-sec-title">What I've<br /><em>Already Done</em></h2>
          <p className="esb-mono" style={{ marginTop: '1rem', fontSize: '.72rem', letterSpacing: '.18em', color: 'var(--grey)' }}>TAP A CARD. WATCH IT TESTIFY.</p>
        </div>

        <div className="esb-cards">
          {cardsData.map((card, i) => {
            const isOpen = !!openCards[i];
            const typed = typedTexts[i] || '';
            const done = isOpen && typed.length >= card.text.length;
            let cls = 'esb-card esb-reveal in';
            if (isOpen) cls += ' open';
            if (done) cls += ' done';
            
            return (
              <div key={i} className={cls} onClick={() => openCard(i)}>
                <span className="esb-tag">{card.tag}</span>
                <h3>{card.title}</h3>
                <p className="esb-body">
                  {typed}
                  {isOpen && !done && <span className="esb-caret"></span>}
                </p>
                <span className="esb-tap">TAP TO OPEN ▸</span>
                <span className="esb-verified">VERIFIED ✓</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="esb-plan" data-screen-label="The Plan">
        <div className="esb-sec-head esb-reveal in">
          <span className="esb-eyebrow">Exhibit B — The Agenda</span>
          <h2 className="esb-sec-title">What I Want<br /><em>To Do Next</em></h2>
          <p className="esb-plan-intro">I've served inside IEEE, APWEN, ECX and the SEES Innovation Hub. I've seen what works, what clashes, and what gets lost between tenures. Now I want to bring all of it home — to SEES.</p>
        </div>

        <div className="esb-plan-list">
          {plansData.map((item, i) => {
            const checked = !!checkedPlans[i];
            const cls = 'esb-plan-item esb-reveal in' + (checked ? ' checked' : '');
            
            return (
              <div key={i} className={cls} onClick={() => toggleChecked(i)}>
                <div className="esb-plan-item-header">
                  <div className="esb-checkbox">
                    <svg viewBox="0 0 60 60"><path d="M12 32 L26 45 L50 14"/></svg>
                  </div>
                  <h3>{item.title}</h3>
                </div>
                <p>{item.desc}</p>
              </div>
            );
          })}
        </div>

        <p className="esb-plan-note">☐ TICK EVERY BOX YOU WANT ME TO DELIVER.</p>
        <p className={'esb-plan-done' + (allChecked ? ' show' : '')}>THAT'S THE FULL BALLOT. NOW MAKE IT OFFICIAL ↓</p>
      </section>

      <section className="esb-vote" data-screen-label="Vote">
        <span className="esb-eyebrow">Final Exhibit — You</span>
        <h2 className="esb-sec-title">Your Move.</h2>
        <button className="esb-vote-btn" onClick={vote}>VOTE ESABU ✓</button>
        <p className="esb-vote-sub">MANIFESTO DAY · JULY 20 &nbsp;✦&nbsp; ELECTION DAY · JULY 23</p>

        <div className="esb-socials">
          <a className="wa" href="https://chat.whatsapp.com/DImCg2OZnF9FX8m1RP7FT0" target="_blank" rel="noreferrer">Join the Campaign WhatsApp ↗</a>
        </div>
        <div className="esb-socials" style={{ marginTop: '.9rem' }}>
          <a href="https://esabu-blessing.xyz" target="_blank" rel="noreferrer">esabu-blessing.xyz</a>
          <a href="https://linkedin.com/in/remarkable-blessing-esabu" target="_blank" rel="noreferrer">LinkedIn</a>
          <a href="https://x.com/techsis_1813" target="_blank" rel="noreferrer">X / Twitter</a>
          <a href="https://instagram.com/techsissy" target="_blank" rel="noreferrer">Instagram</a>
          <a href="https://github.com/Tech-sis123" target="_blank" rel="noreferrer">GitHub</a>
        </div>
      </section>

      <div className={'esb-stamped-overlay' + (showStamp ? ' show' : '')}>
        <div className="esb-big">STAMPED ✓</div>
      </div>

      <footer className="esb-footer">
        BUILT BY THE CANDIDATE HERSELF · NO TEMPLATE, JUST WORK<br />
        <a href="https://esabu-blessing.xyz" target="_blank" rel="noreferrer">esabu-blessing.xyz</a> · 2026
      </footer>
    </div>
  );
}

export default App;
