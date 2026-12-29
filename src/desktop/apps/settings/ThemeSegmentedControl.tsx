import { THEME_OPTIONS } from '@desktop/shell/icons/ThemeIcons';
import { useTheme, type ThemePreference } from '@desktop/state/ThemeContext';
import { SegmentedControl } from './ui';

export default function ThemeSegmentedControl() {
  const { preference, setTheme } = useTheme();

  return (
    <SegmentedControl<ThemePreference>
      ariaLabel="Tema"
      selected={preference}
      onChange={setTheme}
      options={THEME_OPTIONS.map(({ icon: Icon, ...option }) => ({
        ...option,
        icon: <Icon className="h-3.5 w-3.5" />,
      }))}
    />
  );
}
