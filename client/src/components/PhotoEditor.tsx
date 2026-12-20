import { ImagePlus, RotateCcw, X, Check, Info, Upload } from "lucide-react";
import {
  PHOTO_SLOTS,
  photoSource,
  type PhotoId,
  type PhotoOverrides,
} from "@/lib/studio";
export default function PhotoEditor({
  photos,
  autoRotate,
  sharedPhotoCount,
  onToggleRotation,
  onChoose,
  onReset,
  onResetAll,
  onClose,
  busy,
}: {
  photos: PhotoOverrides;
  autoRotate: boolean;
  sharedPhotoCount: number;
  onToggleRotation: () => void;
  onChoose: (id: PhotoId) => void;
  onReset: (id: PhotoId) => void;
  onResetAll: () => void;
  onClose: () => void;
  busy: boolean;
}) {
  return (
    <aside className="photo-editor" aria-label="Customize photos">
      <div className="editor-head">
        <div className="eyebrow">MAKE IT YOURS</div>
        <button
          className="icon-button"
          onClick={onClose}
          aria-label="Close photo editor"
        >
          <X size={20} />
        </button>
        <h2>
          Your little
          <br />
          <em>memories.</em>
        </h2>
        <p>Change a photo below, or tap a highlighted picture in the room.</p>
        <div className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/5 p-3">
          <div>
            <strong className="block text-sm">Rotate all frames</strong>
            <small className="block opacity-75">
              {sharedPhotoCount} shared photos · cycles every 5 seconds
            </small>
          </div>
          <button
            type="button"
            className="secondary-button"
            aria-label={`Auto-rotate all frames: ${autoRotate ? "on" : "off"}`}
            aria-pressed={autoRotate}
            onClick={onToggleRotation}
          >
            {autoRotate ? "On" : "Off"}
          </button>
        </div>
      </div>
      <div className="editor-scroll">
        {["Polaroid", "Poster", "Window"].map(group => (
          <section key={group}>
            <h3>
              {group === "Polaroid"
                ? "On the string"
                : group === "Poster"
                  ? "On the wall"
                  : "Out the window"}{" "}
              <span>{PHOTO_SLOTS.filter(s => s.type === group).length}</span>
            </h3>
            {PHOTO_SLOTS.filter(s => s.type === group).map(slot => {
              const src = photoSource(slot.id, photos);
              return (
                <div className="photo-row" key={slot.id}>
                  <button
                    className={`photo-preview ${slot.id}`}
                    onClick={() => onChoose(slot.id)}
                    aria-label={`Replace ${slot.name}`}
                    disabled={busy}
                  >
                    {src ? (
                      <img src={src} alt={slot.name} />
                    ) : (
                      <span>
                        {slot.id === "print"
                          ? "ما شاء الله"
                          : slot.id === "verse"
                            ? "IN EVERY UNIVERSE"
                            : "AMAZING YOU."}
                      </span>
                    )}
                    <span className="preview-upload">
                      <ImagePlus size={17} />
                    </span>
                  </button>
                  <div className="photo-details">
                    <strong>{slot.name}</strong>
                    <span>
                      {photos[slot.id] ? (
                        <>
                          <Check size={10} /> Your photo
                        </>
                      ) : (
                        "Original artwork"
                      )}
                    </span>
                    <button
                      className="text-button"
                      disabled={busy}
                      onClick={() => onChoose(slot.id)}
                    >
                      <Upload size={12} />{" "}
                      {busy ? "Preparing…" : "Change image"}
                    </button>
                  </div>
                  {photos[slot.id] && (
                    <button
                      className="icon-button reset-one"
                      onClick={() => onReset(slot.id)}
                      aria-label={`Reset ${slot.name}`}
                      title="Reset this image"
                    >
                      <RotateCcw size={14} />
                    </button>
                  )}
                </div>
              );
            })}
          </section>
        ))}
      </div>
      <div className="editor-bottom">
        <p>
          <Info size={15} />
          <span>
            Saved only in this browser. For photos everyone can see, add them to
            the GitHub repository’s client/public/images folder.
          </span>
        </p>
        <button
          className="secondary-button"
          onClick={onResetAll}
          disabled={!Object.keys(photos).length}
        >
          <RotateCcw size={13} /> Restore all originals
        </button>
        <button className="primary-button" onClick={onClose}>
          Done, looks lovely <Check size={15} />
        </button>
      </div>
    </aside>
  );
}
