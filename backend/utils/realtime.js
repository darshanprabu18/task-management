/**
 * Socket.IO instance is registered from server.js after creation.
 * Controllers call emitTaskEvent without importing the HTTP server.
 */
let io = null;

export function setIO(socketIo) {
  io = socketIo;
}

export function emitTaskEvent(userId, event, payload) {
  if (!io || !userId) return;
  io.to(`user:${userId}`).emit(event, payload);
}
