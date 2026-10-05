/** Compact vector companion for the favicon; the interface uses the supplied PNG. */
export const logoSvg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 72" fill="none"><defs><linearGradient id="a" x1="5" y1="3" x2="29" y2="65" gradientUnits="userSpaceOnUse"><stop stop-color="#2c5d4f"/><stop offset=".4" stop-color="#204238"/><stop offset="1" stop-color="#101f1d"/></linearGradient><linearGradient id="b" x1="45" y1="1" x2="28" y2="64" gradientUnits="userSpaceOnUse"><stop stop-color="#c4e2c4"/><stop offset=".5" stop-color="#6eac89"/><stop offset="1" stop-color="#225c4e"/></linearGradient></defs><path d="M5 2h34c20 0 28 19 14 29q-3 3-6 1L23 17v47H5Z" fill="url(#b)"/><path d="m30 27 24 14c18 11 8 29-9 29H11l32-19H31q-5 0-5-5V32q0-7 6-5Z" fill="url(#b)"/><path d="M6 2h9q11 0 11 11v51l-10 6Q4 72 4 61V5q0-3 2-3Z" fill="url(#a)"/><path d="m32 27 17 10q10 6 0 12L32 60q-6 3-6-4V32q0-8 6-5Z" fill="url(#a)"/><g stroke="white" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 20v16l5 5v15h-4M27 42h9"/><circle cx="14" cy="16" r="3.4"/><circle cx="13" cy="56" r="3.4"/><circle cx="39" cy="42" r="3.4"/></g></svg>`;
export function logo():HTMLElement {
 const el=document.createElement('span');el.className='bl-logo';el.setAttribute('aria-hidden','true');
 const image=document.createElement('img');image.src='/bytelab-premium-logo.png';image.alt='';image.decoding='async';image.draggable=false;el.append(image);return el;
}
export function wordmark():HTMLElement {
 const el=document.createElement('span');el.className='bl-brand-name';el.append('Byte');const lab=document.createElement('span');lab.textContent='Lab';el.append(lab);return el;
}
