const PLAYER_HOST = "player.vimeo.com";
const PLAYER_PATH = /^\/video\/\d+$/;

/**
 * Convierte la vimeo_url guardada en el CRM en la URL del iframe.
 * Conserva el parametro `h` (hash de privacidad) si la URL lo trae.
 * Devuelve null si no es una URL de reproductor de Vimeo valida.
 */
export const buildEmbedUrl = (rawUrl) => {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return null;
    if (parsed.hostname !== PLAYER_HOST) return null;
    if (!PLAYER_PATH.test(parsed.pathname)) return null;

    parsed.searchParams.set("badge", "0");
    parsed.searchParams.set("autopause", "0");
    parsed.searchParams.set("player_id", "0");
    parsed.searchParams.set("app_id", "58479");
    return parsed.toString();
  } catch {
    return null;
  }
};

export const formatDuration = (totalSeconds) => {
  if (typeof totalSeconds !== "number" || totalSeconds <= 0) return "";
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${minutes}:${ss}`;
};

/** "2026-12-28 21:05:00" -> "28 de diciembre de 2026" */
export const formatDate = (value) => {
  if (!value) return "";
  const date = new Date(String(value).replace(" ", "T"));
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" });
};
