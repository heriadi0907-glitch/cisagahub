export type AppPage =
  | 'beranda'
  | 'umkm-premium'
  | 'katalog'
  | 'umkm-detail'
  | 'direktori'
  | 'jelajah'
  | 'jelajah-detail'
  | 'tentang'
  | 'testimoni'
  | 'daftar-mitra'
  | 'layanan-website'
  | 'hubungi'
  | 'tersimpan'
  | 'admin';

export type AppRoute =
  | { page: 'beranda' }
  | { page: 'umkm-premium' }
  | { page: 'katalog' }
  | { page: 'umkm-detail'; listingId: string }
  | { page: 'direktori' }
  | { page: 'jelajah' }
  | { page: 'jelajah-detail'; destinationId: string }
  | { page: 'tentang' }
  | { page: 'testimoni' }
  | { page: 'daftar-mitra' }
  | { page: 'layanan-website'; sectionHash?: string }
  | { page: 'hubungi' }
  | { page: 'tersimpan' }
  | { page: 'admin' };

const DEVELOPER_ADMIN_PATHS = ['/admin', '/admin-portal', '/portal-admin', '/developer-admin'];

function normalizePathname(pathname: string): string {
  const raw = pathname.trim();
  if (!raw || raw === '/') return '/';
  const collapsed = raw.replace(/\/+$/, '');
  return collapsed === '' ? '/' : collapsed;
}

function safeDecodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment).trim();
  } catch {
    return segment.trim();
  }
}

export function isDeveloperAdminPathname(pathname: string): boolean {
  const normalized = normalizePathname(pathname).toLowerCase();
  return DEVELOPER_ADMIN_PATHS.includes(normalized);
}

export function parseRouteFromHash(hash: string): AppRoute | null {
  const cleanHash = hash.trim().replace(/^#/, '').toLowerCase();
  if (!cleanHash) return null;

  switch (cleanHash) {
    case 'beranda':
      return { page: 'beranda' };
    case 'umkm-premium':
      return { page: 'umkm-premium' };
    case 'katalog':
      return { page: 'katalog' };
    case 'sebaran-desa':
    case 'direktori':
      return { page: 'direktori' };
    case 'jelajah-cisaga':
    case 'jelajah':
      return { page: 'jelajah' };
    case 'tentang':
    case 'di-balik-cisaga-hub':
      return { page: 'tentang' };
    case 'testimoni':
      return { page: 'testimoni' };
    case 'daftar-mitra':
    case 'cerita-cisaga':
      return { page: 'daftar-mitra' };
    case 'layanan-website':
      return { page: 'layanan-website' };
    case 'paket-website':
      return { page: 'layanan-website', sectionHash: 'paket-website' };
    case 'cara-memesan':
      return { page: 'layanan-website', sectionHash: 'cara-memesan' };
    case 'hubungi-kami':
    case 'hubungi':
      return { page: 'hubungi' };
    case 'tersimpan':
      return { page: 'tersimpan' };
    case 'admin':
      return { page: 'admin' };
    default:
      return null;
  }
}

export function parseRouteFromLocation(pathname: string, hash = ''): AppRoute {
  const normalized = normalizePathname(pathname);
  const lower = normalized.toLowerCase();

  if (isDeveloperAdminPathname(lower)) {
    return { page: 'admin' };
  }

  if (lower.startsWith('/umkm/')) {
    const rawId = normalized.slice('/umkm/'.length);
    const listingId = safeDecodeSegment(rawId);
    if (listingId) {
      return { page: 'umkm-detail', listingId };
    }
    return { page: 'katalog' };
  }

  if (lower.startsWith('/jelajah/')) {
    const rawId = normalized.slice('/jelajah/'.length);
    const destinationId = safeDecodeSegment(rawId);
    if (destinationId) {
      return { page: 'jelajah-detail', destinationId };
    }
    return { page: 'jelajah' };
  }

  switch (lower) {
    case '/umkm-premium':
      return { page: 'umkm-premium' };
    case '/katalog':
    case '/umkm':
      return { page: 'katalog' };
    case '/direktori':
    case '/sebaran-desa':
      return { page: 'direktori' };
    case '/jelajah':
    case '/jelajah-cisaga':
      return { page: 'jelajah' };
    case '/tentang':
      return { page: 'tentang' };
    case '/testimoni':
      return { page: 'testimoni' };
    case '/daftar-mitra':
      return { page: 'daftar-mitra' };
    case '/layanan-website':
      return {
        page: 'layanan-website',
        sectionHash: hash ? hash.replace(/^#/, '') : undefined,
      };
    case '/hubungi':
    case '/hubungi-kami':
      return { page: 'hubungi' };
    case '/tersimpan':
      return { page: 'tersimpan' };
    case '/': {
      const hashRoute = parseRouteFromHash(hash);
      return hashRoute ?? { page: 'beranda' };
    }
    default:
      return { page: 'beranda' };
  }
}

export function buildAppPath(route: AppRoute): string {
  switch (route.page) {
    case 'beranda':
      return '/';
    case 'umkm-premium':
      return '/umkm-premium';
    case 'katalog':
      return '/katalog';
    case 'umkm-detail':
      return `/umkm/${encodeURIComponent(route.listingId)}`;
    case 'direktori':
      return '/direktori';
    case 'jelajah':
      return '/jelajah';
    case 'jelajah-detail':
      return `/jelajah/${encodeURIComponent(route.destinationId)}`;
    case 'tentang':
      return '/tentang';
    case 'testimoni':
      return '/testimoni';
    case 'daftar-mitra':
      return '/daftar-mitra';
    case 'layanan-website':
      return route.sectionHash ? `/layanan-website#${route.sectionHash}` : '/layanan-website';
    case 'hubungi':
      return '/hubungi';
    case 'tersimpan':
      return '/tersimpan';
    case 'admin':
      return '/admin';
  }
}

export function getRoutePageTitle(route: AppRoute): string {
  const base = 'CISAGA HUB';
  switch (route.page) {
    case 'beranda':
      return `${base} — Digital UMKM Ecosystem Kecamatan Cisaga`;
    case 'umkm-premium':
      return `UMKM Premium | ${base}`;
    case 'katalog':
      return `Katalog Produk UMKM | ${base}`;
    case 'umkm-detail':
      return `Profil UMKM | ${base}`;
    case 'direktori':
      return `Direktori 11 Desa | ${base}`;
    case 'jelajah':
      return `Jelajah Cisaga | ${base}`;
    case 'jelajah-detail':
      return `Detail Wisata Cisaga | ${base}`;
    case 'tentang':
      return `Tentang CISAGA HUB | ${base}`;
    case 'testimoni':
      return `Testimoni Pelanggan | ${base}`;
    case 'daftar-mitra':
      return `Daftarkan UMKM Free | ${base}`;
    case 'layanan-website':
      return `Layanan Website Heriadi Digital Creative | ${base}`;
    case 'hubungi':
      return `Hubungi Saya | ${base}`;
    case 'tersimpan':
      return `Daftar Minat UMKM Tersimpan | ${base}`;
    case 'admin':
      return `Panel Admin | ${base}`;
  }
}
