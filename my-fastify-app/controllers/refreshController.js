import JWT from 'jsonwebtoken';

import User from '../models/userModel.js';


export const refreshTokenController = async (request, reply) => {
  try {

    const { refreshToken } = request.cookies;

    if (!refreshToken) {
      return reply.code(401).send({
        success: false,
        message: "Refresh Token Missing. Please login again."
      });
    }

    
    let decoded;
    try {
      decoded = JWT.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    } catch (err) {
      return reply.code(401).send({
        success: false,
        message: "Invalid or expired Refresh Token. Please login again."
      });
    }

   
    const user = await User.findById(decoded._id);
    if (!user) {
      return reply.code(404).send({
        success: false,
        message: "User not found."
      });
    }

   
    if (user.refreshToken !== refreshToken) {

      user.refreshToken = "";
      await user.save();
      
      return reply.code(401).send({
        success: false,
        message: "Token reuse detected! Re-authentication required."
      });
    }

   
    const newAccessToken = user.generateAccessToken();
    const newRefreshToken = user.generateRefreshToken();

  
    user.refreshToken = newRefreshToken;
    await user.save();


    reply.setCookie('refreshToken', newRefreshToken, {
      httpOnly: true,

      sameSite: 'strict',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 дней
    });

    return reply.code(200).send({
      success: true,
      token: newAccessToken
    });

  } catch (error) {
    console.error(error);
    return reply.code(500).send({
      success: false,
      message: "Internal Server Error during token refresh",
      error: error.message
    });
  }
};

export const logoutController = async (request, reply) => {
  try {
    const { refreshToken } = request.cookies;

    if (refreshToken) {
     
      await User.findOneAndUpdate({ refreshToken }, { refreshToken: "" });
    }

    
    reply.setCookie('refreshToken', '', {
      httpOnly: true,
   
      sameSite: 'strict',
      path: '/',
      maxAge: 0 
    });

    return reply.code(200).send({
      success: true,
      message: "Logged out successfully"
    });
  } catch (error) {
    console.error(error);
    return reply.code(500).send({ 
      success: false, 
      message: "Error in logout" 
    });
  }
};

