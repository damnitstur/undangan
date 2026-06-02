import type { WishReply } from "./wishes.types";

// ─── Constants ───────────────────────────────────────────────────────────────

export const AVATAR_GRADIENTS = [
  "from-rose-400 to-orange-400",
  "from-purple-400 to-pink-400",
  "from-sky-400 to-blue-500",
  "from-emerald-400 to-teal-500",
  "from-amber-400 to-orange-500",
  "from-fuchsia-400 to-purple-500",
];

// Gradient untuk card "foto" per post
export const CARD_GRADIENTS = [
  ["from-rose-950 to-pink-900", "border-rose-800/30"],
  ["from-slate-900 to-purple-950", "border-purple-800/30"],
  ["from-amber-950 to-orange-900", "border-amber-800/30"],
  ["from-emerald-950 to-teal-900", "border-teal-800/30"],
  ["from-sky-950 to-blue-900", "border-sky-800/30"],
  ["from-fuchsia-950 to-violet-900", "border-violet-800/30"],
];

export const QUICK_EMOJIS = ["❤️", "🙏", "🥹", "😍", "🎊", "💐", "✨", "🔥"];

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function getAvatarGradient(name: string) {
  const sum = name.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return AVATAR_GRADIENTS[sum % AVATAR_GRADIENTS.length];
}

export function getCardGradient(name: string) {
  const sum = name.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return CARD_GRADIENTS[sum % CARD_GRADIENTS.length];
}

export function getInitials(name: string) {
  const parts = name.trim().split(" ");
  if (parts.length >= 2 && parts[0] && parts[1]) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.substring(0, 2).toUpperCase();
}

export function toTitleCase(str: string) {
  return str.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

export function formatTime(date: Date | string) {
  const now = new Date();
  const d = new Date(date);
  const ms = Math.abs(now.getTime() - d.getTime());
  const mins = Math.floor(ms / 60000);
  const hours = Math.floor(ms / 3600000);
  const days = Math.floor(ms / 86400000);
  const weeks = Math.floor(days / 7);
  if (mins < 1) return "baru saja";
  if (mins < 60) return `${mins} menit`;
  if (hours < 24) return `${hours} jam`;
  if (days < 7) return `${days} hari`;
  if (weeks < 4) return `${weeks} minggu`;
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

export function formatLikes(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(".0", "")} rb`;
  return n.toString();
}

// ─── Comment Tree Helper ──────────────────────────────────────────────────────

export function buildReplyTree(flatReplies: WishReply[]): WishReply[] {
  const map: Record<string, WishReply & { children: WishReply[] }> = {};
  const roots: WishReply[] = [];

  // First pass: create mapping
  flatReplies.forEach((reply) => {
    if (reply.id) {
      map[reply.id] = { ...reply, children: [] };
    }
  });

  // Second pass: hook children to their parent, or push to roots if parent is not in the map
  flatReplies.forEach((reply) => {
    if (reply.id) {
      const node = map[reply.id];
      if (reply.parentId && map[reply.parentId]) {
        map[reply.parentId].children.push(node);
      } else {
        roots.push(node);
      }
    } else {
      // Optimistic or replies without ID are treated as root for now
      roots.push({ ...reply, children: [] });
    }
  });

  return roots;
}
