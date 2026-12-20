import * as React from "react";

export interface DeskObjectsProps {
  onInteract: (id: string, event: React.MouseEvent<SVGGElement>) => void;
  accepted: boolean;
  playing: boolean;
  laptopOpen: boolean;
  laptopImage: string;
}

/** Small, individually accessible objects for the 1200 × 740 studio scene. */
export default function DeskObjects({
  onInteract,
  accepted,
  playing,
  laptopOpen,
  laptopImage,
}: DeskObjectsProps) {
  const instance = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const id = (name: string) => `desk-objects-${instance}-${name}`;
  const paint = (name: string) => `url(#${id(name)})`;
  const [motions, setMotions] = React.useState<Record<string, boolean>>({});
  const [knifeOpen, setKnifeOpen] = React.useState(false);
  const [lampOn, setLampOn] = React.useState(true);
  const [spills, setSpills] = React.useState<
    Record<"coffee" | "glass", "ready" | "spilling" | "spilled">
  >({ coffee: "ready", glass: "ready" });
  const motionTimers = React.useRef<Record<string, number>>({});
  const spillTimers = React.useRef<Record<string, number>>({});
  const animationFrames = React.useRef<number[]>([]);
  const pulse = (objectId: string) => {
    window.clearTimeout(motionTimers.current[objectId]);
    setMotions(current => ({ ...current, [objectId]: false }));
    const frame = window.requestAnimationFrame(() => {
      setMotions(current => ({ ...current, [objectId]: true }));
      motionTimers.current[objectId] = window.setTimeout(() => {
        setMotions(current => ({ ...current, [objectId]: false }));
      }, 660);
    });
    animationFrames.current.push(frame);
  };
  const activate = (objectId: string, event: React.MouseEvent<SVGGElement>) => {
    event.stopPropagation();
    if (objectId === "lamp") {
      setLampOn(value => !value);
      return;
    }
    if (objectId === "knife") {
      setKnifeOpen(value => !value);
      return;
    }
    if (objectId === "coffee" || objectId === "glass") {
      if (spills[objectId] !== "ready") return;
      setSpills(current => ({ ...current, [objectId]: "spilling" }));
      spillTimers.current[objectId] = window.setTimeout(() => {
        setSpills(current => ({ ...current, [objectId]: "spilled" }));
      }, 760);
    } else if (
      ["plant", "pencils", "plush", "paper", "pencil"].includes(objectId)
    ) {
      pulse(objectId);
    }
    onInteract(objectId, event);
  };
  React.useEffect(
    () => () => {
      Object.values(motionTimers.current).forEach(window.clearTimeout);
      Object.values(spillTimers.current).forEach(window.clearTimeout);
      animationFrames.current.forEach(window.cancelAnimationFrame);
    },
    []
  );
  const interactive = (
    objectId: string,
    label: string
  ): React.SVGProps<SVGGElement> & { "data-motion-id": string } => ({
    role: "button",
    tabIndex: 0,
    "aria-label": label,
    "aria-disabled":
      objectId === "coffee" || objectId === "glass"
        ? spills[objectId] !== "ready"
        : undefined,
    className: [
      "desk-object",
      motions[objectId] ? "object-motion" : "",
      spills[objectId as "coffee" | "glass"] === "spilling"
        ? "object-spilling"
        : "",
    ]
      .filter(Boolean)
      .join(" "),
    "data-motion-id": objectId,
    style: { cursor: "pointer", outline: "none" },
    onClick: event => activate(objectId, event),
    onKeyDown: event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activate(objectId, event as unknown as React.MouseEvent<SVGGElement>);
      }
    },
  });

  return (
    <g className="desk-objects" data-accepted={accepted} data-playing={playing}>
      <title>
        A well-loved desk: little comforts, music, and a place to create
      </title>
      <defs>
        <linearGradient id={id("silver")} x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#f5f6f4" />
          <stop offset="0.44" stopColor="#d8ddd9" />
          <stop offset="0.8" stopColor="#bcc6c5" />
          <stop offset="1" stopColor="#f0f1e9" />
        </linearGradient>
        <linearGradient id={id("silver-edge")} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#ebeee7" />
          <stop offset="0.32" stopColor="#9aa9a8" />
          <stop offset="1" stopColor="#778d91" />
        </linearGradient>
        <linearGradient id={id("red-cloth")} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#ef7a68" />
          <stop offset="0.43" stopColor="#d94f48" />
          <stop offset="1" stopColor="#a33a3c" />
        </linearGradient>
        <radialGradient id={id("face")} cx="36%" cy="28%" r="80%">
          <stop stopColor="#ef8671" />
          <stop offset="0.55" stopColor="#df5c51" />
          <stop offset="1" stopColor="#b13c42" />
        </radialGradient>
        <linearGradient id={id("blue-cloth")} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#688eb2" />
          <stop offset="0.5" stopColor="#3d638d" />
          <stop offset="1" stopColor="#294562" />
        </linearGradient>
        <linearGradient id={id("ceramic")} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#d8b5a0" />
          <stop offset="0.2" stopColor="#f7dfc9" />
          <stop offset="0.63" stopColor="#f0d0b4" />
          <stop offset="1" stopColor="#c3977c" />
        </linearGradient>
        <radialGradient id={id("coffee")} cx="39%" cy="30%" r="80%">
          <stop stopColor="#956345" />
          <stop offset="0.55" stopColor="#6a4431" />
          <stop offset="1" stopColor="#3d2a25" />
        </radialGradient>
        <linearGradient id={id("can")} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#b1b4a5" />
          <stop offset="0.15" stopColor="#eeedda" />
          <stop offset="0.42" stopColor="#fffdee" />
          <stop offset="0.74" stopColor="#ece9d5" />
          <stop offset="1" stopColor="#b9bcad" />
        </linearGradient>
        <linearGradient id={id("glass")} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#e8f2eb" stopOpacity="0.52" />
          <stop offset="0.18" stopColor="#fffdf0" stopOpacity="0.16" />
          <stop offset="0.7" stopColor="#c5e1d8" stopOpacity="0.16" />
          <stop offset="1" stopColor="#eff9ee" stopOpacity="0.68" />
        </linearGradient>
        <linearGradient id={id("water")} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#b9d9d5" stopOpacity="0.38" />
          <stop offset="1" stopColor="#8cbbb8" stopOpacity="0.62" />
        </linearGradient>
        <linearGradient id={id("terracotta")} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#a9664d" />
          <stop offset="0.3" stopColor="#d99a73" />
          <stop offset="0.65" stopColor="#c88362" />
          <stop offset="1" stopColor="#a7604c" />
        </linearGradient>
        <linearGradient id={id("leaf")} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#9dab77" />
          <stop offset="0.5" stopColor="#6a895d" />
          <stop offset="1" stopColor="#405f48" />
        </linearGradient>
        <linearGradient id={id("leaf-dark")} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#789368" />
          <stop offset="1" stopColor="#3c5a43" />
        </linearGradient>
        <linearGradient id={id("cup")} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#7e9693" />
          <stop offset="0.26" stopColor="#b2c3b6" />
          <stop offset="0.65" stopColor="#9db6ab" />
          <stop offset="1" stopColor="#758f88" />
        </linearGradient>
        <linearGradient id={id("phone-edge")} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#a39c99" />
          <stop offset="0.5" stopColor="#494a4b" />
          <stop offset="1" stopColor="#24292e" />
        </linearGradient>
        <linearGradient id={id("screen")} x1="0" y1="0" x2="0.2" y2="1">
          <stop stopColor="#40514f" />
          <stop offset="0.55" stopColor="#202d2c" />
          <stop offset="1" stopColor="#182321" />
        </linearGradient>
        <linearGradient id={id("mp3")} x1="0" y1="0" x2="0.8" y2="1">
          <stop stopColor="#8cbdce" />
          <stop offset="0.4" stopColor="#6098b1" />
          <stop offset="1" stopColor="#356880" />
        </linearGradient>
        <linearGradient id={id("brass")} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#806349" />
          <stop offset="0.24" stopColor="#cba572" />
          <stop offset="0.48" stopColor="#e1c18b" />
          <stop offset="0.7" stopColor="#b28c59" />
          <stop offset="1" stopColor="#806046" />
        </linearGradient>
        <linearGradient id={id("shade")} x1="0" y1="0" x2="0.7" y2="1">
          <stop stopColor="#e5c693" />
          <stop offset="0.42" stopColor="#c49a60" />
          <stop offset="1" stopColor="#997344" />
        </linearGradient>
        <radialGradient id={id("lamp-light")}>
          <stop stopColor="#ffe8ac" stopOpacity="0.28" />
          <stop offset="0.55" stopColor="#ffe1a3" stopOpacity="0.12" />
          <stop offset="1" stopColor="#ffe4b3" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id("beam")} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#ffe8b5" stopOpacity="0.17" />
          <stop offset="1" stopColor="#ffe8b5" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id("paper")} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fff4d9" />
          <stop offset="1" stopColor="#e5d6b7" />
        </linearGradient>
        <linearGradient id={id("sticky")} x1="0" y1="0" x2="0.8" y2="1">
          <stop stopColor="#f7dfd5" />
          <stop offset="1" stopColor="#e9bdb2" />
        </linearGradient>
        <filter
          id={id("soft-shadow")}
          x="-45%"
          y="-70%"
          width="190%"
          height="240%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
        <pattern
          id={id("cloth-stitch")}
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M.5 1.5l1 1M2.5.5l1 1"
            stroke="#fff1db"
            strokeWidth="0.45"
            opacity="0.16"
          />
        </pattern>
        <clipPath id={id("laptop-screen-clip")}>
          <path d="M459 568L477 453H621L645 568Z" />
        </clipPath>
      </defs>

      <style>{`
        .desk-objects .desk-object { -webkit-tap-highlight-color: transparent; }
        .desk-objects .desk-object:focus-visible > .object-focus {
          opacity: 1;
          stroke-dasharray: 3 4;
        }
        .desk-objects .object-focus { opacity: 0; pointer-events: none; }
        @media (prefers-reduced-motion: no-preference) {
          .desk-objects .desk-object { transition: filter 160ms ease; }
        .desk-objects .desk-object:hover { filter: brightness(1.055); }
        .desk-objects .desk-object.object-motion {
          transform-box: fill-box;
          transform-origin: center;
        }
        .desk-objects [data-motion-id="plant"].object-motion,
        .desk-objects [data-motion-id="pencils"].object-motion,
        .desk-objects [data-motion-id="paper"].object-motion,
        .desk-objects [data-motion-id="pencil"].object-motion {
          animation: desk-rattle 620ms ease-in-out;
        }
        .desk-objects [data-motion-id="plush"].object-motion {
          animation: spidey-hop 650ms cubic-bezier(.28,.85,.45,1);
        }
        .desk-objects .object-spilling {
          transform-box: fill-box;
          transform-origin: 50% 82%;
          animation: cup-spill 740ms ease-in forwards;
        }
        .desk-objects .spill-splash {
          animation: spill-fade 760ms ease-out forwards;
          pointer-events: none;
        }
        .desk-objects .laptop-display {
          transform-box: fill-box;
          transform-origin: 50% 100%;
          animation: laptop-screen-open 430ms cubic-bezier(.2,.8,.32,1) both;
        }
        @keyframes laptop-screen-open {
          from { transform: scaleY(.16); }
          to { transform: scaleY(1); }
        }
        .desk-objects .switchblade-blade {
          transform-box: fill-box;
          transform-origin: 0% 50%;
          transition: transform 380ms cubic-bezier(.2,.75,.28,1);
        }
        .desk-objects .switchblade-blade.is-open { transform: rotate(-158deg); }
        .desk-objects .laptop-callout { pointer-events: none; }
        @keyframes desk-rattle {
          0%, 100% { transform: rotate(0deg) translateY(0); }
          20% { transform: rotate(-3deg) translateY(-2px); }
          45% { transform: rotate(2.5deg) translateY(-1px); }
          70% { transform: rotate(-1.5deg) translateY(0); }
        }
        @keyframes spidey-hop {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          28% { transform: translateY(-13px) rotate(-3deg); }
          52% { transform: translateY(-2px) rotate(2deg); }
          72% { transform: translateY(-5px) rotate(-1deg); }
        }
        @keyframes cup-spill {
          0%, 100% { transform: rotate(0deg) translateY(0); }
          24% { transform: rotate(-10deg) translateY(-2px); }
          50% { transform: rotate(12deg) translateY(2px); }
          76% { transform: rotate(-8deg) translateY(5px); }
        }
        @keyframes spill-fade {
          0% { opacity: 0; transform: scale(.55); }
          20% { opacity: .9; }
          100% { opacity: 0; transform: scale(1.15); }
        }
        @media (prefers-reduced-motion: reduce) {
          .desk-objects .desk-object.object-motion,
          .desk-objects .object-spilling,
          .desk-objects .spill-splash { animation-duration: 1ms; }
          .desk-objects .switchblade-blade { transition-duration: 1ms; }
        }
        }
      `}</style>

      {/* The parent supplies the tabletop; light stays transparent over its wood. */}
      {lampOn && (
        <g pointerEvents="none" aria-hidden="true">
          <ellipse
            cx="1005"
            cy="537"
            rx="126"
            ry="43"
            fill={paint("lamp-light")}
          />
          <path
            d="M1035 414L951 546Q1030 573 1120 543L1089 417Z"
            fill={paint("beam")}
          />
        </g>
      )}

      <g
        {...interactive(
          "lamp",
          lampOn ? "Turn off the desk lamp" : "Turn on the desk lamp"
        )}
        aria-pressed={lampOn}
      >
        <title>
          {lampOn
            ? "A little articulated brass lamp, casting a pool of honey-colored light"
            : "A little articulated brass desk lamp, switched off"}
        </title>
        <ellipse
          cx="1055"
          cy="533"
          rx="45"
          ry="8"
          fill="#554333"
          opacity="0.19"
          filter={paint("soft-shadow")}
        />
        <path
          d="M1013 524Q1013 511 1048 512Q1082 513 1083 526L1082 529Q1048 541 1014 529Z"
          fill={paint("brass")}
          stroke="#94704d"
          strokeWidth="0.8"
        />
        <ellipse
          cx="1048"
          cy="523"
          rx="34"
          ry="9"
          fill={lampOn ? paint("shade") : "#62503b"}
        />
        <path
          d="M1020 521Q1044 514 1072 523"
          fill="none"
          stroke={lampOn ? "#f4d6a4" : "#514431"}
          strokeWidth="1"
          opacity={lampOn ? "0.65" : "0.35"}
        />
        <path
          d="M1048 517L1029 451L1061 402"
          fill="none"
          stroke="#745c45"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M1047 515L1028 450L1060 402"
          fill="none"
          stroke={paint("brass")}
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d="M1045 511L1026 450L1058 402"
          fill="none"
          stroke="#edd0a2"
          strokeWidth="0.9"
          opacity="0.8"
        />
        <circle
          cx="1029"
          cy="451"
          r="6.6"
          fill={paint("brass")}
          stroke="#896a49"
          strokeWidth="0.8"
        />
        <circle cx="1029" cy="451" r="2.1" fill="#8e6c48" />
        <path
          d="M1061 402L1065 390"
          stroke="#9f7a4c"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M1048 378Q1063 370 1074 383L1100 412Q1074 432 1035 416Z"
          fill={lampOn ? paint("shade") : "#62503b"}
          stroke={lampOn ? "#a17b4d" : "#4b3d2e"}
          strokeWidth="0.9"
        />
        <path
          d="M1050 380Q1061 378 1068 385L1085 405"
          fill="none"
          stroke={lampOn ? "#f6deb0" : "#8a7557"}
          strokeWidth="2"
          strokeLinecap="round"
          opacity={lampOn ? "0.65" : "0.3"}
        />
        <ellipse
          cx="1068"
          cy="415"
          rx="33"
          ry="9.3"
          transform="rotate(-2 1068 415)"
          fill={lampOn ? "#8a653d" : "#514532"}
        />
        <ellipse
          cx="1068"
          cy="414.4"
          rx="29.9"
          ry="7.2"
          fill={lampOn ? "#f6dca5" : "#574a36"}
        />
        <ellipse
          cx="1067"
          cy="413.3"
          rx="13"
          ry="4.5"
          fill={lampOn ? "#fff0c5" : "#403a30"}
        />
        <path
          d="M1037 415Q1068 426 1098 413"
          fill="none"
          stroke={lampOn ? "#e1bb7e" : "#514431"}
          strokeWidth="1.6"
        />
        <path
          d="M1078 530Q1109 541 1123 561"
          fill="none"
          stroke="#75634f"
          strokeWidth="1.7"
          strokeLinecap="round"
          opacity="0.7"
        />
        <rect
          className="object-focus"
          x="1000"
          y="366"
          width="111"
          height="174"
          rx="17"
          fill="none"
          stroke="#fff1cc"
          strokeWidth="2"
        />
      </g>

      <g {...interactive("plant", "Visit the blue lily and dahlia")}>
        <title>
          A blue lily and a red, blue, and white dahlia growing in one
          terracotta pot
        </title>
        <ellipse
          cx="208"
          cy="558"
          rx="34"
          ry="7"
          fill="#594533"
          opacity="0.19"
          filter={paint("soft-shadow")}
        />
        <path
          d="M203 522C200 505 195 487 190 475M211 522C216 505 222 488 225 476M201 510Q191 500 181 498M211 512Q223 504 234 500"
          fill="none"
          stroke="#657951"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M201 510C188 515 180 507 181 499C192 495 201 501 201 510Z"
          fill={paint("leaf")}
        />
        <path
          d="M211 509C212 497 222 491 232 496C230 506 221 512 211 509Z"
          fill={paint("leaf-dark")}
        />
        <path
          d="M207 519C195 524 186 519 185 511C196 507 205 512 207 519Z"
          fill={paint("leaf")}
        />
        <path
          d="M212 519C218 510 228 509 235 514C231 522 220 524 212 519Z"
          fill={paint("leaf-dark")}
        />
        <g fill="none" stroke="#c3c99a" strokeWidth="0.65" opacity="0.65">
          <path d="M198 507L183 500M214 507L230 499M202 516L188 512M215 518L232 515" />
        </g>
        <g transform="translate(190 459)">
          {Array.from({ length: 6 }, (_, index) => (
            <path
              key={`lily-petal-${index}`}
              d="M0 2C-4 -1 -6 -9 0 -17C6 -9 4 -1 0 2Z"
              transform={`rotate(${index * 60})`}
              fill={index % 2 === 0 ? "#7899e8" : "#526fc5"}
              stroke="#405b9f"
              strokeWidth="0.55"
            />
          ))}
          <g
            fill="none"
            stroke="#f2dda1"
            strokeWidth="0.75"
            strokeLinecap="round"
          >
            <path d="M0 1L0 -5M0 1L-3 -4M0 1L3 -4" />
          </g>
          <circle cx="0" cy="0" r="2.3" fill="#f3ce79" />
        </g>
        <g transform="translate(225 463)">
          <g stroke="#614354" strokeWidth="0.45" strokeOpacity="0.45">
            {Array.from({ length: 12 }, (_, index) => (
              <path
                key={`dahlia-outer-petal-${index}`}
                d="M0 1C-2 -1 -3 -6 0 -11C3 -6 2 -1 0 1Z"
                transform={`rotate(${index * 30})`}
                fill={
                  index % 3 === 0
                    ? "#d6536a"
                    : index % 3 === 1
                      ? "#5978c8"
                      : "#fff4ec"
                }
              />
            ))}
          </g>
          <g
            transform="scale(0.58) rotate(18)"
            stroke="#614354"
            strokeWidth="0.6"
            strokeOpacity="0.42"
          >
            {Array.from({ length: 9 }, (_, index) => (
              <path
                key={`dahlia-inner-petal-${index}`}
                d="M0 1C-2 -1 -3 -6 0 -11C3 -6 2 -1 0 1Z"
                transform={`rotate(${index * 40})`}
                fill={
                  index % 3 === 0
                    ? "#fff8f0"
                    : index % 3 === 1
                      ? "#e56b78"
                      : "#718bd0"
                }
              />
            ))}
          </g>
          <circle cx="0" cy="0" r="2.5" fill="#f3d184" />
          <circle cx="0" cy="0" r="1" fill="#9c5f6b" />
        </g>
        <path
          d="M185 525L191 551Q207 561 224 552L230 525Z"
          fill={paint("terracotta")}
          stroke="#a6664e"
          strokeWidth="0.8"
        />
        <path
          d="M190 532L194 549"
          stroke="#edbc93"
          strokeWidth="1.5"
          opacity="0.6"
          strokeLinecap="round"
        />
        <path d="M185 526Q208 534 230 526L231 521L184 521Z" fill="#b97958" />
        <ellipse
          cx="207.5"
          cy="521.7"
          rx="24"
          ry="7.3"
          fill="#d69974"
          stroke="#ad6d50"
          strokeWidth="0.7"
        />
        <ellipse cx="207.5" cy="521" rx="19.5" ry="4.7" fill="#67503b" />
        <path
          d="M204 523L204 514M209 523L212 514"
          stroke="#668051"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M189 525Q207 530 227 524"
          fill="none"
          stroke="#edb991"
          strokeWidth="1.2"
        />
        <g fill="#8b7152" opacity="0.8">
          <circle cx="196" cy="521" r="1" />
          <circle cx="218" cy="522" r="1.2" />
          <circle cx="212" cy="519" r="0.7" />
        </g>
        <rect
          className="object-focus"
          x="164"
          y="438"
          width="84"
          height="126"
          rx="15"
          fill="none"
          stroke="#fff1cc"
          strokeWidth="2"
        />
      </g>

      <g transform="translate(133 547) rotate(-8 16 5)" aria-hidden="true">
        <path
          d="M0 1Q1 -1 4 -1H14L13 7Q12.5 10 8 10H5Q1.5 10 1 7Z"
          fill="#26343b"
          stroke="#101418"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M18 -1H28Q31 -1 32 2L31 7Q30.5 10 26 10H22Q19 10 18 7Z"
          fill="#26343b"
          stroke="#101418"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M14 2Q16 0 18 2M1 1L-4 -1M32 2L37 0"
          fill="none"
          stroke="#11161a"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path
          d="M4 1H9M21 1H27"
          fill="none"
          stroke="#aab9bb"
          strokeWidth="0.8"
          strokeLinecap="round"
          opacity="0.65"
        />
      </g>

      <g
        {...interactive(
          "pencils",
          "Choose a lesbian pride-colored pencil from the ceramic cup"
        )}
      >
        <title>Four sharpened pencils in lesbian pride flag colors</title>
        <ellipse
          cx="283"
          cy="556"
          rx="24"
          ry="5"
          fill="#594533"
          opacity="0.17"
          filter={paint("soft-shadow")}
        />
        <ellipse cx="282" cy="510" rx="18" ry="5.4" fill="#526d66" />
        <g strokeWidth="0.65" strokeLinejoin="round">
          <path
            d="M270 523L264 485L266 477L270 484L276 522Z"
            fill="#d52d00"
            stroke="#a92200"
          />
          <path d="M264 485L266 477L270 484Z" fill="#f1d8ae" stroke="none" />
          <path
            d="M265.1 480.4L266 477L267.8 480.2"
            fill="#9e2115"
            stroke="none"
          />
          <path d="M266 486L272 521" stroke="#f5a28a" />
          <path
            d="M278 522L277 484L279.7 477L282 484L283 522Z"
            fill="#ef7627"
            stroke="#bd5a19"
          />
          <path d="M277 484L279.7 477L282 484Z" fill="#ead1aa" stroke="none" />
          <path
            d="M278.5 480L279.7 477L280.7 480"
            fill="#d45d12"
            stroke="none"
          />
          <path d="M279 486L280 520" stroke="#ffbd84" />
          <path
            d="M285 522L288 485L291.2 479L293 486L290 522Z"
            fill="#d162a4"
            stroke="#9e477f"
          />
          <path d="M288 485L291.2 479L293 486Z" fill="#efd8b4" stroke="none" />
          <path
            d="M289.6 482L291.2 479L292 482.4"
            fill="#8a3b69"
            stroke="none"
          />
          <path d="M289.5 488L287 521" stroke="#f0a5cf" />
          <path
            d="M292 524L299 492L303 486L303.5 493L297 525Z"
            fill="#fff8f2"
            stroke="#c9bac4"
          />
          <path d="M299 492L303 486L303.5 493Z" fill="#efd7b2" stroke="none" />
          <path d="M301 489L303 486L303.3 489.7" fill="#c2a7b6" stroke="none" />
        </g>
        <path
          d="M264 510L268 548Q282 559 297 548L300 510Q283 519 264 510Z"
          fill={paint("cup")}
          stroke="#738f82"
          strokeWidth="0.8"
        />
        <path
          d="M266 511Q282 519 298 511"
          fill="none"
          stroke="#d2ddcc"
          strokeWidth="1.4"
        />
        <path
          d="M269 519L271 544"
          stroke="#d3ddca"
          strokeWidth="1.7"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M272 548Q283 552 293 547"
          fill="none"
          stroke="#66857b"
          strokeWidth="1"
          opacity="0.65"
        />
        <rect
          className="object-focus"
          x="258"
          y="471"
          width="52"
          height="89"
          rx="10"
          fill="none"
          stroke="#fff1cc"
          strokeWidth="2"
        />
      </g>

      <g
        {...interactive("celsius", "Read the Celsius can and its little note")}
      >
        <title>
          A chilled Celsius energy drink with orange and green details, and a
          note: for my sweet girl
        </title>
        <ellipse
          cx="728"
          cy="558"
          rx="23"
          ry="5"
          fill="#594533"
          opacity="0.2"
          filter={paint("soft-shadow")}
        />
        <path
          d="M710 484Q711 478 726 478Q741 478 742 484L741 552Q738 560 726 559Q713 559 711 553Z"
          fill={paint("can")}
          stroke="#aaa998"
          strokeWidth="0.7"
        />
        <path
          d="M713 486L714 550"
          stroke="#fffef1"
          strokeWidth="1.5"
          opacity="0.85"
        />
        <ellipse
          cx="726"
          cy="483"
          rx="15.6"
          ry="5"
          fill="#c8ccbf"
          stroke="#949f96"
          strokeWidth="0.65"
        />
        <ellipse
          cx="726"
          cy="482.6"
          rx="12.5"
          ry="3.1"
          fill="#e8e9da"
          stroke="#b3b9ab"
          strokeWidth="0.7"
        />
        <ellipse cx="729.3" cy="482.1" rx="4.2" ry="1.7" fill="#7e8b83" />
        <path
          d="M721 481Q726 479 729 482Q726 485 722 483Z"
          fill="#c6cdbf"
          stroke="#949e92"
          strokeWidth="0.7"
        />
        <path
          d="M712 494Q726 490 741 494L741 498Q726 495 712 499Z"
          fill="#dd8e49"
          opacity="0.9"
        />
        <path
          d="M713 539Q726 534 741 540L741 550Q728 554 712 549Z"
          fill="#8d9e68"
        />
        <path
          d="M715 543Q727 538 738 544"
          fill="none"
          stroke="#c2cc93"
          strokeWidth="1"
        />
        <text
          x="726"
          y="506"
          textAnchor="middle"
          fontFamily="Arial, sans-serif"
          fontSize="4.2"
          fontWeight="600"
          letterSpacing="0.6"
          fill="#66745a"
        >
          LIVE FIT
        </text>
        <text
          x="726.3"
          y="517"
          textAnchor="middle"
          fontFamily="Arial, sans-serif"
          fontSize="6.8"
          fontWeight="800"
          letterSpacing="0.05"
          fill="#383f37"
        >
          CELSIUS
        </text>
        <path d="M716 520H737" stroke="#7c8b62" strokeWidth="0.6" />
        <text
          x="726"
          y="526"
          textAnchor="middle"
          fontFamily="Arial, sans-serif"
          fontSize="3.6"
          letterSpacing="0.3"
          fill="#56634c"
        >
          SPARKLING
        </text>
        <circle
          cx="724"
          cy="535"
          r="4.7"
          fill="#e9a65c"
          stroke="#d58c42"
          strokeWidth="0.6"
        />
        <path
          d="M724 531L724 539M720 535H728M721 532L727 538M721 538L727 532"
          stroke="#f7d49a"
          strokeWidth="0.6"
        />
        <path d="M727 531Q730 526 733 530Q731 534 727 531Z" fill="#83905b" />
        <path
          d="M713 554Q725 558 739 554"
          fill="none"
          stroke="#e9e9d9"
          strokeWidth="1.3"
        />
        <g transform="rotate(7 754 536)">
          <path
            d="M731 522L779 522L777 551L732 552Z"
            fill="#795445"
            opacity="0.13"
            transform="translate(1.5 2)"
          />
          <path
            d="M729 520L778 520L778 546L770 552L730 550Z"
            fill={paint("sticky")}
          />
          <path d="M770 552L771 545L778 546Z" fill="#f9e8d7" />
          <path
            d="M730 522L777 522"
            stroke="#fff1e6"
            strokeWidth="0.8"
            opacity="0.7"
          />
          <text
            x="753.5"
            y="533"
            textAnchor="middle"
            fontFamily="'Segoe Print', 'Bradley Hand', cursive"
            fontSize="6.6"
            fontStyle="italic"
            fill="#865d57"
          >
            for my
          </text>
          <text
            x="753.5"
            y="542.5"
            textAnchor="middle"
            fontFamily="'Segoe Print', 'Bradley Hand', cursive"
            fontSize="6.6"
            fontStyle="italic"
            fill="#865d57"
          >
            sweet girl
          </text>
          <path
            d="M748 546Q754 548 760 546"
            fill="none"
            stroke="#ba8178"
            strokeWidth="0.65"
            strokeLinecap="round"
          />
        </g>
        <rect
          className="object-focus"
          x="704"
          y="472"
          width="80"
          height="93"
          rx="12"
          fill="none"
          stroke="#fff1cc"
          strokeWidth="2"
        />
      </g>

      <g {...interactive("plush", "Say hello to the little Spider-Man plush")}>
        <title>
          A small sitting Spider-Man plush with stitched webs, soft cheeks, and
          oversized paws
        </title>
        <ellipse
          cx="827"
          cy="564"
          rx="43"
          ry="8"
          fill="#5e4338"
          opacity="0.22"
          filter={paint("soft-shadow")}
        />
        {/* Rounded cloth legs, seated body, and slightly lopsided little arms. */}
        <path
          d="M803 533Q788 536 786 550Q785 562 799 563Q811 563 818 552L817 537Z"
          fill={paint("blue-cloth")}
          stroke="#36516b"
          strokeWidth="0.8"
        />
        <path
          d="M836 535Q851 533 861 545Q869 558 855 563Q842 568 832 552Z"
          fill={paint("blue-cloth")}
          stroke="#36516b"
          strokeWidth="0.8"
        />
        <path
          d="M805 503Q797 513 798 538Q808 551 827 550Q848 549 852 536Q851 514 840 505Z"
          fill={paint("blue-cloth")}
          stroke="#334f6b"
          strokeWidth="0.8"
        />
        <path
          d="M809 507L822 515L836 507L845 529Q829 541 805 530Z"
          fill={paint("red-cloth")}
        />
        <path
          d="M801 510Q790 510 787 525Q783 539 793 542Q802 542 806 529L811 519Z"
          fill={paint("red-cloth")}
          stroke="#ac4141"
          strokeWidth="0.8"
        />
        <path
          d="M844 511Q855 509 862 525Q869 540 858 543Q849 544 845 530L839 519Z"
          fill={paint("red-cloth")}
          stroke="#ac4141"
          strokeWidth="0.8"
        />
        <ellipse
          cx="793"
          cy="538"
          rx="8.5"
          ry="7"
          transform="rotate(-23 793 538)"
          fill={paint("face")}
        />
        <ellipse
          cx="858"
          cy="539"
          rx="8.7"
          ry="7.1"
          transform="rotate(22 858 539)"
          fill={paint("face")}
        />
        <path
          d="M786 551Q791 545 801 549Q811 554 807 560Q794 568 787 559Z"
          fill={paint("red-cloth")}
        />
        <path
          d="M844 550Q854 545 862 551Q869 561 856 565Q845 568 841 560Z"
          fill={paint("red-cloth")}
        />
        <path
          d="M794 551L800 561M789 556L806 554M848 551L854 563M843 558L861 555"
          stroke="#7d3b40"
          strokeWidth="0.65"
          fill="none"
          opacity="0.6"
        />
        <path
          d="M822 517L822 529M816 521L828 525M828 519L816 526M817 518L814 516M827 518L830 516M816 526L813 530M828 526L831 530"
          stroke="#303b43"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <ellipse cx="822" cy="523" rx="2.1" ry="3.3" fill="#303b43" />
        {/* The mask is wider than the body: a plush, not a hard plastic figure. */}
        <path
          d="M790 485Q791 459 821 458Q852 456 859 482Q867 509 842 519Q827 526 809 518Q785 511 790 485Z"
          fill={paint("face")}
          stroke="#ad4442"
          strokeWidth="1"
        />
        <path
          d="M790 485Q791 459 821 458Q852 456 859 482Q867 509 842 519Q827 526 809 518Q785 511 790 485Z"
          fill={paint("cloth-stitch")}
        />
        <g
          fill="none"
          stroke="#803d40"
          strokeWidth="0.8"
          strokeLinecap="round"
          opacity="0.72"
        >
          <path d="M823 460L823 519M794 472L851 505M850 469L798 507M791 491L859 488M807 461Q816 487 805 515M839 461Q830 489 844 516" />
          <path d="M801 467Q823 478 845 467M792 479Q824 493 857 478M791 499Q824 508 859 496M800 510Q822 516 849 508" />
          <path d="M791 524L801 528M790 532L799 534M850 524L860 528M854 533L863 535" />
        </g>
        <path
          d="M799 480Q809 480 819 490Q811 503 804 499Q799 492 799 480Z"
          fill="#323c42"
          stroke="#2c343b"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <path d="M803 484Q811 485 815 491Q809 498 805 495Z" fill="#fff8e7" />
        <path
          d="M847 479Q836 481 827 491Q837 503 843 497Q848 491 847 479Z"
          fill="#323c42"
          stroke="#2c343b"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <path d="M843 483Q835 486 831 491Q838 498 841 494Z" fill="#fff8e7" />
        <ellipse
          cx="803"
          cy="504"
          rx="6.2"
          ry="3.6"
          fill="#f0a18b"
          opacity="0.4"
        />
        <ellipse
          cx="845"
          cy="503"
          rx="6.1"
          ry="3.4"
          fill="#f0a18b"
          opacity="0.4"
        />
        <path
          d="M798 473Q801 467 808 465"
          fill="none"
          stroke="#f6aa90"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M816 515Q823 519 831 516M807 542Q818 548 829 546M842 543L846 550"
          fill="none"
          stroke="#e9ab94"
          strokeWidth="0.65"
          strokeDasharray="1.2 2.4"
          opacity="0.65"
        />
        <rect
          className="object-focus"
          x="779"
          y="451"
          width="96"
          height="121"
          rx="23"
          fill="none"
          stroke="#fff1cc"
          strokeWidth="2"
        />
      </g>

      <g
        {...interactive(
          "coffee",
          spills.coffee === "ready"
            ? "Tip over the coffee cup"
            : "Coffee cup; spill cleared"
        )}
      >
        <title>A warm peach ceramic mug of coffee, with a curl of steam</title>
        <ellipse
          cx="925"
          cy="565"
          rx="31"
          ry="6"
          fill="#654a37"
          opacity="0.19"
          filter={paint("soft-shadow")}
        />
        <path
          d="M940 521C963 513 966 548 944 550"
          fill="none"
          stroke="#bd947b"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M941 521C960 516 962 545 945 547"
          fill="none"
          stroke="#f0d3b8"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M899 517L902 552Q903 565 922 565Q941 565 944 552L947 517Z"
          fill={paint("ceramic")}
          stroke="#ba927a"
          strokeWidth="0.8"
        />
        <path
          d="M904 525L906 547Q907 555 911 556"
          fill="none"
          stroke="#fff0d9"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.7"
        />
        <ellipse
          cx="923"
          cy="517"
          rx="24"
          ry="9"
          fill="#f6dfc8"
          stroke="#d3b194"
          strokeWidth="0.8"
        />
        <ellipse cx="923" cy="517.6" rx="20" ry="6.3" fill={paint("coffee")} />
        <path
          d="M907 516Q917 512 930 514"
          fill="none"
          stroke="#be8c5f"
          strokeWidth="1"
          opacity="0.75"
        />
        <path
          d="M934 519Q929 522 922 521"
          fill="none"
          stroke="#c99e6f"
          strokeWidth="0.8"
          opacity="0.6"
        />
        <ellipse
          cx="910"
          cy="517"
          rx="1"
          ry="0.6"
          fill="#d2a16d"
          opacity="0.8"
        />
        <path
          d="M907 558Q920 564 936 558"
          fill="none"
          stroke="#a97960"
          strokeWidth="0.8"
          opacity="0.45"
        />
        <path
          d="M917 503C908 494 922 490 917 480M929 506C938 497 924 492 930 482"
          fill="none"
          stroke="#fff1d8"
          strokeWidth="1.7"
          strokeLinecap="round"
          opacity="0.5"
        />
        <path
          d="M924 499C920 493 925 488 923 484"
          fill="none"
          stroke="#fff1d8"
          strokeWidth="0.8"
          strokeLinecap="round"
          opacity="0.32"
        />
        {spills.coffee === "spilling" && (
          <g className="spill-splash" aria-hidden="true">
            <path
              d="M899 559Q910 551 920 559Q929 567 940 558"
              fill="none"
              stroke="#76503a"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="903" cy="551" r="2.2" fill="#755039" />
            <circle cx="930" cy="550" r="1.6" fill="#80583b" />
            <circle cx="943" cy="556" r="1.3" fill="#70503a" />
          </g>
        )}
        <rect
          className="object-focus"
          x="893"
          y="477"
          width="75"
          height="94"
          rx="17"
          fill="none"
          stroke="#fff1cc"
          strokeWidth="2"
        />
      </g>

      <g
        {...interactive(
          "glass",
          spills.glass === "ready"
            ? "Tip over the water glass"
            : "Water glass; spill cleared"
        )}
      >
        <title>A clear little tumbler, half full of cool water</title>
        <ellipse
          cx="990"
          cy="572"
          rx="21"
          ry="4.8"
          fill="#666348"
          opacity="0.13"
          filter={paint("soft-shadow")}
        />
        <ellipse
          cx="990"
          cy="571"
          rx="13"
          ry="3.5"
          fill="#b9d7cd"
          opacity="0.2"
        />
        <path
          d="M975 527L979 566Q980 572 990 572Q1001 572 1002 566L1005 527Z"
          fill={paint("glass")}
          stroke="#d1dfcf"
          strokeWidth="0.8"
        />
        <path
          d="M977 543L979.5 566Q990 573 1001.5 566L1003 543Z"
          fill={paint("water")}
        />
        <ellipse
          cx="990"
          cy="543"
          rx="13"
          ry="4.1"
          fill="#c1dfd7"
          fillOpacity="0.36"
          stroke="#dfede0"
          strokeWidth="0.65"
        />
        <ellipse
          cx="990"
          cy="527"
          rx="15"
          ry="4.7"
          fill="#eff6e4"
          fillOpacity="0.12"
          stroke="#ebf0de"
          strokeWidth="1.1"
        />
        <path
          d="M978 528L981 563M1001 531L999 561"
          stroke="#fffbea"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.72"
        />
        <path
          d="M981 567Q990 571 999 566"
          fill="none"
          stroke="#edf5e5"
          strokeWidth="1.2"
          opacity="0.8"
        />
        <path
          d="M982 525Q990 523 998 526"
          fill="none"
          stroke="#fffced"
          strokeWidth="0.8"
        />
        {spills.glass === "spilling" && (
          <g className="spill-splash" aria-hidden="true">
            <path
              d="M974 568Q983 562 991 569Q998 574 1007 567"
              fill="none"
              stroke="#b4d5d0"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <circle cx="980" cy="558" r="1.9" fill="#c5e4df" />
            <circle cx="1001" cy="557" r="1.5" fill="#c5e4df" />
            <circle cx="1008" cy="565" r="1.2" fill="#a7ceca" />
          </g>
        )}
        <rect
          className="object-focus"
          x="969"
          y="516"
          width="42"
          height="63"
          rx="10"
          fill="none"
          stroke="#fff1cc"
          strokeWidth="2"
        />
      </g>

      <g
        {...interactive(
          "laptop",
          laptopOpen
            ? "Open the laptop picture controls"
            : "Open the silver HP laptop"
        )}
      >
        <title>
          {laptopOpen
            ? "An open silver HP laptop showing a separate personal picture"
            : "A slim, closed silver HP laptop with a blue inset logo and finely machined edges"}
        </title>
        <path
          d="M433 581L663 581L691 598L453 606Z"
          fill="#594b3b"
          opacity="0.24"
          filter={paint("soft-shadow")}
        />
        {laptopOpen && (
          <g className="laptop-display" aria-hidden="true">
            <path
              d="M448 576L468 450Q469 445 475 445H622Q628 445 629 450L657 576Z"
              fill={paint("silver-edge")}
              stroke="#899c9c"
              strokeWidth="1"
            />
            <path d="M459 568L477 453H621L645 568Z" fill="#10191d" />
            <rect
              x="459"
              y="453"
              width="186"
              height="115"
              fill={paint("screen")}
              clipPath={paint("laptop-screen-clip")}
            />
            {laptopImage ? (
              <image
                key={laptopImage}
                className="laptop-screen-image"
                href={laptopImage}
                x="459"
                y="453"
                width="186"
                height="115"
                preserveAspectRatio="xMidYMid slice"
                clipPath={paint("laptop-screen-clip")}
              />
            ) : (
              <g clipPath={paint("laptop-screen-clip")}>
                <text
                  x="552"
                  y="501"
                  textAnchor="middle"
                  fontFamily="Cormorant Garamond, serif"
                  fontSize="12"
                  fill="#d9d5c8"
                >
                  your little screen
                </text>
                <text
                  x="552"
                  y="516"
                  textAnchor="middle"
                  fontFamily="DM Sans, sans-serif"
                  fontSize="5.5"
                  letterSpacing=".6"
                  fill="#a6b6b3"
                >
                  YOUR PICTURES HERE
                </text>
              </g>
            )}
            <path
              d="M480 456L477 471M628 460L637 501"
              stroke="#fffdf2"
              strokeWidth="1.2"
              opacity="0.28"
            />
          </g>
        )}
        <path
          d="M430 575L649 573L681 594L680 599Q679 602 674 602L456 603Q451 603 447 600L431 582Z"
          fill={paint("silver-edge")}
          stroke="#899c9c"
          strokeWidth="0.9"
        />
        <path d="M433 575L647 575L678 594L455 598Z" fill="#dae0da" />
        {!laptopOpen && (
          <>
            <path
              d="M431 572L449 536Q451 532 457 532L654 532Q658 532 660 536L680 588Q682 594 674 595L456 597Q451 597 448 594L432 578Q430 576 431 572Z"
              fill={paint("silver")}
              stroke="#a9b5af"
              strokeWidth="1"
            />
            <path
              d="M434 573L451 538Q452 535 458 535L652 535Q656 535 658 539"
              fill="none"
              stroke="#fffdf2"
              strokeWidth="1.3"
              opacity="0.85"
            />
            <path
              d="M450 592Q453 595 460 594L674 592"
              fill="none"
              stroke="#f8f7eb"
              strokeWidth="1.1"
              opacity="0.85"
            />
            <path
              d="M455 533L652 533"
              stroke="#7e9292"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path d="M465 533L642 533" stroke="#d7dfd7" strokeWidth="0.75" />
            <path d="M456 598L675 596" stroke="#6e8588" strokeWidth="0.75" />
            <path
              d="M547 599L578 598.7"
              stroke="#667d81"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            <path
              d="M438 584L444 591"
              stroke="#5c7278"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path d="M443 586L449 593" stroke="#e2e9de" strokeWidth="0.7" />
            <circle cx="665" cy="599" r="0.8" fill="#c3dda9" />
            <g transform="translate(555 563) skewX(8) scale(1 .57)">
              <circle r="15.8" fill="#e7eeea" opacity="0.6" />
              <circle
                r="13.6"
                fill="#387aa3"
                stroke="#23658e"
                strokeWidth="0.6"
              />
              <circle
                r="12.3"
                fill="none"
                stroke="#85b1c5"
                strokeWidth="0.65"
              />
              <g
                transform="skewX(-15)"
                fill="none"
                stroke="#f5f6e9"
                strokeWidth="2"
                strokeLinecap="square"
                strokeLinejoin="round"
              >
                <path d="M-7-9V7M-7-1H-2V7M2 12V-6H7V4H2" />
              </g>
            </g>
            <path
              d="M472 542L514 541"
              stroke="#fffff4"
              strokeWidth="0.8"
              opacity="0.4"
            />
          </>
        )}
        {laptopOpen && (
          <g className="laptop-keyboard" aria-hidden="true">
            <g fill="#aeb9b2" opacity="0.8">
              {Array.from({ length: 4 }, (_, row) =>
                Array.from({ length: 11 }, (_, column) => (
                  <rect
                    key={`key-${row}-${column}`}
                    x={468 + column * 15 + row * 1.7}
                    y={578 + row * 3.2}
                    width="9"
                    height="1.9"
                    rx="0.5"
                  />
                ))
              )}
            </g>
            <path
              d="M523 592L586 591L591 597L521 598Z"
              fill="#c4cbc3"
              stroke="#8c9b98"
              strokeWidth="0.55"
            />
          </g>
        )}
        <rect
          className="object-focus"
          x="423"
          y="525"
          width="265"
          height="85"
          rx="13"
          fill="none"
          stroke="#fff1cc"
          strokeWidth="2"
        />
      </g>

      {!laptopOpen && (
        <g className="laptop-callout" aria-hidden="true">
          <path
            d="M650 526Q657 531 664 542M664 542L658 538M664 542L665 535"
            fill="none"
            stroke="#f0d7ad"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="635"
            y="501"
            width="71"
            height="26"
            rx="9"
            fill="#342b30"
            fillOpacity="0.94"
            stroke="#e8c49c"
            strokeWidth="1.15"
          />
          <text
            x="670.5"
            y="519"
            textAnchor="middle"
            fontFamily="Caveat, cursive"
            fontSize="15"
            fontWeight="600"
            fill="#f0d7ad"
            stroke="#342b30"
            strokeWidth="2.5"
            paintOrder="stroke"
          >
            click me!
          </text>
        </g>
      )}

      <g
        {...interactive(
          "knife",
          knifeOpen
            ? "Fold the black switchblade shut"
            : "Flip open the black switchblade"
        )}
      >
        <title>
          A detailed black tactical folding knife that opens and closes when
          tapped
        </title>
        <ellipse
          cx="764"
          cy="612"
          rx="50"
          ry="4"
          fill="#44352f"
          opacity="0.2"
          filter={paint("soft-shadow")}
        />
        <g transform="translate(728 596)">
          <path
            d="M13 1L68 2Q74 3 75 8L74 12Q73 16 67 16L18 17Q11 17 9 12L8 8Q8 4 13 1Z"
            fill="#131518"
            stroke="#45494d"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <path
            d="M17 3L65 4Q70 5 70 8L69 12Q68 14 64 14L19 15Q14 14 13 10L13 7Q13 4 17 3Z"
            fill="#24272b"
            stroke="#34383c"
            strokeWidth="0.65"
          />
          <path
            d="M27 5Q42 4 60 6M28 7Q43 6 60 8M28 9Q42 8 59 10M27 11Q42 10 57 12"
            fill="none"
            stroke="#141619"
            strokeWidth="0.75"
            strokeLinecap="round"
          />
          <path
            d="M65 5Q51 6 43 6Q37 6 36 9L39 12"
            fill="none"
            stroke="#73777a"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <circle cx="20" cy="9" r="3" fill="#595e62" stroke="#111316" />
          <circle cx="20" cy="9" r="1" fill="#c3c5c2" />
          <circle cx="34" cy="6.5" r="1.45" fill="#777b7d" stroke="#111316" />
          <circle cx="46" cy="12" r="1.45" fill="#777b7d" stroke="#111316" />
          <circle cx="58" cy="6.5" r="1.45" fill="#777b7d" stroke="#111316" />
          <circle
            cx="69"
            cy="9"
            r="2.3"
            fill="#101214"
            stroke="#707477"
            strokeWidth="0.8"
          />
          <circle cx="69" cy="9" r="0.75" fill="#9b9d9b" />
          <g transform="translate(20 9)" aria-hidden="true">
            <g className={`switchblade-blade ${knifeOpen ? "is-open" : ""}`}>
              <path
                d="M0 -3Q17 -4.5 34 -3L43 0L35 2.5Q17 4 0 3Z"
                fill="#4b5054"
                stroke="#15181b"
                strokeWidth="0.9"
                strokeLinejoin="round"
              />
              <path
                d="M3 -1.8Q20 -2.7 38 -0.6"
                fill="none"
                stroke="#a7aaa8"
                strokeWidth="0.7"
                strokeLinecap="round"
              />
              <path
                d="M3 1.6L7 2.4M5 0.8L9 1.8"
                fill="none"
                stroke="#85898b"
                strokeWidth="0.65"
                strokeLinecap="round"
              />
            </g>
          </g>
        </g>
        <rect
          className="object-focus"
          x="694"
          y="566"
          width="119"
          height="59"
          rx="11"
          fill="none"
          stroke="#fff1cc"
          strokeWidth="2"
        />
      </g>

      <g {...interactive("paper", "Give the sketchbook paper a little wiggle")}>
        <title>
          A pocket sketchbook, a loose drawing, and a sharpened ochre pencil
        </title>
        <ellipse
          cx="238"
          cy="611"
          rx="54"
          ry="7"
          fill="#594533"
          opacity="0.18"
          filter={paint("soft-shadow")}
        />
        <path
          d="M198 577L259 572L278 598L210 608Z"
          fill="#f3e7ca"
          stroke="#d2c3a4"
          strokeWidth="0.6"
        />
        <path
          d="M202 580L258 576L269 595L213 603Z"
          fill="none"
          stroke="#dfd0b4"
          strokeWidth="0.5"
        />
        <path
          d="M190 585L267 579L278 602L199 612L190 592Z"
          fill="#8e7360"
          stroke="#735c4b"
          strokeWidth="0.7"
        />
        <path
          d="M192 581L268 576L277 600L199 608L192 587Z"
          fill={paint("paper")}
          stroke="#c4b18e"
          strokeWidth="0.8"
        />
        <path
          d="M199 605L275 598M199 603L274 596"
          stroke="#c9ba9e"
          strokeWidth="0.55"
        />
        <path d="M194 583L201 601" stroke="#ae9b7f" strokeWidth="0.8" />
        <g fill="none" stroke="#817365" strokeWidth="0.85">
          <path d="M194 584C187 580 189 588 196 588M196 589C189 585 191 593 198 593M198 594C191 590 193 598 200 598" />
        </g>
        <g fill="none" stroke="#9e9b82" strokeWidth="0.7" opacity="0.8">
          <path d="M223 598Q219 586 228 584Q237 582 241 593M217 598L249 595M228 594Q231 587 237 590M215 587L222 586M248 584L260 583M250 587L263 586" />
          <path d="M226 590Q223 585 218 585Q218 591 226 590ZM230 589Q230 582 235 580Q239 586 230 589Z" />
        </g>
        <g
          {...interactive(
            "pencil",
            "Give the sketchbook pencil a little wiggle"
          )}
        >
          <g transform="rotate(-11 245 581)">
            <path
              d="M214 579H267L276 581L267 583H214Z"
              fill="#bc8c50"
              stroke="#967041"
              strokeWidth="0.6"
            />
            <path d="M215 579.5H266V581.2H215Z" fill="#e4bb76" />
            <path d="M267 579L276 581L267 583Z" fill="#edcda0" />
            <path d="M273 580.3L276 581L273 581.7Z" fill="#565448" />
            <path d="M214 579H219V583H214Q212 581 214 579Z" fill="#c58d85" />
            <path
              d="M219 579V583M221 579V583"
              stroke="#b9b2a0"
              strokeWidth="1.3"
            />
          </g>
        </g>
        <rect
          className="object-focus"
          x="183"
          y="565"
          width="102"
          height="54"
          rx="10"
          fill="none"
          stroke="#fff1cc"
          strokeWidth="2"
        />
      </g>

      <g
        {...interactive(
          "phone",
          "Play Whatever She Wants by Bryson Tiller on the phone"
        )}
      >
        <title>
          A phone showing Whatever She Wants by Bryson Tiller, with white wired
          earbuds
        </title>
        {/* The loosely draped cable is drawn before the phone and earbuds. */}
        <path
          d="M351 626C357 638 377 637 380 624C383 612 369 604 376 596C385 587 394 601 391 611C386 630 412 635 423 616"
          fill="none"
          stroke="#695e4c"
          strokeWidth="3.4"
          strokeLinecap="round"
          opacity="0.13"
          transform="translate(0 1.3)"
        />
        <path
          d="M351 626C357 638 377 637 380 624C383 612 369 604 376 596C385 587 394 601 391 611C386 630 412 635 423 616"
          fill="none"
          stroke="#f4edda"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M392 612C397 598 414 593 418 601"
          fill="none"
          stroke="#f4edda"
          strokeWidth="1.55"
          strokeLinecap="round"
        />
        <g transform="rotate(-12 343.5 596)">
          <rect
            x="321"
            y="561"
            width="49"
            height="74"
            rx="7"
            fill="#544738"
            opacity="0.23"
            filter={paint("soft-shadow")}
            transform="translate(1 2)"
          />
          <rect
            x="319"
            y="559"
            width="49"
            height="74"
            rx="6.7"
            fill={paint("phone-edge")}
            stroke="#4e4a48"
            strokeWidth="0.8"
          />
          <rect
            x="320.8"
            y="560.7"
            width="45.4"
            height="70.3"
            rx="5.2"
            fill="#242b2c"
          />
          <rect
            x="323"
            y="564"
            width="41"
            height="63.5"
            rx="3.2"
            fill={paint("screen")}
          />
          <path
            d="M337 562.2H350"
            stroke="#111d20"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="353" cy="562.2" r="0.8" fill="#53646c" />
          <text
            x="326"
            y="569"
            fontFamily="Arial, sans-serif"
            fontSize="2.9"
            fill="#e5eadc"
          >
            9:41
          </text>
          <path
            d="M356 566.7V568.5M358 566V568.5M360 565.6V568.5"
            stroke="#e5eadc"
            strokeWidth="0.65"
          />
          <circle cx="329" cy="574" r="2.2" fill="#75ac77" />
          <path
            d="M327.6 573.3Q329 572.8 330.5 573.6M327.8 574.2Q329.1 573.8 330.2 574.5M328.1 575Q329 574.7 329.9 575.2"
            stroke="#263b2e"
            strokeWidth="0.45"
            fill="none"
          />
          <text
            x="333"
            y="575"
            fontFamily="Arial, sans-serif"
            fontSize="3.1"
            fontWeight="600"
            fill="#e2e8da"
          >
            Spotify
          </text>
          <rect x="333" y="579" width="21" height="20" rx="1" fill="#a3917d" />
          <path d="M333 594L342 581L354 587V599H333Z" fill="#646d63" />
          <path d="M333 599L344 587L354 594V599Z" fill="#3c514d" />
          <circle cx="348" cy="584" r="2.3" fill="#d7b990" opacity="0.7" />
          <text
            x="343.5"
            y="604.1"
            textAnchor="middle"
            fontFamily="Arial, sans-serif"
            fontSize="3.55"
            fontWeight="600"
            fill="#f8f5e6"
          >
            Whatever She Wants
          </text>
          <text
            x="343.5"
            y="609"
            textAnchor="middle"
            fontFamily="Arial, sans-serif"
            fontSize="3.1"
            fill="#b8c6b5"
          >
            Bryson Tiller
          </text>
          <path
            d="M328 613H359"
            stroke="#68786a"
            strokeWidth="0.7"
            strokeLinecap="round"
          />
          <path
            d="M328 613H339"
            stroke="#d8e3cf"
            strokeWidth="0.7"
            strokeLinecap="round"
          />
          <circle cx="339" cy="613" r="1" fill="#e4ebd7" />
          <circle cx="344" cy="620" r="4.2" fill="#74bb7b" />
          {playing ? (
            <path
              d="M342.7 618.2V621.8M345 618.2V621.8"
              stroke="#173b2b"
              strokeWidth="1.2"
            />
          ) : (
            <path d="M343 617.9L346.2 620L343 622.1Z" fill="#173b2b" />
          )}
          <path
            d="M333 619L330 620L333 621ZM355 619L358 620L355 621Z"
            fill="#d7dfcf"
          />
          <path
            d="M337 629.2H350"
            stroke="#c0c7bb"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
          <path
            d="M321 568V583"
            stroke="#ece3d1"
            strokeWidth="0.6"
            opacity="0.55"
          />
          <path
            d="M340 632.5V635H345V632.5"
            fill="#ddd7c6"
            stroke="#b7b3a6"
            strokeWidth="0.6"
          />
        </g>
        <g transform="rotate(23 423 611)">
          <rect
            x="420.5"
            y="609"
            width="4.2"
            height="9"
            rx="2"
            fill="#e8e5d5"
            stroke="#c7c9b9"
            strokeWidth="0.6"
          />
          <ellipse
            cx="421.8"
            cy="606.5"
            rx="5.3"
            ry="4.1"
            fill="#f9f4e3"
            stroke="#c7c9b9"
            strokeWidth="0.65"
          />
          <ellipse cx="419.5" cy="606.5" rx="1.3" ry="2" fill="#87938a" />
          <path
            d="M422 603.5Q425 604 425.5 606"
            fill="none"
            stroke="#fffced"
            strokeWidth="0.8"
          />
        </g>
        <g transform="rotate(-29 418 599)">
          <rect
            x="416.7"
            y="599"
            width="3.9"
            height="8"
            rx="1.9"
            fill="#e8e5d5"
            stroke="#c7c9b9"
            strokeWidth="0.6"
          />
          <ellipse
            cx="418.5"
            cy="597"
            rx="5.2"
            ry="3.9"
            fill="#f9f4e3"
            stroke="#c7c9b9"
            strokeWidth="0.65"
          />
          <ellipse cx="420.7" cy="597" rx="1.2" ry="1.9" fill="#87938a" />
        </g>
        <rect
          className="object-focus"
          x="306"
          y="548"
          width="128"
          height="93"
          rx="15"
          fill="none"
          stroke="#fff1cc"
          strokeWidth="2"
        />
      </g>

      <g {...interactive("mp3", "Open the blue MP3 player music controls")}>
        <title>
          A tiny blue music player: KISS ME, with a silver circular control
        </title>
        <ellipse
          cx="901"
          cy="621"
          rx="33"
          ry="5"
          fill="#554c3d"
          opacity="0.22"
          filter={paint("soft-shadow")}
        />
        <g transform="rotate(4 898 603)">
          <rect
            x="870"
            y="587"
            width="57"
            height="36"
            rx="5"
            fill="#345f71"
            stroke="#335b6c"
            strokeWidth="0.7"
          />
          <rect
            x="870"
            y="585"
            width="57"
            height="34"
            rx="4.5"
            fill={paint("mp3")}
            stroke="#4b8094"
            strokeWidth="0.75"
          />
          <path
            d="M875 587H921"
            stroke="#bfdfdf"
            strokeWidth="0.8"
            strokeLinecap="round"
            opacity="0.7"
          />
          <rect
            x="875"
            y="591"
            width="27"
            height="19"
            rx="1.8"
            fill="#41616a"
            stroke="#99c1c9"
            strokeWidth="0.65"
          />
          <rect
            x="877"
            y="593"
            width="23"
            height="15"
            rx="0.7"
            fill="#c4d6c5"
          />
          <text
            x="888.5"
            y="599.8"
            textAnchor="middle"
            fontFamily="'Courier New', monospace"
            fontSize="4.5"
            fontWeight="700"
            letterSpacing="0.1"
            fill="#3f615d"
          >
            KISS ME
          </text>
          <text
            x="879"
            y="605.7"
            fontFamily="'Courier New', monospace"
            fontSize="3"
            fill="#54746a"
          >
            {playing ? "YOUR AUDIO" : "TAP TO PLAY"}
          </text>
          <circle
            cx="914"
            cy="601"
            r="8.2"
            fill="#d4e1d9"
            stroke="#476f7e"
            strokeWidth="0.8"
          />
          <circle
            cx="914"
            cy="601"
            r="4"
            fill="#8baeb2"
            stroke="#70979e"
            strokeWidth="0.5"
          />
          {playing ? (
            <path
              d="M912.9 599.4V602.6M915 599.4V602.6"
              stroke="#355e69"
              strokeWidth="0.85"
            />
          ) : (
            <path d="M913 599L916 601L913 603Z" fill="#355e69" />
          )}
          <path
            d="M913 594.8H915M913 607.2H915M907.8 600V602M920.2 600V602"
            stroke="#759698"
            strokeWidth="0.7"
            strokeLinecap="round"
          />
          <circle cx="878" cy="615" r="0.75" fill="#c3e1c8" />
          <path
            d="M882 615H890"
            stroke="#bad5d2"
            strokeWidth="0.65"
            strokeLinecap="round"
          />
          <path d="M927 596H929V605H927" fill="#527c8b" />
        </g>
        <rect
          className="object-focus"
          x="863"
          y="579"
          width="72"
          height="50"
          rx="12"
          fill="none"
          stroke="#fff1cc"
          strokeWidth="2"
        />
      </g>
    </g>
  );
}
