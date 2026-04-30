/**
 * A plugin that provide encapsulated routes
 * @param {FastifyInstance} fastify encapsulated fastify instance
 * @param {Object} options plugin options, refer to https://fastify.dev/docs/latest/Reference/Plugins/#plugin-options
 */
import {
  registerController,
  loginController,
  getAllUsersController,
  deleteUsersController,
   updateUserController
} from "../controllers/authController.js";
import { verifyJWT, verifyAdmin } from '../helpers/jwt.js'; // Импортируй свои проверки
import multipart from '@fastify/multipart';


// Но для начала перепишем саму структуру роутера
export default async function authRoutes(fastify, options) {

  await fastify.register(multipart, {
  attachFieldsToBody: true, 
  limits: {
    files: 5,
   fileSize: 500000000
  }
});

  // REGISTER || METHOD POST
  // Fastify автоматически передает (request, reply) в контроллер
  fastify.post("/register", registerController);

  fastify.post("/login", loginController);

  fastify.get("/get-users",
    { preHandler: [verifyJWT, verifyAdmin] }, 
     getAllUsersController);

  fastify.delete("/delete-user/:id",
    { preHandler: [verifyJWT, verifyAdmin] }, 
     deleteUsersController
  )   
  //update-profile
fastify.put("/update-profile",
  //  { preHandler: [verifyJWT, verifyAdmin] }, 
     updateUserController
  )   
//update-user/${this.user._id}
}

/*

import {
  registerController,
  loginController,
} from "../controllers/authController.js";


 Схемы для типизации запросов и ответов
 
const registerSchema = {
  body: {
    type: 'object',
    required: ['email', 'password'],
    properties: {
      username: { type: 'string' },
      email: { type: 'string', format: 'email' },
      password: { type: 'string', minLength: 6 },
    },
  },
  response: {
    201: {
      type: 'object',
      properties: {
        token: { type: 'string' },
        message: { type: 'string' }
      }
    }
  }
};

const loginSchema = {
  body: {
    type: 'object',
    required: ['email', 'password'],
    properties: {
      email: { type: 'string', format: 'email' },
      password: { type: 'string' },
    },
  },
};

export default async function authRoutes(fastify, options) {
  
  // REGISTER: Добавляем объект schema для валидации body
  fastify.post("/register", { schema: registerSchema }, registerController);

  // LOGIN: Аналогично
  fastify.post("/login", { schema: loginSchema }, loginController);

  // TEST: Пример простой типизации ответа
  fastify.get("/test", {
    schema: {
      response: {
        200: {
          type: 'object',
          properties: {
            message: { type: 'string' }
          }
        }
      }
    }
  }, async (request, reply) => {
    return { message: "Test route is working" };
  });
}

*/


