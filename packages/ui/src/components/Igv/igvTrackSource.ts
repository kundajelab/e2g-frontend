// IGVF download links (https://api.data.igvf.org/...) can't be loaded by the
// browser directly: IGVF answers with a redirect that has no CORS header. The
// backend re-serves them from our own origin at /api/tracks/igvf, which also
// turns the candidate-elements TSV into BED. Tracks keep their original IGVF
// URL as `trackUrl` (used for identity and in exported sessions); only the URL
// handed to igv.js changes.

const IGVF_PREFIX = "https://api.data.igvf.org/";
const PROXY_PREFIX = "/api/tracks/igvf?url=";

export interface IgvTrackSource {
  url: string;
  /** Set when igv.js can't infer the format from the URL's extension. */
  format?: string;
}

export function igvTrackSource(trackUrl: string, trackType: string): IgvTrackSource {
  if (!trackUrl.startsWith(IGVF_PREFIX)) return { url: trackUrl };

  const url = PROXY_PREFIX + encodeURIComponent(trackUrl);
  const path = trackUrl.toLowerCase();
  if (trackType === "Elements" || /\.tsv(\.gz)?$/.test(path) || /\.bed(\.gz)?$/.test(path)) {
    return { url, format: "bed" };
  }
  if (/\.bedpe(\.gz)?$/.test(path)) return { url, format: "bedpe" };
  return { url };
}

/** Inverse of igvTrackSource's URL rewrite: the original IGVF URL for a proxied one. */
export function originalTrackUrl(url: string): string {
  if (!url.startsWith(PROXY_PREFIX)) return url;
  try {
    return decodeURIComponent(url.slice(PROXY_PREFIX.length));
  } catch {
    return url;
  }
}
