const CORNERS = ["bl", "tr"] as const;

export function TornPaperCorners() {
  return (
    <div
      className="torn-overlay"
      aria-hidden="true"
    >
      <svg width="0" height="0" aria-hidden="true" className="torn-filters">
        <defs>
          <filter id="torn-paper-a" x="-5%" y="-8%" width="110%" height="116%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.035 0.11"
              numOctaves={4}
              seed={11}
              result="n"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="n"
              scale={14}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
          <filter id="torn-paper-b" x="-5%" y="-8%" width="110%" height="116%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.05 0.14"
              numOctaves={4}
              seed={42}
              result="n"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="n"
              scale={10}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {CORNERS.map((pos) => (
        <div key={pos} className="torn-corner" data-pos={pos}>
          <div className="torn-corner-flip">
            <div className="torn-corner-edge">
              <div className="torn-corner-rim" />
              <div className="torn-corner-sheet" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
