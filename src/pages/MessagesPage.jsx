import { useEffect, useRef } from 'react';
import { Link, useOutletContext, useParams } from 'react-router';
import Header from '../components/Header.jsx';
import Card from '../components/Card.jsx';
import Icon from '../components/Icon.jsx';
import { MessageItem } from '../components/Messages.jsx';
import { useI18n } from '../i18n.jsx';
import { courseById } from '../lib/schedule.js';
import { longDate, time } from '../lib/dates.js';
import './MessagesPage.css';

// "Berichten": an inbox. Wide screens: the list on the left, the open message on the right.
// Narrow screens: the list OR the message (CSS, see MessagesPage.css).
// The open message is part of the URL (/berichten/m1), so the back button and links work.
export default function MessagesPage() {
  const { t } = useI18n();
  const { messageId } = useParams();
  const { messages, markRead } = useOutletContext();
  const message = messages.find((m) => m.id === messageId);
  const unread = messages.filter((m) => !m.read).length;

  // Opening a message marks it as read (the dot disappears here, on the dashboard and in the nav).
  useEffect(() => {
    if (messageId) markRead(messageId);
  }, [messageId, markRead]);

  return (
    <>
      <Header title={t('nav.messages')} subtitle={t('messages.pageSubtitle', { count: unread })} />

      <div className="inbox" data-open={Boolean(messageId)}>
        <Card id="inbox" className="inbox__list" title={t('action.allMessagesLong')}>
          <ul role="list" className="message-list">
            {messages.map((m) => (
              <MessageItem key={m.id} message={m} current={m.id === messageId} />
            ))}
          </ul>
        </Card>

        {messageId ? (
          <MessageDetail message={message} />
        ) : (
          <p className="inbox__placeholder">
            <Icon name="mail" />
            {t('messages.select')}
          </p>
        )}
      </div>
    </>
  );
}

function MessageDetail({ message }) {
  const { t, lang, pick } = useI18n();
  const titleRef = useRef(null);
  const shownId = useRef(message?.id);

  // Keyboard focus: when you open another message from the list, the focus moves to its
  // title, so the screen reader reads it and you can read on from there.
  // (Not on the first render: then the page change itself already moves the focus to the h1.)
  useEffect(() => {
    if (shownId.current !== message?.id) titleRef.current?.focus();
    shownId.current = message?.id;
  }, [message?.id]);

  if (!message) return <p className="inbox__placeholder">{t('messages.notFound')}</p>;

  const date = new Date(message.date);
  const course = message.courseId ? courseById[message.courseId] : null;

  return (
    // <article>: a message is a self-contained piece of content.
    <article className="card inbox__detail" aria-labelledby="message-title">
      {/* Only on narrow screens, where the list is hidden while a message is open. */}
      <Link className="page-header__back inbox__back" to="/berichten" viewTransition>
        <Icon name="arrow-left" size="small" />
        {t('action.allMessagesLong')}
      </Link>

      <h2 className="inbox__title" id="message-title" tabIndex={-1} ref={titleRef}>
        {pick(message.title)}
      </h2>
      <p className="inbox__meta">
        {t('messages.from', { from: message.from })}
        {' · '}
        {course ? (
          <Link to={`/vakken/${course.id}`} viewTransition>
            {course.name}
          </Link>
        ) : (
          t('messages.general')
        )}
        {' · '}
        <time dateTime={date.toISOString()}>
          {longDate(date, lang)}, {time(date, lang)}
        </time>
      </p>
      <p className="inbox__body">{pick(message.body)}</p>
    </article>
  );
}
