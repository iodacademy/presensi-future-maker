/**
 * Bentuk data pameran asli (karya, peserta, koleksi, isi situs) dan fungsi kecil
 * yang dipakai bersama sisi admin dan publik.
 *
 * Shapes of the real exhibition data (works, people, collections, site content)
 * and small helpers shared by the admin and public sides.
 */
import { COH, COHORTS, TYPE, cohLabel, type Cohort, type TrackKey } from './content';

export type WorkStatus = 'draft' | 'published' | 'hidden';
export type MediaKind = 'site' | 'html' | 'carousel' | 'video' | 'pdf';

// url kosong untuk carousel, slides kosong untuk lainnya / url is empty for carousel, slides empty otherwise
// noEmbed: situs menolak dimuat di iframe (X-Frame-Options/CSP), jadi hanya tautan demo yang ditampilkan
// noEmbed: the site refuses to load in an iframe (X-Frame-Options/CSP), so only the demo link is shown
export interface WorkMedia { kind: MediaKind; url: string; slides: string[]; noEmbed?: boolean }
// String kosong bila tidak ada gambar / Empty strings when there is no image
export interface WorkCover { thumb: string; full: string }

export interface ExhibitionWork {
  id: string; personUid: string; classId: string; cohort: string; track: TrackKey; type: string;
  title: string; description: string; tools: string[]; status: WorkStatus; aiAssisted: boolean;
  collectionId: string | null; cover: WorkCover; media: WorkMedia; sourceKey: string | null;
  createdAt: string; updatedAt: string;
}

export interface ExhibitionPerson {
  uid: string; classId: string; cohort: string; track: TrackKey; nickname: string; photoUrl: string;
  bio: string; skills: string[]; linkedinUrl: string; portfolioUrl: string; visible: boolean;
  mainWorkId: string | null; updatedAt: string;
}

export interface ExhibitionCollection {
  id: string; title: string; brief: string; classId: string; cohort: string; type: string; coverUrls: string[];
}

// Satu testimoni peserta; video menyusul / One participant testimonial; the video comes later
export interface PesertaTesti { uid: string; headline: string; quote: string; video?: string }

export interface SiteContent {
  photos: Record<string, string>;
  // Id slot foto -> keterangan / Photo slot id -> caption
  captions: Record<string, string>;
  videos: { afterMovie: string; plan: string };
  testiPeserta: PesertaTesti[];
  // Testimoni trainer dan fasilitator; role berisi "Trainer" atau "Fasilitator", video per orang / Trainer and facilitator testimonials; role holds "Trainer" or "Fasilitator", one video each
  testiTrainer: { track: TrackKey; cohort?: string; role?: string; name: string; quote: string; video?: string }[];
  testiPlan: { name: string; role: string; quote: string };
}

export interface GalleryCard {
  id: string; title: string; type: string; cohort: string; track: TrackKey; personUid: string;
  nickname: string; thumb: string; aiAssisted: boolean; collectionId: string | null;
}

export interface CollectionCard {
  id: string; title: string; cohort: string; type: string; coverUrls: string[]; count: number; nicknames: string[];
}

/**
 * Testimoni beranda: hanya peserta yang tampil di katalog, dengan nama panggilan dan fotonya.
 *
 * Homepage testimonials: only participants visible in the catalog, with their nickname and photo.
 */
export function homeTesti(people: { uid: string; nickname: string; cohort: string; photoUrl: string }[], list: PesertaTesti[]) {
  return list.flatMap((t) => {
    const p = people.find((x) => x.uid === t.uid);
    return p && COH[p.cohort] ? [{ ...t, nickname: p.nickname, cohort: p.cohort, photoUrl: p.photoUrl }] : [];
  });
}

export type GalleryItem = { kind: 'work'; card: GalleryCard } | { kind: 'collection'; collection: CollectionCard };

/**
 * Urutan karya utama; anggota koleksi selalu paling akhir, jadi tidak ada di sini.
 *
 * Main-work priority; collection members always come last, so they are not listed.
 */
export const WORK_PRIORITY: string[] = ['Capstone', 'Landing Page', 'Aplikasi Web', 'Dashboard', 'Konten Feed', 'Reels'];

const TRACK_BY_PROGRAM: Record<string, TrackKey> = {
  'Web Programming': 'web', 'Data Analyst': 'da', 'Social Media Marketing': 'smm',
};

export function cohortOf(cls: { programName: string; city: string }): Cohort | null {
  const track = TRACK_BY_PROGRAM[cls.programName];
  const city = cls.city.trim().toLowerCase();
  return COHORTS.find((c) => c.track === track && c.city.toLowerCase() === city) ?? null;
}

export function nicknameOf(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? '';
}

/**
 * Hanya tautan http(s) yang boleh dirender sebagai href atau src iframe; `javascript:`
 * akan berjalan di origin kita.
 *
 * Only http(s) links may be rendered as an href or iframe src; `javascript:`
 * would run in our origin.
 */
export function safeExternalUrl(u: string): string | null {
  try {
    const p = new URL(u).protocol;
    return p === 'https:' || p === 'http:' ? u : null;
  } catch {
    return null;
  }
}

// Capstone pemenang, urut sesuai tampilan: Zalfaulislam, Afita, Aulia, Aurel, Adinda. Dipakai beranda dan layar Peserta Terbaik
// Winning capstones, in display order: Zalfaulislam, Afita, Aulia, Aurel, Adinda. Used by the homepage and the Peserta Terbaik screen
export const BEST_WORK_IDS = ['c0b5fb7e58e668bd8e6f', '9e1b926498dc05745ff3', '433094caffe4b8e6c84b', '2f7050cc711614a46165', 'aa8c70625951abe95672'];

export interface BestItem { src: string; tag: '' | 'Konten' | 'Proposal' }

/**
 * Urutan media satu karya terbaik di beranda. Capstone SMM menampilkan kontennya dulu
 * (sorotan yang berasal dari karya feed/reels lain), baru sampul dan slide proposalnya
 * (sorotan yang tersimpan di folder capstone itu sendiri). Jurusan lain: sampul lalu sorotan.
 *
 * Media order for one best work on the homepage. SMM capstones show their content first
 * (highlights taken from other feed/reels works), then the cover and proposal slides
 * (highlights stored in the capstone's own folder). Other tracks: cover, then highlights.
 */
export function bestMedia(c: { id: string; track: TrackKey; cover: string; showcase: string[] }): BestItem[] {
  if (c.track !== 'smm') return [c.cover, ...c.showcase].filter(Boolean).map((src) => ({ src, tag: '' }));
  const own = (u: string) => u.includes(`karya%2F${c.id}%2F`);
  return [
    ...c.showcase.filter((u) => !own(u)).map((src) => ({ src, tag: 'Konten' as const })),
    ...[c.cover, ...c.showcase.filter(own)].filter(Boolean).map((src) => ({ src, tag: 'Proposal' as const })),
  ];
}

/**
 * Data kartu karya dari kartu galeri; dipakai galeri, profil, dan karya serupa.
 *
 * Work card data from a gallery card; shared by the gallery, profiles, and related works.
 */
export function toCardData(c: GalleryCard) {
  const coh = COH[c.cohort];
  return {
    href: '/karya/' + c.id, cTint: coh.tint, cColor: coh.color, cFg: coh.fg, cLabel: cohLabel(coh),
    thumbLabel: TYPE[c.type]?.thumb ?? c.type, type: c.type, title: c.title, initials: c.nickname[0]?.toUpperCase() ?? '?',
    personName: c.nickname, thumb: c.thumb, aiAssisted: c.aiAssisted,
  };
}
