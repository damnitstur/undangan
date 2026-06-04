"use client";

import { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import type { EditWishModalProps } from "./wishes.types";
import { Avatar } from "./WishesAtoms";

export function EditWishModal({ post, onClose, onSave }: EditWishModalProps) {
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
        className="fixed inset-0 bg-card/60 backdrop-blur-md"
      />

      {/* Modal Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 350 }}
        className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-border bg-card/95 p-6 shadow-2xl backdrop-blur-xl z-10"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-foreground/50 hover:text-foreground transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-col items-center text-center mt-2 mb-5">
          <Avatar name={post.name} size="lg" />
          <h3 className="text-sm font-bold mt-3 font-sans">Sunting Doa &amp; Ucapan</h3>
          <p className="text-[10px] text-foreground/40 font-sans mt-0.5">Ubah ucapan indah Anda untuk kedua mempelai</p>
        </div>

        <div className="space-y-4">
          <div className="relative">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value.slice(0, maxChars))}
              placeholder="Tulis ucapan selamat dan doa terbaik..."
              className="w-full h-32 bg-foreground/5 border border-border rounded-2xl p-4 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-all font-sans resize-none"
            />
            <div className="absolute bottom-3 right-3 text-[9px] text-foreground/30 font-sans font-bold">
              {message.length}/{maxChars}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={isSaving}
              className="flex-1 py-3 rounded-2xl bg-foreground/5 hover:bg-foreground/10 text-xs font-bold border border-border transition-colors cursor-pointer disabled:opacity-50 font-sans"
            >
              Batal
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving || !message.trim()}
              className="flex-1 py-3 rounded-2xl bg-primary hover:bg-primary/90 text-xs font-extrabold text-primary-foreground flex items-center justify-center gap-1.5 shadow-lg shadow-primary/20 transition-colors cursor-pointer disabled:opacity-50 font-sans"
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
