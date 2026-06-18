"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { LoaderCircle, Send, Smile } from "lucide-react";
import {
  addNewMessage,
  addReaction,
  getAllMesssages,
  removeReaction,
} from "@/actions/messages";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import EmojiPicker, { EmojiClickData } from "emoji-picker-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Types } from "mongoose";

interface Reply {
  messageId: string;
  createdAt: string;
  replyContent: string;
  userId: {
    email: string;
    firstName: string;
    phone: string;
    photos: { imageUrl: string };
  };
  reactions: {
    userId: Types.ObjectId;
    content: string;
  }[];
  productID: string;
}

export default function Messages({ id }: { id: string }) {
  const {
    refetch,
    data: allMessages = [],
    isLoading,
  } = useQuery({
    queryKey: ["allMessages"],
    queryFn: async () => {
      const res = await getAllMesssages(id);
      return res.data;
    },
  });
  console.log(allMessages);
  const [replyText, setReplyText] = useState("");
  const [currentPost, setCurrentPost] = useState<Reply[]>(allMessages || []);
  const [loading, setLoading] = useState<boolean>(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [openPickerId, setOpenPickerId] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading) {
      setCurrentPost(allMessages);
    }
  }, [isLoading, allMessages]);

  const handleAddReply = async () => {
    setLoading(true);
    if (!replyText.trim()) return;

    await addNewMessage(id, replyText);

    refetch();
    setReplyText("");
    setLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleAddReply();
    }
  };

  const handleEmojiClick = (emojiData: EmojiClickData) => {
    setReplyText((prev) => prev + emojiData.emoji);
    setShowEmojiPicker(false);
  };

  const handleReaction = async (
    messageId: string,
    emojiData: EmojiClickData
  ) => {
    const emoji = emojiData.emoji;
    await addReaction(messageId, emoji);
    refetch();
  };
  const handleRemoveReaction = async (messageId: string) => {
    await removeReaction(messageId);
    refetch();
  };

  if (isLoading) {
    return (
      <div className="max-w-[1200px] mx-auto p-8 animate-pulse">
        <div className="bg-[#111] rounded-2xl">
          <div className="p-8">
            {/* Reply Input */}
            <div className="bg-[#1A1A1A] rounded-xl p-4 flex items-center gap-4">
              <div className="flex-1 bg-transparent text-white outline-none" />
              <button
                disabled
                className="w-8 h-8 rounded-full bg-[#22C55E] flex items-center justify-center hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>

          <div className="border-t border-neutral-800">
            <div className="p-14 space-y-4 "></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primaryBlack">
      <div className="max-w-[1200px] mx-auto p-8">
        {/* Main Post Container */}
        <div className="bg-[#111] rounded-2xl">
          {/* Post Content */}
          <div className="p-8">
            {/* Reply Input */}
            <div className="bg-[#1A1A1A] rounded-xl p-4 flex items-center gap-3 relative">
              <Input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Add a comment..."
                className="flex-1 !h-12 bg-transparent text-white outline-none"
              />
              {/* Emoji button */}
              <button
                type="button"
                onClick={() => setShowEmojiPicker((prev) => !prev)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-[#222]"
              >
                <Smile className="w-5 h-5 text-neutral-300" />
              </button>

              {/* Emoji Picker Popover */}
              {showEmojiPicker && (
                <div className="absolute bottom-14 right-0 z-50">
                  <EmojiPicker
                    onEmojiClick={handleEmojiClick}
                    // @ts-ignore
                    theme="dark"
                  />
                </div>
              )}

              <button
                onClick={handleAddReply}
                className="w-8 h-8 rounded-full bg-[#22C55E] flex items-center justify-center hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!replyText.trim()}
              >
                {loading ? (
                  <>
                    <LoaderCircle className="w-4 h-4 text-white animate-spin" />
                  </>
                ) : (
                  <Send className="w-4 h-4 text-white" />
                )}
              </button>
            </div>
          </div>

          {/* Replies Section */}
          {currentPost?.length > 0 && (
            <div className="border-t border-neutral-800">
              <div className="p-8 space-y-4">
                {currentPost.map((reply) => (
                  <div className="flex gap-3" key={reply.createdAt}>
                    <div className="relative w-8 h-8 mt-2 flex-shrink-0">
                      <Image
                        src={reply.userId.photos.imageUrl}
                        alt={reply.userId.firstName}
                        fill
                        className="rounded-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="bg-[#1A1A1A] rounded-xl p-4 relative">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-white font-semibold">
                            {reply.userId.firstName}
                          </span>
                          <span className="text-neutral-500 text-sm">
                            {new Date(reply.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-neutral-300 pr-10">
                          {reply.replyContent}
                        </p>
                        {/* Reactions Display */}
                        {reply.reactions?.length > 0 && (
                          <div className="flex gap-2 mt-2">
                            {reply.reactions.map((reaction, idx) => (
                              <span
                                key={idx}
                                className="bg-neutral-700 px-2 py-1 rounded-full text-sm text-white flex items-center gap-1 cursor-pointer"
                                onClick={() =>
                                  handleRemoveReaction(reply.messageId)
                                }
                              >
                                {reaction.content}
                              </span>
                            ))}
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setOpenPickerId(
                              openPickerId === reply.messageId
                                ? null
                                : reply.messageId
                            )
                          }
                          className="absolute bottom-2 right-2 w-8 h-8 flex items-center justify-center rounded-full hover:bg-[#222]"
                        >
                          <Smile className="w-5 h-5 text-neutral-300" />
                        </button>

                        {openPickerId === reply.messageId && (
                          <div className="absolute bottom-12 right-2 z-50">
                            <EmojiPicker
                              // @ts-ignore
                              theme="dark"
                              onEmojiClick={(emoji) => {
                                handleReaction(reply.messageId, emoji);
                                setOpenPickerId(null); // close after selection
                              }}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
