import { Fragment } from 'react';
import Card, { CardLink } from './Card.jsx';
import Icon from './Icon.jsx';
import { StatusBadge } from './Badges.jsx';
import { useI18n } from '../i18n.jsx';
import { todaysSessions, breaks } from '../lib/schedule.js';
import { relativeMinutes, time } from '../lib/dates.js';
import './Today.css';

const typeIcon = { les: 'school', labo: 'flask', examen: 'writing' };

// "Vandaag": answers question 1 of the dashboard, "Where do I need to be today, and does anything clash?"
export default function Today() {
  const { t, lang } = useI18n();
  const sessions = todaysSessions();
  const gaps = breaks(sessions);
  const next = sessions.find((s) => s.state !== 'past');
  const past = sessions.filter((s) => s.state === 'past');

  return (
    <Card
      id="vandaag"
      className="area-today today"
      title={t('section.today')}
      action={<CardLink to="/rooster" label={t('action.fullSchedule')} />}
    >
      {next ? <Hero session={next} /> : <p className="empty">{t(sessions.length ? 'today.done' : 'today.none')}</p>}

      {sessions.length > 0 && (
        // An ordered list: the classes have a fixed order in time.
        <ol role="list" className="timeline">
          {sessions.map((s, i) => {
            const gap = gaps.find((g) => g.afterIndex === i);
            return (
              <Fragment key={`${s.courseId}-${s.start}`}>
                <TimelineItem session={s} />
                {gap && (
                  // The break is part of the list, but marked so the narrow layout can hide it.
                  <li className="timeline__break" data-after-past={s.state === 'past' || undefined}>
                    <span>
                      {t('today.break')} <time dateTime={gap.from.toISOString()}>{time(gap.from, lang)}</time>
                      {' – '}
                      <time dateTime={gap.to.toISOString()}>{time(gap.to, lang)}</time>
                    </span>
                  </li>
                )}
              </Fragment>
            );
          })}
        </ol>
      )}

      {/* Only shown in a narrow card (container query in Today.css): the finished
          classes are summed up in one line instead of taking up the whole card. */}
      {past.length > 0 && (
        <p className="today__earlier">{t('today.earlier', { list: past.map((s) => s.course.name).join(', ') })}</p>
      )}
    </Card>
  );
}

// The big "next class" block (inspired by the student planner shot: the time as a big number).
function Hero({ session }) {
  const { t, lang } = useI18n();
  const isNow = session.state === 'now';
  return (
    <div className="hero">
      <p className="hero__label">
        <Icon name="clock" size="small" />
        {isNow ? t('today.now') : `${t('today.next')} · ${relativeMinutes(session.startAt, lang)}`}
      </p>
      <p className="hero__time">
        <time dateTime={session.startAt.toISOString()}>{time(session.startAt, lang)}</time>
      </p>
      <p className="hero__end">{t('today.until', { time: time(session.endAt, lang) })}</p>
      <p className="hero__course">
        {session.course.name} · {t(`type.${session.type}`).toLowerCase()} · {session.room}
      </p>
      {session.clash && (
        <span className="hero__badge">
          <StatusBadge status="overlap" />
        </span>
      )}
    </div>
  );
}

function TimelineItem({ session: s }) {
  const { t, lang } = useI18n();
  return (
    <li className="timeline__item" data-state={s.state}>
      <p className="timeline__time">
        <time dateTime={s.startAt.toISOString()}>{time(s.startAt, lang)}</time>
        <time dateTime={s.endAt.toISOString()}>{time(s.endAt, lang)}</time>
      </p>
      {/* Finished classes get a check, the others the icon of their type (lesson, lab, exam). */}
      <span className="timeline__icon">
        <Icon name={s.state === 'past' ? 'circle-check' : typeIcon[s.type]} size="small" />
      </span>
      <div className="timeline__body">
        <h3 className="timeline__course">
          {s.course.name}
          {s.state === 'past' && <span className="visually-hidden"> ({t('today.past')})</span>}
        </h3>
        <p className="timeline__meta">
          {t(`type.${s.type}`)} · {s.room} · <span className="nowrap">{s.group}</span>
          {s.course.year === 1 && ` (${t('year', { year: 1 }).toLowerCase()})`}
        </p>
      </div>
      {s.clash && s.state !== 'past' && <StatusBadge status="overlap" />}
    </li>
  );
}
