/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect, useTransition, useRef } from "react";
import { MessageCircle, Bookmark, MoreHorizontal, Edit2, ChevronDown, Pin, Lock, BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { addWishReply, toggleLikeWish, updateWish, getApprovedWishesPaginated } from "@/lib/actions/wishes";
import { toast } from "sonner";
import { motion, useInView, AnimatePresence } from "motion/react";
import { Loader2 } from "lucide-react";

// ─── Sub-components & shared types ───────────────────────────────────────────
import type { WishPost, WishReply, WishesSectionProps } from "./wishes/wishes.types";
import { getCardGradient, toTitleCase, formatTime } from "./wishes/wishes.utils";
import { Avatar, HeartBtn } from "./wishes/WishesAtoms";
import { CommentDrawer } from "./wishes/CommentDrawer";
import { EditWishModal } from "./wishes/EditWishModal";

// ─── Main Component ───────────────────────────────────────────────────────────

export function WishesSection({
  guest,
  settings,
  initialWishes,
  initialHasMore = false,
  hasRSVP,
  isVerified = false,
  isAutoScrolling = false,
  onSectionComplete,
}: WishesSectionProps) {
  const [posts, setPosts] = useState<WishPost[]>([]);
  const [openCommentPostId, setOpenCommentPostId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [activeMenuPostId, setActiveMenuPostId] = useState<string | null>(null);
  const [editingWishPost, setEditingWishPost] = useState<WishPost | null>(null);

  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [isLoadingMore, setIsLoadingMore] = useState(false);


  // Nama pasangan mempelai sebagai identitas admin — misal "Bicot & Ara"
  const coupleHandle =
    settings.groom?.nickname && settings.bride?.nickname
      ? `${settings.groom.nickname} & ${settings.bride.nickname}`
      : "Mempelai";

  useEffect(() => {
    if (initialWishes) {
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

    setPosts((prev) =>
      prev.map((p) => p.id === id ? { ...p, isLiked: newIsLiked, likes: newLikesCount } : p)
    );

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

    startTransition(async () => {
      const res = await toggleLikeWish(id, newIsLiked);
      if (!res.success) {
        setPosts((prev) =>
          prev.map((p) => p.id === id ? { ...p, isLiked: post.isLiked, likes: post.likes } : p)
        );
        toast.error("Gagal menyukai ucapan");
      } else if (res.likesCount !== undefined) {
        setPosts((prev) =>
          prev.map((p) => p.id === id ? { ...p, likes: res.likesCount } : p)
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
        prev.map((p) => p.id === postId ? { ...p, replies: [...p.replies, optimistic] } : p)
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

    const previousPosts = [...posts];
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, message: newMessage, updatedAt: new Date() } : p
      )
    );

    startTransition(async () => {
      const res = await updateWish(newMessage, guest.id, guest.slug);
      if (res.success) {
        toast.success("Ucapan berhasil diperbarui!");
      } else {
        toast.error(res.error || "Gagal memperbarui ucapan");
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
          id: r.id, wishId: r.wishId, parentId: r.parentId,
          name: r.name, message: r.message, isAdmin: r.isAdmin ?? false, createdAt: r.createdAt,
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

  // ── Section view tracking + auto-scroll ────────────────────────────────────
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: false, margin: "-20% 0px -20% 0px" });

  // Auto-scroll: scroll through all wish cards then fire onSectionComplete
  const wishesCompletedRef = useRef(false);
  const feedScrollRef = useRef<HTMLDivElement>(null);
  const scrollAnimRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isInView || !isAutoScrolling) {
      if (scrollAnimRef.current) cancelAnimationFrame(scrollAnimRef.current);
      if (!isInView) wishesCompletedRef.current = false;
      return;
    }
    if (wishesCompletedRef.current) return;

    const feed = feedScrollRef.current;
    if (!feed) return;

    // Wait for layout to settle after section enters view
    const initTimer = setTimeout(() => {
      const totalScroll = Math.max(0, feed.scrollHeight - feed.clientHeight);

      const complete = () => {
        if (!wishesCompletedRef.current) {
          wishesCompletedRef.current = true;
          onSectionComplete?.();
        }
      };

      if (totalScroll === 0) {
        // Content fits in view — dwell briefly then advance
        setTimeout(complete, 2500);
        return;
      }

      // ~2.5s per screen of content, min 4s
      const perScreenMs = 2500;
      const screens = Math.ceil(totalScroll / feed.clientHeight);
      const totalMs = Math.max(4000, screens * perScreenMs);

      let startTime: number | null = null;
      const animate = (ts: number) => {
        if (!startTime) startTime = ts;
        const progress = Math.min((ts - startTime) / totalMs, 1);
        // Ease in-out
        const eased = progress < 0.5
          ? 2 * progress * progress
          : -1 + (4 - 2 * progress) * progress;
        feed.scrollTop = eased * totalScroll;
        if (progress < 1) {
          scrollAnimRef.current = requestAnimationFrame(animate);
        } else {
          setTimeout(complete, 800); // brief pause at bottom
        }
      };
      scrollAnimRef.current = requestAnimationFrame(animate);
    }, 600);

    return () => {
      clearTimeout(initTimer);
      if (scrollAnimRef.current) cancelAnimationFrame(scrollAnimRef.current);
    };
  }, [isInView, isAutoScrolling]);

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <>
      <section
        id="wishes"
        className={cn(
          "snap-start snap-always",
          isAutoScrolling
            ? "h-svh overflow-hidden flex flex-col"
            : "scroll-mt-20 pb-24"
        )}
        ref={sectionRef}
      >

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
              Do&apos;a Restu
            </span>
            <div className="h-px flex-1 bg-foreground/10" />
          </div>
        </motion.div>

        {/* ── Feed (scrollable during auto-scroll) ── */}
        <div
          ref={feedScrollRef}
          className={cn(
            isAutoScrolling
              ? "flex-1 overflow-y-auto pb-28 scrollbar-none"
              : undefined
          )}
        >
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
                              <span className='sr-only'>Disematkan</span>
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

                      {/* Options menu */}
                      {guest && post.guestId === guest.id && (
                        <div className="relative">
                          <button
                            onClick={() => setActiveMenuPostId(activeMenuPostId === post.id ? null : post.id)}
                            className="text-foreground/40 hover:text-foreground transition-colors cursor-pointer p-1"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                          <AnimatePresence>
                            {activeMenuPostId === post.id && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.9, y: -4 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: -4 }}
                                transition={{ duration: 0.15 }}
                                className="absolute right-0 top-7 bg-background border border-foreground/10 rounded-2xl shadow-xl overflow-hidden z-20 min-w-[130px]"
                              >
                                <button
                                  onClick={() => {
                                    setEditingWishPost(post);
                                    setActiveMenuPostId(null);
                                  }}
                                  className="flex items-center gap-2.5 px-4 py-3 text-xs font-semibold text-foreground hover:bg-foreground/5 w-full text-left cursor-pointer font-sans transition-colors"
                                >
                                  <Edit2 className="h-3.5 w-3.5 text-foreground/50" />
                                  Sunting
                                </button>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      )}
                    </div>

                    {/* ── Post card: gradient image area ── */}
                    <div className={cn("mx-4 rounded-3xl overflow-hidden border", bg, border)}>
                      <div className="flex relative items-center justify-center min-h-[200px] px-8 py-10">
                        {/* Decorative quotes */}
                        <div className="absolute top-6 left-7 text-6xl text-muted-foreground font-serif leading-none select-none">&ldquo;</div>
                        <div className="absolute bottom-4 right-7 text-6xl text-muted-foreground font-serif leading-none select-none rotate-180">&rdquo;</div>
                        <p className="text-foreground/90 text-base sm:text-lg text-center italic leading-relaxed z-10 relative max-w-[280px]">
                          {post.message}
                        </p>
                      </div>
                    </div>

                    {/* ── Action bar ── */}
                    <div className="flex items-center px-4 pt-3 pb-1">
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
                          <p className="text-xs font-sans text-foreground/70 line-clamp-2 flex items-baseline flex-wrap gap-x-1">
                            <span className={`font-bold leading-none shrink-0 flex items-center gap-0.5 ${latestComment.isAdmin ? "text-foreground" : "text-foreground"}`}>
                              {latestComment.isAdmin ? coupleHandle : toTitleCase(latestComment.name)}
                              {latestComment.isAdmin && (
                                <BadgeCheck className="inline-block h-4 w-4 fill-blue-500 stroke-background align-middle shrink-0" />
                              )}
                            </span>
                            <span>{latestComment.message}</span>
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
                className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-foreground/5 hover:bg-foreground/10 border border-border text-foreground/80 hover:text-foreground transition-all text-xs font-semibold font-sans tracking-wide shadow-lg cursor-pointer disabled:opacity-50"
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
        </div> {/* close feedScrollRef wrapper */}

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
