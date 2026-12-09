import React from 'react';
import { createIcon } from './createIcon';

export const BellIcon = createIcon(
  'BellIcon',
  <>
    <path d="M6 16v-5.5a6 6 0 0 1 12 0V16l1.5 2h-15L6 16Z" />
    <path d="M10 21h4" />
  </>,
);

export default BellIcon;
