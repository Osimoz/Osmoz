import { Arrow } from '../home/Photo';

const two = (n: number) => String(n).padStart(2, '0');

/** « 01 / 05 » et les deux flèches d'une rangée. */
export function Controls({ index, count, edge, go, previous, next }: {
  index: number;
  count: number;
  edge: { start: boolean; end: boolean };
  go: (dir: 1 | -1) => void;
  previous: string;
  next: string;
}) {
  return (
    <div className="ctl">
      <span className="cpt" aria-live="polite">{two(count ? index + 1 : 0)} <i>/</i> {two(count)}</span>
      <button type="button" className="fl g" aria-label={previous} disabled={edge.start} onClick={() => go(-1)}><Arrow /></button>
      <button type="button" className="fl" aria-label={next} disabled={edge.end} onClick={() => go(1)}><Arrow /></button>
    </div>
  );
}
