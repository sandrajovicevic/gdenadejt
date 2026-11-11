import type { ReactNode } from "react";
import type { TypeKey } from "@/lib/i18n";

// Icon set drawn for this project (design/icons.md). 24x24, 2px plum stroke that follows the text colour,
// one pink accent. Always decorative: the name of the thing is written next to every icon.

const PINK = "#ff8fbf";
const PLUM = "#3b1a33";

function Svg({ size, className, children }: { size?: number; className?: string; children: ReactNode }) {
  return (
    <svg
      className={className ?? "icon"}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

const heartPath = "M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z";

const TYPE_ICONS: Record<TypeKey, ReactNode> = {
  restaurant: (
    <>
      <path d="M5 3v5a2.5 2.5 0 0 0 5 0V3"/><path d="M7.5 3v18"/><path d="M18 21V3c-2.6 1.6-3.5 4.3-3.5 7.5V13H18" fill={PINK}/>
    </>
  ),
  cafe: (
    <>
      <path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" fill={PINK}/><path d="M16 10.5h1.25a2.25 2.25 0 0 1 0 4.5H16"/><path d="M8 2.5c-1 1.2 1 2 0 3.2M12 2.5c-1 1.2 1 2 0 3.2"/><path d="M3 21.5h14"/>
    </>
  ),
  bar: (
    <>
      <path d="M6.5 3h11l-.7 5.2a4.84 4.84 0 0 1-9.6 0z" fill="#fff"/><path d="M7 7.5h10l-.2 1a4.84 4.84 0 0 1-9.6 0z" fill={PINK}/><path d="M12 12.8V20"/><path d="M8 20.5h8"/>
    </>
  ),
  dessert: (
    <>
      <circle cx="12" cy="4" r="1.6" fill={PINK}/><path d="M5.5 12.5a6.5 6.5 0 0 1 13 0z" fill={PINK}/><path d="M6.5 12.5h11L16 21H8z" fill="#fff"/><path d="M10.3 15.5l.4 3M13.7 15.5l-.4 3"/>
    </>
  ),
  museum: (
    <>
      <path d="M3 9.5 12 4l9 5.5z" fill={PINK}/><path d="M6 12.5v5M10 12.5v5M14 12.5v5M18 12.5v5"/><path d="M4 20.5h16"/>
    </>
  ),
  stage: (
    <>
      <path d="M3 8a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v2a2 2 0 0 0 0 4v2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-2a2 2 0 0 0 0-4z" fill={PINK}/><path d="M9 7.5v9" strokeDasharray="1 3"/><path d="m15 9.3.9 1.9 2 .2-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.2z" fill="currentColor" stroke="none"/>
    </>
  ),
  park: (
    <>
      <circle cx="12" cy="9" r="6" fill={PINK}/><path d="M12 11v10"/><path d="m12 15.5 2.8-2.3"/><path d="M7.5 21.5h9"/>
    </>
  ),
  activity: (
    <>
      <path d="M12 3a9 9 0 1 0 0 18c1.5 0 2.2-.9 2.2-2 0-1.3-1-1.6-1-2.8 0-1 .8-1.7 2-1.7H17a4 4 0 0 0 4-4C21 6.4 17 3 12 3z" fill={PINK}/><circle cx="7.5" cy="12" r="1.1" fill="#fff" strokeWidth="1.4"/><circle cx="9.5" cy="7.8" r="1.1" fill="#fff" strokeWidth="1.4"/><circle cx="14.5" cy="7.3" r="1.1" fill="#fff" strokeWidth="1.4"/>
    </>
  ),
  other: <path d={heartPath} fill={PINK} />,
};

export function TypeIcon({ type, size, className }: { type: TypeKey; size?: number; className?: string }) {
  return (
    <Svg size={size} className={className}>
      {TYPE_ICONS[type]}
    </Svg>
  );
}

const UI_ICONS = {
  walk: (
    <>
      <circle cx="13" cy="4.5" r="1.8" fill={PINK}/><path d="m9 21 2.2-5.5L9.5 13l.8-4.5 2.7-1 2 3 3 1"/><path d="m11.5 12.5 3 2.5.5 6"/><path d="M10.3 8.5 7.5 10l-.5 3"/>
    </>
  ),
  pin: (
    <>
      <path d="M12 21.5s6.5-5.6 6.5-11a6.5 6.5 0 0 0-13 0c0 5.4 6.5 11 6.5 11z" fill={PINK}/><circle cx="12" cy="10.3" r="2.2" fill="#fff"/>
    </>
  ),
  check: (
    <>
      <path d="m5 12.5 4.5 4.500L19 7.5" strokeWidth="3"/>
    </>
  ),
  close: (
    <>
      <path d="M6 6l12 12M18 6 6 18" strokeWidth="2.6"/>
    </>
  ),
  sliders: (
    <>
      <path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5" fill={PINK}/><circle cx="8" cy="17" r="2.5" fill={PINK}/>
    </>
  ),
  external: (
    <>
      <path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>
    </>
  ),
  back: (
    <>
      <path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>
    </>
  ),
  chevronDown: (
    <>
      <path d="m6 9 6 6 6-6" strokeWidth="2.6"/>
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof UI_ICONS;

export function Icon({ name, size, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <Svg size={size} className={className}>
      {UI_ICONS[name]}
    </Svg>
  );
}

// ---------------------------------------------------------------- stickers (decorative)

export function Heart({ size = 32, rotate = 0, className }: { size?: number; rotate?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      style={rotate ? { transform: `rotate(${rotate}deg)` } : undefined}
    >
      <path d={heartPath} fill={PINK} stroke={PLUM} strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function Sparkle({ size = 32, fill = "#3dd6c6", className }: { size?: number; fill?: string; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z"
        fill={fill}
        stroke={PLUM}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
