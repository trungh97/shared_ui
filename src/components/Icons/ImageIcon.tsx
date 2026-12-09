import React from 'react';
import { createIcon } from './createIcon';

export const ImageIcon = createIcon(
  'ImageIcon',
  <>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="8.5" cy="9.5" r="1.5" />
    <path d="m20.5 15-4.5-4.5L5.5 20" />
  </>,
);

export default ImageIcon;
