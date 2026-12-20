import type { ImgHTMLAttributes } from 'react';
import { LIEUX, type LieuPhoto } from './photos';

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'width' | 'height'> & { name: LieuPhoto; sizes: string };

const url = (name: LieuPhoto, width: number) => `/images/lieux/${name}-${width}.webp`;

/** Photo aux proportions d'origine, dans la largeur qui convient à l'écran. */
export function Pic({ name, sizes, alt = '', ...rest }: Props) {
  const { w, h, widths } = LIEUX[name];
  const srcSet = widths.map((x) => `${url(name, x)} ${x}w`).join(', ');
  return <img {...rest} alt={alt} width={w} height={h} sizes={sizes} srcSet={srcSet} src={url(name, widths[1])} decoding="async" draggable={false} />;
}
