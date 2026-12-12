import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

const options = [
  ['system', 'System', Monitor],
  ['light', 'Light', Sun],
  ['dark', 'Dark', Moon],
];

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  return (
    <section className="workspace-page">
      <header className="page-header"><h1>Settings</h1></header>
      <fieldset className="workspace-panel theme-options">
        <legend>Appearance</legend>
        <p>Choose how Build-Resume looks on this device.</p>
        <div className="theme-options-grid">
          {options.map(([value, label, Icon]) => (
            <label key={value} className="theme-option">
              <input type="radio" name="theme" checked={theme === value} onChange={() => setTheme(value)} />
              <Icon size={19} aria-hidden /> {label}
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  );
}
