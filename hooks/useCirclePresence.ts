"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/client";
import type {
  Circle,
  CircleLiveStatus,
  CircleMemberPresence,
  PresenceStatus,
  TimerState,
} from "@/types/study";

interface PresencePayload {
  userId: string;
  status: Exclude<CircleLiveStatus, "offline">;
  sessionLabel?: string;
}

interface UseCirclePresenceOptions {
  circle: Circle | null;
  userId: string | null;
  timerState: TimerState;
  presenceStatus: PresenceStatus;
  sessionLabel: string;
}

export function useCirclePresence({
  circle,
  userId,
  timerState,
  presenceStatus,
  sessionLabel,
}: UseCirclePresenceOptions) {
  const [onlineMap, setOnlineMap] = useState<
    Record<string, { status: Exclude<CircleLiveStatus, "offline">; sessionLabel?: string }>
  >({});
  const [isSubscribed, setIsSubscribed] = useState(false);

  const channelRef = useRef<RealtimeChannel | null>(null);
  const myDesiredStatus: CircleLiveStatus = useMemo(() => {
    if (timerState === "running") {
      return presenceStatus === "present" ? "studying" : "on_break";
    }
    if (timerState === "paused") {
      return "on_break";
    }
    return "offline";
  }, [presenceStatus, timerState]);

  const myDesiredRef = useRef<{
    status: CircleLiveStatus;
    label: string;
    userId: string | null;
  }>({ status: myDesiredStatus, label: sessionLabel, userId });

  useEffect(() => {
    myDesiredRef.current = {
      status: myDesiredStatus,
      label: sessionLabel,
      userId,
    };
  }, [myDesiredStatus, sessionLabel, userId]);

  const circleId = circle?.id ?? null;

  useEffect(() => {
    if (!circleId || !userId) {
      return;
    }

    const supabase = createClient();
    const topic = `circle-presence:${circleId}`;

    // Clear stale channel from React Strict Mode remounts
    const existing = supabase
      .getChannels()
      .find((ch) => ch.topic === `realtime:${topic}`);
    if (existing) {
      void supabase.removeChannel(existing);
    }

    const channel = supabase.channel(topic, {
      config: {
        presence: { key: userId },
      },
    });

    channelRef.current = channel;

    const syncStateFromChannel = () => {
      const state = channel.presenceState<PresencePayload>();
      const nextMap: Record<
        string,
        { status: Exclude<CircleLiveStatus, "offline">; sessionLabel?: string }
      > = {};

      for (const [key, entries] of Object.entries(state)) {
        const latest = entries[entries.length - 1];
        if (latest) {
          nextMap[key] = {
            status: latest.status,
            sessionLabel: latest.sessionLabel,
          };
        }
      }

      setOnlineMap(nextMap);
    };

    channel
      .on("presence", { event: "sync" }, syncStateFromChannel)
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          setIsSubscribed(true);
          const current = myDesiredRef.current;
          if (current.userId && current.status !== "offline") {
            await channel.track({
              userId: current.userId,
              status: current.status,
              sessionLabel: current.label.trim() || undefined,
            });
          }
        }
      });

    return () => {
      setIsSubscribed(false);
      setOnlineMap({});
      channelRef.current = null;
      void supabase.removeChannel(channel);
    };
  }, [circleId, userId]);

  useEffect(() => {
    const channel = channelRef.current;
    if (!channel || !isSubscribed || !userId || !circle) return;

    if (myDesiredStatus === "offline") {
      void channel.untrack();
    } else {
      void channel.track({
        userId,
        status: myDesiredStatus,
        sessionLabel: sessionLabel.trim() || undefined,
      });
    }
  }, [circle, isSubscribed, myDesiredStatus, sessionLabel, userId]);

  const membersWithPresence: CircleMemberPresence[] = useMemo(() => {
    if (!circle) return [];
    return circle.members.map((member) => {
      if (member.userId === userId && myDesiredStatus !== "offline") {
        return {
          ...member,
          liveStatus: myDesiredStatus,
          sessionLabel: sessionLabel.trim() || undefined,
        };
      }

      const online = onlineMap[member.userId];
      return {
        ...member,
        liveStatus: online ? online.status : "offline",
        sessionLabel: online?.sessionLabel,
      };
    });
  }, [circle, myDesiredStatus, onlineMap, sessionLabel, userId]);

  return {
    membersWithPresence,
    isSubscribed,
    myLiveStatus: myDesiredStatus,
  };
}
