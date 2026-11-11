// Site-wide switches. Change these here, not inside components.

// The donation strip stays hidden until the owners have decided how to receive money.
export const SHOW_SUPPORT_STRIP = false;

// Assumed from the account name; confirm the exact handle before launch.
export const INSTAGRAM_HANDLE = "gdenadejt";

// Only claim "LGBT-friendly" on the site once every place has a recorded basis.
export const SHOW_LGBT_CLAIM = false;

// Budget has no global switch: a place shows "what we spent for two" only when the owners typed their own figure
// in the fill-in workbook. The budget filter appears only once at least one place has such a figure.

// Who hosts the site. Named on the privacy page. Change it here if the hosting changes (e.g. before launch).
export const HOSTING_PROVIDER = "Vercel";

// No public contact address exists yet. While this is null every "write to us at ..." line stays hidden
// and "tell us" sentences point to Instagram instead. Set it to the address to switch those lines on.
export const CONTACT_EMAIL: string | null = null;

// Where the donation button leads. The strip needs both SHOW_SUPPORT_STRIP and a real URL here.
export const SUPPORT_URL: string | null = null;

// Date of the last edit to the privacy page (YYYY-MM-DD). Update it whenever that text changes.
export const PRIVACY_UPDATED = "2026-11-11";

export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`;
