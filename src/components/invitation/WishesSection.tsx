/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useTransition, useRef } from "react";
import Image from "next/image";
import { Heart, MessageCircle, Bookmark, X, Lock, Loader2, MoreHorizontal, Edit2, ChevronDown, Pin } from "lucide-react";
import { cn } from "@/lib/utils";
import { addWishReply, toggleLikeWish, updateWish, getApprovedWishesPaginated } from "@/lib/actions/wishes";
import { toast } from "sonner";
import { motion, useInView, AnimatePresence } from "motion/react";

// ─── Types ──────────────────────────────────────────────────────────────────

interface WishReply {
  id?: string;
  wishId?: string;
  parentId?: string | null;
  name: string;
  message: string;
  isAdmin: boolean;
  createdAt: Date | string;
  children?: WishReply[];
}

interface WishPost {
  id: string;
  name: string;
  message: string;
  createdAt: Date | string;
  updatedAt?: Date | string;
  likes: number;
  isLiked: boolean;
  isSaved: boolean;
  replies: WishReply[];
  guestId?: string | null;
  isPinned?: boolean;
}

interface WishesSectionProps {
  guest: any;
  settings: any;
  invitation: any;
  initialWishes: any[];
  initialHasMore?: boolean;
  hasRSVP: boolean;
  isVerified?: boolean;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const AVATAR_GRADIENTS = [
  "from-rose-400 to-orange-400",
  "from-purple-400 to-pink-400",
  "from-sky-400 to-blue-500",
  "from-emerald-400 to-teal-500",
  "from-amber-400 to-orange-500",
  "from-fuchsia-400 to-purple-500",
];

// Gradient untuk card "foto" per post
const CARD_GRADIENTS = [
  ["from-rose-950 to-pink-900", "border-rose-800/30"],
  ["from-slate-900 to-purple-950", "border-purple-800/30"],
  ["from-amber-950 to-orange-900", "border-amber-800/30"],
  ["from-emerald-950 to-teal-900", "border-teal-800/30"],
  ["from-sky-950 to-blue-900", "border-sky-800/30"],
  ["from-fuchsia-950 to-violet-900", "border-violet-800/30"],
];

const QUICK_EMOJIS = ["❤️", "🙏", "🥹", "😍", "🎊", "💐", "✨", "🔥"];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getAvatarGradient(name: string) {
  const sum = name.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return AVATAR_GRADIENTS[sum % AVATAR_GRADIENTS.length];
}

function getCardGradient(name: string) {
  const sum = name.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return CARD_GRADIENTS[sum % CARD_GRADIENTS.length];
}

function getInitials(name: string) {
  const parts = name.trim().split(" ");
  if (parts.length >= 2 && parts[0] && parts[1]) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.substring(0, 2).toUpperCase();
}

function toTitleCase(str: string) {
  return str.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatTime(date: Date | string) {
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

function formatLikes(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(".0", "")} rb`;
  return n.toString();
}

// ─── Comment Tree Helper ──────────────────────────────────────────────────────

function buildReplyTree(flatReplies: WishReply[]): WishReply[] {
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

// ─── Recursive Reply Node Component ───────────────────────────────────────────

interface ReplyNodeProps {
  node: WishReply;
  depth: number;
  coupleHandle: string;
  hasRSVP: boolean;
  onReplyClick: (replyId: string, replyName: string) => void;
  parentName?: string;
}

function ReplyNode({ node, depth, coupleHandle, hasRSVP, onReplyClick, parentName }: ReplyNodeProps) {
  const displayName = node.isAdmin ? coupleHandle : toTitleCase(node.name);
  const avatarName = node.isAdmin ? coupleHandle : node.name;
  
  // Cap visual indentation at depth 1. Children at depth > 1 render inside depth 1 DOM container without extra indent.
  const indentClass = depth === 1 ? "ml-6 pl-3 border-l border-foreground/10 mt-3" : depth > 1 ? "mt-3" : "mt-4";

  return (
    <div className={cn("flex flex-col gap-2", indentClass)}>
      <div className="flex items-start gap-2.5">
        <Avatar name={avatarName} size="xs" />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-sans leading-relaxed">
            <span className="font-bold text-foreground mr-1.5">{displayName}</span>
            {node.isAdmin && (
              <span className="text-[8px] font-extrabold bg-foreground/10 text-foreground/50 px-1.5 py-0.5 rounded-full mr-1.5 font-sans">✓</span>
            )}
            <span className="text-foreground/80 break-words">
              {depth > 1 && parentName && (
                <span className="text-xs font-bold text-primary mr-1">
                  @{parentName}
                </span>
              )}
              {node.message}
            </span>
          </p>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-[10px] text-foreground/35 font-sans">{formatTime(node.createdAt)}</span>
            {hasRSVP && node.id && !node.id.startsWith("temp-") && (
              <button
                onClick={() => onReplyClick(node.id!, displayName)}
                className="text-[10px] font-bold text-foreground/45 hover:text-foreground cursor-pointer font-sans"
              >
                Balas
              </button>
            )}
          </div>
        </div>
        
        {/* Like per comment (Heart icon) */}
        <div className="flex flex-col items-center gap-0.5 shrink-0 mt-0.5">
          <Heart className="h-3.5 w-3.5 text-foreground/30 hover:text-rose-500 cursor-pointer transition-colors" strokeWidth={2} />
        </div>
      </div>

      {/* Recursively render children */}
      {node.children && node.children.length > 0 && (
        <div className="space-y-3">
          {node.children.map((child, cIdx) => (
            <ReplyNode
              key={child.id || `child-${cIdx}`}
              node={child}
              depth={depth + 1}
              coupleHandle={coupleHandle}
              hasRSVP={hasRSVP}
              onReplyClick={onReplyClick}
              parentName={displayName}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Avatar ──────────────────────────────────────────────────────────────────

function Avatar({ name, size = "md", hasStory = false }: { name: string; size?: "xs" | "sm" | "md" | "lg"; hasStory?: boolean }) {
  const gradient = getAvatarGradient(name);
  const dim = { xs: "w-6 h-6 text-[8px]", sm: "w-8 h-8 text-[10px]", md: "w-9 h-9 text-xs", lg: "w-11 h-11 text-sm" }[size];

  return (
    <div className={cn("rounded-full p-[2px] shrink-0", hasStory ? "bg-gradient-to-tr from-yellow-400 via-rose-500 to-purple-600" : "bg-transparent")}>
      <div className={cn("rounded-full bg-gradient-to-br flex items-center justify-center font-extrabold text-white select-none", gradient, dim, hasStory && "ring-1 ring-background")}>
        {getInitials(name)}
      </div>
    </div>
  );
}

// ─── Heart Button with animation ─────────────────────────────────────────────

function HeartBtn({ isLiked, count, onClick }: { isLiked: boolean; count: number; onClick: () => void }) {
  const [pop, setPop] = useState(false);
  const handle = () => { setPop(true); onClick(); setTimeout(() => setPop(false), 350); };
  return (
    <button onClick={handle} className="flex items-center gap-1.5 group cursor-pointer select-none">
      <Heart
        className={cn("h-[22px] w-[22px] transition-all duration-150", isLiked ? "fill-rose-500 text-rose-500" : "text-foreground", pop && "scale-[1.35]")}
        strokeWidth={isLiked ? 0 : 2.2}
      />
      <span className={cn("text-xs font-semibold font-sans", isLiked ? "text-rose-500" : "text-foreground/70")}>
        {formatLikes(count)}
      </span>
    </button>
  );
}

// ─── Comment Drawer (bottom sheet) ───────────────────────────────────────────

interface CommentDrawerProps {
  post: WishPost;
  guest: any;
  hasRSVP: boolean;
  coupleHandle: string;
  onClose: () => void;
  onAddReply: (postId: string, message: string, parentId?: string) => void;
  isPending: boolean;
  isVerified: boolean;
}

function CommentDrawer({ post, guest, hasRSVP, coupleHandle, onClose, onAddReply, isPending, isVerified }: CommentDrawerProps) {
  const [text, setText] = useState("");
  const [replyingTo, setReplyingTo] = useState<{ id: string; name: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Lock body scroll when drawer open
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  const handleEmoji = (emoji: string) => {
    setText((prev) => prev + emoji);
    inputRef.current?.focus();
  };

  const handleSubmit = () => {
    if (!text.trim()) return;
    onAddReply(post.id, text.trim(), replyingTo?.id);
    setText("");
    setReplyingTo(null);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[90] bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed bottom-0 left-0 right-0 z-[100] max-w-md mx-auto h-[85vh] bg-background rounded-t-3xl flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-bottom duration-300">

        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full bg-foreground/20" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-foreground/8 shrink-0">
          <div className="w-8" />
          <p className="text-sm font-bold text-foreground font-sans">Komentar</p>
          <button onClick={onClose} className="text-foreground/50 hover:text-foreground cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Original post caption */}
        <div className="flex items-start gap-3 px-5 py-3.5 border-b border-foreground/8 shrink-0">
          <Avatar name={post.name} size="sm" />
          <div className="flex-1">
            <p className="text-xs font-sans">
              <span className="font-bold text-foreground mr-1.5">{toTitleCase(post.name)}</span>
              <span className="text-foreground/75">{post.message}</span>
            </p>
            <p className="text-[10px] text-foreground/35 font-sans mt-1">{formatTime(post.createdAt)}</p>
          </div>
        </div>

        {/* Comments list */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain px-5 py-3 space-y-5">
          {post.replies.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-sm text-foreground/30 font-sans">Belum ada komentar</p>
              <p className="text-xs text-foreground/20 font-sans mt-1">Jadilah yang pertama berkomentar</p>
            </div>
          ) : (
            buildReplyTree(post.replies).map((reply, idx) => (
              <ReplyNode
                key={reply.id || `reply-${idx}`}
                node={reply}
                depth={0}
                coupleHandle={coupleHandle}
                hasRSVP={hasRSVP}
                onReplyClick={(id, name) => {
                  setReplyingTo({ id, name });
                  inputRef.current?.focus();
                }}
              />
            ))
          )}
        </div>

        {/* Bottom: emoji row + input */}
        <div className="shrink-0 border-t border-foreground/8 pb-safe">
          {/* Replying banner */}
          {replyingTo && (
            <div className="flex items-center justify-between px-5 py-2 bg-foreground/[0.03] border-b border-foreground/5 shrink-0 animate-in slide-in-from-bottom-2 duration-200">
              <p className="text-[10px] text-foreground/50 font-sans">
                Membalas <span className="font-bold text-primary">@{replyingTo.name}</span>
              </p>
              <button
                onClick={() => setReplyingTo(null)}
                className="text-foreground/40 hover:text-foreground cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          {/* Quick emoji */}
          <div className="flex items-center justify-between px-5 py-2.5 border-b border-foreground/5">
            {QUICK_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => handleEmoji(emoji)}
                className="text-xl cursor-pointer hover:scale-125 transition-transform duration-150 select-none"
              >
                {emoji}
              </button>
            ))}
          </div>

          {/* Input row */}
          <div className="flex items-center gap-3 px-4 py-3">
            {guest && <Avatar name={guest.name || "T"} size="sm" />}

            {!isVerified ? (
              <div className="flex-1 flex items-center gap-2 bg-foreground/5 border border-foreground/10 rounded-full px-4 py-2.5">
                <Lock className="h-3 w-3 text-foreground/25 shrink-0" />
                <span className="text-[11px] text-foreground/35 font-sans">Tautan resmi diperlukan untuk komentar...</span>
              </div>
            ) : hasRSVP ? (
              <div className="flex-1 flex items-center gap-2 bg-foreground/5 border border-foreground/10 rounded-full px-4 py-2.5">
                <input
                  ref={inputRef}
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                  placeholder={replyingTo ? `Balas @${replyingTo.name}...` : "Tulis doa dan ucapan..."}
                  disabled={isPending}
                  className="flex-1 bg-transparent text-xs text-foreground placeholder:text-foreground/30 focus:outline-none font-sans min-w-0"
                />
                {text.trim() && (
                  <button
                    onClick={handleSubmit}
                    disabled={isPending}
                    className="text-[11px] font-extrabold text-primary disabled:opacity-40 cursor-pointer shrink-0 font-sans flex items-center gap-1"
                  >
                    {isPending ? (
                      <>
                        <Loader2 className="h-3 w-3 animate-spin" />
                        <span>Kirim...</span>
                      </>
                    ) : (
                      <span>Kirim</span>
                    )}
                  </button>
                )}
              </div>
            ) : (
              <div className="flex-1 flex items-center gap-2 bg-foreground/5 border border-foreground/10 rounded-full px-4 py-2.5">
                <Lock className="h-3 w-3 text-foreground/25 shrink-0" />
                <span className="text-xs text-foreground/30 font-sans">Isi RSVP untuk berkomentar...</span>
              </div>
            )}
          </div>
        </div>

      </div>
    </>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function WishesSection({ guest, settings, initialWishes, initialHasMore = false, hasRSVP, isVerified = false }: WishesSectionProps) {
  const [posts, setPosts] = useState<WishPost[]>([]);
  const [openCommentPostId, setOpenCommentPostId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [activeMenuPostId, setActiveMenuPostId] = useState<string | null>(null);
  const [editingWishPost, setEditingWishPost] = useState<WishPost | null>(null);

  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const coverImage = settings.galleries?.[0]?.imageUrl || null;

  // Nama pasangan mempelai sebagai identitas admin — misal "Bicot & Ara"
  const coupleHandle =
    settings.groom?.nickname && settings.bride?.nickname
      ? `${settings.groom.nickname} & ${settings.bride.nickname}`
      : "Mempelai";

  useEffect(() => {
    if (initialWishes) {
      // Get liked wish IDs from localStorage to initialize isLiked
      let likedIds: string[] = [];
      try {
        const stored = localStorage.getItem("wedding_liked_wishes");
        if (stored) likedIds = JSON.parse(stored);
      } catch (e) {
        console.error("Failed to parse liked wishes from localStorage", e);
      }

      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPosts(initialWishes.map((w) => ({
        id: w.id,
        name: w.name,
        message: w.message,
        createdAt: w.createdAt,
        updatedAt: w.updatedAt,
        likes: w.likesCount ?? 0,
        isLiked: likedIds.includes(w.id),
        isSaved: false,
        replies: (w.replies ?? []).map((r: any) => ({
          id: r.id, 
          wishId: r.wishId,
          parentId: r.parentId,
          name: r.name, 
          message: r.message, 
          isAdmin: r.isAdmin ?? false, 
          createdAt: r.createdAt,
        })),
        guestId: w.guestId,
        isPinned: w.isPinned,
      })));
      setPage(0);
      setHasMore(initialHasMore);
    }
  }, [initialWishes, initialHasMore]);

  const handleToggleLike = (id: string) => {
    const post = posts.find((p) => p.id === id);
    if (!post) return;

    const newIsLiked = !post.isLiked;
    const newLikesCount = newIsLiked ? post.likes + 1 : Math.max(0, post.likes - 1);

    // 1. Optimistic UI update on Client
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, isLiked: newIsLiked, likes: newLikesCount }
          : p
      )
    );

    // 2. Persist in localStorage
    try {
      const stored = localStorage.getItem("wedding_liked_wishes");
      let likedIds: string[] = stored ? JSON.parse(stored) : [];
      if (newIsLiked) {
        if (!likedIds.includes(id)) likedIds.push(id);
      } else {
        likedIds = likedIds.filter((x) => x !== id);
      }
      localStorage.setItem("wedding_liked_wishes", JSON.stringify(likedIds));
    } catch (e) {
      console.error("Failed to persist liked wishes", e);
    }

    // 3. Call Server Action
    startTransition(async () => {
      const res = await toggleLikeWish(id, newIsLiked);
      if (!res.success) {
        // Fallback: revert if server failed
        setPosts((prev) =>
          prev.map((p) =>
            p.id === id
              ? { ...p, isLiked: post.isLiked, likes: post.likes }
              : p
          )
        );
        toast.error("Gagal menyukai ucapan");
      } else if (res.likesCount !== undefined) {
        // Sync with exact db count returned by server
        setPosts((prev) =>
          prev.map((p) =>
            p.id === id
              ? { ...p, likes: res.likesCount }
              : p
          )
        );
      }
    });
  };

  const handleToggleSave = (id: string) => {
    setPosts((prev) => prev.map((p) => p.id === id ? { ...p, isSaved: !p.isSaved } : p));
  };

  const handleAddReply = (postId: string, message: string, parentId?: string) => {
    if (!guest) return;
    const name = guest.name || "Tamu Undangan";

    startTransition(async () => {
      const optimistic: WishReply = {
        id: `temp-${Date.now()}`,
        wishId: postId,
        parentId: parentId || null,
        name,
        message,
        isAdmin: false,
        createdAt: new Date(),
      };
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, replies: [...p.replies, optimistic] } : p
        )
      );

      const res = await addWishReply(postId, name, message, false, guest.id, guest.slug, parentId);
      if (res.success) {
        toast.success("Komentar berhasil terkirim!");
      } else {
        toast.error(res.error || "Gagal mengirim komentar");
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId ? { ...p, replies: p.replies.filter((r) => r.id !== optimistic.id) } : p
          )
        );
      }
    });
  };

  const handleSaveWish = async (postId: string, newMessage: string) => {
    if (!guest) return;

    // 1. Optimistic UI update
    const previousPosts = [...posts];
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              message: newMessage,
              updatedAt: new Date(), // Set updatedAt to now to trigger "(disunting)"
            }
          : p
      )
    );

    // 2. Call Server Action to update the database
    startTransition(async () => {
      const res = await updateWish(newMessage, guest.id, guest.slug);
      if (res.success) {
        toast.success("Ucapan berhasil diperbarui!");
      } else {
        toast.error(res.error || "Gagal memperbarui ucapan");
        // Fallback: revert optimistic update
        setPosts(previousPosts);
      }
    });
  };

  const handleLoadMore = async () => {
    if (isLoadingMore) return;
    setIsLoadingMore(true);
    const nextPage = page + 1;
    const res = await getApprovedWishesPaginated(nextPage, 5);
    if (res.success && res.data) {
      let likedIds: string[] = [];
      try {
        const stored = localStorage.getItem("wedding_liked_wishes");
        if (stored) likedIds = JSON.parse(stored);
      } catch (e) {
        console.error("Failed to parse liked wishes", e);
      }

      const newPosts = res.data.map((w: any) => ({
        id: w.id,
        name: w.name,
        message: w.message,
        createdAt: w.createdAt,
        updatedAt: w.updatedAt,
        likes: w.likesCount ?? 0,
        isLiked: likedIds.includes(w.id),
        isSaved: false,
        replies: (w.replies ?? []).map((r: any) => ({
          id: r.id,
          wishId: r.wishId,
          parentId: r.parentId,
          name: r.name,
          message: r.message,
          isAdmin: r.isAdmin ?? false,
          createdAt: r.createdAt,
        })),
        guestId: w.guestId,
        isPinned: w.isPinned,
      }));

      setPosts((prev) => [...prev, ...newPosts]);
      setPage(nextPage);
      setHasMore(res.hasMore ?? false);
    } else {
      toast.error("Gagal memuat lebih banyak ucapan");
    }
    setIsLoadingMore(false);
  };

  const openPost = posts.find((p) => p.id === openCommentPostId);

  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: false, margin: "-20% 0px -20% 0px" });

  return (
    <>
      <section id="wishes" className="scroll-mt-20 pb-24 snap-start snap-always" ref={sectionRef}>

        {/* ── Section label ── */}
        <motion.div
          className="px-4 pt-10 pb-5 max-w-md mx-auto"
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <div className="flex items-center gap-2">
            <div className="h-px flex-1 bg-foreground/10" />
            <span className="text-[10px] font-extrabold tracking-[0.2em] uppercase text-foreground/30 font-sans">
              Do'a Restu
            </span>
            <div className="h-px flex-1 bg-foreground/10" />
          </div>
        </motion.div>

        {/* ── Feed ── */}
        <div className="max-w-md mx-auto">
          {posts.length > 0 ? (
            posts.map((post, postIndex) => {
              const [bg, border] = getCardGradient(post.name);
              const latestComment = post.replies[post.replies.length - 1];

              return (
                <motion.article
                  key={post.id}
                  initial={{ opacity: 0, y: 32 }}
                  animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }}
                  transition={{ duration: 0.5, ease: "easeOut", delay: Math.min(postIndex * 0.07, 0.3) }}
                  className="mb-6"
                >

                  {/* ── Post header: avatar + name ── */}
                  <div className="flex items-center gap-2.5 px-4 pb-2.5">
                    <Avatar name={post.name} size="md" hasStory={post.isLiked} />
                    <div className="flex-1">
                      <p className="text-xs font-bold text-foreground font-sans leading-none">{toTitleCase(post.name)}</p>
                      <p className="text-[10px] text-foreground/40 font-sans mt-0.5 flex items-center gap-1">
                        {post.isPinned && (
                          <span className="flex items-center gap-0.5 text-primary font-bold mr-1 shrink-0">
                            <Pin className="h-2.5 w-2.5 fill-primary text-primary rotate-45 shrink-0" />
                            <span>Disematkan</span>
                            <span className="text-foreground/20 font-normal ml-1">•</span>
                          </span>
                        )}
                        <span>{formatTime(post.createdAt)}</span>
                        {post.updatedAt && (new Date(post.updatedAt).getTime() - new Date(post.createdAt).getTime() > 10000) && (
                          <span className="text-[9px] text-foreground/35 font-medium ml-1.5 font-sans italic">
                            • (disunting)
                          </span>
                        )}
                      </p>
                    </div>
                    {isVerified && guest && post.guestId === guest.id ? (
                      <div className="relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMenuPostId(activeMenuPostId === post.id ? null : post.id);
                          }}
                          className="p-1.5 hover:bg-foreground/5 rounded-full cursor-pointer transition-colors"
                        >
                          <MoreHorizontal className="h-4 w-4 text-foreground/60 hover:text-foreground" />
                        </button>
                        
                        <AnimatePresence>
                          {activeMenuPostId === post.id && (
                            <>
                              {/* Backdrop to close dropdown */}
                              <div
                                className="fixed inset-0 z-30"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveMenuPostId(null);
                                }}
                              />
                              <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: -5 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: -5 }}
                                transition={{ duration: 0.15 }}
                                className="absolute right-0 mt-1 w-28 rounded-xl bg-background/95 border border-foreground/10 shadow-lg py-1 z-40 backdrop-blur-md"
                              >
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveMenuPostId(null);
                                    setEditingWishPost(post);
                                  }}
                                  className="w-full px-3 py-2 text-left text-xs font-semibold text-foreground/80 hover:text-foreground hover:bg-foreground/5 flex items-center gap-2 cursor-pointer font-sans"
                                >
                                  <Edit2 className="h-3.5 w-3.5" />
                                  Sunting
                                </button>
                              </motion.div>
                            </>
                          )}
                        </AnimatePresence>
                      </div>
                    ) : (
                      <div className="flex gap-[3px] items-center">
                        {[0, 1, 2].map((i) => <div key={i} className="w-1 h-1 rounded-full bg-foreground/25" />)}
                      </div>
                    )}
                  </div>

                  {/* ── "Foto" = gradient card dengan pesan ── */}
                  <div className={cn("w-full mx-0 relative overflow-hidden", coverImage ? "aspect-[4/5]" : "aspect-[4/3]")}>
                    {coverImage ? (
                      <Image
                        src={coverImage}
                        alt="Wedding photo"
                        fill
                        sizes="(max-width: 768px) 100vw, 448px"
                        className="object-cover"
                      />
                    ) : null}
                    {/* Gradient overlay + message */}
                    <div className={cn(
                      "absolute inset-0 bg-gradient-to-br flex items-center justify-center p-8 border-y",
                      bg, border,
                      coverImage && "bg-opacity-80"
                    )}>
                      {/* Decorative quotes */}
                      <div className="absolute top-6 left-7 text-6xl text-white/10 font-serif leading-none select-none">"</div>
                      <div className="absolute bottom-4 right-7 text-6xl text-white/10 font-serif leading-none select-none rotate-180">"</div>
                      <p className="text-white/90 text-base sm:text-lg font-serif italic text-center leading-relaxed z-10 relative max-w-[280px]">
                        {post.message}
                      </p>
                    </div>
                  </div>

                  {/* ── Action bar ── */}
                  <div className="flex items-center px-4 pt-3 pb-1">
                    {/* Left: Heart + Comment */}
                    <div className="flex items-center gap-4 flex-1">
                      <HeartBtn
                        isLiked={post.isLiked}
                        count={post.likes}
                        onClick={() => handleToggleLike(post.id)}
                      />
                      <button
                        onClick={() => setOpenCommentPostId(post.id)}
                        className="flex items-center gap-1.5 cursor-pointer select-none group"
                      >
                        <MessageCircle className="h-[22px] w-[22px] text-foreground group-hover:text-foreground/70 transition-colors" strokeWidth={2.2} />
                        {post.replies.length > 0 && (
                          <span className="text-xs font-semibold text-foreground/70 font-sans">{post.replies.length}</span>
                        )}
                      </button>
                    </div>
                    {/* Right: Bookmark */}
                    <button onClick={() => handleToggleSave(post.id)} className="cursor-pointer select-none">
                      <Bookmark
                        className={cn("h-[22px] w-[22px] transition-all duration-200", post.isSaved ? "fill-foreground text-foreground" : "text-foreground")}
                        strokeWidth={2.2}
                      />
                    </button>
                  </div>

                  {/* ── Latest comment preview ── */}
                  {latestComment && (
                    <div className="px-4 pb-2">
                      <button
                        onClick={() => setOpenCommentPostId(post.id)}
                        className="text-left w-full group"
                      >
                        {post.replies.length > 1 && (
                          <p className="text-[11px] font-semibold text-foreground/40 font-sans mb-1">
                            Lihat semua {post.replies.length} komentar
                          </p>
                        )}
                        <p className="text-xs font-sans text-foreground/70 line-clamp-2">
                          <span className="font-bold text-foreground mr-1">
                            {latestComment.isAdmin ? coupleHandle : toTitleCase(latestComment.name)}
                          </span>
                          {latestComment.isAdmin && (
                            <span className="text-[8px] font-extrabold bg-foreground/10 text-foreground/50 px-1.5 py-0.5 rounded-full mr-1">
                              ✓
                            </span>
                          )}
                          {latestComment.message}
                        </p>
                      </button>
                    </div>
                  )}

                  {/* ── Comment input trigger ── */}
                  <button
                    onClick={() => setOpenCommentPostId(post.id)}
                    className="flex items-center gap-2.5 px-4 py-1.5 w-full group"
                  >
                    {guest && <Avatar name={guest.name || "T"} size="xs" />}
                    <span className="text-xs text-foreground/30 font-sans flex-1 text-left">
                      {hasRSVP ? "Tulis doa dan ucapan..." : (
                        <span className="flex items-center gap-1.5">
                          <Lock className="h-2.5 w-2.5" />
                          Isi RSVP untuk berkomentar
                        </span>
                      )}
                    </span>
                  </button>

                  {/* Divider */}
                  <div className="mx-4 mt-3 h-px bg-foreground/8" />

                </motion.article>
              );
            })
          ) : (
            <div className="py-16 text-center px-4">
              <div className="w-16 h-16 rounded-full border-2 border-foreground/10 flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="h-7 w-7 text-foreground/15" strokeWidth={1.5} />
              </div>
              <p className="text-sm font-bold text-foreground/30 font-sans">Belum ada ucapan</p>
              <p className="text-xs text-foreground/20 font-sans mt-1">Jadilah yang pertama memberi doa restu</p>
            </div>
          )}
        </div>

        {hasMore && (
          <div className="flex justify-center pt-2 pb-8">
            <button
              onClick={handleLoadMore}
              disabled={isLoadingMore}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 hover:text-white transition-all text-xs font-semibold font-sans tracking-wide shadow-lg shadow-black/20 cursor-pointer disabled:opacity-50"
            >
              {isLoadingMore ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Memuat...</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" />
                  <span>Muat Lebih Banyak</span>
                </>
              )}
            </button>
          </div>
        )}

      </section>

      {/* ── Comment Drawer ── */}
      {openPost && (
        <CommentDrawer
          post={openPost}
          guest={guest}
          hasRSVP={hasRSVP}
          coupleHandle={coupleHandle}
          onClose={() => setOpenCommentPostId(null)}
          onAddReply={handleAddReply}
          isPending={isPending}
          isVerified={isVerified}
        />
      )}

      {/* ── Edit Wish Modal ── */}
      <AnimatePresence>
        {editingWishPost && (
          <EditWishModal
            post={editingWishPost}
            onClose={() => setEditingWishPost(null)}
            onSave={async (newMessage) => {
              await handleSaveWish(editingWishPost.id, newMessage);
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
}

interface EditWishModalProps {
  post: WishPost;
  onClose: () => void;
  onSave: (message: string) => Promise<void>;
}

function EditWishModal({ post, onClose, onSave }: EditWishModalProps) {
  const [message, setMessage] = useState(post.message);
  const [isSaving, setIsSaving] = useState(false);
  const maxChars = 200;

  const handleSave = async () => {
    if (!message.trim()) {
      toast.error("Ucapan tidak boleh kosong!");
      return;
    }
    setIsSaving(true);
    try {
      await onSave(message.trim());
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Gagal menyimpan perubahan");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      {/* Premium blur backdrop overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-md"
      />
      
      {/* Modal Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 350 }}
        className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-white/10 bg-black/40 p-6 shadow-2xl backdrop-blur-xl z-10"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-col items-center text-center mt-2 mb-5">
          <Avatar name={post.name} size="lg" />
          <h3 className="text-sm font-bold text-white mt-3 font-sans">Sunting Doa & Ucapan</h3>
          <p className="text-[10px] text-white/40 font-sans mt-0.5">Ubah ucapan indah Anda untuk kedua mempelai</p>
        </div>

        <div className="space-y-4">
          <div className="relative">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value.slice(0, maxChars))}
              placeholder="Tulis ucapan selamat dan doa terbaik..."
              className="w-full h-32 bg-white/5 border border-white/10 rounded-2xl p-4 text-xs text-white placeholder:text-white/20 focus:outline-none focus:border-primary/50 transition-all font-sans resize-none"
            />
            <div className="absolute bottom-3 right-3 text-[9px] text-white/30 font-sans font-bold">
              {message.length}/{maxChars}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={isSaving}
              className="flex-1 py-3 rounded-2xl bg-white/5 hover:bg-white/10 text-xs font-bold text-white border border-white/5 transition-colors cursor-pointer disabled:opacity-50 font-sans"
            >
              Batal
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving || !message.trim()}
              className="flex-1 py-3 rounded-2xl bg-primary hover:bg-primary-hover text-xs font-extrabold text-white flex items-center justify-center gap-1.5 shadow-lg shadow-primary/20 transition-colors cursor-pointer disabled:opacity-50 font-sans"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <span>Simpan</span>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
