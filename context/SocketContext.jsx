import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "../src/firebase";

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const [socket, setSocket] = useState(null);
  const [user] = useAuthState(auth);

  useEffect(() => {
    const newSocket = io("http://localhost:5000", {
      transports: ["websocket"],
    });
    setSocket(newSocket);
    return () => newSocket.disconnect();
  }, []);

  useEffect(() => {
    if (!socket || !user) return;
    const token = localStorage.getItem("ck_token");
    if (!token) return;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const userId = payload.id;
      const role = localStorage.getItem("ck_role");
      if (role === "rider") {
        socket.emit("rider:register", userId);
      } else {
        socket.emit("passenger:register", userId);
      }
    } catch (err) {
      console.log("Socket register error:", err);
    }
  }, [socket, user]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);
