
import crypto from 'crypto';
import 'dotenv/config';


export const verifyJWT = async (request, reply) => {
  try {
    await request.jwtVerify();
  } catch (err) {
   
    console.error("MOTIVUL EȘUĂRII:", err.message); 
    return reply.code(401).send({ error: 'Token lipsa sau invalid' });
  }
};





export const verifyAdmin = async (request, reply) => {
 
   const isAdmin = request.user.email === process.env.ADMIN_SECRET_KEY;


  if (!isAdmin) {
    console.log(`Попытка доступа отклонена для: ${request.user.email}`);
    return reply.code(403).send({ error: 'Доступ запрещен: Вы не являетесь владельцем сервера' });
  }
  
  
};



