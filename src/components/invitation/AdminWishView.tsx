/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useTransition } from "react";
import { Heart, MessageCircle, LogOut, ShieldCheck, Bookmark, Search, X, Pin, BadgeCheck, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { addWishReply, toggleLikeWish, togglePinWish, deleteWish } from "@/lib/actions/wishes";
import { toast } from "sonner";
import { signOut } from "next-auth/react";
import { PushNotificationRegister } from "./PushNotificationRegister";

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
  likes: number;
  isLiked: boolean;
  isSaved: boolean;
  replies: WishReply[];
  isPinned?: boolean;
}

interface AdminWishViewProps {
  wishes: any[];
  adminName: string;
}

const AVATAR_GRADIENTS = [
  "from-rose-400 to-orange-400",
  "from-purple-400 to-pink-400",
  "from-sky-400 to-blue-500",
  "from-emerald-400 to-teal-500",
  "from-amber-400 to-orange-500",
  "from-fuchsia-400 to-purple-500",
];

function getAvatarGradient(name: string) {
  const sum = name.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return AVATAR_GRADIENTS[sum % AVATAR_GRADIENTS.length];
}

function getInitials(name: string) {
  const parts = name.trim().split(" ");
  if (parts.length >= 2 && parts[0] && parts[1]) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}

function formatRelativeTime(date: Date | string) {
  const now = new Date();
  const d = new Date(date);
  const diffMs = Math.abs(now.getTime() - d.getTime());
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffWeeks = Math.floor(diffDays / 7);
  if (diffMins < 1) return "Baru saja";
  if (diffMins < 60) return `${diffMins} menit lalu`;
  if (diffHours < 24) return `${diffHours} jam lalu`;
  if (diffDays < 7) return `${diffDays} hari lalu`;
  if (diffWeeks < 4) return `${diffWeeks} minggu lalu`;
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

function formatLikeCount(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(".0", "")} rb`;
  return n.toString();
}

function Avatar({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const gradient = getAvatarGradient(name);
  const sizeClass = { sm: "w-7 h-7 text-[9px]", md: "w-9 h-9 text-[11px]", lg: "w-11 h-11 text-xs" }[size];
  return (
    <div className={cn("rounded-full bg-gradient-to-br flex items-center justify-center font-bold shrink-0 select-none", gradient, sizeClass)}>
      <span className="text-white font-extrabold">{getInitials(name)}</span>
    </div>
  );
}

function HeartButton({ isLiked, onClick }: { isLiked: boolean; onClick: () => void }) {
  const [animate, setAnimate] = useState(false);
  const handleClick = () => { setAnimate(true); onClick(); setTimeout(() => setAnimate(false), 400); };
  return (
    <button onClick={handleClick} className="cursor-pointer select-none">
      <Heart
        className={cn("h-[26px] w-[26px] transition-all duration-200", isLiked ? "fill-rose-500 text-rose-500" : "text-foreground", animate && "scale-125")}
        strokeWidth={isLiked ? 0 : 2}
      />
    </button>
  );
}

// ─── Threading & Trees Helpers ────────────────────────────────────────────────

function toTitleCase(str: string) {
  return str.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

function buildReplyTree(flatReplies: WishReply[]): WishReply[] {
  const map: Record<string, WishReply & { children: WishReply[] }> = {};
  const roots: WishReply[] = [];

  flatReplies.forEach((reply) => {
    if (reply.id) {
      map[reply.id] = { ...reply, children: [] };
    }
  });

  flatReplies.forEach((reply) => {
    if (reply.id) {
      const node = map[reply.id];
      if (reply.parentId && map[reply.parentId]) {
        map[reply.parentId].children.push(node);
      } else {
        roots.push(node);
      }
    } else {
      roots.push({ ...reply, children: [] });
    }
  });

  return roots;
}

// ─── Recursive Admin Reply Node Component ─────────────────────────────────────

interface AdminReplyNodeProps {
  node: WishReply;
  depth: number;
  coupleHandle: string;
  postId: string;
  onReplyClick: (replyId: string, replyName: string, postId: string) => void;
  parentName?: string;
}

function AdminReplyNode({ node, depth, coupleHandle, postId, onReplyClick, parentName }: AdminReplyNodeProps) {
  const displayName = node.isAdmin ? coupleHandle : toTitleCase(node.name);
  const avatarName = node.isAdmin ? coupleHandle : node.name;
  
  const indentClass = depth === 1 ? "ml-6 pl-2.5 border-l border-foreground/10 mt-2" : depth > 1 ? "mt-2" : "mt-2.5";

  return (
    <div className={cn("flex flex-col gap-1.5", indentClass)}>
      <div className="flex gap-2 items-start">
        <Avatar name={avatarName} size="sm" />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-sans leading-relaxed">
            <span className={cn("font-bold mr-1.5", node.isAdmin ? "text-foreground/80" : "text-foreground")}>
              {displayName}
            </span>
            {node.isAdmin && (
              <BadgeCheck className="inline-block h-3.5 w-3.5 fill-blue-500 stroke-background align-middle -mt-0.5 mr-1" />
            )}
            <span className="text-foreground/80 font-normal break-words">
              {depth > 1 && parentName && (
                <span className="text-xs font-bold text-primary mr-1 font-sans">
                  @{parentName}
                </span>
              )}
              {node.message}
            </span>
          </p>
          <div className="flex items-center gap-3 mt-0.5">
            <span className="text-[10px] text-foreground/35 font-sans">{formatRelativeTime(node.createdAt)}</span>
            {node.id && !node.id.startsWith("temp-") && (
              <button
                onClick={() => onReplyClick(node.id!, displayName, postId)}
                className="text-[10px] font-bold text-foreground/45 hover:text-foreground cursor-pointer font-sans"
              >
                Balas
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Recursive children rendering */}
      {node.children && node.children.length > 0 && (
        <div className="space-y-2">
          {node.children.map((child, cIdx) => (
            <AdminReplyNode
              key={child.id || `child-${cIdx}`}
              node={child}
              depth={depth + 1}
              coupleHandle={coupleHandle}
              postId={postId}
              onReplyClick={onReplyClick}
              parentName={displayName}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminWishView({ wishes, adminName }: AdminWishViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [posts, setPosts] = useState<WishPost[]>(() =>
    wishes.map((w) => ({
      id: w.id,
      name: w.name,
      message: w.message,
      createdAt: w.createdAt,
      likes: w.likesCount ?? 0,
      isLiked: false,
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
      isPinned: w.isPinned,
    }))
  );
  const [activeCommentId, setActiveCommentId] = useState<string | null>(null);
  const [replyingTo, setReplyingTo] = useState<{ id: string; name: string; postId: string } | null>(null);
  const [commentText, setCommentText] = useState("");
  const [isPending, startTransition] = useTransition();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    let likedIds: string[] = [];
    try {
      const stored = localStorage.getItem("wedding_liked_wishes");
      if (stored) likedIds = JSON.parse(stored);
    } catch (e) {
      console.error("Failed to parse liked wishes from localStorage", e);
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPosts((prev) =>
      prev.map((p) => ({
        ...p,
        isLiked: likedIds.includes(p.id),
      }))
    );
  }, []);

  const handleToggleLike = (id: string) => {
    const post = posts.find((p) => p.id === id);
    if (!post) return;

    const newIsLiked = !post.isLiked;
    const newLikesCount = newIsLiked ? post.likes + 1 : Math.max(0, post.likes - 1);

    // 1. Client-side optimistic update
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

    // 3. Call server action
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
        toast.error("Gagal memproses suka");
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

  const handleTogglePin = (id: string) => {
    const post = posts.find((p) => p.id === id);
    if (!post) return;

    const newIsPinned = !post.isPinned;

    // 1. Client-side optimistic update
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isPinned: newIsPinned } : p))
    );

    // 2. Call server action
    startTransition(async () => {
      const res = await togglePinWish(id, newIsPinned);
      if (res.success) {
        toast.success(newIsPinned ? "Ucapan disematkan!" : "Sematkan ucapan dilepas.");
      } else {
        toast.error(res.error || "Gagal menyematkan ucapan");
        // Fallback: rollback optimistic update
        setPosts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, isPinned: post.isPinned } : p))
        );
      }
    });
  };

  const handleDeletePost = (id: string) => {
    if (confirmDeleteId !== id) {
      // First click — ask for confirmation
      setConfirmDeleteId(id);
      return;
    }
    // Second click — execute delete
    setConfirmDeleteId(null);
    setPosts((prev) => prev.filter((p) => p.id !== id));
    startTransition(async () => {
      const res = await deleteWish(id);
      if (!res.success) {
        toast.error(res.error || "Gagal menghapus ucapan");
        // Re-fetch would be ideal but a page reload is simplest as fallback
      } else {
        toast.success("Ucapan berhasil dihapus.");
      }
    });
  };

  const filteredPosts = posts.filter((post) =>
    post.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmitComment = (postId: string) => {
    if (!commentText.trim()) return;
    const message = commentText.trim();
    const parentId = replyingTo && replyingTo.postId === postId ? replyingTo.id : undefined;

    startTransition(async () => {
      const optimistic: WishReply = {
        id: `temp-${Date.now()}`,
        wishId: postId,
        parentId: parentId || null,
        name: adminName,
        message,
        isAdmin: true,
        createdAt: new Date(),
      };
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, replies: [...p.replies, optimistic] } : p
        )
      );
      setCommentText("");
      setActiveCommentId(null);
      setReplyingTo(null);

      const res = await addWishReply(postId, adminName, message, true, undefined, undefined, parentId);
      if (res.success) {
        toast.success("Balasan terkirim!");
      } else {
        toast.error("Gagal mengirim balasan");
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId ? { ...p, replies: p.replies.filter((r) => r.id !== optimistic.id) } : p
          )
        );
      }
    });
  };

  return (
    <div className="min-h-screen bg-background">

      {/* ── Admin Header ── */}
      <div className="sticky top-0 z-50 bg-background border-b border-foreground/10 px-4 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-foreground/60" />
          <div>
            <p className="text-sm font-bold text-foreground font-sans leading-none">Do'a Restu</p>
            <p className="text-[10px] text-foreground/40 font-sans">Admin View</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Avatar name={adminName} size="sm" />
            <span className="text-xs font-semibold text-foreground/70 font-sans hidden sm:block">{adminName}</span>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex items-center gap-1.5 text-[11px] font-bold text-foreground/40 hover:text-foreground transition-colors cursor-pointer font-sans"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* ── Push Notification Banner ── */}
      <div className="max-w-md mx-auto p-4 border-b border-foreground/10 bg-primary-foreground/10 rounded-2xl mt-4 shadow-sm">
        <p className="text-[10px] text-foreground/50 font-sans mb-3 text-center leading-relaxed">
          Aktifkan notifikasi push di HP/perangkat ini agar Anda berbunyi secara native saat ada tamu baru mengisi RSVP!
        </p>
        <PushNotificationRegister role="ADMIN" className="w-full" />
      </div>

      {/* ── Search Filter ── */}
      <div className="max-w-md mx-auto px-4 mt-4">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama pengirim ucapan..."
            className="w-full bg-foreground/[0.04] border border-foreground/10 rounded-full py-2.5 pl-10 pr-4 text-xs text-foreground placeholder:text-foreground/30 focus:outline-none focus:ring-1 focus:ring-foreground/20 font-sans"
          />
          <div className="absolute left-3.5 top-3 text-foreground/30">
            <Search className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* ── Posts Feed ── */}
      <div className="max-w-md mx-auto divide-y divide-foreground/8 mt-2">
        {filteredPosts.length > 0 ? (
          filteredPosts.map((post) => (
            <article key={post.id} className="pb-2">

              {/* Post Header */}
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <div className={cn("p-[2px] rounded-full", post.isLiked ? "bg-gradient-to-tr from-yellow-400 via-rose-500 to-purple-600" : "bg-transparent")}>
                    <div className="bg-background rounded-full p-[1.5px]">
                      <Avatar name={post.name} size="md" />
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-foreground font-sans leading-none mb-0.5">
                      {post.name.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())}
                    </p>
                    <p className="text-[10px] text-foreground/40 font-sans">{formatRelativeTime(post.createdAt)}</p>
                  </div>
                </div>
                 {/* Pin + Delete buttons */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleTogglePin(post.id)}
                    disabled={isPending}
                    className="p-1.5 hover:bg-foreground/5 rounded-full transition-colors cursor-pointer"
                    title={post.isPinned ? "Lepas sematan" : "Sematkan di atas"}
                  >
                    <Pin
                      className={cn(
                        "h-4 w-4 transition-all duration-200",
                        post.isPinned
                          ? "fill-primary text-primary rotate-45"
                          : "text-foreground/30 hover:text-foreground/75"
                      )}
                    />
                  </button>
                  <button
                    onClick={() => handleDeletePost(post.id)}
                    disabled={isPending}
                    className={cn(
                      "p-1.5 rounded-full transition-all duration-200 cursor-pointer",
                      confirmDeleteId === post.id
                        ? "bg-red-500/15 text-red-500 hover:bg-red-500/25"
                        : "hover:bg-foreground/5 text-foreground/30 hover:text-red-500"
                    )}
                    title={confirmDeleteId === post.id ? "Ketuk lagi untuk konfirmasi hapus" : "Hapus ucapan"}
                    onBlur={() => {
                      if (confirmDeleteId === post.id) setConfirmDeleteId(null);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Message */}
              <div className="mx-4 mb-3 rounded-2xl bg-foreground/[0.04] border border-foreground/[0.06] px-4 py-4">
                <p className="text-sm text-foreground/90 leading-relaxed font-sans italic">"{post.message}"</p>
              </div>

              {/* Action Bar */}
              <div className="flex items-center justify-between px-4 py-1">
                <div className="flex items-center gap-4">
                  <HeartButton isLiked={post.isLiked} onClick={() => handleToggleLike(post.id)} />
                  <button
                    onClick={() => {
                      if (activeCommentId === post.id) {
                        setActiveCommentId(null);
                        setReplyingTo(null);
                      } else {
                        setActiveCommentId(post.id);
                        setReplyingTo(null);
                      }
                      setCommentText("");
                    }}
                    className="cursor-pointer select-none"
                  >
                    <MessageCircle className="h-[26px] w-[26px] text-foreground" strokeWidth={2} />
                  </button>
                </div>
                <button onClick={() => handleToggleSave(post.id)} className="cursor-pointer select-none">
                  <Bookmark
                    className={cn("h-[26px] w-[26px] transition-all duration-200", post.isSaved ? "fill-foreground text-foreground" : "text-foreground")}
                    strokeWidth={2}
                  />
                </button>
              </div>

              {/* Like count */}
              <div className="px-4 pt-0.5 pb-1">
                <p className="text-xs font-bold text-foreground font-sans">{formatLikeCount(post.likes)} suka</p>
              </div>

              {/* Comments */}
              {post.replies.length > 0 && (
                <div className="px-4 pb-2">
                  {buildReplyTree(post.replies).map((reply, rIdx) => (
                    <AdminReplyNode
                      key={reply.id || `reply-${rIdx}`}
                      node={reply}
                      depth={0}
                      coupleHandle={adminName}
                      postId={post.id}
                      onReplyClick={(replyId, replyName, postId) => {
                        setActiveCommentId(postId);
                        setReplyingTo({ id: replyId, name: replyName, postId });
                      }}
                    />
                  ))}
                </div>
              )}

              {/* Timestamp */}
              <div className="px-4 pb-1">
                <p className="text-[10px] uppercase tracking-wider text-foreground/25 font-sans font-semibold">
                  {formatRelativeTime(post.createdAt)}
                </p>
              </div>

              {/* Comment Input */}
              {activeCommentId === post.id && (
                <div className="flex flex-col border-t border-foreground/8">
                  {replyingTo && replyingTo.postId === post.id && (
                    <div className="flex items-center justify-between px-4 py-1.5 bg-foreground/[0.03] border-b border-foreground/5 animate-in slide-in-from-bottom-1 duration-150 shrink-0">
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
                  <div className="flex items-center gap-2.5 px-4 py-2">
                    <Avatar name={adminName} size="sm" />
                    <div className="flex-1 flex items-center gap-2 bg-foreground/5 rounded-full px-3.5 py-2">
                      <input
                        type="text"
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSubmitComment(post.id)}
                        placeholder={replyingTo && replyingTo.postId === post.id ? `Balas @${replyingTo.name}...` : `Balas sebagai ${adminName}...`}
                        disabled={isPending}
                        autoFocus
                        className="flex-1 bg-transparent text-xs text-foreground placeholder:text-foreground/35 focus:outline-none font-sans min-w-0"
                      />
                      <button
                        onClick={() => handleSubmitComment(post.id)}
                        disabled={!commentText.trim() || isPending}
                        className="text-[11px] font-extrabold text-foreground/70 hover:text-foreground disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed shrink-0 font-sans"
                      >
                        Kirim
                      </button>
                    </div>
                  </div>
                </div>
              )}

            </article>
          ))
        ) : (
          <div className="py-24 text-center px-4">
            <div className="w-16 h-16 rounded-full border-2 border-foreground/15 flex items-center justify-center mx-auto mb-4">
              {searchQuery ? (
                <Search className="h-7 w-7 text-foreground/20" strokeWidth={1.5} />
              ) : (
                <MessageCircle className="h-7 w-7 text-foreground/20" strokeWidth={1.5} />
              )}
            </div>
            <p className="text-sm font-bold text-foreground/40 font-sans">
              {searchQuery ? "Tidak ditemukan ucapan dengan nama tersebut" : "Belum ada ucapan"}
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
