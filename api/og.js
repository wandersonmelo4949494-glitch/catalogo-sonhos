function isCrawler(userAgent) {
  if (!userAgent) return false;
  const ua = userAgent.toLowerCase();
  const bots = [
    'facebookexternalhit',
    'facebot',
    'instagram',
    'twitterbot',
    'whatsapp',
    'discordbot',
    'slackbot',
    'linkedinbot',
    'telegrambot',
    'googlebot',
    'bingbot',
    'applebot',
  ];
  return bots.some(bot => ua.includes(bot));
}

function isInstagram(userAgent) {
  return !!userAgent && userAgent.toLowerCase().includes('instagram');
}

// Reenquadra a foto do vendedor em 1080x1080 sem cortar (fundo branco),
// usando o transformador de imagens do Supabase Storage.
function toSquareContain(url) {
  try {
    if (!url.includes('/storage/v1/object/public/')) return url;
    const rendered = url.replace('/storage/v1/object/public/', '/storage/v1/render/image/public/');
    const sep = rendered.includes('?') ? '&' : '?';
    return `${rendered}${sep}width=1080&height=1080&resize=contain&quality=85`;
  } catch {
    return url;
  }
}


function extractVendorSlug(hostname, pathname) {
  const parts = hostname.split('.');
  if (parts.length >= 3 && parts[0].toLowerCase() !== 'www') {
    return parts[0];
  }
  const segments = pathname.replace(/^\//, '').split('/');
  const first = segments[0]?.trim();
  if (first && first.length > 0 && !['login', 'checkout', 'api'].includes(first.toLowerCase())) {
    return first;
  }
  return 'admin';
}

export default async function handler(req, res) {
  try {
    if (req.method !== 'GET') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    const userAgent = req.headers['user-agent'];

    if (!isCrawler(userAgent)) {
      return res.status(200).send('');
    }

    const hostname = req.headers.host || '';
    const pathname = new URL(req.url || '/', `https://${hostname}`).pathname;
    const slug = extractVendorSlug(hostname, pathname);

    const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
    const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

    let vendorName = 'Agiliza Sonhos';
    let vendorPhoto = `https://${hostname}/og-default.jpg`;
    const siteUrl = `https://${hostname}${pathname}`;

    if (supabaseUrl && supabaseKey) {
      try {
        const response = await fetch(
          `${supabaseUrl}/rest/v1/vendors_yamaha?id=eq.${encodeURIComponent(slug)}&select=nome,foto_perfil_url,ativo`,
          {
            headers: {
              'apikey': supabaseKey,
              'Authorization': `Bearer ${supabaseKey}`,
            },
          }
        );
        const data = await response.json();
        if (data && data.length > 0 && data[0].ativo) {
          vendorName = data[0].nome || vendorName;
          if (data[0].foto_perfil_url) {
            vendorPhoto = data[0].foto_perfil_url;
          }
        }
      } catch (e) {
        console.error('Erro ao buscar vendedor para OG:', e);
      }
    }

    const title = `${vendorName} - Sua Yamaha dos sonhos está aqui`;
    const description = `Conheça as opções disponíveis com ${vendorName}. e encontre a Yamaha dos seus sonhos!`;

    // Apenas o Instagram recebe a versão quadrada (1080x1080) enquadrada sem cortes.
    const instagram = isInstagram(userAgent);
    const ogImage = instagram ? toSquareContain(vendorPhoto) : vendorPhoto;
    const ogImageWidth = instagram ? '1080' : '1200';
    const ogImageHeight = instagram ? '1080' : '630';

    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <meta name="description" content="${description}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:image" content="${ogImage}" />
  <meta property="og:image:width" content="${ogImageWidth}" />
  <meta property="og:image:height" content="${ogImageHeight}" />

  <meta property="og:url" content="${siteUrl}" />
  <meta property="og:site_name" content="Agiliza Sonhos" />
  <meta property="og:locale" content="pt_BR" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta name="twitter:image" content="${vendorPhoto}" />
</head>
<body></body>
</html>`;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    return res.status(200).send(html);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
