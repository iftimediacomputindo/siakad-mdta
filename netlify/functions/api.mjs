
export default async (request) => {
  const headers = {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store'
  };

  const failure = (error, status, extraHeaders = {}) =>
    new Response(JSON.stringify({ ok: false, error }), {
      status,
      headers: { ...headers, ...extraHeaders }
    });

  if (request.method !== 'POST') {
    return failure('Method tidak diizinkan.', 405, {
      allow: 'POST'
    });
  }

  const gasUrl = process.env.GAS_WEB_APP_URL;
  const proxySecret = process.env.NETLIFY_API_SECRET;

  if (!gasUrl || !proxySecret) {
    return failure(
      'Konfigurasi backend belum lengkap.',
      500
    );
  }

  const signal = AbortSignal.timeout(38000);

  try {
    const rawBody = await request.text();

    let body;

    try {
      body = JSON.parse(rawBody);
    } catch {
      return failure('Format permintaan tidak valid.', 400);
    }

    if (
      !body ||
      typeof body !== 'object' ||
      Array.isArray(body)
    ) {
      return failure('Format permintaan tidak valid.', 400);
    }

    delete body._netlifyProxySecret;
    body._netlifyProxySecret = proxySecret;

    const upstream = await fetch(gasUrl, {
      method: 'POST',
      headers: {
        'content-type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(body),
      redirect: 'follow',
      signal
    });

    const responseText = await upstream.text();

    let data;

    try {
      data = JSON.parse(responseText);
    } catch {
      return failure(
        `Respons backend bukan JSON (HTTP ${upstream.status}).`,
        502
      );
    }

    return new Response(JSON.stringify(data), {
      status: upstream.ok ? 200 : upstream.status,
      headers
    });

  } catch {
    if (signal.aborted) {
      return failure(
        'Waktu tunggu backend habis. Periksa hasil sebelum mengulangi penyimpanan.',
        504
      );
    }

    return failure(
      'Gagal menghubungi backend Google Apps Script.',
      502
    );
  }
};
