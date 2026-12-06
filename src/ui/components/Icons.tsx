import type { ReactNode } from "react";

export type IconName = "play" | "speak" | "sing" | "bestiary" | "beatbox" | "volume" | "menu" | "search" | "close" | "github" | "gauge" | "voice" | "view" | "check";

/** line icons on a 20 px grid, drawn in the text colour around them */
const PATHS: Record<IconName, ReactNode> = {
  // a head in profile with the mouth open: the tract you play by hand
  play: (
    <>
      <path d="M11.5 16.5v-2.2h1.6a1.4 1.4 0 0 0 1.4-1.4v-1.3l1.3-.5-1.4-2.6C14.2 5.6 11.9 3.5 9 3.5a5.5 5.5 0 0 0-3.3 9.9v3.1" />
      <path d="M11.2 11.6h2" />
    </>
  ),
  speak: (
    <>
      <path d="M4.5 4.5h11a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5H10l-3.5 3v-3h-2A1.5 1.5 0 0 1 3 12V6a1.5 1.5 0 0 1 1.5-1.5Z" />
      <path d="M6.8 8h6.4M6.8 10.5h4" />
    </>
  ),
  sing: (
    <>
      <path d="M8 14.5V5l7.5-1.6v9.4" />
      <ellipse cx="6" cy="14.6" rx="2.1" ry="1.7" />
      <ellipse cx="13.5" cy="12.9" rx="2.1" ry="1.7" />
    </>
  ),
  // a songbird
  bestiary: (
    <>
      <path d="M3.5 13.5c2.2.3 4-.2 5.2-1.6L12 8.2a2.8 2.8 0 1 1 4.6 2.1c-.5 3.4-3 5.7-6.6 5.7H6.5" />
      <path d="M16.8 8.4 18.5 9l-1.9.8M8 16v1.8M11 16v1.8" />
      <circle cx="14.6" cy="7.6" r=".5" fill="currentColor" stroke="none" />
    </>
  ),
  // a step grid with hits
  beatbox: (
    <>
      <rect x="3" y="4" width="14" height="12" rx="1.6" />
      <path d="M3 10h14M7.7 4v12M12.3 4v12" />
      <circle cx="5.3" cy="7" r=".9" fill="currentColor" stroke="none" />
      <circle cx="10" cy="13" r=".9" fill="currentColor" stroke="none" />
      <circle cx="14.7" cy="7" r=".9" fill="currentColor" stroke="none" />
    </>
  ),
  volume: (
    <>
      <path d="M3.5 8v4h2.6L10 15.2V4.8L6.1 8H3.5Z" />
      <path d="M12.8 7.6a3.4 3.4 0 0 1 0 4.8M14.8 5.6a6.2 6.2 0 0 1 0 8.8" />
    </>
  ),
  menu: <path d="M3.5 6h13M3.5 10h13M3.5 14h13" />,
  search: (
    <>
      <circle cx="9" cy="9" r="5" />
      <path d="m12.8 12.8 3.7 3.7" />
    </>
  ),
  close: <path d="m5 5 10 10M15 5 5 15" />,
  github: (
    <path
      fill="currentColor"
      stroke="none"
      transform="scale(1.25)"
      d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
    />
  ),
  gauge: (
    <>
      <path d="M4 14.5a7 7 0 1 1 12 0" />
      <path d="m10 11 3-3.5" />
      <circle cx="10" cy="11.5" r="1.1" fill="currentColor" stroke="none" />
    </>
  ),
  voice: (
    <>
      <circle cx="10" cy="7" r="3" />
      <path d="M4.5 16.5c.6-2.8 2.8-4.5 5.5-4.5s4.9 1.7 5.5 4.5" />
    </>
  ),
  view: (
    <>
      <path d="M2.5 10S5.3 5 10 5s7.5 5 7.5 5-2.8 5-7.5 5-7.5-5-7.5-5Z" />
      <circle cx="10" cy="10" r="2.2" />
    </>
  ),
  check: <path d="m4.5 10.5 3.5 3.5 7.5-8" />,
};

export function Icon(props: { name: IconName; size?: number; className?: string }) {
  const size = props.size ?? 20;
  return (
    <svg className={`icon${props.className ? " " + props.className : ""}`} viewBox="0 0 20 20" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[props.name]}
    </svg>
  );
}

/** The mark: a sound wave leaving an open mouth, in the brand gradient. */
export function Logo(props: { size?: number }) {
  const size = props.size ?? 28;
  return (
    <svg className="logo" viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      <defs>
        <linearGradient id="xv-logo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9a7dff" />
          <stop offset="1" stopColor="#6d4aff" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#xv-logo)" />
      <path d="M8 11.5 13 16l-5 4.5M15.5 12.5a5 5 0 0 1 0 7M19 10a8.5 8.5 0 0 1 0 12M22.5 7.5a12 12 0 0 1 0 17" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
