// Shared style fragments used across screens — mirrors the design tokens
// from the VOLT Coach IA prototype (dark #0A0A0B, lime accent, Barlow Condensed headers).

export const cond = "'Barlow Condensed',sans-serif";
export const sans = "'Barlow',sans-serif";

export const screenPad = {
  position: 'absolute',
  inset: 0,
  overflowY: 'auto',
  padding: '70px 18px 116px',
};

export const sectionLabel = {
  fontFamily: cond,
  fontWeight: 600,
  fontSize: 12,
  letterSpacing: 2,
  color: '#6E6E76',
};

export const screenTitle = {
  fontFamily: cond,
  fontWeight: 800,
  fontSize: 32,
  letterSpacing: 0.5,
  textTransform: 'uppercase',
  lineHeight: 1.05,
  marginTop: 2,
};

export const card = {
  background: '#141416',
  border: '1px solid #222226',
  borderRadius: 20,
  padding: 18,
};

export function fadeStyle(visible) {
  return { opacity: visible ? 1 : 0, transition: 'opacity .25s ease' };
}
