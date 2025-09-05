import { Server as SocketIOServer } from 'socket.io';
import { logger } from '@/utils/logger';

export function setupSocketHandlers(io: SocketIOServer): void {
  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}`);

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });

    // Placeholder for chat functionality
    socket.on('join_room', (room: string) => {
      socket.join(room);
      logger.info(`Socket ${socket.id} joined room ${room}`);
    });

    socket.on('send_message', (data: any) => {
      socket.to(data.room).emit('receive_message', data);
    });
  });
}