import { Link } from 'react-router';
import Card, { CardLink } from './Card.jsx';
import { useI18n } from '../i18n.jsx';
import { NOW } from '../data/mock.js';
import { courseById } from '../lib/schedule.js';
import { daysBetween, time } from '../lib/dates.js';
import './Messages.css';

// "09:12" today, "gisteren" yesterday, otherwise the short weekday ("ma").
export function useMessageDate() {
  const { t, lang } = useI18n();
  return (date) => {
    const days = daysBetween(date, NOW);
    if (days === 0) return time(date, lang);
    if (days === 1) return t('messages.yesterday');
    return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'nl-BE', { weekday: 'short' }).format(date).replace('.', '');
  };
}

// "Berichten": recent announcements. Each message opens on the Berichten page.
export default function Messages({ messages }) {
  const { t } = useI18n();

  return (
    <Card
      id="berichten"
      className="area-messages messages"
      title={t('section.messages')}
      action={<CardLink to="/berichten" label={t('action.allMessagesLong')} />}
    >
      <ul role="list" className="message-list">
        {messages.map((m) => (
          <MessageItem key={m.id} message={m} />
        ))}
      </ul>
    </Card>
  );
}

// One message in a list (dashboard card and the inbox on the Berichten page).
// current: this message is the one that is open (inbox only).
export function MessageItem({ message: m, current = false }) {
  const { t, pick } = useI18n();
  const when = useMessageDate();
  const date = new Date(m.date);
  const course = m.courseId ? courseById[m.courseId].name : null;

  return (
    <li className="message" data-read={m.read}>
      {/* Unread is shown three ways: a dot, a heavier font, and the word "Ongelezen"
          for screen readers (never color alone). */}
      <span className="message__dot" aria-hidden="true" />
      <div className="message__body">
        <h3 className="message__title">
          {/* The title is the link; its ::after stretches over the whole row (bigger target).
              aria-current marks the open message in the inbox, like the active nav item. */}
          <Link
            className="message__link"
            to={`/berichten/${m.id}`}
            aria-current={current ? 'page' : undefined}
            viewTransition
          >
            {!m.read && <span className="visually-hidden">{t('messages.unread')}: </span>}
            {pick(m.title)}
          </Link>
        </h3>
        <p className="message__meta">{course ? `${course} · ${m.from}` : m.from}</p>
      </div>
      <time className="message__time" dateTime={date.toISOString()}>
        {when(date)}
      </time>
    </li>
  );
}
