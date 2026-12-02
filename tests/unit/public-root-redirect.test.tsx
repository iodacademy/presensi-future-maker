import { beforeEach, describe, expect, it, vi } from 'vitest';

const getSessionActor = vi.fn();
vi.mock('@/features/auth/session', () => ({
  getSessionActor: () => getSessionActor(),
  getRoleRedirectPath: (role: string) => ({ admin: '/admin', mentor: '/mentor', student: '/app' })[role],
}));
vi.mock('next/navigation', () => ({
  redirect: (url: string) => { throw new Error('REDIRECT ' + url); },
}));
const cap = (id: string, personUid = 'u1') => ({ id, personUid, title: 'Karya ' + id, cohort: 'da-jkt', track: 'da', cover: '', tools: [], appUrl: '', showcase: [] });
vi.mock('../../src/app/(public)/home-page', () => ({ default: () => null }));
vi.mock('../../src/features/exhibition/read', () => ({
  getCatalog: async () => ({ people: [{ uid: 'u1', nickname: 'N', photoUrl: '' }], cards: [], collections: [] }),
  // Capstone milik peserta tersembunyi (u2) tidak ikut / A capstone owned by a hidden participant (u2) is left out
  getCapstones: async () => [cap('lain'), cap('aa8c70625951abe95672'), cap('433094caffe4b8e6c84b', 'u2'), cap('c0b5fb7e58e668bd8e6f')],
  getSiteContent: async () => ({ photos: {}, testiPeserta: [] }),
  todayWib: () => '2026-10-28',
}));

import IndexPage from '../../src/app/(public)/page';

describe('halaman utama publik', () => {
  beforeEach(() => getSessionActor.mockReset());

  it('mengarahkan pengguna yang sudah login ke dashboard perannya', async () => {
    getSessionActor.mockResolvedValue({ role: 'student' });
    await expect(IndexPage()).rejects.toThrow('REDIRECT /app');
    getSessionActor.mockResolvedValue({ role: 'admin' });
    await expect(IndexPage()).rejects.toThrow('REDIRECT /admin');
  });

  it('menampilkan pameran untuk pengunjung tanpa sesi', async () => {
    getSessionActor.mockResolvedValue(null);
    await expect(IndexPage()).resolves.toBeTruthy();
  });

  it('karya terbaik hanya capstone pilihan dari peserta yang tampil, urut sesuai daftar', async () => {
    getSessionActor.mockResolvedValue(null);
    const el = (await IndexPage()) as { props: { best: { href: string }[] } };
    expect(el.props.best.map((b) => b.href)).toEqual(['/karya/c0b5fb7e58e668bd8e6f', '/karya/aa8c70625951abe95672']);
  });
});
