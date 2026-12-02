'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Trophy } from 'lucide-react';
import { COH, TRACKS } from '@/features/exhibition/content';
import type { BestItem } from '@/features/exhibition/model';

export interface HomeBest { id: string; cohort: string; title: string; nickname: string; photo: string; tools: string[]; href: string; items: BestItem[] }

// Lama satu gambar tampil bila karyanya punya banyak gambar / How long one image shows when the work has several
const IMG_MS = 3500;
// Lama satu karya bergambar tunggal tampil / How long a single-image work shows
const SOLO_MS = 8000;
// ponytail: reels diputar sampai habis tetapi paling lama 15 detik agar beranda tetap bergerak; naikkan bila reels perlu ditonton utuh
// ponytail: a reel plays to its end but at most 15 s so the homepage keeps moving; raise it if reels must be watched whole
const VIDEO_MAX_MS = 15000;
const isVideo = (u: string) => /\.mp4(\?|$)/i.test(u);
const itemMs = (b: HomeBest | undefined, k: number) =>
  isVideo(b?.items[k]?.src ?? '') ? VIDEO_MAX_MS : (b?.items.length ?? 1) > 1 ? IMG_MS : SOLO_MS;

// Latar terang; panggung memakai warna kelas pemenang, aksen trofi emas
// Light background; the stage takes the winner's class colour, with gold trophy accents
const STYLE = `
.bw{position:relative;overflow:hidden;background:#fff;color:var(--dark-blue);padding:clamp(72px,10vw,128px) 22px clamp(64px,8vw,104px)}
.bw-glow{position:absolute;inset:0;pointer-events:none;background:radial-gradient(50% 32% at 50% 0%,rgba(255,213,0,.22) 0%,transparent 100%),radial-gradient(60% 40% at 50% 100%,var(--t) 0%,transparent 100%)}
.bw-in{position:relative;max-width:1180px;margin:0 auto}
.bw-head{display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px}
.bw-cup{width:68px;height:68px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 35% 30%,#FFE866,#FFD500 55%,#E0B800);color:var(--dark-blue);box-shadow:0 0 0 8px rgba(255,213,0,.18),0 14px 34px -8px rgba(224,184,0,.7)}
.bw-eyebrow{font-size:13px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--plan-blue)}
.bw-h2{margin:0;color:var(--dark-blue);font-family:var(--font-headline);font-weight:700;font-size:clamp(36px,5.6vw,72px);line-height:1.02;letter-spacing:-.035em;text-wrap:balance}
.bw-stage{position:relative;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:clamp(24px,4vw,56px);align-items:center;margin-top:clamp(40px,5vw,56px);padding:clamp(16px,3vw,40px);border-radius:32px;background:var(--c);color:var(--fg);box-shadow:0 40px 80px -40px var(--c),0 12px 32px rgba(36,60,75,.12);transition:background .6s ease}
.bw-stage::before,.bw-stage::after{content:"";position:absolute;border-radius:50%;pointer-events:none;border:2px solid rgba(255,255,255,.18)}
.bw-stage::before{width:520px;height:520px;right:-180px;top:-220px}
.bw-stage::after{width:320px;height:320px;right:-60px;top:-100px;background:rgba(255,255,255,.08)}
.bw-media{position:relative;z-index:1;min-width:0}
.bw-frame{position:relative;aspect-ratio:16/10;border-radius:20px;overflow:hidden;background:#fff;box-shadow:0 0 0 6px rgba(255,255,255,.92),0 24px 50px -16px rgba(0,0,0,.35)}
.bw-bg{position:absolute;inset:-10%;width:120%;height:120%;object-fit:cover;filter:blur(36px) saturate(1.15);opacity:.55}
.bw-img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .7s ease}
.bw-img.on{opacity:1}
.bw-frame video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000}
.bw-tag{position:absolute;left:14px;top:14px;z-index:2;display:flex;gap:6px;align-items:center}
.bw-tag b{padding:6px 12px;border-radius:999px;background:#FFD500;color:var(--dark-blue);font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;box-shadow:var(--shadow-sm)}
.bw-tag span{padding:6px 10px;border-radius:999px;background:#fff;color:var(--dark-blue);font-size:12px;font-weight:700;box-shadow:var(--shadow-sm)}
.bw-nav{all:unset;cursor:pointer;position:absolute;top:50%;z-index:2;transform:translateY(-50%);width:44px;height:44px;border-radius:50%;background:#fff;color:var(--dark-blue);display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700;box-shadow:var(--shadow-md);transition:background .2s ease}
.bw-nav:hover,.bw-nav:focus-visible{background:#FFD500}
.bw-segs{display:flex;gap:4px;margin-top:18px}
.bw-segs i{flex:1;height:4px;border-radius:999px;background:rgba(255,255,255,.35);overflow:hidden}
.bw-segs i.done{background:#fff}
.bw-segs i b{display:block;height:100%;background:#fff;animation:bwBar linear both}
.bw.hold .bw-segs i b{animation-play-state:paused}
.bw-info{position:relative;z-index:1;display:flex;flex-direction:column;gap:20px;min-width:0;animation:bwIn .6s ease both}
.bw-award{align-self:flex-start;display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:#FFD500;color:var(--dark-blue);font-weight:700;font-size:13px;letter-spacing:.04em;box-shadow:0 8px 20px -8px rgba(0,0,0,.35)}
.bw-kelas{font-size:15px;font-weight:700;opacity:.85}
.bw-title{margin:0;color:inherit;font-family:var(--font-headline);font-weight:700;font-size:clamp(32px,3.8vw,54px);line-height:1.04;letter-spacing:-.03em;text-wrap:balance}
.bw-who{display:flex;align-items:center;gap:16px}
.bw-av{position:relative;width:72px;height:72px;flex:none;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;font-family:var(--font-headline);font-weight:700;font-size:28px;background:#fff;color:var(--dark-blue);box-shadow:0 0 0 3px #fff,0 0 0 6px #FFD500}
.bw-av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top}
.bw-who small{display:block;font-size:13px;opacity:.8;margin-bottom:2px}
.bw-who b{font-family:var(--font-headline);font-weight:700;font-size:clamp(22px,2.2vw,28px);letter-spacing:-.02em;line-height:1.1}
.bw-tools{display:flex;flex-wrap:wrap;gap:8px}
.bw-tools span{padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.2);border:1px solid rgba(255,255,255,.4);font-size:13px;font-weight:700}
.bw-cta{all:unset;cursor:pointer;align-self:flex-start;padding:14px 26px;border-radius:999px;background:#fff;color:var(--dark-blue);font-weight:700;font-size:16px;box-shadow:0 12px 28px -10px rgba(0,0,0,.4);transition:transform .15s ease}
.bw-cta:hover,.bw-cta:focus-visible{transform:translateY(-2px)}
.bw-tabs{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-top:24px}
.bw-tab{all:unset;cursor:pointer;position:relative;overflow:hidden;display:flex;align-items:center;gap:12px;padding:14px;border-radius:18px;background:#fff;border:1.5px solid var(--light-grey);box-shadow:var(--shadow-sm);transition:border-color .2s ease,transform .2s ease}
.bw-tab:hover,.bw-tab:focus-visible{transform:translateY(-2px)}
.bw-tab[aria-current="true"]{border-color:var(--tc);box-shadow:var(--shadow-md)}
.bw-tab .bw-av{width:44px;height:44px;font-size:17px;box-shadow:none}
.bw-tab[aria-current="true"] .bw-av{box-shadow:0 0 0 2px #fff,0 0 0 4px #FFD500}
.bw-tt{display:flex;flex-direction:column;gap:2px;min-width:0}
.bw-tab b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bw-tab small{font-size:12px;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bw-tab em{position:absolute;left:0;bottom:0;height:4px;background:var(--tc);transition:width .4s ease}
@keyframes bwIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes bwBar{from{width:0}to{width:100%}}
@media (max-width:900px){.bw-stage{grid-template-columns:1fr}}
@media (max-width:640px){.bw-tabs{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;margin-left:-22px;margin-right:-22px;padding:4px 22px 8px}.bw-tab{flex:0 0 200px;scroll-snap-align:start}}
@media (prefers-reduced-motion:reduce){.bw-info{animation:none}.bw-img{transition:none}}
`;

/**
 * Karya terbaik tampil satu peserta per slide. Media karyanya berputar di dalam slide;
 * setelah media terakhir, slide pindah ke peserta berikutnya. Perpindahan berhenti saat kursor
 * atau fokus ada di bagian ini; semuanya berhenti saat bagian ini di luar layar (reels tidak diunduh).
 *
 * Best works show one participant per slide. The work's media cycles within the slide;
 * after the last item it moves on to the next participant. Advancing pauses while the
 * pointer or focus is on the section; everything stops while it is off screen (reels are not downloaded).
 */
export function BestShow({ best }: { best: HomeBest[] }) {
  const n = best.length;
  const [cur, setCur] = useState(0);
  const [k, setK] = useState(0);
  const [hold, setHold] = useState(false);
  const [seen, setSeen] = useState(false);
  // Dinaikkan tiap kali item dimulai ulang agar bilah progres ikut dari nol / Bumped whenever an item restarts so the progress bar restarts too
  const [run, setRun] = useState(0);
  const ref = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const b = best[cur];
  const len = b?.items.length ?? 0;

  const pick = useCallback((i: number) => { setCur(((i % n) + n) % n); setK(0); setRun((r) => r + 1); }, [n]);
  const step = useCallback((d: number) => {
    if (k + d >= 0 && k + d < len) { setK(k + d); setRun((r) => r + 1); }
    else pick(cur + d);
  }, [k, len, cur, pick]);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (hold || !seen || (n < 2 && len < 2)) return;
    const t = setTimeout(() => step(1), itemMs(b, k));
    return () => clearTimeout(t);
  }, [cur, k, run, hold, seen, n, len, b, step]);

  // Reels tetap diputar saat kursor di atasnya; hanya berhenti saat bagian ini di luar layar
  // Reels keep playing while hovered; they stop only while the section is off screen
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (!seen) v.pause();
    else v.play()?.catch(() => {});
  }, [seen, k, cur]);

  if (!b) return null;
  const coh = COH[b.cohort], tk = TRACKS[coh.track];
  const item = b.items[k];
  const sameTag = item?.tag ? b.items.filter((x) => x.tag === item.tag) : [];

  return (
    <section
      ref={ref}
      aria-roledescription="carousel"
      aria-label="Karya terbaik setiap kelas"
      className={`bw${hold ? ' hold' : ''}`}
      style={{ '--c': coh.color, '--fg': coh.fg, '--t': coh.tint } as React.CSSProperties}
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={() => setHold(false)}
    >
      <style>{STYLE}</style>
      <div className="bw-glow" />
      <div className="bw-in">
        <div className="bw-head">
          <span className="bw-cup" aria-hidden="true"><Trophy size={30} strokeWidth={2.2} /></span>
          <span className="bw-eyebrow">Capstone project · Pemenang</span>
          <h2 className="bw-h2">Karya Terbaik Setiap Kelas</h2>
        </div>

        <div className="bw-stage">
          <div className="bw-media">
            <div className="bw-frame">
              {item && !isVideo(item.src) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={'bg' + item.src} className="bw-bg" src={item.src} alt="" aria-hidden="true" loading="lazy" />
              )}
              {/* Hanya gambar sekarang dan berikutnya yang dimuat; reels baru dimuat saat bagian ini terlihat
                  Only the current and next images load; reels load only once the section is visible */}
              {b.items.map((it, i) => {
                if (isVideo(it.src)) {
                  return i === k && seen && <video key={it.src} ref={video} src={it.src} muted autoPlay playsInline onEnded={() => { if (!hold) step(1); }} aria-label={'Video ' + b.title} />;
                }
                return (i === k || i === (k + 1) % len) && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={it.src} className={`bw-img${i === k ? ' on' : ''}`} src={it.src} alt={i === k ? b.title + (it.tag ? ' · ' + it.tag : '') : ''} loading="lazy" decoding="async" />
                );
              })}
              {item?.tag && <div className="bw-tag"><b>{item.tag}</b><span>{sameTag.indexOf(item) + 1} / {sameTag.length}</span></div>}
              {(len > 1 || n > 1) && (
                <>
                  <button type="button" className="bw-nav" style={{ left: 14 }} onClick={() => step(-1)} aria-label="Sebelumnya">‹</button>
                  <button type="button" className="bw-nav" style={{ right: 14 }} onClick={() => step(1)} aria-label="Berikutnya">›</button>
                </>
              )}
            </div>
            {len > 1 && (
              <div className="bw-segs" aria-hidden="true">
                {b.items.map((it, i) => (
                  <i key={i} className={i < k ? 'done' : ''}>{i === k && seen && <b key={run} style={{ animationDuration: itemMs(b, k) + 'ms' }} />}</i>
                ))}
              </div>
            )}
          </div>

          <div key={b.id} className="bw-info" aria-live="polite">
            <span className="bw-award"><Trophy size={16} strokeWidth={2.4} aria-hidden="true" />Karya Terbaik · {tk.name}</span>
            <span className="bw-kelas">Kelas {coh.city}</span>
            <h3 className="bw-title">{b.title}</h3>
            <div className="bw-who">
              <span className="bw-av">
                {b.nickname[0]?.toUpperCase()}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {b.photo && <img src={b.photo} alt="" loading="lazy" />}
              </span>
              <div><small>Dibuat oleh</small><b>{b.nickname}</b></div>
            </div>
            {b.tools.length > 0 && <div className="bw-tools">{b.tools.map((t) => <span key={t}>{t}</span>)}</div>}
            <Link href={b.href} className="bw-cta">Lihat karya lengkap ›</Link>
          </div>
        </div>

        {n > 1 && (
          <div className="bw-tabs" role="group" aria-label="Pilih pemenang">
            {best.map((x, i) => {
              const c = COH[x.cohort];
              return (
                <button key={x.id} type="button" className="bw-tab" aria-current={i === cur} onClick={() => pick(i)} style={{ '--tc': c.color } as React.CSSProperties}>
                  <span className="bw-av" style={{ background: c.tint }}>
                    {x.nickname[0]?.toUpperCase()}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {x.photo && <img src={x.photo} alt="" loading="lazy" />}
                  </span>
                  <span className="bw-tt"><b>{x.nickname}</b><small>{TRACKS[c.track].short} · {c.city}</small></span>
                  {i === cur && <em style={{ width: ((k + 1) / Math.max(len, 1)) * 100 + '%' }} />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
