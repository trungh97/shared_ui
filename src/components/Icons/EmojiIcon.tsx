import React from 'react';
import { createIcon } from './createIcon';

export const EmojiIcon = createIcon(
  'EmojiIcon',
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01" />
  </>,
);

export default EmojiIcon;
