import { useEffect, useRef, useCallback } from "react";
import { io } from "socket.io-client";
const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
export const useSocket = () => {
  const socketRef = useRef(null);
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    socketRef.current = io(SOCKET_URL, {
      transports: ["websocket"],
      auth: { token }
    });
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
