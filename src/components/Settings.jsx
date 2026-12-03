import { useI18n } from '../i18n.jsx';
import { student } from '../data/mock.js';
import './Settings.css';

// Settings panel, opened by the "Instellingen" / "Profiel" buttons.
//
// Native first, no React state:
// - popover="auto": the browser shows it on top, closes it with Escape or a click outside,
//   and moves it to the top layer (no z-index problems).
// - The theme radios switch light/dark with CSS only: :root:has(#theme-dark:checked)
//   sets color-scheme, and every light-dark() token follows (see Settings.css).
export default function Settings() {
  const { t } = useI18n();
  const options = [
    { id: 'theme-system', key: 'settings.system' },
    { id: 'theme-light', key: 'settings.light' },
    { id: 'theme-dark', key: 'settings.dark' },
  ];

  return (
    <div id="settings" popover="auto" className="settings" role="dialog" aria-labelledby="settings-title">
      <div className="settings__head">
        <span className="avatar avatar--m" aria-hidden="true">
          {student.initials}
        </span>
        <div>
          <h2 id="settings-title" className="settings__title">
            {t('settings.title')}
          </h2>
          <p className="settings__meta">
            {student.firstName} {student.lastName} · {student.programme}
          </p>
        </div>
      </div>

      {/* fieldset + legend: the radios are announced as one group called "Thema". */}
      <fieldset className="settings__group">
        <legend className="settings__legend">{t('settings.theme')}</legend>
        <div className="segmented">
          {options.map((o, i) => (
            <label key={o.id} className="segmented__option">
              <input type="radio" name="theme" id={o.id} defaultChecked={i === 0} />
              <span>{t(o.key)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* popoverTargetAction="hide": this button only closes the popover. */}
      <button className="button button--secondary" popoverTarget="settings" popoverTargetAction="hide" type="button">
        {t('settings.close')}
      </button>
    </div>
  );
}
