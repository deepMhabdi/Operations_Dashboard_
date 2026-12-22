import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import type { Call } from "@shared/types";
import { api } from "./api";
import { store } from "./store";

const socket = io({ autoConnect: false });

export function useCallSocket() {
  const [connected, setConnected] = useState(false);
  const [newCallIds, setNewCallIds] = useState<string[]>([]);
  useEffect(() => {
    const onConnect = () => {
      setConnected(true);
      store.dispatch(api.util.invalidateTags([{ type: "Call", id: "LIST" }]));
    };
    const onDisconnect = () => setConnected(false);
    const onNewCall = (call: Call) => {
      store.dispatch(api.util.invalidateTags([{ type: "Call", id: "LIST" }]));
      setNewCallIds((ids) => [...ids.filter((id) => id !== call.id), call.id]);
      window.setTimeout(() => setNewCallIds((ids) => ids.filter((id) => id !== call.id)), 60_000);
    };
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("call:new", onNewCall);
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("call:new", onNewCall);
      socket.disconnect();
    };
    socket.connect();
  }, []);

  return { connected, newCallIds };
}
