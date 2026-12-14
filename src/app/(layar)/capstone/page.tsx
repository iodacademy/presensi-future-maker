import React from 'react';
import { headers } from 'next/headers';
import { COH, cohLabel } from '@/features/exhibition/content';
import { orderGallery } from '@/features/exhibition/gallery-order';
import { getCapstones, getCatalog, todayWib } from '@/features/exhibition/read';
import { CapstoneShow, type CohortOption } from './capstone-show';
import { toSlides } from './slides';

/**
 * Halaman layar Karya Capstone: seluruh capstone yang terbit, berputar sendiri.
 * Urutannya mengikuti galeri (berganti harian, kelas bergantian).
 *
 * The Karya Capstone screen page: every published capstone, cycling on its own.
 * Its order follows the gallery (changes daily, classes alternate).
 */
export default async function CapstonePage({ searchParams }: { searchParams: Promise<{ kelas?: string }> }) {
  const [catalog, all, h, sp] = await Promise.all([getCatalog(), getCapstones(), headers(), searchParams]);
  // Pilihan kelas hanya kelas yang punya capstone terbit / The class choice lists only classes with published capstones
  const cohorts: CohortOption[] = [...new Set(all.map((c) => c.cohort))].flatMap((k) => (COH[k] ? [{ key: k, label: cohLabel(COH[k]) }] : []));
  const kelas = cohorts.some((c) => c.key === sp.kelas) ? sp.kelas! : '';
  const caps = kelas ? all.filter((c) => c.cohort === kelas) : all;
  const byId = new Map(caps.map((c) => [c.id, c]));
  const order = orderGallery({ people: catalog.people, cards: catalog.cards, collections: [] }, todayWib())
    .flatMap((i) => (i.kind === 'work' && byId.has(i.card.id) ? [byId.get(i.card.id)!] : []));

  return <CapstoneShow key={kelas} slides={await toSlides(order, catalog.people, h)} cohorts={cohorts} kelas={kelas} />;
}
