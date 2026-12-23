import React from "react";

/**
 * Robot support icon: a friendly humanoid head with two eyes and an antenna.
 * Inherits currentColor so it works with both themes and hover states.
 */
export default function RobotIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 2.6v2.1" />
      <circle cx="12" cy="2.2" r="0.9" fill="currentColor" stroke="none" />
      <rect x="4.2" y="5.2" width="15.6" height="13.8" rx="4.6" />
      <path d="M4.5 10.4H2.8v3.2h1.7M19.5 10.4h1.7v3.2h-1.7" />
      <circle cx="9" cy="11.6" r="1.35" fill="currentColor" stroke="none" />
      <circle cx="15" cy="11.6" r="1.35" fill="currentColor" stroke="none" />
      <path d="M9.1 15.3c.8.6 1.75.9 2.9.9s2.1-.3 2.9-.9" />
    </svg>
  );
}
