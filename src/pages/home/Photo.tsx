import type { ImgHTMLAttributes } from 'react';
import { photoSources, type PhotoName } from './photos';

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'width' | 'height'> & {
  name: PhotoName;
  sizes: string;
  /** Largeur maximale à proposer au navigateur. */
  cap?: number;
  /** Chargée par scene.ts après le premier affichage. */
  later?: boolean;
};

export function Photo({ name, sizes, cap, later, alt = '', ...rest }: Props) {
  const { src, srcSet, width, height } = photoSources(name, cap);
  const files = later ? { 'data-src': src, 'data-srcset': srcSet } : { srcSet, src };
  return <img {...rest} alt={alt} width={width} height={height} decoding="async" sizes={sizes} {...files} />;
}

export const Arrow = () => (
  <svg viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
    <path d="M0 5h9M5.5 1.5 9 5l-3.5 3.5" />
  </svg>
);
