"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupSocketHandlers = setupSocketHandlers;
const logger_1 = require("@/utils/logger");
function setupSocketHandlers(io) {
    io.on('connection', (socket) => {
        logger_1.logger.info(`Socket connected: ${socket.id}`);
        socket.on('disconnect', () => {
            logger_1.logger.info(`Socket disconnected: ${socket.id}`);
        });
        // Placeholder for chat functionality
        socket.on('join_room', (room) => {
            socket.join(room);
            logger_1.logger.info(`Socket ${socket.id} joined room ${room}`);
        });
        socket.on('send_message', (data) => {
            socket.to(data.room).emit('receive_message', data);
        });
    });
}
//# sourceMappingURL=handlers.js.map