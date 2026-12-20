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
  ArrowUpRight,
  Check,
  Play,
  Pause,
  Expand,
  MoveHorizontal,
  Sparkles,
  ImagePlus,
  Upload,
  Trash2,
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

const PHOTO_KEY = "hafsa-studio-photos-v1";
const PHOTO_ROTATION_KEY = "hafsa-studio-photo-rotation-v1";
const LAPTOP_IMAGE_KEY = "hafsa-studio-laptop-image-v1";
const SHARED_AUDIO_URL = `${import.meta.env.BASE_URL}audio/Kiss%20Me.mp3`;
const SHARED_LAPTOP_IMAGE_URL = `${import.meta.env.BASE_URL}laptop-screen/laptop-screen.jpg`;
const SHARED_IMAGE_FILE = /\.(?:avif|gif|jpe?g|png|webp)$/i;
const PRE_ACCEPT_INTERACTIONS = new Set([
  "spidermanPoster",
  "plant",
  "pencils",
  "plush",
  "paper",
  "pencil",
  "coffee",
  "glass",
]);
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
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [answer, setAnswer] = useState<AnswerState>("unanswered");
  const [days, setDays] = useState(daysTogether);
  const [muted, setMuted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [musicOpen, setMusicOpen] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [sharedAudioAvailable, setSharedAudioAvailable] = useState(false);
  const sharedAudioSource = sharedAudioAvailable ? SHARED_AUDIO_URL : undefined;
  const [noteOpen, setNoteOpen] = useState(false);
  const [laptopOpen, setLaptopOpen] = useState(false);
  const [laptopDialogOpen, setLaptopDialogOpen] = useState(false);
  const [laptopImage, setLaptopImage] = useState(() => {
    try {
      return localStorage.getItem(LAPTOP_IMAGE_KEY) || "";
    } catch {
      return "";
    }
  });
  const [sharedLaptopImageAvailable, setSharedLaptopImageAvailable] =
    useState(false);
  const [laptopBusy, setLaptopBusy] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const [busy, setBusy] = useState(false);
  const [fit, setFit] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const laptopFileInput = useRef<HTMLInputElement>(null);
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
    let active = true;
    const image = new Image();
    image.onload = () => {
      if (active) setSharedLaptopImageAvailable(image.naturalWidth > 0);
    };
    image.onerror = () => {
      if (active) setSharedLaptopImageAvailable(false);
    };
    image.src = SHARED_LAPTOP_IMAGE_URL;
    return () => {
      active = false;
      image.onload = null;
      image.onerror = null;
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
        const isMp3 =
          contentType === "audio/mpeg" || contentType === "audio/mp3";
        if (active) setSharedAudioAvailable(response.ok && isMp3);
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
    if (!sharedAudioSource) return;
    const player = new Audio(sharedAudioSource);
    player.loop = true;
    player.volume = 0.55;
    player.muted = muted;
    player.preload = "auto";
    audio.current = player;
    player.onplay = () => {
      setPlaying(true);
      setAutoplayBlocked(false);
    };
    player.onpause = () => setPlaying(false);
    void player.play().catch(() => setAutoplayBlocked(true));
    return () => {
      player.pause();
      if (audio.current === player) audio.current = null;
    };
  }, [sharedAudioSource]);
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
        .then(() => setAutoplayBlocked(false))
        .catch(() => {
          setAutoplayBlocked(true);
          toast("Your browser blocked sound. Tap play to try again.");
        });
  };
  const openLetter = () => {
    if (editing || opening) return;
    ding();
    startAudio();
    setEnvelopeOpened(true);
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
    if (id === "knife") return;
    if (id === "laptop") {
      setLaptopOpen(true);
      setLaptopDialogOpen(true);
      return;
    }
    if (id === "mp3") {
      ding();
      setMusicOpen(true);
      return;
    }
    if (answer !== "accepted") {
      if (PRE_ACCEPT_INTERACTIONS.has(id)) return;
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
  const replaceLaptopImage = async (file?: File) => {
    if (!file || laptopBusy) return;
    setLaptopBusy(true);
    try {
      const data = await resizePhoto(file);
      localStorage.setItem(LAPTOP_IMAGE_KEY, data);
      setLaptopImage(data);
      toast.success("Saved in this browser, separate from the room photos.");
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "Could not save this laptop picture."
      );
    } finally {
      setLaptopBusy(false);
      if (laptopFileInput.current) laptopFileInput.current.value = "";
    }
  };
  const removeLaptopImage = () => {
    try {
      localStorage.removeItem(LAPTOP_IMAGE_KEY);
      setLaptopImage("");
    } catch {
      toast.error("This browser could not remove the saved laptop picture.");
    }
  };
  const visibleLaptopImage =
    laptopImage || (sharedLaptopImageAvailable ? SHARED_LAPTOP_IMAGE_URL : "");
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
              envelopeOpened={envelopeOpened}
              laptopOpen={laptopOpen}
              laptopImage={visibleLaptopImage}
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
        ref={laptopFileInput}
        className="visually-hidden"
        aria-label="Choose a separate picture for the laptop screen"
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        onChange={e => void replaceLaptopImage(e.target.files?.[0])}
      />
      {letter && (
        <LoveLetter
          days={days}
          answer={answer}
          onClose={() => setLetter(false)}
          onAnswer={handleAnswer}
        />
      )}
      {laptopDialogOpen && (
        <StudioDialog
          title="A picture for your little laptop"
          onClose={() => setLaptopDialogOpen(false)}
          className="laptop-modal"
        >
          <div className="laptop-panel">
            <div className="laptop-photo-preview">
              {visibleLaptopImage ? (
                <img
                  src={visibleLaptopImage}
                  alt="Your separate laptop screen picture"
                />
              ) : (
                <div className="laptop-photo-empty">
                  <ImagePlus size={31} strokeWidth={1.3} />
                  <span>A little place for your picture</span>
                </div>
              )}
            </div>
            <p>
              {laptopImage
                ? "This picture is saved only in this browser and stays separate from the rotating room photos."
                : sharedLaptopImageAvailable
                  ? "Showing the shared GitHub picture. Add a different picture here to override it only in this browser."
                  : "Choose a picture here, or add a shared JPEG at client/public/laptop-screen/laptop-screen.jpg. It stays separate from the rotating room photos."}
            </p>
            <div className="laptop-photo-actions">
              <button
                className="primary-button"
                onClick={() => laptopFileInput.current?.click()}
                disabled={laptopBusy}
              >
                <Upload size={15} />
                {laptopBusy ? "Preparing picture…" : "Choose a picture"}
              </button>
              {laptopImage && (
                <button
                  className="secondary-button"
                  onClick={removeLaptopImage}
                >
                  <Trash2 size={14} /> Remove picture
                </button>
              )}
            </div>
          </div>
        </StudioDialog>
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
                  {sharedAudioAvailable ? "Our Song" : "Not uploaded"}
                </strong>
                <small>
                  {sharedAudioAvailable ? "from GitHub" : "Kiss Me.mp3"}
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
                    : sharedAudioAvailable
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
              {sharedAudioAvailable
                ? playing
                  ? "The shared GitHub soundtrack is playing."
                  : autoplayBlocked
                    ? "Your browser blocked automatic sound. Tap the player to start the shared track."
                    : "The shared track starts automatically when your browser allows it. Tap the player if it has not started."
                : "Commit client/public/audio/Kiss Me.mp3 to GitHub to add the shared track."}
            </p>
            <button
              className="primary-button"
              onClick={() => spotify("Kiss Me Sigger")}
            >
              Find “Kiss Me” on Spotify <ArrowUpRight size={15} />
            </button>
            <div className="audio-status" role="status">
              <span>
                {sharedAudioAvailable
                  ? "Kiss Me.mp3 · shared from GitHub"
                  : "Waiting for Kiss Me.mp3"}
              </span>
              <small>
                {sharedAudioAvailable
                  ? "The track can only be changed by committing a replacement file to GitHub."
                  : "Add or replace client/public/audio/Kiss Me.mp3 in GitHub. Browsers may require a tap for sound."}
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
