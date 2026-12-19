const {
  withParleyColors,
  parleyBoxShadow,
  parleyBorderRadius,
  parleySpacing,
  parleyScreens,
  parleyZIndex,
  parleyFontSize,
  parleyFontFamily,
  parleyThemePlugin,
} = require('./tokens/theme');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    colors: withParleyColors({
      transparent: 'transparent',
      current: 'currentColor',
      gray: {
        25: '#fdfdfd',
        50: '#fafafa',
        100: '#f5f5f5',
        200: '#e9eaeb',
        300: '#d5d7da',
        400: '#a4a7ae',
        500: '#717680',
        600: '#535862',
        700: '#414651',
        800: '#252B37',
        900: '#181D27',
      },
      brand: {
        25: '#FCFAFF',
        50: '#F9F5FF',
        100: '#F4EBFF',
        200: '#E9D7FE',
        300: '#D6BBFB',
        400: '#B692F6',
        500: '#9E77ED',
        600: '#7F56D9',
        700: '#6941C6',
        800: '#53389E',
        900: '#42307D',
      },
      error: {
        25: '#FFFBFA',
        50: '#FEF3F2',
        100: '#FEE4E2',
        200: '#FECDCA',
        300: '#FDA29B',
        400: '#F97066',
        500: '#F04438',
        600: '#D92D20',
        700: '#B42318',
        800: '#912018',
        900: '#7A271A',
      },
      white: '#fff',
      purple: {
        25: '#FAFAFF',
        50: '#F4F3FF',
        100: '#EBE9FE',
        200: '#D9D6FE',
        300: '#BDB4FE',
        400: '#9B8AFB',
        500: '#7A5AF8',
        600: '#6938EF',
        700: '#5925DC',
        800: '#4A1FB8',
        900: '#3E1C96',
      },
      green: {
        25: '#F6FEF9',
        50: '#ECFDF3',
        100: '#D1FADF',
        200: '#A6F4C5',
        300: '#6CE9A6',
        400: '#32D583',
        500: '#12B76A',
        600: '#039855',
        700: '#027A48',
        800: '#05603A',
        900: '#054F31',
      },
      warning: {
        25: '#FFFCF5',
        50: '#FFFAEB',
        100: '#FEF0C7',
        200: '#FEDF89',
        300: '#FEC84B',
        400: '#FDB022',
        500: '#F79009',
        600: '#DC6803',
        700: '#B54708',
        800: '#93370D',
        900: '#7A2E0E',
      },
      social: {
        facebook: {
          standard: '#1877F2',
          hover: '#0C63D4',
        },
      },
    }),
    extend: {
      borderRadius: {
        ...parleyBorderRadius,
        /** `grip`: the bottom sheet grip's 2px radius in Parley's Dialog CSS (no token). */
        grip: '2px',
      },
      /**
       * Lengths Parley's component CSS uses without a token: `4.5` 18px, the xl avatar's
       * presence dot and the switch knob's travel; `6.5` 26px, the switch track's height;
       * `0.75` 3px, the switch knob's inset.
       * `typing-indicator`: the 38px row of the typing dots (Parley's Message CSS, no token).
       */
      spacing: {
        ...parleySpacing,
        0.75: '3px',
        4.5: '18px',
        6.5: '26px',
        'typing-indicator': '38px',
      },
      /** `120`: Parley's switch transition (its CSS has no motion token for it). */
      transitionDuration: { 120: '120ms' },
      screens: parleyScreens,
      zIndex: parleyZIndex,
      fontSize: {
        ...parleyFontSize,
        /** xs avatar initials: 10px in Parley's Avatar CSS, which has no type token for it. */
        'avatar-xs': ['10px', { lineHeight: '1' }],
        /** Badge counts: 700 11px/1 in Parley's Badge CSS, which has no type token for it. */
        badge: ['11px', { lineHeight: '1', fontWeight: '700' }],
      },
      /** `3`: the border of the xl avatar's presence dot. */
      borderWidth: { 3: '3px' },
      fontFamily: parleyFontFamily,
      /**
       * `bubble`: a message bubble's width cap, `min(76%, 520px)` in Parley's Message CSS (no token).
       * `empty-state`: an empty state's width cap, 340px in Parley's EmptyState CSS (no token).
       * `popover`: a Popover's width cap, 300px (no Parley token).
       * `dialog` / `dialog-wide`: a dialog's width cap, 420px or 560px for task dialogs, in Parley's
       * Dialog CSS (no token).
       */
      maxWidth: {
        bubble: 'min(76%, 520px)',
        'empty-state': '340px',
        popover: '300px',
        dialog: '420px',
        'dialog-wide': '560px',
      },
      /** `popover`: the tallest a Popover's content grows before it scrolls (no Parley token). */
      maxHeight: { popover: '200px' },
      /** `menu`: a Menu panel's minimum width, 220px in Parley's Menu CSS (no token). */
      minWidth: { menu: '220px' },
      boxShadow: {
        ...parleyBoxShadow,
        'button-normal': '0px 1px 2px rgba(10, 12.67, 18, 0.05)',
        'button-focus': '0px 0px 0px 4px #F4EBFF',
        'social-button-standard': '0px 1px 2px 0px rgba(10, 13, 18, 0.05)',
        'social-button-focus':
          '0px 1px 2px 0px rgba(10, 13, 18, 0.05), 0px 0px 0px 4px #F5F5F5',
        input: '0px 1px 2px 0px rgba(10, 13, 18, 0.05)',
        'input-focus':
          '0px 1px 2px 0px rgba(10, 13, 18, 0.05), 0px 0px 0px 4px #F4EBFF',
        'error-input-focus':
          '0px 1px 2px 0px rgba(10, 13, 18, 0.05), 0px 0px 0px 4px #FEE4E2',
        popover:
          '0px 4px 16px rgba(17,17,26,0.1), 0px 8px 24px rgba(17,17,26,0.1), 0px 16px 56px rgba(17,17,26,0.1)',
      },
      keyframes: {
        'message-fade-in': {
          '0%': { opacity: 0, transform: 'translateY(-10px) translateX(-50%)' },
          '100%': { opacity: 1, transform: 'translateY(0) translateX(-50%)' },
        },
        'fade-out': {
          from: { opacity: 1 },
          to: { opacity: 0 },
        },
        /** Menus and popovers open with a short fade and scale (Parley's Menu README: 200ms). */
        'floating-in': {
          from: { opacity: '0', transform: 'scale(0.96)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        /** Parley's typing dots (`pl-typing`). */
        typing: {
          '0%, 60%, 100%': { opacity: '0.35', transform: 'translateY(0)' },
          '30%': { opacity: '1', transform: 'translateY(-3px)' },
        },
      },
      animation: {
        'message-fade-in':
          'message-fade-in 0.3s ease-in-out forwards, fade-out 0.3s ease 2.7s forwards',
        /** Opening a Menu or Popover; Parley has no motion token for its 200ms. */
        'floating-in': 'floating-in 200ms ease-out',
        /** The three typing dots, each 0.15s after the one before. */
        'typing-1': 'typing 1.2s ease-in-out infinite',
        'typing-2': 'typing 1.2s ease-in-out 0.15s infinite',
        'typing-3': 'typing 1.2s ease-in-out 0.3s infinite',
      },
    },
  },
  plugins: [parleyThemePlugin],
};
