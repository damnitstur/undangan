"use client";

import { useState, useEffect, useRef } from "react";
import { X, Lock, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Heart } from "lucide-react";
import type { CommentDrawerProps, WishReply } from "./wishes.types";
import { Avatar } from "./WishesAtoms";
import { buildReplyTree, toTitleCase, formatTime, QUICK_EMOJIS } from "./wishes.utils";

// ─── Recursive Reply Node Component ──────────────────────────────────────────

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

// ─── Comment Drawer (bottom sheet) ───────────────────────────────────────────

export function CommentDrawer({
  post,
  guest,
  hasRSVP,
  coupleHandle,
  onClose,
  onAddReply,
  isPending,
  isVerified,
}: CommentDrawerProps) {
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
