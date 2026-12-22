// Tells Lovable preview hosts apart from the published site. This only selects behaviour
// (hiding unfinished staff screens from the public); it never authorises a user.
const PREVIEW_SUFFIXES = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"];
const LIVE_PREVIEW_SUFFIXES = [".lovableproject.com", ".lovableproject-dev.com"];

export function isPreviewHostname(rawHostname: string) {
  const hostname = rawHostname.toLowerCase();
  if (hostname === "localhost" || hostname === "127.0.0.1") return true;
  if (LIVE_PREVIEW_SUFFIXES.some((suffix) => hostname.endsWith(suffix))) return true;

  const suffix = PREVIEW_SUFFIXES.find((candidate) => hostname.endsWith(candidate));
  if (!suffix) return false;
  const labels = hostname.slice(0, -suffix.length).split(".");
  const first = labels[0] ?? "";
  if (/^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(first)) return labels.length <= 2;
  if (/^project--[0-9a-f-]{36}-dev$/.test(first)) return labels.length === 1;
  if (/^live--[0-9a-f-]{36}(?:-thr[_-][a-z0-9]+)?$/.test(first)) return labels.length === 2;
  return false;
}
