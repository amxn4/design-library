import { useId } from 'react';
import { Text, withHeadingLevel } from '../../editing';
import { Opt } from '../_shared/kit';
import { ReportSection, ReportTitle } from '../_shared/report-kit';
import { spec } from './spec';
import type { BlockProps } from '../types';
import type { z } from 'zod';

export { spec };
type Props = z.infer<typeof spec.schema>;

/**
 * Wide enough: a real table whose cells wrap. Narrow: each row is a card, the first cell its heading and the other cells
 * labelled by their column, so a phone never scrolls sideways. Both are in the page; the container decides which shows.
 */
/** Plain text of a cell (markdown marks and tags out), for sizing only. */
const plain = (v: unknown) => String(v ?? '').replace(/<[^>]+>/g, '').replace(/[*_`[\]()#>]/g, '').trim();

/**
 * Column widths from the content (Felix 2026-10-16: words broke one per line in one column while the next had empty
 * space). Each column weighs its typical and longest text, never less than its header or its longest word, so short
 * columns stay on one line at their natural width and prose columns share the rest by weight.
 */
export function columnWidths(columns: { label?: string }[], rows: { cells: unknown[] }[]): { pct: number; short: boolean }[] {
  const w = columns.map((c, j) => {
    const lens = rows.map((r) => plain(r.cells[j]).length);
    const words = rows.flatMap((r) => plain(r.cells[j]).split(/\s+/)).map((x) => Math.min(x.length, 24));
    const avg = lens.length ? lens.reduce((a, b) => a + b, 0) / lens.length : 0;
    const max = lens.length ? Math.max(...lens) : 0;
    const floor = Math.max(plain(c.label).length, ...words, 4);
    // A short column (every cell fits about one line) gets its longest cell, so "portal, now" never wraps word by word.
    const want = max <= 26 ? max : Math.min(0.6 * avg + 0.4 * Math.min(max, 160), 90);
    return 6 + Math.max(floor, want); // 6 ≈ the cell padding, in characters
  });
  // Short columns (every cell at most ~26 characters) take their one-line width; the prose columns share the rest by weight.
  const short = columns.map((c, j) => Math.max(plain(c.label).length, ...rows.map((r) => plain(r.cells[j]).length)) <= 26);
  if (short.every(Boolean)) return w.map(() => ({ pct: 0, short: false }));
  const sum = w.reduce((a, x, j) => a + (short[j] ? 0 : x), 0) || 1;
  return w.map((x, j) => ({ pct: short[j] ? 0 : Math.round((1000 * x) / sum) / 10, short: !!short[j] }));
}

/** Widths as classes in 5% steps, written out so Tailwind generates them: no inline style (the directory's CSP and static exports refuse it). */
const COL_W = ['w-[5%]', 'w-[10%]', 'w-[15%]', 'w-[20%]', 'w-[25%]', 'w-[30%]', 'w-[35%]', 'w-[40%]', 'w-[45%]', 'w-[50%]', 'w-[55%]', 'w-[60%]', 'w-[65%]', 'w-[70%]', 'w-[75%]', 'w-[80%]', 'w-[85%]', 'w-[90%]', 'w-[95%]'];
export const colClass = (pct: number) => COL_W[Math.min(COL_W.length, Math.max(1, Math.round(pct / 5))) - 1]!;

function ReportTable({ props }: BlockProps<Props>) {
  const id = useId();
  const rest = props.columns.slice(1);
  const widths = columnWidths(props.columns, props.rows);
  return (
    <ReportSection labelledBy={id}>
      <ReportTitle id={id} title={props.title} lead={props.lead} />
      <div className="mt-5 hidden overflow-hidden rounded-kh-lg border border-kh-line bg-kh-surface @2xl:block">
        <table className="w-full table-auto border-collapse text-left text-kh-small">
          <colgroup>{widths.map((w, j) => <col key={j} className={w.pct ? colClass(w.pct) : undefined} />)}</colgroup>
          <thead className="bg-kh-surface-2 text-kh-muted">
            <tr>
              {props.columns.map((c, j) => (
                <th key={j} scope="col" className="px-4 py-3 align-bottom font-medium">
                  <Text path={['columns', j, 'label']} value={c.label} as="span" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-kh-line">
            {props.rows.map((r, i) => (
              <tr key={i} className="align-top print:break-inside-avoid">
                {props.columns.map((_, j) => {
                  const cell = <Text path={['rows', i, 'cells', j]} value={r.cells[j] ?? ''} as="span" rich placeholder="Cell" />;
                  return j === 0 ? (
                    <th key={j} scope="row" className={`min-w-0 px-4 py-3.5 font-medium [overflow-wrap:break-word] ${widths[j]?.short ? 'whitespace-nowrap' : ''}`}>{cell}</th>
                  ) : (
                    <td key={j} className={`min-w-0 px-4 py-3.5 text-kh-ink [overflow-wrap:break-word] ${widths[j]?.short ? 'whitespace-nowrap' : ''}`}>{cell}</td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="mt-5 flex flex-col gap-3 @2xl:hidden" aria-label={props.title || 'Table'}>
        {props.rows.map((r, i) => (
          <li key={i} className="rounded-kh-lg border border-kh-line bg-kh-surface p-4 print:break-inside-avoid">
            <p className="text-kh-body font-semibold [overflow-wrap:anywhere]"><Text path={['rows', i, 'cells', 0]} value={r.cells[0] ?? ''} as="span" rich placeholder="Cell" /></p>
            <dl className="mt-3 flex flex-col gap-3">
              {rest.map((c, k) => (
                (r.cells[k + 1] ?? '') !== '' && (
                  <div key={k}>
                    <dt className="text-kh-caption font-medium uppercase tracking-widest text-kh-muted">{c.label}</dt>
                    <dd className="mt-0.5 text-kh-small [overflow-wrap:anywhere]"><Text path={['rows', i, 'cells', k + 1]} value={r.cells[k + 1] ?? ''} as="span" rich placeholder="Cell" /></dd>
                  </div>
                )
              ))}
            </dl>
          </li>
        ))}
      </ul>
      <Opt path={['note']} value={props.note} className="mt-3 text-kh-small text-kh-muted" placeholder="Note" />
    </ReportSection>
  );
}

export default withHeadingLevel(ReportTable);
