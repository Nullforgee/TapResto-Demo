export function publicImage(path) {
  if (typeof path !== "string" || !path) return path;
  const base = (process.env.PUBLIC_URL || "").replace(/\/$/, "");
  if (/^\/?images\//.test(path)) {
    return base + "/" + path.replace(/^\//, "");
  }
  return path;
}
