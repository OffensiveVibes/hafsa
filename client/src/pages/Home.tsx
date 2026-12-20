import {
  useCallback,
  useEffect,
  useMemo,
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
  rotatingPhotoOverrides,
  type AnswerState,
  type PhotoId,
  type PhotoOverrides,
} from "@/lib/studio";
import { loadAudio, saveAudio } from "@/lib/audioStorage";

const PHOTO_KEY = "hafsa-studio-photos-v1";
const PHOTO_ROTATION_KEY = "hafsa-studio-photo-rotation-v1";
const SHARED_AUDIO_URL = `${import.meta.env.BASE_URL}audio/soundtrack.mp3`;
const SHARED_IMAGE_FILE = /\.(?:avif|gif|jpe?g|png|webp)$/i;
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
function initialAutoRotate(): boolean {
  try {
    return localStorage.getItem(PHOTO_ROTATION_KEY) !== "false";
  } catch {
    return true;
  }
}
export default function Home() {
  const [photos, setPhotos] = useState<PhotoOverrides>(initialPhotos);
  const [autoRotate, setAutoRotate] = useState(initialAutoRotate);
  const [sharedPhotos, setSharedPhotos] = useState<string[]>([]);
  const [rotationStep, setRotationStep] = useState(0);
  const scenePhotos = useMemo(
    () =>
      autoRotate && sharedPhotos.length > 0
        ? {
            ...photos,
            ...rotatingPhotoOverrides(sharedPhotos, rotationStep),
          }
        : photos,
    [autoRotate, photos, rotationStep, sharedPhotos]
  );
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
  const [sharedAudioAvailable, setSharedAudioAvailable] = useState(false);
  const sharedAudioSource =
    !audioFile && sharedAudioAvailable ? SHARED_AUDIO_URL : undefined;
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
    let active = true;
    void fetch(
      `${import.meta.env.BASE_URL}images/photo-manifest.json?v=${Date.now()}`
    )
      .then(async response => {
        if (!response.ok) return [];
        const names: unknown = await response.json();
        if (!Array.isArray(names)) return [];
        return names
          .filter(
            (name): name is string =>
              typeof name === "string" &&
              !name.includes("/") &&
              !name.includes("\\") &&
              SHARED_IMAGE_FILE.test(name)
          )
          .map(
            name =>
              `${import.meta.env.BASE_URL}images/${encodeURIComponent(name)}`
          );
      })
      .then(sources => {
        if (active) setSharedPhotos(sources);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(PHOTO_ROTATION_KEY, String(autoRotate));
    } catch {
      /* Rotation still works for this session if storage is unavailable. */
    }
  }, [autoRotate]);
  useEffect(() => {
    let active = true;
    void fetch(SHARED_AUDIO_URL, { method: "HEAD", cache: "no-store" })
      .then(response => {
        const contentType = response.headers
          .get("content-type")
          ?.split(";")[0]
          .toLowerCase();
        if (active)
          setSharedAudioAvailable(response.ok && contentType === "audio/mpeg");
      })
      .catch(() => {
        if (active) setSharedAudioAvailable(false);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!autoRotate || sharedPhotos.length < 2) return;
    const timer = window.setInterval(
      () => setRotationStep(step => (step + 1) % sharedPhotos.length),
      5000
    );
    return () => window.clearInterval(timer);
  }, [autoRotate, sharedPhotos.length]);
  useEffect(() => {
    const localUrl = audioFile ? URL.createObjectURL(audioFile) : undefined;
    const source = localUrl ?? sharedAudioSource;
    if (!source) return;
    const player = new Audio(source);
    player.loop = true;
    player.volume = 0.55;
    player.muted = muted;
    audio.current = player;
    player.onplay = () => setPlaying(true);
    player.onpause = () => setPlaying(false);
    return () => {
      player.pause();
      if (localUrl) URL.revokeObjectURL(localUrl);
      if (audio.current === player) audio.current = null;
    };
  }, [audioFile, sharedAudioSource]);
  useEffect(() => {
    if (audio.current) audio.current.muted = muted;
  }, [muted]);
  useEffect(() => {
    const viewport = sceneScroll.current;
    if (!viewport) return;
    const centerRoom = () => {
      viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
      viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) / 2;
    };
    centerRoom();
    const observer = new ResizeObserver(centerRoom);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [fit]);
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
    <div
      className={`world-page immersive-world ${editing ? "editing-world" : ""}`}
    >
      <main className="immersive-stage" aria-label="Hafsa’s studio after dark">
        <div
          className={`scene-scroll ${fit ? "fit-room" : ""}`}
          ref={sceneScroll}
        >
          <div className="scene-canvas">
            <StudioScene
              photos={scenePhotos}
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
        <div className="scene-vignette" aria-hidden="true" />
        {editing && (
          <div className="edit-room-hint">
            <Camera size={13} /> Tap a picture to make it yours
          </div>
        )}
        {!fit && (
          <div className="scene-pan-hint">
            <MoveHorizontal size={13} /> Swipe to look around
          </div>
        )}
      </main>
      <nav className="scene-controls" aria-label="Studio controls">
        <button
          className="scene-control"
          onClick={() => setMuted(m => !m)}
          aria-label={muted ? "Unmute sounds" : "Mute sounds"}
          title={muted ? "Unmute sounds" : "Mute sounds"}
        >
          {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
        </button>
        <button
          className={`scene-control ${playing ? "is-playing" : ""}`}
          onClick={() => {
            ding();
            setMusicOpen(true);
          }}
          aria-label="Open music controls"
          title="Our soundtrack"
        >
          <Music2 size={17} />
        </button>
        <button
          className={`scene-control ${editing ? "active" : ""}`}
          onClick={() => setEditing(!editing)}
          aria-label="Customize photos"
          title="Customize photos"
          aria-pressed={editing}
        >
          <Camera size={17} />
        </button>
        <button
          className="scene-control"
          onClick={() => setFit(!fit)}
          aria-label={fit ? "Explore larger room" : "Fit entire room"}
          title={fit ? "Explore room" : "See the whole room"}
          aria-pressed={fit}
        >
          <Expand size={17} />
        </button>
      </nav>
      {editing && (
        <PhotoEditor
          photos={photos}
          autoRotate={autoRotate}
          sharedPhotoCount={sharedPhotos.length}
          onToggleRotation={() => setAutoRotate(value => !value)}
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
                <strong>
                  {audioFile
                    ? "Your Audio"
                    : sharedAudioAvailable
                      ? "Our Song"
                      : "Kiss Me"}
                </strong>
                <small>
                  {audioFile
                    ? "this browser"
                    : sharedAudioAvailable
                      ? "from GitHub"
                      : "Sigger"}
                </small>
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
                    ? "Pause soundtrack"
                    : audioFile || sharedAudioAvailable
                      ? "Play soundtrack"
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
              {audioFile
                ? "Your browser-only audio is selected. Remove it to return to the shared song."
                : sharedAudioAvailable
                  ? "The GitHub soundtrack is ready for everyone. Tap play to start it."
                  : "Add soundtrack.mp3 to client/public/audio/ and push to GitHub to share a song here."}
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
                {audioFile ? "Change local audio" : "Add local audio"}
              </button>
              {(audioFile || sharedAudioAvailable) && (
                <>
                  <span className="audio-filename">
                    <Check size={12} />
                    {audioFile
                      ? `${audioFile.name} · this browser`
                      : "soundtrack.mp3 · shared from GitHub"}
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
                    {audioFile && (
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
                    )}
                  </div>
                </>
              )}
              <small>
                {audioFile
                  ? "This upload stays in your browser; remove it to use the shared track."
                  : sharedAudioAvailable
                    ? "Shared for everyone. Tap play: browsers block audible autoplay."
                    : "Audible playback requires a tap. Add soundtrack.mp3 to GitHub to share it."}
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
