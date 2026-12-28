export interface MapPinItem {
  id: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  kind: 'destination' | 'stay' | 'experience';
  active?: boolean;
}

interface MalawiMapProps {
  pins: MapPinItem[];
  onSelectPin?: (id: string) => void;
  title?: string;
  caption?: string;
  connectOrder?: boolean;
}

export function MalawiMap({
  pins,
  onSelectPin,
  title = 'Malawi schematic area map',
  caption = 'Schematic reference only · Precise coordinates are withheld until field-verified.',
  connectOrder = false,
}: MalawiMapProps) {
  const polylinePoints =
    connectOrder && pins.length > 1 ? pins.map((p) => `${p.x},${p.y}`).join(' ') : '';

  return (
    <figure className="rounded-lg border border-[#E4E5E2] bg-white p-5">
      <div className="mb-3 flex items-baseline justify-between gap-4 border-b border-[#ECEEEB] pb-2.5">
        <h3 className="font-sans text-sm font-semibold text-[#171C1B]">{title}</h3>
        <span className="text-xs text-[#555E5B] tabular-nums">{pins.length} area markers</span>
      </div>

      <div className="relative mx-auto flex max-w-[300px] items-center justify-center py-2">
        <svg
          viewBox="0 0 240 460"
          className="h-[390px] w-full"
          role="img"
          aria-label="Schematic map of Malawi showing Northern, Central, and Southern regions with selected destination areas"
        >
          {/* Malawi stylized landmass outline */}
          <path
            d="M 54 24 L 84 22 L 106 44 L 114 96 L 122 146 L 118 198 L 128 242 L 146 286 L 160 326 L 178 362 L 174 398 L 166 426 L 154 440 L 144 422 L 136 394 L 118 366 L 112 332 L 104 300 L 82 284 L 60 272 L 50 248 L 62 216 L 56 176 L 44 128 L 40 72 Z"
            fill="#F3F4F2"
            stroke="#C7CCC7"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Lake Malawi stylized waterbody */}
          <path
            d="M 104 42 C 118 68, 128 112, 130 162 C 132 204, 134 248, 152 292 L 145 316 C 136 300, 128 282, 124 260 C 116 218, 114 166, 110 118 C 106 84, 98 58, 94 42 Z"
            fill="var(--color-primary-soft)"
            stroke="var(--color-primary-border)"
            strokeWidth="1"
          />

          {/* Regional divider hairlines */}
          <line x1="34" y1="184" x2="152" y2="184" stroke="#CFD4CF" strokeDasharray="3 4" />
          <line x1="48" y1="304" x2="182" y2="304" stroke="#CFD4CF" strokeDasharray="3 4" />

          {/* Regional labels */}
          <text x="20" y="110" fontSize="9" fill="#68726E" fontFamily="Inter, sans-serif">
            Northern
          </text>
          <text x="16" y="242" fontSize="9" fill="#68726E" fontFamily="Inter, sans-serif">
            Central
          </text>
          <text x="20" y="378" fontSize="9" fill="#68726E" fontFamily="Inter, sans-serif">
            Southern
          </text>
          <text x="142" y="168" fontSize="8" fill="var(--color-primary)" fontFamily="Inter, sans-serif">
            Lake Malawi
          </text>

          {/* Optional itinerary connector */}
          {polylinePoints && (
            <polyline
              points={polylinePoints}
              fill="none"
              stroke="var(--color-primary)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
          )}

          {/* Area pins */}
          {pins.map((pin, idx) => {
            const fill =
              pin.active
                ? 'var(--color-primary)'
                : pin.kind === 'destination'
                ? '#171C1B'
                : 'var(--color-primary)';
            const radius = pin.active ? 7 : 5.5;
            const textAnchor = pin.x > 135 ? 'end' : 'start';
            const labelX = pin.x > 135 ? pin.x - 10 : pin.x + 10;

            return (
              <g
                key={pin.id}
                className={onSelectPin ? 'cursor-pointer' : ''}
                onClick={() => onSelectPin?.(pin.id)}
              >
                <circle
                  cx={pin.x}
                  cy={pin.y}
                  r={radius + 4}
                  fill="var(--color-primary)"
                  opacity={pin.active ? 0.16 : 0}
                />
                <circle
                  cx={pin.x}
                  cy={pin.y}
                  r={radius}
                  fill={fill}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                {connectOrder && (
                  <text
                    x={pin.x}
                    y={pin.y + 3}
                    textAnchor="middle"
                    fontSize="7"
                    fontWeight="600"
                    fill="#FFFFFF"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {idx + 1}
                  </text>
                )}
                <text
                  x={labelX}
                  y={pin.y + 3}
                  textAnchor={textAnchor}
                  fontSize="9.5"
                  fontWeight={pin.active ? '600' : '500'}
                  fill="#171C1B"
                  fontFamily="Inter, sans-serif"
                >
                  {pin.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <figcaption className="mt-2 border-t border-[#ECEEEB] pt-2.5 text-xs leading-relaxed text-[#555E5B]">
        {caption} Production maps use OpenStreetMap with Leaflet and proper attribution.
      </figcaption>
    </figure>
  );
}
