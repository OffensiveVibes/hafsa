import { ImagePlus, RotateCcw, X, Check, Info, Upload } from "lucide-react";
import {
  PHOTO_SLOTS,
  photoSource,
  type PhotoId,
  type PhotoOverrides,
} from "@/lib/studio";
export default function PhotoEditor({
  photos,
  onChoose,
  onReset,
  onResetAll,
  onClose,
  busy,
}: {
  photos: PhotoOverrides;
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
            Saved only in this browser. Hafsa won’t see these changes on another
            device. To include your photos for everyone, send them in this chat.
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
