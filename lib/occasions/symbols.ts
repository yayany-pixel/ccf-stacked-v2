export const paper = `<svg aria-hidden="true" style="position:absolute;width:0;height:0" xmlns="http://www.w3.org/2000/svg">
<defs>
<symbol id="smile" viewBox="0 0 54 50">
<path fill="currentColor" d="M27 48C21 43-3 27 1.2 12.4 4.6.2 19-1.4 26.4 10.9 31.6-1.1 47.8-.7 52 10.4 57.7 25.4 36.6 42.2 27 48Z"/>
<g fill="#fff7e5"><ellipse cx="19" cy="20" rx="2.1" ry="5.3"/><ellipse cx="33" cy="19.5" rx="2.1" ry="5.3"/></g>
<path fill="none" stroke="#fff7e5" stroke-linecap="round" stroke-width="2.4" d="M14 27q13 15 25-2"/>
</symbol>
<symbol id="heart" viewBox="0 0 24 24"><path d="M12 21C9 18.7 2 13.2 2 7.9 2 2 9-.1 12 5.7 15-.1 22 2 22 7.9 22 13.2 15 18.7 12 21Z"/></symbol>
<symbol id="time" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l4.5 2.5"/></symbol>
<symbol id="plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
<symbol id="x" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></symbol>
<symbol id="dice" viewBox="0 0 24 24"><g transform="rotate(-13 12 12)"><rect x="3" y="3" width="18" height="18" rx="4"/><path stroke-width="3.5" d="M8 8h.01M12 12h.01M16 16h.01"/></g></symbol>
<symbol id="flip" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="m4 16 6-6 4 5 2-2 4 4"/><circle cx="15.8" cy="8.5" r="1.2"/></symbol>
<filter id="paperNoise"><feTurbulence baseFrequency=".75" numOctaves="3" stitchTiles="stitch" type="fractalNoise"/></filter>
<pattern id="paperPattern" width="148" height="148" patternUnits="userSpaceOnUse"><rect width="100%" height="100%" filter="url(#paperNoise)"/></pattern>
</defs>
</svg>
<div id="paper">
<svg class="grain" aria-hidden="true"><rect width="100%" height="100%" fill="url(#paperPattern)"/></svg>
`;
