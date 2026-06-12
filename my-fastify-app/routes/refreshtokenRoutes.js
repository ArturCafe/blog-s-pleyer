import { logoutController, refreshTokenController } from '../controllers/refreshController.js';

async function refreshRoutes(fastify, options) {
  // Маршрут для обновления токенов
  fastify.post('/auth/refresh', refreshTokenController);
  fastify.post('/auth/logout', logoutController);
}

export default refreshRoutes;
