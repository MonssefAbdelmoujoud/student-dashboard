import Card from './Card.jsx';
import { useI18n } from '../i18n.jsx';
import { workload, examsPerWeek } from '../data/mock.js';
import { semesterWeek } from '../lib/dates.js';
import './Workload.css';

// Count -> color level 0..4 (4 or more items = the darkest level).
const level = (count) => Math.min(count, 4);

// "Drukte per week": a heatmap of deadlines + exams per day over the 13 semester weeks.
// className: where the card sits in the page grid (dashboard or Resultaten page).
export default function Workload({ className = 'area-workload' }) {
  const { t } = useI18n();
  const days = t('days.short').split(',');
  const current = semesterWeek();

  // The busiest week: the one with the highest total.
  const totals = workload.map((week) => week.reduce((sum, n) => sum + n, 0));
  const busiestIndex = totals.indexOf(Math.max(...totals));
  const busiest = busiestIndex + 1;
  const exams = examsPerWeek[busiest] ?? 0;

  return (
    <Card id="drukte" className={`${className} workload`} title={t('section.workload')}>
      <p className="workload__summary">
        {t(exams === 1 ? 'workload.busiest' : 'workload.busiestPlural', {
          week: busiest,
          deadlines: totals[busiestIndex] - exams,
          exams,
        })}
      </p>

      {/* Two versions of the same chart: all 13 weeks, and only the last 8 weeks.
          A container query shows the one that fits the card, so the labels never
          shrink below a readable size (what would happen if one SVG just scaled down). */}
      <div className="workload__chart workload__chart--full">
        <Heatmap firstWeek={1} days={days} current={current} />
      </div>
      <div className="workload__chart workload__chart--recent">
        <Heatmap firstWeek={6} days={days} current={current} cell={28} />
      </div>

      <div className="heat-legend" aria-hidden="true">
        <span>{t('workload.less')}</span>
        {[0, 1, 2, 3, 4].map((l) => (
          <span key={l} className={`heat-legend__swatch heat--${l}`} />
        ))}
        <span>{t('workload.more')}</span>
        <span className="heat-legend__now">{t('workload.thisWeek', { week: current })}</span>
      </div>

      {/* Text alternative for screen readers: the same numbers as a real table.
          The wrapper is hidden, not the table itself: a table can't be squeezed to 1px,
          so a hidden table would still make the page wider on mobile. */}
      <div className="visually-hidden">
        <table>
          <caption>{t('workload.caption')}</caption>
          <thead>
            <tr>
              <th scope="col">{t('workload.week')}</th>
              {days.map((d) => (
                <th key={d} scope="col">
                  {d}
                </th>
              ))}
              <th scope="col">{t('workload.total')}</th>
            </tr>
          </thead>
          <tbody>
            {workload.map((week, i) => (
              <tr key={i}>
                <th scope="row">{i + 1}</th>
                {week.map((n, d) => (
                  <td key={d}>{n}</td>
                ))}
                <td>{totals[i]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

// The SVG itself. Weeks are columns, weekdays are rows.
function Heatmap({ firstWeek, days, current, cell = 20 }) {
  const { t } = useI18n();
  const step = cell + 4; // cell + 4px gap
  const labelW = 28; // room for "ma", "di"... on the left
  const labelH = 22; // room for the week numbers on top
  const weeks = workload.slice(firstWeek - 1);
  const width = labelW + weeks.length * step;
  const height = labelH + days.length * step;

  return (
    // aria-hidden: the hidden table above already gives screen readers the numbers.
    <svg className="heatmap" viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true">
      {/* Week numbers; the current week is highlighted (brand color + bold, not color alone). */}
      {weeks.map((_, i) => {
        const week = firstWeek + i;
        return (
          <text
            key={week}
            className={week === current ? 'heatmap__week heatmap__week--now' : 'heatmap__week'}
            x={labelW + i * step + cell / 2}
            y={14}
            textAnchor="middle"
          >
            {week}
          </text>
        );
      })}

      {days.map((day, d) => (
        <text key={day} className="heatmap__day" x={0} y={labelH + d * step + cell / 2 + 4}>
          {day}
        </text>
      ))}

      {weeks.map((week, i) =>
        week.map((count, d) => (
          <rect
            key={`${i}-${d}`}
            className={`heat--${level(count)}`}
            x={labelW + i * step}
            y={labelH + d * step}
            width={cell}
            height={cell}
            rx={3}
          >
            {/* <title> = the native tooltip when you hover a cell. */}
            <title>{t('workload.cell', { week: firstWeek + i, day: days[d], count })}</title>
          </rect>
        )),
      )}
    </svg>
  );
}
