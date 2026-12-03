import { photoSources, alphaSources } from '../lib/assets';

interface PhotoProps {
  id: string;
  alt: string;
  sizes?: string;
  className?: string;
  eager?: boolean;
}

/** Foto responsiva AVIF/WebP con carga diferida por defecto. */
export function Photo({ id, alt, sizes = '100vw', className, eager }: PhotoProps) {
  const s = photoSources(id);
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={s.avif} sizes={sizes} />
      <source type="image/webp" srcSet={s.webp} sizes={sizes} />
      <img
        src={s.fallback}
        alt={alt}
        width={s.w}
        height={s.h}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={eager ? 'high' : 'auto'}
      />
    </picture>
  );
}

interface CutProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'id' | 'src' | 'srcSet' | 'alt'> {
  id: string;
  'data-ing'?: string;
  alt: string;
  sizes?: string;
  className?: string;
  eager?: boolean;
  style?: React.CSSProperties;
}

/** Recorte/recurso con transparencia (WebP con alfa). */
export function Cut({ id, alt, sizes = '30vw', className, eager, style, ...rest }: CutProps) {
  const s = alphaSources(id);
  return (
    <img
      {...rest}
      className={className}
      style={style}
      src={s.src}
      srcSet={s.srcSet}
      sizes={sizes}
      alt={alt}
      width={s.w}
      height={s.h}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
    />
  );
}
