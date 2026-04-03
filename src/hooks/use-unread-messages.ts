import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export function useUnreadMessages() {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnread = useCallback(async () => {
    if (!user) { setUnreadCount(0); return; }
    const { count } = await supabase
      .from("duo_messages")
      .select("*", { count: "exact", head: true })
      .eq("receiver_id", user.id)
      .eq("read", false);
    setUnreadCount(count ?? 0);
  }, [user]);

  useEffect(() => {
    fetchUnread();
  }, [fetchUnread]);

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel("unread-messages")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "duo_messages" }, (payload) => {
        const msg = payload.new as any;
        if (msg.receiver_id === user.id) {
          setUnreadCount(prev => prev + 1);
          // Play notification sound
          try {
            const audio = new Audio("data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbsGczGjFwr9/RkUMcGVOdytnGdUQhP3ybv9nKh1s2RXuUr9XNlXFMSlV0jaLMzqR/X1hbbYOXt8fAn39oYmVxfpOqvbqwn4t1b3d6gIyapKuvr6abinx0c3l+hpCcpqqrrKealIiAe3t9gYiQl56io6Oen5yYlJCMiYiHiImLjpCSlJWWlpaSk5OSkZGSk5OTlJOTk5KSkA==");
            audio.volume = 0.3;
            audio.play().catch(() => {});
          } catch {}
        }
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "duo_messages" }, (payload) => {
        const msg = payload.new as any;
        if (msg.receiver_id === user.id && msg.read) {
          setUnreadCount(prev => Math.max(0, prev - 1));
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user]);

  return { unreadCount, refetch: fetchUnread };
}
