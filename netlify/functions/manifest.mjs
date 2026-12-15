export default async (request) => {
  const url = new URL(request.url);
  const logoId = (url.searchParams.get('logo') || '').replace(/[^a-zA-Z0-9_-]/g, '');
  const suppliedLogo = url.searchParams.get('logoUrl') || '';
  const logoUrl = /^https:\/\//i.test(suppliedLogo)
    ? suppliedLogo
    : (logoId ? `https://drive.google.com/thumbnail?id=${encodeURIComponent(logoId)}&sz=w512` : '/icons/icon.svg');
  const name = (url.searchParams.get('name') || 'SIAKAD MDTA').slice(0, 100);
  const manifest = {
    id: '/', name, short_name: name.slice(0, 24),
    description: `Sistem Informasi Akademik ${name}`,
    start_url: '/', scope: '/', display: 'standalone',
    orientation: 'portrait-primary', background_color: '#064E3B', theme_color: '#064E3B', lang: 'id-ID',
    icons: [
      { src: logoUrl, sizes: 'any', purpose: 'any maskable' }
    ]
  };
  return new Response(JSON.stringify(manifest), {
    headers: { 'content-type': 'application/manifest+json; charset=utf-8', 'cache-control': 'no-store' }
  });
};
