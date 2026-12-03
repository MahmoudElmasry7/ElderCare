import { Server } from "socket.io";
import type { Server as HttpServer } from "http";

let io: Server | null = null;

export const initSocketIO = (server: HttpServer): Server => {
  io = new Server(server, { cors: { origin: "*" } });

  io.on("connection", socket => {
    console.log(`Socket.IO client connected: ${socket.id}`);
    socket.on("disconnect", reason => {
      console.log(`Socket.IO client disconnected: ${socket.id} (${reason})`);
    });
  });

  return io;
};

export const broadcast = (event: string, data: unknown): void => {
  io?.emit(event, data);
};
