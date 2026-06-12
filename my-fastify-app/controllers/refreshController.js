import JWT from 'jsonwebtoken';

import User from '../models/userModel.js';


export const refreshTokenController = async (request, reply) => {
  try {
    // 1. Достаем Refresh Token из кук
    const { refreshToken } = request.cookies;

    if (!refreshToken) {
      return reply.code(401).send({
        success: false,
        message: "Refresh Token Missing. Please login again."
      });
    }

    // 2. Верифицируем токен с помощью секретного ключа из вашей схемы
    let decoded;
    try {
      decoded = JWT.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    } catch (err) {
      return reply.code(401).send({
        success: false,
        message: "Invalid or expired Refresh Token. Please login again."
      });
    }

    // 3. Ищем пользователя по ID (Используем корректное имя модели User)
    const user = await User.findById(decoded._id);
    if (!user) {
      return reply.code(404).send({
        success: false,
        message: "User not found."
      });
    }

    // 4. Проверяем, совпадает ли токен из куки с тем, что сохранен в БД
    if (user.refreshToken !== refreshToken) {
      // БЕЗОПАСНОСТЬ: Сбрасываем токен в БД при подозрении на кражу
      user.refreshToken = "";
      await user.save();
      
      return reply.code(401).send({
        success: false,
        message: "Token reuse detected! Re-authentication required."
      });
    }

    // 5. Генерируем НОВЫЕ токены методами из вашей схемы Mongoose
    const newAccessToken = user.generateAccessToken();
    const newRefreshToken = user.generateRefreshToken();

    // 6. Обновляем Refresh Token в базе данных
    user.refreshToken = newRefreshToken;
    await user.save();

    // 7. Перезаписываем куку с новым Refresh-токеном
    reply.setCookie('refreshToken', newRefreshToken, {
      httpOnly: true,
 //     secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 дней
    });

    // 8. Возвращаем новый Access Token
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
      // Очищаем токен в БД (Используем корректное имя модели User)
      await User.findOneAndUpdate({ refreshToken }, { refreshToken: "" });
    }

    // Удаляем куку
    reply.setCookie('refreshToken', '', {
      httpOnly: true,
     // secure: process.env.NODE_ENV === 'production',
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

/*
export const refreshTokenController = async (request, reply) => {
  try {
    // 1. Достаем Refresh Token из кук. 
    // Для этого обязательно должен быть подключен плагин @fastify/cookie
    const { refreshToken } = request.cookies;

    if (!refreshToken) {
      return reply.code(401).send({
        success: false,
        message: "Refresh Token Missing. Please login again."
      });
    }

    // 2. Верифицируем токен с помощью секретного ключа для рефреша
    let decoded;
    try {
      decoded = JWT.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (err) {
      return reply.code(401).send({
        success: false,
        message: "Invalid or expired Refresh Token. Please login again."
      });
    }

    // 3. Ищем пользователя в базе данных по ID из токена
    const user = await userModel.findById(decoded._id);
    if (!user) {
      return reply.code(404).send({
        success: false,
        message: "User not found."
      });
    }

    // 4. Проверяем, совпадает ли токен из куки с тем, что сохранен в БД
    // Это защищает от использования старых/украденных токенов
    if (user.refreshToken !== refreshToken) {
      // БЕЗОПАСНОСТЬ: Если токены не совпадают, возможно токен был украден.
      // Сбрасываем токен в БД, чтобы злоумышленник потерял доступ.
      user.refreshToken = "";
      await user.save();
      
      return reply.code(401).send({
        success: false,
        message: "Token reuse detected! Re-authentication required."
      });
    }

    // 5. Генерируем НОВЫЙ Access Token (на 15 минут)
    const newAccessToken = await JWT.sign(
      {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );

    // 6. РОТАЦИЯ: Генерируем НОВЫЙ Refresh Token (на 7 дней)
    const newRefreshToken = await JWT.sign(
      { _id: user._id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: "7d" }
    );

    // 7. Обновляем Refresh Token в базе данных
    user.refreshToken = newRefreshToken;
    await user.save();

    // 8. Перезаписываем куку с новым Refresh-токеном
    reply.setCookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      //secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 дней
    });

    // 9. Возвращаем новый Access Token фронтенду в теле ответа
    return reply.code(200).send({
      success: true,
      token: newAccessToken
    });

  } catch (error) {
    console.log(error);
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
      // Ищем пользователя с этим токеном и очищаем поле в БД
      await userModel.findOneAndUpdate({ refreshToken }, { refreshToken: "" });
    }

    // Удаляем куку (ставим прошедшую дату maxAge: 0)
    reply.setCookie('refreshToken', '', {
      httpOnly: true,
     // secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 0 
    });

    return reply.code(200).send({
      success: true,
      message: "Logged out successfully"
    });
  } catch (error) {
    console.log(error);
    return reply.code(500).send({ success: false, message: "Error in logout" });
  }
};*/
