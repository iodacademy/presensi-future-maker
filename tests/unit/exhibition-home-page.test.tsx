import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import HomePage from '../../src/app/(public)/home-page';
import { TESTI_PLAN, TESTI_T, VIDEOS } from '../../src/features/exhibition/content';
import { bestMedia, homeTesti, type SiteContent } from '../../src/features/exhibition/model';

const site = (o: Partial<SiteContent> = {}): SiteContent => ({
  photos: {}, captions: {}, videos: VIDEOS, testiPeserta: [], testiTrainer: TESTI_T, testiPlan: TESTI_PLAN, ...o,
});
const people = [{ uid: 'u1', nickname: 'Adinda', cohort: 'web-smg', photoUrl: '' }, { uid: 'u2', nickname: 'Bayu', cohort: 'web-smg', photoUrl: 'https://img/bayu.webp' }];
const win = (id: string, nickname: string, items: { src: string; tag: '' | 'Konten' | 'Proposal' }[]) =>
  ({ id, cohort: 'smm-sby', title: 'Karya ' + nickname, nickname, photo: '', tools: [], href: '/karya/' + id, items });
const best = [
  win('w1', 'Afita', [{ src: 'https://img/konten.webp', tag: 'Konten' }, { src: 'https://img/proposal.webp', tag: 'Proposal' }]),
  win('w2', 'Aulia', [{ src: 'https://img/aulia.webp', tag: 'Proposal' }]),
];

afterEach(cleanup);

describe('beranda pameran', () => {
  it('tanpa testimoni tidak ada blok testimoni peserta', () => {
    render(<HomePage people={2} works={3} best={[]} testi={homeTesti(people, [])} site={site()} />);
    expect(screen.queryByText('Testimoni peserta')).toBeNull();
  });
  it('testimoni tampil dengan nickname, judul, dan cerita; yang tidak ada di katalog diabaikan', () => {
    const testi = homeTesti(people, [
      { uid: 'u2', headline: 'Wah, berhasil nih.', quote: 'Cerita Bayu.' },
      { uid: 'tak-tampil', headline: 'x', quote: 'y' },
    ]);
    expect(testi).toEqual([{ uid: 'u2', headline: 'Wah, berhasil nih.', quote: 'Cerita Bayu.', nickname: 'Bayu', cohort: 'web-smg', photoUrl: 'https://img/bayu.webp' }]);
    render(<HomePage people={2} works={3} best={[]} testi={testi} site={site()} />);
    expect(screen.getByText('Testimoni peserta')).toBeTruthy();
    expect(screen.getAllByText('Bayu').length).toBeGreaterThan(0);
    expect(screen.getByText('Wah, berhasil nih.')).toBeTruthy();
    expect(screen.getByText('Cerita Bayu.')).toBeTruthy();
    // Tanpa tautan video, tombol putar tidak muncul / Without a video link, no play button
    expect(screen.queryByLabelText('Putar video')).toBeNull();
  });
  it('testimoni berganti sendiri, berulang, dan berhenti saat kursor di atasnya', () => {
    vi.useFakeTimers();
    try {
      const testi = homeTesti(people, [{ uid: 'u1', headline: 'Satu', quote: 'a' }, { uid: 'u2', headline: 'Dua', quote: 'b' }]);
      render(<HomePage people={2} works={3} best={[]} testi={testi} site={site()} />);
      expect(screen.getByText('01 / 02')).toBeTruthy();
      act(() => { vi.advanceTimersByTime(7000); });
      expect(screen.getByText('02 / 02')).toBeTruthy();
      act(() => { vi.advanceTimersByTime(7000); });
      expect(screen.getByText('01 / 02')).toBeTruthy();
      fireEvent.mouseEnter(screen.getByText('Apa kata mereka?').closest('section')!);
      act(() => { vi.advanceTimersByTime(20000); });
      expect(screen.getByText('01 / 02')).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });
  it('keterangan slide dokumentasi tersimpan menggantikan bawaan', () => {
    render(<HomePage people={2} works={3} best={[]} testi={[]} site={site({ captions: { 'doc-1': 'Keterangan khusus slide' } })} />);
    expect(screen.getAllByText('Keterangan khusus slide').length).toBe(1);
    expect(screen.getByLabelText('Keterangan khusus slide')).toBeTruthy();
  });
  it('karya terbaik tampil satu peserta per slide: konten dulu, proposal, lalu peserta berikutnya', () => {
    vi.useFakeTimers();
    try {
      render(<HomePage people={2} works={3} best={best} testi={[]} site={site()} />);
      act(() => { vi.advanceTimersByTime(0); });
      expect(screen.getByRole('heading', { name: 'Karya Afita' })).toBeTruthy();
      expect(screen.queryByRole('heading', { name: 'Karya Aulia' })).toBeNull();
      expect(screen.getByAltText('Karya Afita · Konten')).toBeTruthy();
      act(() => { vi.advanceTimersByTime(3500); });
      expect(screen.getByAltText('Karya Afita · Proposal')).toBeTruthy();
      act(() => { vi.advanceTimersByTime(3500); });
      expect(screen.getByRole('heading', { name: 'Karya Aulia' })).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: /Afita/ }));
      expect(screen.getByRole('heading', { name: 'Karya Afita' })).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });
  it('urutan media capstone SMM: konten dari karya lain dulu, lalu sampul dan slide proposal', () => {
    const own = (f: string) => `https://s/o/pameran%2Fkarya%2Fcap1%2F${f}`;
    const other = (f: string) => `https://s/o/pameran%2Fkarya%2Ffeed9%2F${f}`;
    const smm = bestMedia({ id: 'cap1', track: 'smm', cover: own('cover.webp'), showcase: [own('p1.webp'), other('f1.webp'), other('r1.mp4')] });
    expect(smm).toEqual([
      { src: other('f1.webp'), tag: 'Konten' }, { src: other('r1.mp4'), tag: 'Konten' },
      { src: own('cover.webp'), tag: 'Proposal' }, { src: own('p1.webp'), tag: 'Proposal' },
    ]);
    expect(bestMedia({ id: 'w', track: 'web', cover: 'https://c.webp', showcase: ['https://s.webp'] }).map((x) => x.src)).toEqual(['https://c.webp', 'https://s.webp']);
  });
});
