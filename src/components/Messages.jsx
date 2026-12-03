import Card from './Card.jsx';
import { useI18n } from '../i18n.jsx';
import { messages, NOW } from '../data/mock.js';
import { courseById } from '../lib/schedule.js';
import { daysBetween, time } from '../lib/dates.js';
import './Messages.css';

// "Berichten": recent announcements, unread ones first in the data.
export default function Messages() {
  const { t, lang, pick } = useI18n();

  // "09:12" today, "gisteren" yesterday, otherwise the short weekday ("ma").
  const when = (date) => {
    const days = daysBetween(date, NOW);
    if (days === 0) return time(date, lang);
    if (days === 1) return t('messages.yesterday');
    return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'nl-BE', { weekday: 'short' }).format(date).replace('.', '');
  };

  return (
    <Card id="berichten" className="area-messages messages" title={t('section.messages')}>
      <ul role="list" className="message-list">
        {messages.map((m) => {
          const date = new Date(m.date);
          const course = m.courseId ? courseById[m.courseId].name : null;
          return (
            <li key={m.id} className="message" data-read={m.read}>
              {/* Unread is shown three ways: a dot, a heavier font, and the word "Ongelezen"
                  for screen readers (never color alone). */}
              <span className="message__dot" aria-hidden="true" />
              <div className="message__body">
                <h3 className="message__title">
                  {!m.read && <span className="visually-hidden">{t('messages.unread')}: </span>}
                  {pick(m.title)}
                </h3>
                <p className="message__meta">{course ? `${course} · ${m.from}` : m.from}</p>
              </div>
              <time className="message__time" dateTime={date.toISOString()}>
                {when(date)}
              </time>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
