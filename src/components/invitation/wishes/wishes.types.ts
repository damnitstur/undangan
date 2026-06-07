// ─── Types ────────────────────────────────────────────────────────────────────

export interface WishReply {
  id?: string;
  wishId?: string;
  parentId?: string | null;
  name: string;
  message: string;
  isAdmin: boolean;
  createdAt: Date | string;
  children?: WishReply[];
}

export interface WishPost {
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
  isEdited?: boolean;
}

export interface WishesSectionProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  guest: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  settings: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  invitation: any;
  initialWishes: any[]; // eslint-disable-line @typescript-eslint/no-explicit-any
  initialHasMore?: boolean;
  hasRSVP: boolean;
  isVerified?: boolean;
  isAutoScrolling?: boolean;
  onSectionComplete?: () => void;
}

export interface CommentDrawerProps {
  post: WishPost;
  guest: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  hasRSVP: boolean;
  coupleHandle: string;
  onClose: () => void;
  onAddReply: (postId: string, message: string, parentId?: string) => void;
  isPending: boolean;
  isVerified: boolean;
}

export interface EditWishModalProps {
  post: WishPost;
  onClose: () => void;
  onSave: (message: string) => Promise<void>;
}
