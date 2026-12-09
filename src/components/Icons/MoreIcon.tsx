import React from 'react';
import { createIcon } from './createIcon';

export const MoreIcon = createIcon(
  'MoreIcon',
  <>
    <circle cx="12" cy="5" r="1" />
    <circle cx="12" cy="12" r="1" />
    <circle cx="12" cy="19" r="1" />
  </>,
);

export default MoreIcon;
