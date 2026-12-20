import { useState, type MouseEvent } from "react";
import DeskObjects from "./DeskObjects";
import { photoSource, type PhotoId, type PhotoOverrides } from "@/lib/studio";

type Props = {
  photos: PhotoOverrides;
  editing: boolean;
  accepted: boolean;
  playing: boolean;
  opening: boolean;
  envelopeOpened: boolean;
  laptopOpen: boolean;
  laptopImage: string;
  onEdit: (id: PhotoId) => void;
  onOpen: () => void;
  onInteract: (id: string, e: MouseEvent<SVGGElement>) => void;
};
function Mask({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M0 4C-33 4-40 23-36 51C-33 78-18 95 0 101C18 95 33 78 36 51C40 23 33 4 0 4"
        fill="#b74942"
      />
      <g stroke="#662f35" fill="none" strokeWidth="1.2">
        <path d="M0 5V100M-35 26L33 69M35 26L-33 69M-26 12L22 86M26 12L-22 86M-36 45H36M-32 66H32" />
        <path d="M-34 28Q0 48 34 28M-36 47Q0 67 36 47M-31 69Q0 86 31 69M-21 87Q0 97 21 87" />
      </g>
      <path
        d="M-29 35L-5 48Q-9 70-21 61Q-30 55-29 35M29 35L5 48Q9 70 21 61Q30 55 29 35"
        fill="#fff1d9"
        stroke="#312e36"
        strokeWidth="4"
      />
    </g>
  );
}
export default function StudioScene({
  photos,
  editing,
  accepted,
  playing,
  opening,
  envelopeOpened,
  laptopOpen,
  laptopImage,
  onEdit,
  onOpen,
  onInteract,
}: Props) {
  const [posterMotion, setPosterMotion] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [accessoryDrawerOpen, setAccessoryDrawerOpen] = useState(false);
  const [scarfBreeze, setScarfBreeze] = useState(false);
  const editable = (id: PhotoId) => ({
    role: "button" as const,
    tabIndex: editing || accepted || id === "spiderman" ? 0 : -1,
    "aria-label": `${editing ? "Change" : "Touch"} ${id === "window" ? "window image" : id + " image"}`,
    className: [
      editing ? "editable-image is-editing" : "editable-image",
      id === "spiderman" ? "spiderman-poster" : "",
      id === "spiderman" && posterMotion > 0 ? "spiderman-poster-motion" : "",
    ]
      .filter(Boolean)
      .join(" "),
    onClick: (e: MouseEvent<SVGGElement>) => {
      if (editing) {
        e.stopPropagation();
        onEdit(id);
      } else if (id === "spiderman") {
        setPosterMotion(value => value + 1);
        if (accepted) onInteract("spidermanPoster", e);
      } else if (accepted) {
        onInteract("picture", e);
      }
    },
    onKeyDown: (e: React.KeyboardEvent<SVGGElement>) => {
      if (e.key === "Enter" || e.key === " ") {
        if (editing) {
          e.preventDefault();
          onEdit(id);
        } else if (id === "spiderman") {
          e.preventDefault();
          setPosterMotion(value => value + 1);
          if (accepted)
            onInteract(
              "spidermanPoster",
              e as unknown as MouseEvent<SVGGElement>
            );
        } else if (accepted) {
          e.preventDefault();
          onInteract("picture", e as unknown as MouseEvent<SVGGElement>);
        }
      }
    },
  });
  const posterImage = (
    id: PhotoId,
    x: number,
    y: number,
    w: number,
    h: number
  ) => {
    const src = photoSource(id, photos);
    return src ? (
      <image
        href={src}
        x={x}
        y={y}
        width={w}
        height={h}
        preserveAspectRatio="xMidYMid slice"
      />
    ) : null;
  };
  return (
    <svg
      className="studio-svg"
      viewBox="0 0 1200 740"
      aria-label="A softly lit art studio after dark with small hanging Polaroids, posters, a Stone Mountain window and a detailed walnut desk"
      role="group"
    >
      <defs>
        <linearGradient id="wall" x2="1" y2="1">
          <stop stopColor="#25242c" />
          <stop offset=".6" stopColor="#353039" />
          <stop offset="1" stopColor="#493735" />
        </linearGradient>
        <linearGradient id="wood" x2="0" y2="1">
          <stop stopColor="#674739" />
          <stop offset="1" stopColor="#9a6c4e" />
        </linearGradient>
        <linearGradient id="deskfront" x2="0" y2="1">
          <stop stopColor="#614333" />
          <stop offset="1" stopColor="#392b29" />
        </linearGradient>
        <linearGradient id="sunset" x2="0" y2="1">
          <stop stopColor="#c6c4cb" />
          <stop offset=".5" stopColor="#edb89a" />
          <stop offset="1" stopColor="#8e9d85" />
        </linearGradient>
        <linearGradient id="envelope" x2=".3" y2="1">
          <stop stopColor="#a95855" />
          <stop offset="1" stopColor="#793d45" />
        </linearGradient>
        <radialGradient id="warmglow">
          <stop stopColor="#e8b16d" stopOpacity=".3" />
          <stop offset="1" stopColor="#ffe7b5" stopOpacity="0" />
        </radialGradient>
        <pattern
          id="grain"
          width="320"
          height="34"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 12C70 4 120 23 210 11S300 9 320 11M20 28C120 18 195 34 280 25"
            stroke="#795238"
            strokeWidth=".65"
            opacity=".16"
            fill="none"
          />
        </pattern>
        <pattern
          id="walltexture"
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1" cy="3" r=".45" fill="#967d68" opacity=".12" />
        </pattern>
        <filter id="paper-shadow" x="-30%" y="-20%" width="170%" height="170%">
          <feDropShadow
            dx="2"
            dy="5"
            stdDeviation="4"
            floodColor="#684f43"
            floodOpacity=".15"
          />
        </filter>
        <filter id="desk-shadow">
          <feDropShadow
            dx="0"
            dy="9"
            stdDeviation="9"
            floodColor="#49392c"
            floodOpacity=".23"
          />
        </filter>
        <clipPath id="window-clip">
          <rect x="835" y="99" width="255" height="319" rx="72" />
        </clipPath>
        <clipPath id="dahlia-clip">
          <rect x="288" y="187" width="100" height="123" rx="1" />
        </clipPath>
      </defs>
      <rect width="1200" height="740" fill="url(#wall)" />
      <rect width="1200" height="740" fill="url(#walltexture)" />
      <path d="M0 479H1200V740H0Z" fill="#211e26" opacity=".7" />
      <path d="M0 482H1200" stroke="#514149" strokeWidth="5" />
      <ellipse cx="1005" cy="475" rx="300" ry="260" fill="url(#warmglow)" />
      <g className="fairy-lights">
        <path
          d="M-15 24Q300 154 607 58Q870-8 1215 68"
          fill="none"
          stroke="#9e8a6a"
          strokeWidth="1.5"
        />
        {[
          45, 119, 195, 275, 355, 437, 518, 601, 685, 772, 861, 949, 1040, 1128,
        ].map((x, i) => {
          const y =
            x < 600
              ? 34 + Math.sin((x / 600) * Math.PI) * 47
              : 55 - Math.sin(((x - 600) / 600) * Math.PI) * 18;
          return (
            <g key={x}>
              <path d={`M${x} ${y}v14`} stroke="#a28b65" strokeWidth="1.2" />
              <circle cx={x} cy={y + 16} r="15" fill="#ffd897" opacity=".14" />
              <ellipse
                cx={x}
                cy={y + 17}
                rx="3.8"
                ry="5.4"
                fill={i % 3 === 0 ? "#fff2c1" : "#ffefc6"}
              />
            </g>
          );
        })}
      </g>
      <g filter="url(#paper-shadow)">
        <g
          key={`spiderman-poster-${posterMotion}`}
          transform="rotate(-5 197 225)"
          {...editable("spiderman")}
        >
          <rect
            x="124"
            y="123"
            width="143"
            height="197"
            rx="3"
            fill="#f8efda"
          />
          <rect x="133" y="132" width="125" height="155" fill="#375b63" />
          {photoSource("spiderman", photos) ? (
            posterImage("spiderman", 133, 132, 125, 155)
          ) : (
            <>
              <path
                d="M133 202L258 155M133 268L258 221M164 132V287M223 132V287"
                stroke="#8ba49b"
                strokeWidth=".8"
                opacity=".5"
              />
              <circle cx="194" cy="209" r="49" fill="#efd2a2" />
              <Mask x={195} y={164} scale={0.85} />
              <path d="M140 276Q194 239 250 276V287H140Z" fill="#9b4540" />
            </>
          )}
          <text
            x="195"
            y="305"
            textAnchor="middle"
            fill="#4c514a"
            fontSize="11"
            fontFamily="DM Sans"
            fontWeight="700"
            letterSpacing="2"
          >
            Realest Nigga.
          </text>
          <path d="M176 118h39v13h-39z" fill="#d8c2a0" opacity=".8" />
          {editing && <circle cx="246" cy="140" r="11" fill="#793d44" />}
          {editing && (
            <text
              x="246"
              y="145"
              textAnchor="middle"
              fill="white"
              fontSize="16"
            >
              +
            </text>
          )}
        </g>
        <g transform="rotate(4 338 260)" {...editable("dahlia")}>
          <rect
            x="279"
            y="177"
            width="118"
            height="167"
            fill="#fff7e9"
            rx="2"
          />
          <g clipPath="url(#dahlia-clip)">
            {posterImage("dahlia", 288, 187, 100, 123)}
          </g>
          <text
            x="338"
            y="329"
            fill="#705d55"
            textAnchor="middle"
            fontFamily="Cormorant Garamond"
            fontSize="15"
            letterSpacing="1.5"
          >
            dahlia
          </text>
          <path d="M316 173h35v12h-35z" fill="#d8c2a0" opacity=".8" />
        </g>
        <g transform="rotate(-3 210 399)" {...editable("verse")}>
          <rect
            x="153"
            y="349"
            width="116"
            height="123"
            fill="#fff5df"
            rx="2"
          />
          <rect x="160" y="356" width="102" height="107" fill="#783c4c" />
          {photoSource("verse", photos) ? (
            posterImage("verse", 160, 356, 102, 107)
          ) : (
            <>
              <circle
                cx="211"
                cy="399"
                r="34"
                fill="none"
                stroke="#d99871"
                strokeWidth="2"
              />
              <circle
                cx="211"
                cy="399"
                r="26"
                fill="none"
                stroke="#d99871"
                strokeWidth=".6"
              />
              <path
                d="M176 436L201 389 216 423 245 370"
                fill="none"
                stroke="#c6a5a1"
                strokeWidth="3"
              />
              <text
                x="211"
                y="378"
                textAnchor="middle"
                fontSize="8"
                fill="#f5d9ba"
                letterSpacing="1.7"
              >
                IN ALL
              </text>
              <text
                x="211"
                y="448"
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#f5d9ba"
                letterSpacing="2"
              >
                PROBABILITY
              </text>
            </>
          )}
          <path d="M193 344h31v12h-31z" fill="#c9ba9b" opacity=".85" />
        </g>
        <g transform="rotate(3 706 161)" {...editable("print")}>
          <rect x="651" y="115" width="115" height="96" rx="3" fill="#9c7850" />
          <rect x="656" y="120" width="105" height="86" rx="1" fill="#f9eedb" />
          {photoSource("print", photos) ? (
            posterImage("print", 659, 123, 99, 80)
          ) : (
            <>
              <path
                d="M670 134H746V190H670Z"
                fill="none"
                stroke="#c6ad7d"
                strokeWidth=".7"
              />
              <text
                x="709"
                y="166"
                textAnchor="middle"
                fontSize="23"
                fill="#77694f"
                fontFamily="serif"
                lang="ar"
              >
                ما شاء الله
              </text>
              <text
                x="709"
                y="185"
                textAnchor="middle"
                fontSize="5.5"
                letterSpacing="1.7"
                fill="#97866b"
              >
                WHAT ALLAH HAS WILLED
              </text>
            </>
          )}
        </g>
      </g>
      <g
        className={`wall-scarf ${scarfBreeze ? "breeze-on" : ""}`}
        role="button"
        tabIndex={0}
        aria-pressed={scarfBreeze}
        aria-label={
          scarfBreeze
            ? "Turn off the breeze on the scarf and beanie rack"
            : "Turn on a breeze for the scarf and beanie rack"
        }
        onClick={() => setScarfBreeze(value => !value)}
        onKeyDown={event => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setScarfBreeze(value => !value);
          }
        }}
      >
        <title>
          A black scarf, black beanie, Spider-Man beanie, and cream-and-brown
          beanie hang beside the Realest Nigga poster; click to toggle a little
          breeze
        </title>
        <g className="scarf-hanger" aria-hidden="true">
          <path
            d="M35 148H117"
            stroke="#594943"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M35 146H117"
            stroke="#c9a675"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {[42, 59, 76, 93, 110].map(x => (
            <g key={x}>
              <path d={`M${x} 148v9`} stroke="#95785b" strokeWidth="1.5" />
              <rect
                x={x - 3}
                y="142"
                width="6"
                height="6"
                rx="1"
                fill="#b9574b"
              />
              <path d={`M${x} 155v5`} stroke="#d5c19d" strokeWidth="2" />
            </g>
          ))}
        </g>
        <g className="rack-beanies" aria-hidden="true">
          <g transform="translate(37 116)">
            <path
              d="M1 27C2 17 5 8 12 4C19 8 22 17 23 27Z"
              fill="#15161a"
              stroke="#050609"
              strokeWidth="1"
            />
            <path
              d="M1 22Q12 24 23 22L23 28Q12 30 1 28Z"
              fill="#2b2c32"
              stroke="#101115"
              strokeWidth=".8"
            />
            <circle cx="12" cy="4" r="2.2" fill="#303137" />
            <path
              d="M5 13Q7 8 10 7"
              fill="none"
              stroke="#4b4c53"
              strokeWidth="1"
              strokeLinecap="round"
            />
          </g>
          <g transform="translate(64 116)">
            <path
              d="M1 27C2 17 5 8 12 4C19 8 22 17 23 27Z"
              fill="#bd2931"
              stroke="#641b22"
              strokeWidth="1"
            />
            <path
              d="M1 22Q12 24 23 22L23 28Q12 30 1 28Z"
              fill="#25538a"
              stroke="#142d50"
              strokeWidth=".8"
            />
            <path
              d="M12 6V23M4 10L20 22M20 10L4 22M2 16H22"
              fill="none"
              stroke="#202331"
              strokeWidth=".8"
              strokeLinecap="round"
            />
            <path
              d="M9.4 14.2Q10.7 12.8 12 14.2Q13.3 12.8 14.6 14.2L13.3 16.4H10.7Z"
              fill="#f2eee8"
            />
          </g>
          <g transform="translate(91 116)">
            <path
              d="M1 27C2 17 5 8 12 4C19 8 22 17 23 27Z"
              fill="#e8dcc4"
              stroke="#856249"
              strokeWidth="1"
            />
            <path d="M3 18Q12 15 21 18L23 23Q12 21 1 24Z" fill="#8b6249" />
            <path
              d="M1 22Q12 24 23 22L23 28Q12 30 1 28Z"
              fill="#d5c5aa"
              stroke="#856249"
              strokeWidth=".8"
            />
            <path
              d="M6 11Q8 7 11 6"
              fill="none"
              stroke="#fff7e7"
              strokeWidth="1"
              strokeLinecap="round"
            />
          </g>
        </g>
        {scarfBreeze && (
          <g className="scarf-wind" aria-hidden="true">
            <path d="M108 246q-13-7-25 1M112 256q-12-4-22 2M107 267q-9-3-16 2" />
          </g>
        )}
        <g className="scarf-cloth" aria-hidden="true">
          <path
            d="M69 155Q61 176 58 205L44 454Q56 465 75 459L86 238Q88 193 82 155Z"
            fill="#17181d"
            stroke="#08090c"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <path
            d="M78 155Q89 178 94 209L118 455Q106 465 88 459L78 239Q73 193 73 155Z"
            fill="#292a30"
            stroke="#0d0e12"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <path
            d="M71 156Q68 179 73 210L76 458Q84 465 94 459L88 214Q87 180 82 156Z"
            fill="#101115"
            stroke="#050609"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path
            d="M74 170Q70 205 76 235L79 445"
            fill="none"
            stroke="#575961"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M53 351L47 451M101 340L113 450"
            fill="none"
            stroke="#41434a"
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.8"
          />
          <path
            d="M70 156Q76 166 84 156"
            fill="none"
            stroke="#6b6d73"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
        <rect
          className="scarf-focus"
          x="31"
          y="106"
          width="93"
          height="364"
          rx="10"
          fill="none"
          stroke="#f4d9ad"
          strokeWidth="2"
        />
      </g>
      <g className="photo-line">
        <circle cx="402" cy="191" r="3" fill="#9b805e" />
        <circle cx="790" cy="197" r="3" fill="#9b805e" />
        <path
          d="M402 191Q589 290 790 197"
          fill="none"
          stroke="#806e51"
          strokeWidth="1.6"
        />
        {(
          [
            { id: "photo1", x: 445, y: 212, r: -9, label: "little moments" },
            { id: "photo2", x: 555, y: 234, r: 5, label: "soft things" },
            { id: "photo3", x: 667, y: 227, r: -5, label: "you & me" },
          ] as const
        ).map(p => (
          <g
            key={p.id}
            transform={`rotate(${p.r} ${p.x + 30} ${p.y})`}
            {...editable(p.id)}
          >
            <g filter="url(#paper-shadow)">
              <rect
                x={p.x}
                y={p.y}
                width="62"
                height="78"
                rx="1"
                fill="#fffaf0"
              />
              <image
                href={photoSource(p.id, photos)}
                x={p.x + 5}
                y={p.y + 5}
                width="52"
                height="51"
                preserveAspectRatio="xMidYMid slice"
              />
              <text
                x={p.x + 31}
                y={p.y + 70}
                textAnchor="middle"
                fontFamily="Caveat"
                fontSize="10"
                fill="#867262"
              >
                {p.label}
              </text>
            </g>
            <rect
              x={p.x + 27}
              y={p.y - 9}
              width="6"
              height="20"
              rx="1.8"
              fill="#be9266"
            />
            <path
              d={`M${p.x + 30} ${p.y - 7}v16`}
              stroke="#e3bb87"
              strokeWidth="1"
            />
            <rect
              x={p.x + 26}
              y={p.y - 1}
              width="8"
              height="2"
              rx="1"
              fill="#947758"
            />
            {editing && (
              <>
                <circle cx={p.x + 56} cy={p.y + 4} r="10" fill="#793d44" />
                <text
                  x={p.x + 56}
                  y={p.y + 9}
                  fill="white"
                  fontSize="16"
                  textAnchor="middle"
                >
                  +
                </text>
              </>
            )}
          </g>
        ))}
      </g>
      <g className="window-frame" filter="url(#paper-shadow)">
        <rect x="822" y="86" width="281" height="345" rx="81" fill="#76605b" />
        <rect x="828" y="91" width="269" height="333" rx="76" fill="#ad9580" />
        <g {...editable("window")}>
          <rect
            x="835"
            y="99"
            width="255"
            height="319"
            rx="72"
            fill="url(#sunset)"
          />
          <g clipPath="url(#window-clip)">
            {posterImage("window", 835, 99, 255, 319)}
            <rect
              x="835"
              y="99"
              width="255"
              height="319"
              fill="#252b43"
              opacity=".43"
            />
            <path
              d="M832 106L1094 361V407L831 158Z"
              fill="white"
              opacity=".075"
            />
          </g>
          <path
            d="M962 100V416M835 259H1090"
            stroke="#ac927b"
            strokeWidth="9"
          />
          <path
            d="M958 100V416M835 255H1090"
            stroke="#a48b6c"
            strokeWidth="1"
            opacity=".5"
          />
        </g>
        <rect x="810" y="422" width="305" height="15" rx="6" fill="#9a806a" />
        <path
          d="M829 104Q814 252 799 421H837Q857 270 850 104Z"
          fill="#68515b"
        />
        <path
          d="M1096 104Q1111 252 1126 421H1088Q1069 270 1076 104Z"
          fill="#68515b"
        />
        <path
          d="M836 111Q829 268 817 411M1090 111Q1093 268 1109 411"
          fill="none"
          stroke="#ab8076"
          strokeWidth="3"
          opacity=".45"
        />
        <path
          d="M805 99H1120"
          stroke="#a88b67"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="800" cy="99" r="5" fill="#a88b67" />
        <circle cx="1125" cy="99" r="5" fill="#a88b67" />
      </g>
      <g
        className="wall-doodles"
        fill="none"
        stroke="#a89376"
        strokeWidth="1.2"
      >
        <path d="M394 369Q405 354 415 369Q420 380 405 387Q389 379 394 369Z" />
        <path d="M740 351l3 8 9 2-9 3-3 9-2-9-9-3 9-2zM325 125v13M319 131h12" />
        <path d="M567 355Q579 362 590 352" strokeLinecap="round" />
      </g>
      <text
        x="582"
        y="371"
        textAnchor="middle"
        fontFamily="Caveat"
        fontSize="18"
        fill="#baa097"
        transform="rotate(-4 582 371)"
      >
        this quiet corner of the universe
      </text>
      <g filter="url(#desk-shadow)">
        <path
          d="M109 510H1090L1163 622Q1168 635 1151 636H46Q32 636 38 621Z"
          fill="url(#wood)"
        />
        <path d="M109 510H1090L1163 622H38Z" fill="url(#grain)" />
        <path d="M38 623Q599 636 1164 623V641Q599 653 38 639Z" fill="#634432" />
        <path
          d="M42 626Q600 637 1160 626"
          fill="none"
          stroke="#e5b58a"
          strokeWidth="2"
        />
        <path d="M76 643H1123V740H76Z" fill="url(#deskfront)" />
        <path
          d="M106 740V651H343V740M878 740V651H1090V740"
          fill="#50382d"
          stroke="#795438"
          strokeWidth="2"
        />
        <rect
          x="120"
          y="658"
          width="210"
          height="58"
          rx="4"
          fill="#392d2c"
          stroke="#855d41"
        />
        <rect
          x="892"
          y="658"
          width="184"
          height="58"
          rx="4"
          fill="#684937"
          stroke="#855d41"
        />
        <path d="M343 651H878V740H343Z" fill="#8c634b" />
        <path d="M358 665H860V740H358Z" fill="#29232b" />
        <path d="M98 509H1094" stroke="#e2b18b" strokeWidth="2" />
      </g>
      <g
        className={`perfume-drawer ${drawerOpen ? "is-open" : ""}`}
        role="button"
        tabIndex={0}
        aria-pressed={drawerOpen}
        aria-label={
          drawerOpen ? "Close the perfume drawer" : "Open the perfume drawer"
        }
        onClick={() => setDrawerOpen(value => !value)}
        onKeyDown={event => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setDrawerOpen(value => !value);
          }
        }}
      >
        <title>A little perfume drawer built into the desk</title>
        <g className="drawer-perfume" aria-hidden="true">
          <rect
            x="214"
            y="661"
            width="22"
            height="31"
            rx="5"
            fill="#b46f73"
            stroke="#ddb39c"
          />
          <rect x="219" y="655" width="12" height="7" rx="1.5" fill="#d6b779" />
          <rect
            x="217"
            y="672"
            width="16"
            height="12"
            rx="1.5"
            fill="#f0dfc3"
          />
          <text
            x="225"
            y="680"
            textAnchor="middle"
            fontFamily="DM Sans, sans-serif"
            fontSize="4.2"
            letterSpacing=".3"
            fill="#76525a"
          >
            PERFUME
          </text>
          <path
            d="M246 664Q246 661 250 661H258Q262 661 262 665V688Q262 692 254 692Q246 692 246 688Z"
            fill="#78958a"
            stroke="#c2d2ba"
            strokeWidth="0.8"
          />
          <rect x="250" y="654" width="8" height="9" rx="1.5" fill="#c8ad7d" />
          <rect x="248" y="674" width="12" height="10" rx="1" fill="#e9e1cf" />
          <text
            x="254"
            y="681"
            textAnchor="middle"
            fontFamily="DM Sans, sans-serif"
            fontSize="3.6"
            letterSpacing=".2"
            fill="#66746a"
          >
            MIST
          </text>
          <path
            d="M273 667Q273 662 278 662H286Q291 662 291 667V689Q291 693 282 693Q273 693 273 689Z"
            fill="#bd8059"
            stroke="#e0b48c"
            strokeWidth="0.8"
          />
          <rect x="278" y="654" width="8" height="9" rx="1.5" fill="#d9bd83" />
          <rect x="276" y="675" width="12" height="9" rx="1" fill="#f0dfc3" />
          <text
            x="282"
            y="681"
            textAnchor="middle"
            fontFamily="DM Sans, sans-serif"
            fontSize="3.1"
            letterSpacing=".05"
            fill="#8b6048"
          >
            AMBER
          </text>
        </g>
        <g className="drawer-face">
          <rect
            x="120"
            y="658"
            width="210"
            height="58"
            rx="4"
            fill="#684937"
            stroke="#855d41"
          />
          <path
            d="M198 683h52"
            stroke="#765639"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M198 681h52"
            stroke="#d3b17b"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
        <rect
          className="drawer-focus"
          x="117"
          y="655"
          width="216"
          height="64"
          rx="6"
          fill="none"
          stroke="#f4d9ad"
          strokeWidth="2"
        />
      </g>
      <g
        className={`accessory-drawer ${accessoryDrawerOpen ? "is-open" : ""}`}
        role="button"
        tabIndex={0}
        aria-pressed={accessoryDrawerOpen}
        aria-label={
          accessoryDrawerOpen
            ? "Close the sunglasses and blue ball drawer"
            : "Open the sunglasses and blue ball drawer"
        }
        onClick={() => setAccessoryDrawerOpen(value => !value)}
        onKeyDown={event => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setAccessoryDrawerOpen(value => !value);
          }
        }}
      >
        <title>
          Two pairs of sunglasses and a blue ball in the other desk drawer
        </title>
        <g className="drawer-accessories" aria-hidden="true">
          <g transform="rotate(-5 929 670)">
            <path
              d="M907 664H923L922 672Q921.5 676 916 676Q911 675 910 671Z"
              fill="#18242b"
              stroke="#10161b"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path
              d="M925 664H941L940 672Q939.5 676 934 676Q929 675 928 671Z"
              fill="#18242b"
              stroke="#10161b"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path
              d="M923 666Q924 664 926 666M910 665L906 663M941 665L945 663"
              fill="none"
              stroke="#222d34"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M912 666H918M930 666H936"
              stroke="#a9c3cf"
              strokeWidth="0.8"
              strokeLinecap="round"
              opacity="0.65"
            />
          </g>
          <g>
            <circle
              cx="966"
              cy="670"
              r="7.2"
              fill="#ffc94f"
              stroke="#df6486"
              strokeWidth="2.2"
            />
            <circle
              cx="986"
              cy="670"
              r="7.2"
              fill="#ffc94f"
              stroke="#df6486"
              strokeWidth="2.2"
            />
            <circle cx="966" cy="670" r="2.4" fill="#67458e" />
            <circle cx="986" cy="670" r="2.4" fill="#67458e" />
            <path
              d="M973 669Q976 666 979 669M959 668L955 665M993 668L997 665"
              fill="none"
              stroke="#df6486"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M964 665l1 2m2-2-1 2m17-2 1 2m2-2-1 2"
              stroke="#fff5c9"
              strokeWidth="0.8"
            />
          </g>
          <circle
            cx="1047"
            cy="670"
            r="9"
            fill="#287bd8"
            stroke="#1657a6"
            strokeWidth="1.2"
          />
          <path
            d="M1042 664Q1047 661 1051 665M1040 671Q1047 674 1054 670"
            fill="none"
            stroke="#91d2ff"
            strokeWidth="1"
            strokeLinecap="round"
            opacity="0.8"
          />
          <circle cx="1044" cy="666" r="1.2" fill="#d9f2ff" />
        </g>
        <g className="drawer-face">
          <rect
            x="892"
            y="658"
            width="184"
            height="58"
            rx="4"
            fill="#684937"
            stroke="#855d41"
          />
          <path
            d="M956 683h52"
            stroke="#765639"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M956 681h52"
            stroke="#d3b17b"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
        <rect
          className="drawer-focus"
          x="889"
          y="655"
          width="190"
          height="64"
          rx="6"
          fill="none"
          stroke="#f4d9ad"
          strokeWidth="2"
        />
      </g>
      <path
        d="M322 539Q320 532 331 532H891Q902 532 905 540L952 613Q956 620 944 620H270Q259 620 265 610Z"
        fill="#666b72"
        opacity=".18"
        transform="translate(0 5)"
      />
      <path
        d="M322 535Q320 530 331 530H891Q902 530 905 538L952 609Q956 616 944 616H270Q259 616 265 606Z"
        fill="#8d8a97"
      />
      <path
        d="M331 536H890L939 609H276Z"
        fill="none"
        stroke="#b8b2bd"
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      <DeskObjects
        onInteract={onInteract}
        accepted={accepted}
        playing={playing}
        laptopOpen={laptopOpen}
        laptopImage={laptopImage}
      />
      <g
        className={`desk-envelope ${accepted ? "accepted" : ""} ${opening ? "opening" : ""} ${envelopeOpened ? "opened" : ""}`}
        role="button"
        tabIndex={0}
        aria-label={
          accepted ? "Read our letter again" : "Open your letter, Hafsa"
        }
        onClick={onOpen}
        onKeyDown={e => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpen();
          }
        }}
      >
        <ellipse
          cx="554"
          cy="552"
          rx="85"
          ry="11"
          fill="#49363d"
          opacity=".16"
        />
        <g transform="rotate(-6 550 516)">
          <rect
            x="479"
            y="473"
            width="151"
            height="88"
            rx="6"
            fill="url(#envelope)"
          />
          <path
            d="M479 477L554 530 630 477V551Q630 561 621 561H488Q479 561 479 551Z"
            fill="#8f454a"
          />
          <path
            d="M479 557L532 515M630 557L576 515"
            fill="none"
            stroke="#be7270"
            strokeWidth="1"
            opacity=".55"
          />
          <path
            d="M480 477L550 526Q555 530 560 526L629 477"
            fill="#b7645c"
            stroke="#c47a70"
            strokeWidth="1"
          />
          <path
            d="M486 483L546 524M498 480L550 520M617 483L564 521"
            stroke="#743e49"
            opacity=".35"
            fill="none"
          />
          <circle
            cx="555"
            cy="519"
            r="15"
            fill="#713344"
            stroke="#c38175"
            strokeWidth="1.5"
          />
          <path
            d="M555 525C542 517 548 509 555 515C562 509 568 517 555 525Z"
            fill="#ead4b9"
          />
          <path d="M489 547h25" stroke="#cd9084" strokeWidth="1" />
          <text
            x="617"
            y="551"
            textAnchor="end"
            fontFamily="Caveat"
            fontSize="13"
            fill="#efd4be"
          >
            for Hafsa
          </text>
        </g>
      </g>
      {!accepted && !envelopeOpened && (
        <g className="envelope-invitation" pointerEvents="none">
          <text
            x="541"
            y="424"
            textAnchor="middle"
            fontFamily="Caveat"
            fontSize="24"
            fill="#79534b"
            transform="rotate(-4 541 424)"
          >
            psst… this one's for you
          </text>
          <path
            d="M602 431Q629 454 604 471M604 471l2-10M604 471l10-3"
            fill="none"
            stroke="#99735c"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
}
