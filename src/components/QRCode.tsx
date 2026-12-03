import { useEffect, useState } from 'react';
import QR from 'qrcode';

/** QR generado en el navegador a partir de la URL real donde se está viendo el sitio. */
export function QRCode({ value, label, size = 220 }: { value: string; label: string; size?: number }) {
  const [svg, setSvg] = useState('');
  useEffect(() => {
    let alive = true;
    QR.toString(value, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#00105A', light: '#FFFFFF' } })
      .then((s) => alive && setSvg(s))
      .catch(() => alive && setSvg(''));
    return () => {
      alive = false;
    };
  }, [value]);
  return (
    <figure className="qr" style={{ width: size }}>
      <div className="qr__code" role="img" aria-label={`Código QR: ${label}`} dangerouslySetInnerHTML={{ __html: svg }} />
      <figcaption className="qr__cap">{label}</figcaption>
    </figure>
  );
}

export function siteUrl(hash = '', search = '') {
  const { origin, pathname } = window.location;
  return `${origin}${pathname}${search ? `?${search}` : ''}${hash}`;
}
