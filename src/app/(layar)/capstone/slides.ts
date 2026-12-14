import QRCode from 'qrcode';
import { COH, TRACKS, cohLabel } from '@/features/exhibition/content';
import type { getCapstones, PublicPerson } from '@/features/exhibition/read';
import type { CapstoneSlide } from './capstone-show';

type Capstone = Awaited<ReturnType<typeof getCapstones>>[number];

/**
 * Slide layar dari daftar capstone, urutannya dipertahankan. Dipakai layar Karya Capstone
 * dan layar Peserta Terbaik; `media` menentukan gambar apa saja yang tampil per karya.
 *
 * Screen slides from a list of capstones, keeping their order. Shared by the Karya Capstone
 * and Peserta Terbaik screens; `media` decides which images show for each work.
 */
export function toSlides(caps: Capstone[], people: PublicPerson[], h: Headers, media: (c: Capstone) => string[] = (c) => [c.cover, ...c.showcase].filter(Boolean)): Promise<CapstoneSlide[]> {
  // Alamat situs diambil dari permintaan agar QR benar di laptop maupun produksi
  // The site address comes from the request so the QR is right locally and in production
  const origin = `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('x-forwarded-host') ?? h.get('host')}`;
  const byUid = new Map(people.map((p) => [p.uid, p]));
  return Promise.all(caps.flatMap((c) => {
    const p = byUid.get(c.personUid);
    const coh = COH[c.cohort];
    if (!p || !coh) return [];
    // QR membuka aplikasinya langsung; halaman karya hanya bila alamat aplikasi kosong
    // The QR opens the app itself; the work page only when there is no app address
    const target = c.appUrl || `${origin}/karya/${c.id}`;
    return [QRCode.toString(target, { type: 'svg', margin: 0, color: { dark: '#243C4B', light: '#FFFFFF' } }).then((qr) => ({
      id: c.id, title: c.title, images: media(c), tools: c.tools, nickname: p.nickname, photo: p.photoUrl,
      cohortLabel: cohLabel(coh), color: TRACKS[coh.track].color, fg: TRACKS[coh.track].fg, qr, isApp: !!c.appUrl,
    }))];
  }));
}
