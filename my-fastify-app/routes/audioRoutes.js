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


import { verifyJWT, verifyAdmin } from '../helpers/jwt.js'; 
import multipart from '@fastify/multipart';



export default async function audioRoutes(fastify, options) {

await fastify.register(multipart, {
  attachFieldsToBody: true, 
  limits: {
    files: 5,
   fileSize: 500000000
  }
});


//audio
fastify.post(
  "/create", 
  { preHandler: [verifyJWT],
    
   }, 
  createAudioController
)

fastify.delete("/delete-audio",
  {preHandler: [verifyJWT] },
  deleteAudioController)



fastify.get("/get-audio/:id",  getAudioIdController);

fastify.put("/update-audio/:id", updateAudioController);


fastify.get("/get",  getAudiosController);


fastify.post(
  "/create-audiolist", 
  { preHandler: [verifyJWT],
    
   }, 
  createAudioListController
)

fastify.get("/get-audiolist",  getAudiosListController);


fastify.delete("/delete-audiolist",  deleteAudioListController);

fastify.put("/mp3-list",  createmp3ListController);


fastify.get("/get-audiolist/:id",  getAudiosListIdController);


fastify.get("/get/:id", getCategoryController);








}

