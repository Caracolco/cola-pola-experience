// Íconos propios: trazo 2px, puntas redondeadas, 24×24. Un solo sistema en todo el sitio.
import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement>;
const S = (props: P & { children: React.ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props} />
);

export const IconPlay = (p: P) => (
  <S {...p}>
    <path d="M7 4.5v15l12.5-7.5z" fill="currentColor" stroke="none" />
  </S>
);
export const IconPause = (p: P) => (
  <S {...p}>
    <path d="M8 5v14M16 5v14" />
  </S>
);
export const IconClose = (p: P) => (
  <S {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </S>
);
export const IconMenu = (p: P) => (
  <S {...p}>
    <path d="M4 7h16M4 12h16M4 17h10" />
  </S>
);
export const IconSoundOn = (p: P) => (
  <S {...p}>
    <path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z" />
    <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
  </S>
);
export const IconSoundOff = (p: P) => (
  <S {...p}>
    <path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z" />
    <path d="m16 9.5 5 5M21 9.5l-5 5" />
  </S>
);
export const IconPresent = (p: P) => (
  <S {...p}>
    <rect x="3" y="4" width="18" height="12" rx="2" />
    <path d="M12 16v4M8 20h8M10 8.5v4l3.5-2z" />
  </S>
);
export const IconArrowLeft = (p: P) => (
  <S {...p}>
    <path d="M15 5l-7 7 7 7" />
  </S>
);
export const IconArrowRight = (p: P) => (
  <S {...p}>
    <path d="M9 5l7 7-7 7" />
  </S>
);
export const IconArrowDown = (p: P) => (
  <S {...p}>
    <path d="M12 4v16M5 13l7 7 7-7" />
  </S>
);
export const IconExpand = (p: P) => (
  <S {...p}>
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </S>
);
export const IconQr = (p: P) => (
  <S {...p}>
    <rect x="4" y="4" width="6" height="6" rx="1" />
    <rect x="14" y="4" width="6" height="6" rx="1" />
    <rect x="4" y="14" width="6" height="6" rx="1" />
    <path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2" />
  </S>
);
export const IconReset = (p: P) => (
  <S {...p}>
    <path d="M4 12a8 8 0 1 0 2.4-5.7" />
    <path d="M4 4v5h5" />
  </S>
);
export const IconDownload = (p: P) => (
  <S {...p}>
    <path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" />
  </S>
);
export const IconShare = (p: P) => (
  <S {...p}>
    <path d="M12 15V4M8 8l4-4 4 4" />
    <path d="M6 12v7h12v-7" />
  </S>
);
export const IconInfo = (p: P) => (
  <S {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v6M12 7.5v.5" />
  </S>
);
export const IconCheck = (p: P) => (
  <S {...p}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </S>
);
export const IconMic = (p: P) => (
  <S {...p}>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" />
  </S>
);
export const IconVote = (p: P) => (
  <S {...p}>
    <rect x="5" y="3" width="14" height="10" rx="2" />
    <path d="m9 8 2 2 4-4M3 13h18v8H3z" />
  </S>
);
export const IconShuffle = (p: P) => (
  <S {...p}>
    <path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3" />
  </S>
);
export const IconBlind = (p: P) => (
  <S {...p}>
    <path d="M3 10c2.5 3 5.5 4.5 9 4.5s6.5-1.5 9-4.5" />
    <path d="M6.5 13.5 5 16M12 14.5V17M17.5 13.5 19 16" />
  </S>
);
export const IconPeople = (p: P) => (
  <S {...p}>
    <circle cx="9" cy="8" r="3" />
    <path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5.5M18 19a5.5 5.5 0 0 0-2.5-4.6" />
  </S>
);
