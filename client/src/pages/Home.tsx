import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import {
  Camera,
  Heart,
  Volume2,
  VolumeX,
  Music2,
  ArrowUpRight,
  Check,
  Upload,
  Play,
  Pause,
  Expand,
  MoveHorizontal,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import StudioScene from "@/components/StudioScene";
import PhotoEditor from "@/components/PhotoEditor";
import LoveLetter from "@/components/LoveLetter";
import StudioDialog from "@/components/StudioDialog";
import {
  daysTogether,
  nextAnswer,
  resizePhoto,
  type AnswerState,
  type PhotoId,
  type PhotoOverrides,
} from "@/lib/studio";
import { loadAudio, saveAudio } from "@/lib/audioStorage";

const PHOTO_KEY = "hafsa-studio-photos-v1";
type FloatingHeart = {
  id: number;
  x: number;
  y: number;
  color: string;
  delay: number;
  size: number;
};
const spotify = (song: string) =>
  window.open(
    `https://open.spotify.com/search/${encodeURIComponent(song)}`,
    "_blank",
    "noopener,noreferrer"
  );
function initialPhotos(): PhotoOverrides {
  try {
    const value = JSON.parse(localStorage.getItem(PHOTO_KEY) || "{}");
    return value && typeof value === "object" && !Array.isArray(value)
      ? value
      : {};
  } catch {
    return {};
  }
}
export default function Home() {
  const [photos, setPhotos] = useState<PhotoOverrides>(initialPhotos);
  const [editing, setEditing] = useState(
    () => window.location.hash === "#edit"
  );
  const [letter, setLetter] = useState(false);
  const [opening, setOpening] = useState(false);
  const [answer, setAnswer] = useState<AnswerState>("unanswered");
  const [days, setDays] = useState(daysTogether);
  const [muted, setMuted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [musicOpen, setMusicOpen] = useState(false);
  const [audioFile, setAudioFile] = useState<File>();
  const [noteOpen, setNoteOpen] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const [busy, setBusy] = useState(false);
  const [fit, setFit] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const audioInput = useRef<HTMLInputElement>(null);
  const target = useRef<PhotoId>("photo1");
  const photoBusy = useRef(false);
  const currentPhotos = useRef(photos);
  const audio = useRef<HTMLAudioElement | null>(null);
  const audioContext = useRef<AudioContext | null>(null);
  const heartId = useRef(0);
  const sceneScroll = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };
  useEffect(() => {
    const timer = setInterval(() => setDays(daysTogether()), 30000);
    return () => {
      clearInterval(timer);
      timers.current.forEach(clearTimeout);
      audioContext.current?.close();
    };
  }, []);
  useEffect(() => {
    let active = true;
    loadAudio()
      .then(file => {
        if (active && file) setAudioFile(file);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!audioFile) return;
    const url = URL.createObjectURL(audioFile);
    const player = new Audio(url);
    player.loop = true;
    player.volume = 0.55;
    player.muted = muted;
    audio.current = player;
    player.onplay = () => setPlaying(true);
    player.onpause = () => setPlaying(false);
    return () => {
      player.pause();
      URL.revokeObjectURL(url);
      audio.current = null;
    };
  }, [audioFile]);
  useEffect(() => {
    if (audio.current) audio.current.muted = muted;
  }, [muted]);
  useEffect(() => {
    if (sceneScroll.current && window.innerWidth < 700 && !fit)
      sceneScroll.current.scrollLeft =
        (sceneScroll.current.scrollWidth - sceneScroll.current.clientWidth) / 2;
  }, [fit, editing]);
  const ding = useCallback(() => {
    if (muted) return;
    try {
      const ctx = audioContext.current ?? new AudioContext();
      audioContext.current = ctx;
      void ctx.resume();
      [880, 1320].forEach((frequency, i) => {
        const o = ctx.createOscillator(),
          g = ctx.createGain();
        o.type = "sine";
        o.frequency.value = frequency;
        g.gain.setValueAtTime(0, ctx.currentTime);
        g.gain.linearRampToValueAtTime(
          0.055,
          ctx.currentTime + 0.015 + i * 0.08
        );
        g.gain.exponentialRampToValueAtTime(
          0.001,
          ctx.currentTime + 0.9 + i * 0.08
        );
        o.connect(g);
        g.connect(ctx.destination);
        o.start(ctx.currentTime + i * 0.08);
        o.stop(ctx.currentTime + 1.1 + i * 0.08);
      });
    } catch {
      /* Sound is optional on restricted browsers. */
    }
  }, [muted]);
  const startAudio = () => {
    if (audio.current && !playing)
      void audio.current
        .play()
        .catch(() => toast("Tap play in the music panel to start your audio."));
  };
  const openLetter = () => {
    if (editing || opening) return;
    ding();
    startAudio();
    setOpening(true);
    later(() => setLetter(true), 420);
    later(() => setOpening(false), 900);
  };
  const floatHearts = (
    count: number,
    colors: string[],
    x?: number,
    y?: number
  ) => {
    const fresh = Array.from({ length: count }, () => ({
      id: heartId.current++,
      x:
        x === undefined
          ? Math.random() * window.innerWidth
          : x + (Math.random() - 0.5) * 60,
      y: y === undefined ? window.innerHeight + 30 : y,
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: Math.random() * (count > 5 ? 1.3 : 0.25),
      size: 14 + Math.random() * 27,
    }));
    setHearts(h => [...h, ...fresh]);
    later(
      () => setHearts(h => h.filter(i => !fresh.some(f => f.id === i.id))),
      6500
    );
  };
  const handleAnswer = (choice: "yes" | "alternate") => {
    const next = nextAnswer(answer, choice);
    setAnswer(next);
    if (next === "try-again") {
      floatHearts(32, ["#fffaf3", "#ffffff"]);
      return;
    }
    floatHearts(75, ["#7399b1", "#567d9a", "#8e6249", "#b68c6d"]);
    setCelebrating(true);
    ding();
    later(() => {
      setLetter(false);
    }, 1100);
    later(() => setCelebrating(false), 5200);
  };
  const handleObject = (id: string, e: MouseEvent<SVGGElement>) => {
    if (editing) return;
    if (answer !== "accepted") {
      toast("A little letter is waiting for you first.", {
        id: "open-first",
        icon: <Heart size={15} />,
      });
      return;
    }
    floatHearts(
      3,
      ["#a06f73", "#8ba7bb", "#9b7960"],
      e.clientX || window.innerWidth / 2,
      e.clientY || window.innerHeight * 0.65
    );
    if (id === "celsius") setNoteOpen(true);
    if (id === "phone") spotify("Whatever She Wants Bryson Tiller");
    if (id === "mp3") {
      ding();
      setMusicOpen(true);
    }
    if (id === "lamp") toast("A little light, just for you.", { id: "lamp" });
  };
  const choosePhoto = (id: PhotoId) => {
    if (photoBusy.current) return;
    target.current = id;
    fileInput.current?.click();
  };
  const persistPhotos = (next: PhotoOverrides): boolean => {
    try {
      localStorage.setItem(PHOTO_KEY, JSON.stringify(next));
      currentPhotos.current = next;
      setPhotos(next);
      return true;
    } catch {
      toast.error(
        "This browser could not save the photo. Storage may be full or blocked."
      );
      return false;
    }
  };
  const replacePhoto = async (file?: File) => {
    if (!file || photoBusy.current) return;
    const slot = target.current;
    photoBusy.current = true;
    setBusy(true);
    try {
      const data = await resizePhoto(file);
      if (persistPhotos({ ...currentPhotos.current, [slot]: data }))
        toast.success("A new little memory. Saved in this browser.");
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "Could not open this photo."
      );
    } finally {
      photoBusy.current = false;
      setBusy(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };
  const uploadAudio = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("audio/")) {
      toast.error("Please choose an audio file.");
      return;
    }
    if (file.size > 30 * 1024 * 1024) {
      toast.error("Please choose audio smaller than 30 MB.");
      return;
    }
    try {
      await saveAudio(file);
      setAudioFile(file);
      toast.success("Your soundtrack is saved here. Tap play to listen.");
    } catch {
      toast.error("Your browser could not save this audio file.");
    } finally {
      if (audioInput.current) audioInput.current.value = "";
    }
  };
  return (
    <div className={`world-page ${editing ? "editing-world" : ""}`}>
      <header className="site-header">
        <a className="wordmark" href="/" aria-label="For Hafsa home">
          <span className="brand-mark">
            <Heart size={23} strokeWidth={1.5} />
            <span />
          </span>
          <span>
            for hafsa<span className="wordmark-dot">.</span>
          </span>
        </a>
        <div className="header-center">A SMALL PLACE. A VERY BIG FEELING.</div>
        <div className="header-actions">
          <button
            className="icon-button sound-toggle"
            onClick={() => setMuted(m => !m)}
            aria-label={muted ? "Unmute sounds" : "Mute sounds"}
            title={muted ? "Unmute sounds" : "Mute sounds"}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <span className="header-divider" />
          <button
            className={`customize-button ${editing ? "active" : ""}`}
            onClick={() => setEditing(!editing)}
          >
            <Camera size={15} />
            <span>{editing ? "Editing photos" : "Customize photos"}</span>
          </button>
        </div>
      </header>
      <main className="world-main">
        <section className="intro">
          <div className="eyebrow">
            <span className="tiny-spark">✦</span> SOMETHING I MADE, JUST FOR YOU
          </div>
          <h1>
            A little world,
            <br className="mobile-break" /> <em>just for you, Hafsa.</em>
          </h1>
          <p>Some things are better in a letter. This is one of them.</p>
        </section>
        <section className="room-wrap" aria-label="Our little studio">
          <div className="room-topline">
            <span>
              <span className="room-dot" /> OUR LITTLE STUDIO
            </span>
            <span className="room-location">
              STONE MOUNTAIN, GEORGIA <span className="location-star">✧</span>
            </span>
          </div>
          {editing && (
            <div className="edit-room-hint">
              <Camera size={13} /> Tap a picture to make it yours
            </div>
          )}
          <div
            className={`scene-scroll ${fit ? "fit-room" : ""}`}
            ref={sceneScroll}
          >
            <div className="scene-canvas">
              <StudioScene
                photos={photos}
                editing={editing}
                accepted={answer === "accepted"}
                playing={playing}
                opening={opening}
                onEdit={choosePhoto}
                onOpen={openLetter}
                onInteract={handleObject}
              />
            </div>
          </div>
          <div className="room-bottomline">
            <span className="interaction-hint">
              {editing ? (
                <>
                  <Camera size={13} /> Little memories, made personal.
                </>
              ) : answer === "accepted" ? (
                <>
                  <Heart size={13} /> Our little world is yours to explore. Tap
                  anything.
                </>
              ) : (
                <>
                  <Heart size={13} /> Click the heart-sealed envelope. It’s got
                  your name on it.
                </>
              )}
            </span>
            <button
              className="fit-button"
              onClick={() => setFit(!fit)}
              aria-label={fit ? "Explore larger room" : "Fit entire room"}
            >
              <Expand size={14} />
              <span>{fit ? "Explore room" : "Fit room"}</span>
            </button>
            <span className="desktop-room-note">
              made with a little courage & a lot of heart
            </span>
          </div>
        </section>
        <div className="below-room">
          <div className="day-counter">
            <span className="day-number">{days}</span>
            <div>
              <span>days since you wandered into my life.</span>
              <span className="day-caption">
                AND SOMEHOW, YOU KEEP MAKING IT SWEETER.
              </span>
            </div>
          </div>
          <button
            className="soundtrack-button"
            onClick={() => {
              ding();
              setMusicOpen(true);
            }}
          >
            <span className={`music-disc ${playing ? "spinning" : ""}`}>
              <Music2 size={15} />
            </span>
            <span>
              <strong>A soundtrack for us</strong>
              <small>
                {playing
                  ? "Your audio is playing"
                  : "Kiss Me · a little blue MP3"}
              </small>
            </span>
            <ArrowUpRight size={16} />
          </button>
        </div>
        <footer className="site-footer">
          <span>yours, in every universe.</span>
          <span className="footer-heart">
            <span /> <Heart size={12} /> <span />
          </span>
          <span>OCTOBER 6, 2026 — ALWAYS</span>
        </footer>
      </main>
      {editing && (
        <PhotoEditor
          photos={photos}
          onChoose={choosePhoto}
          onReset={id => {
            if (photoBusy.current) return;
            const next = { ...currentPhotos.current };
            delete next[id];
            persistPhotos(next);
          }}
          onResetAll={() => {
            if (!photoBusy.current) persistPhotos({});
          }}
          onClose={() => {
            setEditing(false);
            if (window.location.hash === "#edit")
              history.replaceState(
                null,
                "",
                window.location.pathname + window.location.search
              );
          }}
          busy={busy}
        />
      )}
      <input
        ref={fileInput}
        className="visually-hidden"
        aria-label="Upload a photo"
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        onChange={e => void replacePhoto(e.target.files?.[0])}
      />
      <input
        ref={audioInput}
        className="visually-hidden"
        aria-label="Upload a soundtrack"
        type="file"
        accept="audio/*"
        onChange={e => void uploadAudio(e.target.files?.[0])}
      />
      {letter && (
        <LoveLetter
          days={days}
          answer={answer}
          onClose={() => setLetter(false)}
          onAnswer={handleAnswer}
        />
      )}
      {noteOpen && (
        <StudioDialog
          title="A little note for Hafsa"
          onClose={() => setNoteOpen(false)}
          className="note-modal"
        >
          <div className="sweet-note">
            <span className="note-tape" />
            <Heart size={30} strokeWidth={1.3} />
            <h2>
              for my sweet
              <br />
              girl Hafsa &lt;3
            </h2>
            <p>a little energy for my favorite person.</p>
            <button className="text-button" onClick={() => setNoteOpen(false)}>
              Keeping this forever <Check size={15} />
            </button>
          </div>
        </StudioDialog>
      )}
      {musicOpen && (
        <StudioDialog
          title="A soundtrack for us"
          onClose={() => setMusicOpen(false)}
          className="music-modal"
        >
          <div className="music-panel">
            <div className="mini-player">
              <div className="mini-player-screen">
                <span>OUR SOUNDTRACK</span>
                <strong>Kiss Me</strong>
                <small>Sigger</small>
                <div className="sound-bars">▂ ▅ ▃ ▆ ▂ ▄ ▆ ▃</div>
              </div>
              <button
                className="mini-play"
                onClick={() => {
                  ding();
                  if (audio.current) {
                    if (playing) audio.current.pause();
                    else startAudio();
                  }
                }}
                aria-label={
                  playing
                    ? "Pause uploaded audio"
                    : audioFile
                      ? "Play uploaded audio"
                      : "Play a little ding"
                }
              >
                {playing ? <Pause size={21} /> : <Play size={21} />}
              </button>
            </div>
            <div className="eyebrow">A LITTLE BLUE MP3</div>
            <h2>
              A soundtrack
              <br />
              <em>for us.</em>
            </h2>
            <p>
              The actual song isn’t bundled here. Open it on Spotify, or add
              your own audio file to play in this room.
            </p>
            <button
              className="primary-button"
              onClick={() => spotify("Kiss Me Sigger")}
            >
              Find “Kiss Me” on Spotify <ArrowUpRight size={15} />
            </button>
            <div className="audio-upload">
              <button
                className="secondary-button"
                onClick={() => audioInput.current?.click()}
              >
                <Upload size={14} />{" "}
                {audioFile ? "Change audio file" : "Add your audio file"}
              </button>
              {audioFile && (
                <>
                  <span className="audio-filename">
                    <Check size={12} />
                    {audioFile.name}
                  </span>
                  <div className="audio-actions">
                    <button
                      className="text-button"
                      onClick={() => {
                        if (playing) audio.current?.pause();
                        else startAudio();
                      }}
                    >
                      {playing ? <Pause size={13} /> : <Play size={13} />}{" "}
                      {playing ? "Pause" : "Play audio"}
                    </button>
                    <button
                      className="text-button"
                      onClick={() => setMuted(!muted)}
                    >
                      {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}{" "}
                      {muted ? "Unmute" : "Mute"}
                    </button>
                    <button
                      className="text-button"
                      onClick={async () => {
                        try {
                          await saveAudio();
                          setAudioFile(undefined);
                          setPlaying(false);
                        } catch {
                          toast.error("Could not remove the saved audio.");
                        }
                      }}
                    >
                      <RotateCcw size={12} /> Remove
                    </button>
                  </div>
                </>
              )}
              <small>
                Audio stays in this browser. It starts after a tap, not
                automatically on arrival.
              </small>
            </div>
          </div>
        </StudioDialog>
      )}
      <div className="hearts-layer" aria-hidden="true">
        {hearts.map(h => (
          <Heart
            key={h.id}
            className="floating-heart"
            fill={h.color}
            color={h.color}
            size={h.size}
            style={
              {
                left: h.x,
                top: h.y,
                animationDelay: `${h.delay}s`,
                "--heart-sway": `${(Math.random() - 0.5) * 250}px`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      {celebrating && (
        <div className="celebration" role="status">
          <Sparkles size={22} />
          <span>
            She said <em>yes.</em>
          </span>
          <p>My favorite universe is the one with you in it.</p>
        </div>
      )}
    </div>
  );
}
