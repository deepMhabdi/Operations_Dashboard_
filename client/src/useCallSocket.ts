import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import type { Call } from "@shared/types";
import { api } from "./api";
import { store } from "./store";

const NEW_BADGE_MS = 60_000;

const socket = io({ autoConnect: false });

export function useCallSocket() {
  const [connected, setConnected] = useState(socket.connected);
  const [newCallIds, setNewCallIds] = useState<string[]>([]);

  useEffect(() => {
    const timers = new Set<number>();

    const refetchList = () =>
      store.dispatch(api.util.invalidateTags([{ type: "Call", id: "LIST" }]));

    const onConnect = () => {
      setConnected(true);
      // Recover any calls missed while disconnected.
      refetchList();
    };
    const onDisconnect = () => setConnected(false);
    const onNewCall = (call: Call) => {
      refetchList();
      setNewCallIds((ids) => [...ids.filter((id) => id !== call.id), call.id]);
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        setNewCallIds((ids) => ids.filter((id) => id !== call.id));
      }, NEW_BADGE_MS);
      timers.add(timer);
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("call:new", onNewCall);
    socket.connect(); // must run BEFORE the cleanup is returned

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("call:new", onNewCall);
      socket.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  return { connected, newCallIds };
}