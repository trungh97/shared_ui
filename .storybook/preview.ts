import type { Decorator, Preview } from '@storybook/react';
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events';
import { addons } from 'storybook/internal/preview-api';
import '!style-loader!css-loader!postcss-loader!../src/main.css';

type ThemeChoice = 'system' | 'light' | 'dark';

/** Applies the toolbar's Parley theme to the root element; "system" follows the OS. */
const applyParleyTheme = (choice: ThemeChoice | undefined) => {
  const root = document.documentElement;
  if (choice === 'light' || choice === 'dark') {
    root.setAttribute('data-theme', choice);
  } else {
    root.removeAttribute('data-theme');
  }
};

const withParleyTheme: Decorator = (Story, context) => {
  applyParleyTheme(context.globals.theme as ThemeChoice | undefined);
  return Story();
};

// Docs-only pages (Foundations/Tokens) render no story, so the decorator never runs there:
// follow the toolbar through the globals events too.
const onGlobals = ({ globals }: { globals: { theme?: ThemeChoice } }) =>
  applyParleyTheme(globals.theme);
addons.getChannel().on(SET_GLOBALS, onGlobals);
addons.getChannel().on(GLOBALS_UPDATED, onGlobals);

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  globalTypes: {
    theme: {
      description: 'Parley theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'system', title: 'Follow the OS', icon: 'browser' },
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light',
  },
  decorators: [withParleyTheme],
};

export default preview;
