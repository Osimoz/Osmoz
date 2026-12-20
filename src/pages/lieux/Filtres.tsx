import { useLocale } from '../../i18n/context';
import { AREAS, MOMENTS, NO_FILTER, PEOPLE, type Filters } from './lieux';

/** Trois menus discrets, au format du téléphone ou de l'ordinateur. */
export function Filtres({ value, onChange }: { value: Filters; onChange: (f: Filters) => void }) {
  const { t } = useLocale();
  const f = t.spaces.filters;
  const menus: { id: keyof Filters; label: string; options: [string, string][] }[] = [
    { id: 'people', label: f.people, options: PEOPLE.map((n) => [String(n), `${f.upTo} ${n}`]) },
    { id: 'area', label: f.area, options: AREAS.map((a) => [a, f.areas[a]]) },
    { id: 'moment', label: f.moment, options: MOMENTS.map((m) => [m, f.moments[m]]) },
  ];
  const active = Object.values(value).some(Boolean);
  return (
    <div className="fil">
      {menus.map(({ id, label, options }) => (
        <label key={id} className={value[id] ? 'on' : undefined}>
          <span>{label}</span>
          <select value={value[id]} onChange={(e) => onChange({ ...value, [id]: e.target.value })}>
            <option value="">{f.all}</option>
            {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
          </select>
        </label>
      ))}
      <button type="button" className="raz" hidden={!active} onClick={() => onChange(NO_FILTER)}>{f.reset}</button>
    </div>
  );
}
