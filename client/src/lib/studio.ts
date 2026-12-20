export type AnswerState = "unanswered" | "try-again" | "accepted";
const publicImage = (path: string) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;

export const PHOTO_SLOTS = [
  {
    id: "photo1",
    name: "Our little moments",
    type: "Polaroid",
    src: publicImage("/images/mountain-walk.jpg"),
  },
  {
    id: "photo2",
    name: "The softest things",
    type: "Polaroid",
    src: publicImage("/images/dahlia.jpg"),
  },
  {
    id: "photo3",
    name: "More sunsets with you",
    type: "Polaroid",
    src: publicImage("/images/sunset.jpg"),
  },
  {
    id: "window",
    name: "Stone Mountain view",
    type: "Window",
    src: publicImage("/images/stone-mountain.jpg"),
  },
  {
    id: "spiderman",
    name: "Your friendly neighborhood",
    type: "Poster",
    src: "",
  },
  {
    id: "dahlia",
    name: "Dahlia study",
    type: "Poster",
    src: publicImage("/images/dahlia.jpg"),
  },
  { id: "verse", name: "Into the Spider-Verse", type: "Poster", src: "" },
  { id: "print", name: "Masha’Allah print", type: "Poster", src: "" },
] as const;
export type PhotoId = (typeof PHOTO_SLOTS)[number]["id"];
export type PhotoOverrides = Partial<Record<PhotoId, string>>;
export function rotatingPhotoOverrides(
  sources: string[],
  step: number
): PhotoOverrides {
  if (sources.length === 0) return {};
  const offset =
    ((Math.trunc(step) % sources.length) + sources.length) % sources.length;
  return Object.fromEntries(
    PHOTO_SLOTS.map((slot, index) => [
      slot.id,
      sources[(offset + index) % sources.length],
    ])
  ) as PhotoOverrides;
}
export function daysTogether(now = new Date()): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) =>
    Number(parts.find(p => p.type === type)?.value);
  return Math.max(
    0,
    Math.round(
      (Date.UTC(part("year"), part("month") - 1, part("day")) -
        Date.UTC(2026, 9, 6)) /
        86400000
    )
  );
}
export function nextAnswer(
  current: AnswerState,
  choice: "yes" | "alternate"
): AnswerState {
  if (current === "accepted" || choice === "yes" || current === "try-again")
    return "accepted";
  return "try-again";
}
export function photoSource(id: PhotoId, overrides: PhotoOverrides): string {
  return overrides[id] || PHOTO_SLOTS.find(s => s.id === id)?.src || "";
}
export async function resizePhoto(file: File): Promise<string> {
  if (!file.type.startsWith("image/"))
    throw new Error("Please choose an image file.");
  if (file.size > 25 * 1024 * 1024)
    throw new Error("Please choose a photo smaller than 25 MB.");
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error(
      "This image format could not be opened. Try a JPG, PNG or WebP."
    );
  });
  const scale = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("Your browser could not prepare the image.");
  }
  ctx.fillStyle = "#fff9f0";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.82);
}
