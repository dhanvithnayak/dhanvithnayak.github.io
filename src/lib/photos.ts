import fs from "node:fs";
import path from "node:path";
import type { ImageMetadata } from "astro";
import { getImage } from "astro:assets";
import sharp from "sharp";
import { PHOTO_META } from "@data/photos";

export interface PhotoExif {
  camera?: string;
  lens?: string;
  date?: string;
  dateRaw?: string;
  focalLength?: string;
  aperture?: string;
  shutterSpeed?: string;
  iso?: string;
}

export interface GalleryPhoto {
  id: string;
  index: number;
  label: string;
  src: string;
  thumbSrc: string;
  thumbWidth: number;
  thumbHeight: number;
  fullSrc: string;
  fullWidth: number;
  fullHeight: number;
  width: number;
  height: number;
  aspectRatio: number;
  title?: string;
  alt: string;
  caption?: string;
  location?: string;
  album?: string;
  date?: string;
  dateSort: number;
  camera?: string;
  lens?: string;
  exposureSummary?: string;
  order?: number;
  wide: boolean;
}

const PHOTOS_PREFIX = "/src/assets/photos/";
const DESKTOP_GRID_WIDTH = 984; // max-w-screen-lg (1024px) - px-5 (40px)
const DESKTOP_ROW_HEIGHT = 225;
const DESKTOP_GRID_GAP = 12;

/**
 * Prevents `wide` photos from stranding the previous photo alone on a stretched row.
 * If a `wide` photo lands mid-row, defer it until the current row naturally fills.
 */
function arrangeRows<T extends { aspectRatio: number; wide: boolean }>(items: T[]): T[] {
  const arranged: T[] = [];
  const pendingWide: T[] = [];
  let rowBasis = 0;
  let rowCount = 0;

  for (const item of items) {
    if (item.wide) {
      if (rowCount === 0) {
        arranged.push(item);
      } else {
        pendingWide.push(item);
      }
      continue;
    }

    const basis = item.aspectRatio * DESKTOP_ROW_HEIGHT;
    const nextGap = rowCount * DESKTOP_GRID_GAP;
    if (rowCount > 0 && rowBasis + basis + nextGap > DESKTOP_GRID_WIDTH) {
      while (pendingWide.length > 0) {
        arranged.push(pendingWide.shift()!);
      }
      rowBasis = basis;
      rowCount = 1;
    } else {
      rowBasis += basis;
      rowCount += 1;
    }
    arranged.push(item);
  }

  while (pendingWide.length > 0) {
    arranged.push(pendingWide.shift()!);
  }

  return arranged;
}
const photoModules = import.meta.glob<{ default: ImageMetadata }>(
  "/src/assets/photos/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}",
  { eager: true }
);

function formatAperture(fNumber: number): string {
  const rounded = Math.round(fNumber * 10) / 10;
  return `f/${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded}`;
}

function formatShutterSpeed(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "";
  if (seconds >= 1) {
    const rounded = Math.round(seconds * 10) / 10;
    return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded}s`;
  }
  const denom = Math.round(1 / seconds);
  return denom > 0 ? `1/${denom}s` : "";
}

function parseExifDate(raw: string): Date | undefined {
  const cleaned = raw.trim();
  const match = cleaned.match(/^(\d{4})[:-](\d{2})[:-](\d{2})[ T](\d{2}):(\d{2}):(\d{2})$/);
  if (!match) {
    const fallback = new Date(cleaned);
    return Number.isNaN(fallback.valueOf()) ? undefined : fallback;
  }
  const [, year, month, day, hour, minute, second] = match;
  const parsed = new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}`);
  return Number.isNaN(parsed.valueOf()) ? undefined : parsed;
}

function formatPhotoDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

function readCleanCameraName(make?: string, model?: string): string | undefined {
  const cleanMake = make?.trim();
  const cleanModel = model?.trim();
  if (!cleanModel && !cleanMake) return undefined;
  if (!cleanModel) return cleanMake;
  if (!cleanMake) return cleanModel;
  const modelLower = cleanModel.toLowerCase();
  const makeLower = cleanMake.toLowerCase();
  if (modelLower.includes(makeLower)) return cleanModel;
  return `${cleanMake} ${cleanModel}`;
}

function parseTiffExif(rawExif: Buffer): PhotoExif {
  const exif: PhotoExif = {};
  const offsetBase = rawExif.subarray(0, 6).toString("ascii") === "Exif\0\0" ? 6 : 0;
  if (rawExif.length < offsetBase + 8) return exif;

  const endian = rawExif.subarray(offsetBase, offsetBase + 2).toString("ascii");
  const isLE = endian === "II";
  if (!isLE && endian !== "MM") return exif;

  const readU16 = (pos: number) =>
    isLE ? rawExif.readUInt16LE(pos) : rawExif.readUInt16BE(pos);
  const readU32 = (pos: number) =>
    isLE ? rawExif.readUInt32LE(pos) : rawExif.readUInt32BE(pos);

  if (readU16(offsetBase + 2) !== 42) return exif;
  const ifd0Offset = offsetBase + readU32(offsetBase + 4);

  const readIfd = (ifdOffset: number): Map<number, string | number> => {
    const tags = new Map<number, string | number>();
    if (ifdOffset + 2 > rawExif.length) return tags;
    const count = readU16(ifdOffset);

    for (let i = 0; i < count; i++) {
      const entryOffset = ifdOffset + 2 + i * 12;
      if (entryOffset + 12 > rawExif.length) break;

      const tag = readU16(entryOffset);
      const type = readU16(entryOffset + 2);
      const numValues = readU32(entryOffset + 4);
      const valueFieldOffset = entryOffset + 8;

      if (type === 2 && numValues > 0) {
        const strOffset = numValues <= 4 ? valueFieldOffset : offsetBase + readU32(valueFieldOffset);
        if (strOffset + numValues <= rawExif.length) {
          const text = rawExif
            .subarray(strOffset, strOffset + numValues)
            .toString("utf8")
            .replace(/\0+$/g, "")
            .trim();
          if (text) tags.set(tag, text);
        }
      } else if (type === 3 && numValues >= 1) {
        tags.set(tag, readU16(valueFieldOffset));
      } else if (type === 4 && numValues >= 1) {
        tags.set(tag, readU32(valueFieldOffset));
      } else if (type === 5 && numValues >= 1) {
        const ratOffset = offsetBase + readU32(valueFieldOffset);
        if (ratOffset + 8 <= rawExif.length) {
          const num = readU32(ratOffset);
          const den = readU32(ratOffset + 4);
          if (den !== 0) tags.set(tag, num / den);
        }
      }
    }
    return tags;
  };

  const ifd0 = readIfd(ifd0Offset);
  const subIfdPointer = ifd0.get(0x8769);
  const subIfd =
    typeof subIfdPointer === "number" ? readIfd(offsetBase + subIfdPointer) : new Map<number, string | number>();

  const make = typeof ifd0.get(0x010f) === "string" ? (ifd0.get(0x010f) as string) : undefined;
  const model = typeof ifd0.get(0x0110) === "string" ? (ifd0.get(0x0110) as string) : undefined;
  exif.camera = readCleanCameraName(make, model);

  const lens = subIfd.get(0xa434);
  if (typeof lens === "string" && lens.trim()) {
    exif.lens = lens.trim();
  }

  const rawDate = subIfd.get(0x9003) ?? ifd0.get(0x0132);
  if (typeof rawDate === "string") {
    exif.dateRaw = rawDate;
    const parsedDate = parseExifDate(rawDate);
    if (parsedDate) exif.date = formatPhotoDate(parsedDate);
  }

  const focal35 = subIfd.get(0xa405);
  const focal = subIfd.get(0x920a);
  if (typeof focal === "number" && focal > 0) {
    const rounded = Math.round(focal * 10) / 10;
    const focalLabel = `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded}mm`;
    exif.focalLength =
      typeof focal35 === "number" && focal35 > 0 && Math.abs(focal35 - focal) > 2
        ? `${focal35}mm eq.`
        : focalLabel;
  }

  const fNumber = subIfd.get(0x829d);
  if (typeof fNumber === "number" && fNumber > 0) {
    exif.aperture = formatAperture(fNumber);
  }

  const exposure = subIfd.get(0x829a);
  if (typeof exposure === "number" && exposure > 0) {
    const formatted = formatShutterSpeed(exposure);
    if (formatted) exif.shutterSpeed = formatted;
  }

  const iso = subIfd.get(0x8827);
  if (typeof iso === "number" && iso > 0) {
    exif.iso = `ISO ${iso}`;
  }

  return exif;
}

async function readExifFromDisk(relativePath: string): Promise<PhotoExif> {
  const fullPath = path.resolve(process.cwd(), "src/assets/photos", relativePath);
  if (!fs.existsSync(fullPath)) return {};
  try {
    const meta = await sharp(fullPath).metadata();
    if (!meta.exif) return {};
    return parseTiffExif(meta.exif);
  } catch {
    return {};
  }
}

export async function getPhotos(): Promise<GalleryPhoto[]> {
  const entries = Object.entries(photoModules).map(([modulePath, mod]) => {
    const relativePath = modulePath.startsWith(PHOTOS_PREFIX)
      ? modulePath.slice(PHOTOS_PREFIX.length)
      : path.basename(modulePath);
    const segments = relativePath.split("/");
    const inferredAlbum = segments.length > 1 ? segments[0] : undefined;
    return {
      relativePath,
      inferredAlbum,
      image: mod.default,
      override: PHOTO_META[relativePath] ?? {},
    };
  });

  const visibleEntries = entries.filter((entry) => !entry.override.hidden);

  const built = await Promise.all(
    visibleEntries.map(async ({ relativePath, inferredAlbum, image, override }) => {
      const exif = await readExifFromDisk(relativePath);
      const aspectRatio = image.width / image.height;

      const thumbTargetWidth = Math.min(
        image.width,
        Math.min(1200, Math.max(640, Math.round(480 * aspectRatio)))
      );
      const fullTargetWidth = Math.min(image.width, 1920);

      const [thumb, full] = await Promise.all([
        getImage({
          src: image,
          width: thumbTargetWidth,
          format: "jpeg",
          quality: 90,
        }),
        getImage({
          src: image,
          width: fullTargetWidth,
          format: "jpeg",
          quality: 90,
        }),
      ]);

      const parsedDate = override.date
        ? new Date(override.date)
        : exif.dateRaw
          ? parseExifDate(exif.dateRaw)
          : undefined;

      const dateSort =
        parsedDate && !Number.isNaN(parsedDate.valueOf()) ? parsedDate.valueOf() : 0;

      const dateLabel = override.date
        ? parsedDate && !Number.isNaN(parsedDate.valueOf())
          ? formatPhotoDate(parsedDate)
          : override.date
        : exif.date;

      const exposureParts = [exif.focalLength, exif.aperture, exif.shutterSpeed, exif.iso].filter(
        (part): part is string => Boolean(part)
      );

      const baseName = path.basename(relativePath, path.extname(relativePath));

      return {
        id: relativePath.replace(/[^a-zA-Z0-9_-]/g, "-"),
        index: 0,
        label: "",
        src: thumb.src,
        thumbSrc: thumb.src,
        thumbWidth: thumb.attributes.width ? Number(thumb.attributes.width) : thumbTargetWidth,
        thumbHeight: thumb.attributes.height
          ? Number(thumb.attributes.height)
          : Math.round(thumbTargetWidth / aspectRatio),
        fullSrc: full.src,
        fullWidth: full.attributes.width ? Number(full.attributes.width) : fullTargetWidth,
        fullHeight: full.attributes.height
          ? Number(full.attributes.height)
          : Math.round(fullTargetWidth / aspectRatio),
        width: image.width,
        height: image.height,
        aspectRatio,
        title: override.title,
        alt: override.alt ?? override.title ?? `Photograph ${baseName}`,
        caption: override.caption,
        location: override.location,
        album: override.album ?? inferredAlbum,
        date: dateLabel,
        dateSort,
        camera: override.camera ?? exif.camera,
        lens: override.lens ?? exif.lens,
        exposureSummary: exposureParts.length > 0 ? exposureParts.join(" · ") : undefined,
        order: override.order,
        wide: override.wide ?? false,
        _relativePath: relativePath,
      };
    })
  );

  built.sort((a, b) => {
    const hasOrderA = a.order !== undefined;
    const hasOrderB = b.order !== undefined;
    if (hasOrderA && hasOrderB && a.order !== b.order) return a.order! - b.order!;
    if (hasOrderA !== hasOrderB) return hasOrderA ? -1 : 1;
    return a._relativePath.localeCompare(b._relativePath, undefined, { numeric: true });
  });

  const arranged = arrangeRows(built);

  return arranged.map(({ _relativePath, ...photo }, idx) => {
    void _relativePath;
    const num = idx + 1;
    return {
      ...photo,
      index: idx,
      label: String(num).padStart(2, "0"),
    };
  });
}

export function getAlbums(photos: GalleryPhoto[]): string[] {
  return Array.from(
    new Set(photos.map((photo) => photo.album).filter((album): album is string => Boolean(album)))
  ).sort((a, b) => a.localeCompare(b));
}
