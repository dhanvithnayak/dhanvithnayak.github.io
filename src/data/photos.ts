export interface PhotoMetaOverride {
  title?: string;
  alt?: string;
  caption?: string;
  date?: string;
  location?: string;
  album?: string;
  camera?: string;
  lens?: string;
  hidden?: boolean;
  order?: number;
  wide?: boolean;
}

/**
 * Optional metadata keyed by path relative to `src/assets/photos/`.
 * Any image dropped into `src/assets/photos/` appears automatically without an entry here.
 *
 * Example:
 * "15.jpeg": {
 *   title: "Golden hour over campus",
 *   alt: "Warm evening light across the fields",
 *   location: "Kharagpur",
 *   album: "campus",
 * },
 */
export const PHOTO_META: Record<string, PhotoMetaOverride> = {
  // ".jpeg": { wide: true },
};
