/**
 * A plugin that provide encapsulated routes
 * @param {FastifyInstance} fastify encapsulated fastify instance
 * @param {Object} options plugin options, refer to https://fastify.dev/docs/latest/Reference/Plugins/#plugin-options
 */


import {

  createVideoController,
  createPhotoController,
  deletePostsController,
  updatePostController
}  from "../controllers/adminPostsController.js"

import {
  getPostsController,
  getPostsCategoryController,
  getPostIdController,
  createCommentPostController,
  likePostController,
  getpostCommentaryController,


} from "../controllers/postController.js"
import { verifyJWT, verifyAdmin } from '../helpers/jwt.js'; // Импортируй свои проверки
import multipart from '@fastify/multipart';



export default async function postsRoutes(fastify, options) {

await fastify.register(multipart, {
  attachFieldsToBody: true, 
  limits: {
    files: 5,
   fileSize: 500000000
  }
});

const likePostControllerSchema = {
  params: {
    type: 'object',
    required: ['postId'],
    properties: {
      postid: { type: 'string' }
    }
  },
  body: {
    type: 'object',
    required: ['userId'],
    properties: {
      userId: { type: 'string' }
    }
  },
  response: {
    201: {
      type: 'object',
      properties: {
        message: { type: 'string' },
        likes: { 
          type: 'array', 
          items: { type: 'string' } // массив ID пользователей, поставивших лайк
        }
      }
    }
  }
};



fastify.post(
  "/create-photopost", 
  { preHandler: [verifyJWT, verifyAdmin] }, 
  createPhotoController
)



fastify.post("/create-videopost",
  { preHandler: [verifyJWT, verifyAdmin] }, 
createVideoController 
  );

fastify.delete("/delete-posts",
  {preHandler: [verifyJWT, verifyAdmin] },
  deletePostsController)


fastify.get("/get-posts",  getPostsController);

///v1/posts/getcategory-posts/${categoryId}?page=${page}&limit=${limit}`
fastify.get("/getcategory-posts/:id", getPostsCategoryController);
//

fastify.get("/get-post/:id",  getPostIdController);

///v1/posts/update-post
fastify.put("/update-post/:id", updatePostController);


/////////////////////////////////////////////////
fastify.put("/create-comment",
  { preHandler: [verifyJWT] }, 
  createCommentPostController
);

//api/v1/posts/like-post/id
fastify.put(
  "/like-post/:postId",
    { preHandler: [verifyJWT],
     schema: likePostControllerSchema 
     }, 
  likePostController
);


fastify.get("/get-comments/:postId", getpostCommentaryController);



}

