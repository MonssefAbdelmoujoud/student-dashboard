import Icon from './Icon.jsx';
import { useI18n } from '../i18n.jsx';

// Status badge: every status has its own icon AND text, so the meaning never
// depends on color alone (WCAG: "use of color").
const statusIcon = {
  todo: 'circle-dashed',
  submitted: 'circle-check',
  late: 'alert-circle',
  overlap: 'alert-triangle',
};

export function StatusBadge({ status }) {
  const { t } = useI18n();
  return (
    <span className={`badge badge--${status}`}>
      <Icon name={statusIcon[status]} size="small" />
      {t(`status.${status}`)}
    </span>
  );
}

// "Jaar 1" / "Jaar 2": shows which year a course belongs to, so retakes stand out.
export function YearTag({ year }) {
  const { t } = useI18n();
  return (
    <span className={`year-tag year-tag--${year}`} data-year={year}>
      {t('year', { year })}
    </span>
  );
}
