import { useEffect, useRef, useCallback } from "react";
import { io } from "socket.io-client";
const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
export const useSocket = () => {
  const socketRef = useRef(null);
  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (!userId) return;
    socketRef.current = io(SOCKET_URL, {
      transports: ["websocket"]
    });
    socketRef.current.emit("join", userId);
    return () => {
      socketRef.current?.disconnect();
    };
  }, []);
  const on = useCallback((event, cb) => {
    socketRef.current?.on(event, cb);
  }, []);
  const off = useCallback(event => {
    socketRef.current?.off(event);
  }, []);
  return {
    on,
    off
  };
};
