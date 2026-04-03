import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  message: string;
  read: boolean;
  created_at: string;
}

interface DuoChatProps {
  isOpen: boolean;
  onClose: () => void;
  partnerId: string;
  partnerName: string;
  fullPage?: boolean;
}

const QUICK_EMOJIS = ["👍", "🔥", "💪", "🎉", "❤️", "😂"];

export function DuoChat({ isOpen, onClose, partnerId, partnerName, fullPage }: DuoChatProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Fetch messages
  useEffect(() => {
    if (!isOpen || !user) return;

    const fetchMessages = async () => {
      const { data } = await supabase
        .from("duo_messages")
        .select("*")
        .or(
          `and(sender_id.eq.${user.id},receiver_id.eq.${partnerId}),and(sender_id.eq.${partnerId},receiver_id.eq.${user.id})`
        )
        .order("created_at", { ascending: true })
        .limit(100);

      if (data) setMessages(data);

      // Mark unread messages as read
      await supabase
        .from("duo_messages")
        .update({ read: true })
        .eq("receiver_id", user.id)
        .eq("sender_id", partnerId)
        .eq("read", false);
    };

    fetchMessages();
  }, [isOpen, user, partnerId]);

  // Realtime subscription
  useEffect(() => {
    if (!isOpen || !user) return;

    const channel = supabase
      .channel("duo-chat")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "duo_messages" },
        (payload) => {
          const msg = payload.new as Message;
          if (
            (msg.sender_id === user.id && msg.receiver_id === partnerId) ||
            (msg.sender_id === partnerId && msg.receiver_id === user.id)
          ) {
            setMessages((prev) => [...prev, msg]);
            if (msg.sender_id === partnerId) {
              supabase
                .from("duo_messages")
                .update({ read: true })
                .eq("id", msg.id)
                .then();
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isOpen, user, partnerId]);

  // Auto scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const handleSend = async (text?: string) => {
    const msgText = (text || newMessage).trim();
    if (!msgText || !user || sending) return;
    if (msgText.length > 500) return;

    setSending(true);
    if (!text) setNewMessage("");

    const { error } = await supabase.from("duo_messages").insert({
      sender_id: user.id,
      receiver_id: partnerId,
      message: msgText,
    });

    if (error && !text) {
      setNewMessage(msgText);
    }
    setSending(false);
  };

  // Full page mode - always visible, no animation wrapper
  if (fullPage) {
    return (
      <div className="border border-border rounded-2xl bg-background/80 backdrop-blur-sm overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/50">
          <span className="text-sm font-medium">💬 محادثة مع {partnerName}</span>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="h-80 overflow-y-auto p-3 space-y-2">
          {messages.length === 0 && (
            <p className="text-xs text-muted-foreground text-center py-12">
              ابدأ المحادثة مع شريكك! 👋
            </p>
          )}
          {messages.map((msg) => {
            const isMine = msg.sender_id === user?.id;
            return (
              <div key={msg.id} className={cn("flex", isMine ? "justify-start" : "justify-end")}>
                <div className={cn(
                  "max-w-[75%] rounded-2xl px-3 py-2 text-xs",
                  isMine ? "bg-primary text-primary-foreground rounded-br-sm" : "bg-muted text-foreground rounded-bl-sm"
                )}>
                  <p className="break-words">{msg.message}</p>
                  <p className={cn("text-[9px] mt-1", isMine ? "text-primary-foreground/60" : "text-muted-foreground")}>
                    {format(new Date(msg.created_at), "h:mm a", { locale: ar })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Emoji */}
        <div className="flex gap-1 px-3 py-2 border-t border-border/50">
          {QUICK_EMOJIS.map(emoji => (
            <button
              key={emoji}
              onClick={() => handleSend(emoji)}
              className="text-lg hover:scale-125 transition-transform px-1"
              disabled={sending}
            >
              {emoji}
            </button>
          ))}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="flex gap-2 p-2 border-t border-border"
        >
          <input
            ref={inputRef}
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="اكتب رسالة..."
            maxLength={500}
            className="flex-1 px-3 py-2 rounded-xl bg-muted border border-border text-xs focus:border-primary focus:ring-1 focus:ring-primary/20 outline-none transition-all"
          />
          <Button type="submit" size="sm" disabled={!newMessage.trim() || sending} className="h-8 w-8 p-0 rounded-xl">
            <Send className="w-3 h-3" />
          </Button>
        </form>
      </div>
    );
  }

  // Inline mode (used in DuoPanel)
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 20, height: 0 }}
          animate={{ opacity: 1, y: 0, height: "auto" }}
          exit={{ opacity: 0, y: 20, height: 0 }}
          className="overflow-hidden"
        >
          <div className="mt-3 border border-border rounded-xl bg-background/80 backdrop-blur-sm overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-3 py-2 border-b border-border bg-muted/50">
              <span className="text-xs font-medium">💬 محادثة مع {partnerName}</span>
              <Button variant="ghost" size="sm" onClick={onClose} className="h-6 w-6 p-0">
                <X className="w-3 h-3" />
              </Button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="h-48 overflow-y-auto p-3 space-y-2">
              {messages.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-8">
                  ابدأ المحادثة مع شريكك! 👋
                </p>
              )}
              {messages.map((msg) => {
                const isMine = msg.sender_id === user?.id;
                return (
                  <div key={msg.id} className={cn("flex", isMine ? "justify-start" : "justify-end")}>
                    <div className={cn(
                      "max-w-[75%] rounded-2xl px-3 py-2 text-xs",
                      isMine ? "bg-primary text-primary-foreground rounded-br-sm" : "bg-muted text-foreground rounded-bl-sm"
                    )}>
                      <p className="break-words">{msg.message}</p>
                      <p className={cn("text-[9px] mt-1", isMine ? "text-primary-foreground/60" : "text-muted-foreground")}>
                        {format(new Date(msg.created_at), "h:mm a", { locale: ar })}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Emoji */}
            <div className="flex gap-1 px-3 py-1.5 border-t border-border/50">
              {QUICK_EMOJIS.map(emoji => (
                <button
                  key={emoji}
                  onClick={() => handleSend(emoji)}
                  className="text-sm hover:scale-125 transition-transform px-0.5"
                  disabled={sending}
                >
                  {emoji}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => { e.preventDefault(); handleSend(); }}
              className="flex gap-2 p-2 border-t border-border"
            >
              <input
                ref={inputRef}
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="اكتب رسالة..."
                maxLength={500}
                className="flex-1 px-3 py-2 rounded-xl bg-muted border border-border text-xs focus:border-primary focus:ring-1 focus:ring-primary/20 outline-none transition-all"
              />
              <Button type="submit" size="sm" disabled={!newMessage.trim() || sending} className="h-8 w-8 p-0 rounded-xl">
                <Send className="w-3 h-3" />
              </Button>
            </form>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
