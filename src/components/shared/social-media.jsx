import Link from "next/link";
import React from "react";

const SOCIAL_ITEMS = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/blackdiamondspecialea",
    icon: (
      <svg
        className="w-4 h-4 sm:w-5 sm:h-5"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
      >
        <path
          fill="currentColor"
          d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95"
        />
      </svg>
    ),
  },
  {
    name: "YouTube",
    href: "https://m.youtube.com/channel/UCyIlCi-CjvQLoJur6jDaTMQ",
    icon: (
      <svg
        className="w-4 h-4 sm:w-5 sm:h-5"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
      >
        <path
          fill="currentColor"
          d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.11C19.518 3.545 12 3.545 12 3.545s-7.516 0-9.387.508a3.003 3.003 0 0 0-2.11 2.11C0 8.033 0 12 0 12s0 3.967.503 5.837a3.003 3.003 0 0 0 2.11 2.11c1.871.508 9.387.508 9.387.508s7.517 0 9.387-.508a3.003 3.003 0 0 0 2.11-2.11C24 15.967 24 12 24 12s0-3.967-.502-5.837M9.545 15.568V8.432L15.818 12z"
        />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/blackdiamondea/",
    icon: (
      <svg
        className="w-4 h-4 sm:w-5 sm:h-5"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
      >
        <path
          fill="currentColor"
          d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4zm9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8A1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5a5 5 0 0 1-5 5a5 5 0 0 1-5-5a5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3a3 3 0 0 0 3 3a3 3 0 0 0 3-3a3 3 0 0 0-3-3"
        />
      </svg>
    ),
  },
  {
    name: "X/Twitter",
    href: "https://twitter.com/blackdiamondea",
    icon: (
      <svg
        className="w-4 h-4 sm:w-5 sm:h-5"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
      >
        <path
          fill="currentColor"
          d="M10.488 14.651L15.25 21h7l-7.858-10.478L20.93 3h-2.65l-5.117 5.886L8.75 3h-7l7.51 10.015L2.32 21h2.65zM16.25 19L5.75 5h2l10.5 14z"
        />
      </svg>
    ),
  },
];

export default function SocialMedia() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {SOCIAL_ITEMS.map((item) => (
        <Link
          key={item.name}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.name}
          title={item.name}
          className="group w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center bg-sky-50 hover:bg-sky-600 text-sky-700 hover:text-white border border-sky-200 hover:border-sky-600 shadow-sm hover:shadow-[0_6px_18px_rgba(2,132,199,0.28)] dark:bg-amber-500/10 dark:hover:bg-amber-400 dark:text-amber-300 dark:hover:text-black dark:border-amber-500/40 dark:hover:border-amber-300 dark:hover:shadow-[0_0_20px_rgba(245,158,11,0.45)] hover:-translate-y-0.5 transition-all duration-300"
        >
          <span className="transition-transform duration-300 group-hover:scale-110">
            {item.icon}
          </span>
        </Link>
      ))}
    </div>
  );
}