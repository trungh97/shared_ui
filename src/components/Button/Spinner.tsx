import React from 'react';

/** Busy indicator for a loading button. Drawn in the text colour; still under reduced motion. */
const Spinner = () => (
  <svg
    data-testid="button-spinner"
    viewBox="0 0 20 20"
    fill="none"
    aria-hidden="true"
    className="animate-spin motion-reduce:animate-none"
  >
    <circle
      cx="10"
      cy="10"
      r="7.5"
      stroke="currentColor"
      strokeWidth="2"
      opacity="0.3"
    />
    <path
      d="M17.5 10A7.5 7.5 0 0 0 10 2.5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export default Spinner;
