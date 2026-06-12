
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
import { verifyJWT, verifyAdmin } from '../helpers/jwt.js'; // Импортируй свои проверки

// Но для начала перепишем саму структуру роутера
export default async function categoryAudioRoutes(fastify, options) {
  
 

// { preHandler: [verifyJWT, verifyAdmin] }, 

//routes
// create category
fastify.post(
  "/create-category",
 { preHandler: [verifyJWT, verifyAdmin] },
  createACategoryController
);

//update category
fastify.put(
  "/update-category/:id",
{ preHandler: [verifyJWT, verifyAdmin] },
  updateACategoryController
);

//getALl category
fastify.get("/get", categoryAController);


//delete category
fastify.delete(
  "/delete-category/:id",
{ preHandler: [verifyJWT, verifyAdmin] },
  deleteACategoryController
);


}