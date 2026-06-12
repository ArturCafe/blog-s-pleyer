import Fastify from 'fastify';
import cors from '@fastify/cors';
import fastifyCookie from '@fastify/cookie';
import connectDB from './config/db.js';
import authRoutes from  './routes/authRoute.js'
import postRoutes from './routes/postsRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js'
import 'dotenv/config';
// В основном файле сервера (app.js / server.js)
import fastifyStatic from '@fastify/static';
import fs from "fs";
import path from "path";
import fastifyJwt from '@fastify/jwt';
import refreshRoutes from './routes/refreshtokenRoutes.js';
import audioRoutes from './routes/audioRoutes.js';
import  categoryAudioRoutes from './routes/categoryAudioRoutes.js'


const fastify = Fastify({ logger: true });
// Înregistrează-l înainte de rute
await fastify.register(cors, { 
allowedHeaders: [
    'Origin', 
    'X-Requested-With', 
    'Content-Type', 
    'Accept', 
    'Authorization', 
    'Access-Control-Allow-Origin', // Разрешаем этот заголовок явно
    'Access-Control-Allow-Headers'
  ],
  origin: "http://localhost:4200", // Portul tău de Angular
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
});

fastify.register(fastifyCookie);

fastify.register(fastifyJwt, {
  secret: process.env.JWT_SECRET //|| 'cheie-temporara-local'
});
 connectDB()

if (!fs.existsSync('./uploads')) {
    fs.mkdirSync('./uploads');
}

// Добавь это ПЕРЕД твоими роутами


fastify.register(fastifyStatic, {
  root: path.join(process.cwd(), 'uploads'),
  prefix: '/uploads/', 
  
});



// 2. Обычный роут
fastify.get('/', async (request, reply) => {
  return { status: 'Fastify is running simple!' };
});


fastify.register(refreshRoutes, { prefix: "/api" });
fastify.register(authRoutes, { prefix: "/api/auth" });
fastify.register(postRoutes, { prefix: "/api/posts" });
fastify.register(categoryRoutes, {prefix: "/api/category" });
fastify.register(audioRoutes, { prefix: "/api/audios" });
fastify.register(categoryAudioRoutes, { prefix: "/api/category-audios" });


// 4. Запуск
const start = async () => {
  try {
    await fastify.listen({ port: 8080 });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
