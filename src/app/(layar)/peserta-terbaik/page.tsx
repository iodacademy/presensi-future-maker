import React from 'react';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { BEST_WORK_IDS, bestMedia } from '@/features/exhibition/model';
import { getCapstones, getCatalog } from '@/features/exhibition/read';
import { CapstoneShow } from '../capstone/capstone-show';
import { toSlides } from '../capstone/slides';

export const metadata: Metadata = {
  title: 'Peserta Terbaik · Bootcamp Future Innovators 2026',
  description: 'Tayangan karya capstone pemenang setiap kelas Bootcamp Future Innovators 2026 · Plan Indonesia',
};

/**
 * Halaman layar Peserta Terbaik: tayangan yang sama dengan Karya Capstone, tetapi hanya
 * capstone pemenang, urut sesuai beranda dan dengan urutan media yang sama.
 *
 * The Peserta Terbaik screen page: the same show as Karya Capstone, but only the winning
 * capstones, in homepage order and with the same media order.
 */
export default async function PesertaTerbaikPage() {
  const [catalog, all, h] = await Promise.all([getCatalog(), getCapstones(), headers()]);
  const caps = BEST_WORK_IDS.flatMap((id) => all.filter((c) => c.id === id));
  const slides = await toSlides(caps, catalog.people, h, (c) => bestMedia(c).map((m) => m.src));
  return <CapstoneShow slides={slides} cohorts={[]} kelas="" name="Peserta Terbaik" chip="🏆 Karya Terbaik" />;
}
