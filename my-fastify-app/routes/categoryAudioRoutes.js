
import {
  categoryAController,
  createACategoryController,
  deleteACategoryController,
  updateACategoryController,
} from "./../controllers/categoryAudioController.js";
/**
 * A plugin that provide encapsulated routes
 * @param {FastifyInstance} fastify encapsulated fastify instance
 * @param {Object} options plugin options, refer to https://fastify.dev/docs/latest/Reference/Plugins/#plugin-options
 */
import { verifyJWT} from '../helpers/jwt.js'; // Импортируй свои проверки


export default async function categoryAudioRoutes(fastify, options) {
  
 




fastify.post(
  "/create-category",
 { preHandler: [verifyJWT] },
  createACategoryController
);


fastify.put(
  "/update-category/:id",
{ preHandler: [verifyJWT] },
  updateACategoryController
);


fastify.get("/get", categoryAController);



fastify.delete(
  "/delete-category/:id",
{ preHandler: [verifyJWT] },
  deleteACategoryController
);


}