/**
 * A plugin that provide encapsulated routes
 * @param {FastifyInstance} fastify encapsulated fastify instance
 * @param {Object} options plugin options, refer to https://fastify.dev/docs/latest/Reference/Plugins/#plugin-options
 */

import {
  getCategoryController,
  getAudiosController,
  getAudioIdController,
  createCommentaryController,
  likeAudioController,
  getCommentaryController,
 deleteCommentaryController,
 createAudioController,
 deleteAudioController,
  updateAudioController,
 createAudioListController,
getAudiosListController,
getAudiosListIdController,
createmp3ListController,
deleteAudioListController,


} from "../controllers/audioController.js";


import { verifyJWT, verifyAdmin } from '../helpers/jwt.js'; // Импортируй свои проверки
import multipart from '@fastify/multipart';
//import { likePostControllerSchema, createPostControllerSchema } from "../schemas/postSchema.js";


export default async function audioRoutes(fastify, options) {

await fastify.register(multipart, {
  attachFieldsToBody: true, 
  limits: {
    files: 5,
   fileSize: 500000000
  }
});



fastify.post(
  "/create", 
  { preHandler: [verifyJWT],
    
   }, 
  createAudioController
)

fastify.delete("/delete-audio",
  {preHandler: [verifyJWT, verifyAdmin] },
  deleteAudioController)
//
fastify.get("/get/:id", getCategoryController);


fastify.get("/get-audio/:id",  getAudioIdController);

fastify.put("/update-audio/:id", updateAudioController);


fastify.get("/get",  getAudiosController);

////////////

//lists

//mp3
fastify.post(
  "/create-audiolist", 
//  { preHandler: [verifyJWT, verifyAdmin],
    
 //  }, 
  createAudioListController
)

fastify.get("/get-audiolist",  getAudiosListController);


fastify.delete("/delete-audiolist",  deleteAudioListController);

fastify.put("/mp3-list",  createmp3ListController);


fastify.get("/get-audiolist/:id",  getAudiosListIdController);



fastify.put("/create-comment",
  { preHandler: [verifyJWT] }, 
  createCommentaryController
);

fastify.put(
  "/like-post/:postId",
    { preHandler: [verifyJWT],
   
     }, 
  likeAudioController
);

fastify.delete("/delete-comments/:id", 
    { preHandler: [verifyJWT],},
  deleteCommentaryController);

fastify.get("/comments/:id", getCommentaryController);



}

