import { logoutController, refreshTokenController } from '../controllers/refreshController.js';

async function refreshRoutes(fastify, options) {

  fastify.post('/auth/refresh', refreshTokenController);
  fastify.post('/auth/logout', logoutController);
}

export default refreshRoutes;
