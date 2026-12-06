import { Link } from 'react-router';
import Header from '../components/Header.jsx';
import { useI18n } from '../i18n.jsx';

// Shown for a URL that doesn't exist (e.g. /vakken/abc or a typo in the address bar).
export default function NotFoundPage() {
  const { t } = useI18n();
  return (
    <>
      <Header title={t('notFound.title')} subtitle={t('notFound.text')} />
      <p>
        <Link className="button button--primary" to="/" viewTransition>
          {t('notFound.home')}
        </Link>
      </p>
    </>
  );
}
