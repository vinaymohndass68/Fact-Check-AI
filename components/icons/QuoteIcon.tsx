
import React from 'react';

export const QuoteIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    {...props}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M10 15.75v-3.75a1.5 1.5 0 00-1.5-1.5H6.75a1.5 1.5 0 00-1.5 1.5v3.75a1.5 1.5 0 001.5 1.5H8.5a1.5 1.5 0 001.5-1.5zm9 0v-3.75a1.5 1.5 0 00-1.5-1.5h-1.75a1.5 1.5 0 00-1.5 1.5v3.75a1.5 1.5 0 001.5 1.5H17.5a1.5 1.5 0 001.5-1.5zM6 9.75V8.25a2.25 2.25 0 012.25-2.25H9M15 9.75V8.25a2.25 2.25 0 012.25-2.25H18"
    />
  </svg>
);
