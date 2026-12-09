import React from 'react';
import { createIcon } from './createIcon';

export const ErrorCircleIcon = createIcon(
  'ErrorCircleIcon',
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5v5M12 16h.01" />
  </>,
);

export default ErrorCircleIcon;
