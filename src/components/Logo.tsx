/** Pikseli-W samoilla muodoilla kuin public/icon.svg. */
export function LogoMark() {
  return (
    <svg className="logo-mark" viewBox="-1 -2 18 18" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      <rect x="-1" y="-2" width="18" height="18" rx="3.6" fill="#4B3FE0" />
      <g fill="#fff">
        <rect x="2" y="3" width="2" height="8" />
        <rect x="12" y="3" width="2" height="8" />
        <rect x="4" y="9" width="2" height="3" />
        <rect x="10" y="9" width="2" height="3" />
        <rect x="6" y="6" width="1" height="4" />
        <rect x="9" y="6" width="1" height="4" />
        <rect x="7" y="5" width="2" height="3" />
      </g>
      <rect x="13" y="1" width="1.5" height="1.5" fill="#C8F03C" />
    </svg>
  );
}

export function Logo() {
  return (
    <div className="logo">
      <LogoMark />
      <div>
        <p className="logo-name">
          <span className="logo-web">Web</span>
          <span className="logo-tarjous">Tarjous</span>
        </p>
        <p className="logo-tagline">Tarjoukset verkkopalveluille</p>
      </div>
    </div>
  );
}
