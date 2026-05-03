import { io } from 'socket.io-client';

/**
 * In dev, Vite proxies /socket.io to the API server.
 * Set VITE_SOCKET_URL (e.g. https://api.example.com) in production if the API is on another host.
 */
export function createTaskSocket(token) {
  const url = import.meta.env.VITE_SOCKET_URL || window.location.origin;
  return io(url, {
    path: '/socket.io',
    auth: { token },
    transports: ['websocket', 'polling'],
  });
}
