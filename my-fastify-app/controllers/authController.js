import User from '../models/userModel.js';
import { comparePassword, hashPassword } from "./../helpers/authHelper.js";
import JWT from "jsonwebtoken";
import 'dotenv/config';
import path from 'path';



      
//import fs from 'fs'; // Скорее всего, вам также понадобится fs для удаления старых файлов
import fs from 'fs/promises'; // ДОБАВЬТЕ ЭТО

const saveFile = async (fileObject, uploadDir) => {
  // Добавляем Date.now() перед оригинальным именем файла
  // fileObject.filename берется из аргумента функции
  const fileName = `${Date.now()}-${fileObject.filename}`;
  const filePath = path.join(uploadDir, fileName);

  // Создаем папку, если её нет
  await fs.mkdir(uploadDir, { recursive: true });

  // Получаем данные файла через буфер
  const buffer = await fileObject.toBuffer();

  // Записываем файл на диск
  await fs.writeFile(filePath, buffer);

  return fileName;
};


export const registerControllerr = async (request, reply) => {
  try {
    const { email, password } = request.body;

    // Валидация
    if (!email) {
      return reply.send({ message: "Email is Required" });
    }
    if (!password) {
      return reply.send({ message: "Password is Required" });
    }

    // Проверка существующего пользователя
    const exisitingUser = await User.findOne({ email });
    if (exisitingUser) {
      return reply.code(200).send({
        success: false,
        message: "Already Register please login",
      });
    }

    // Вспомогательная функция (убедитесь, что она объявлена в этом файле или импортирована)
    const getNameFromEmail = (email) => email.split('@')[0];
    const name = getNameFromEmail(email);
   const userRole = email === process.env.ADMIN_SECRET_KEY ? 'admin' : 'user';
    // Хеширование и сохранение

   
// 1. Хешируем пароль и создаем пользователя БЕЗ токена
const hashedPassword = await hashPassword(password);

const user = new User({
  email,
  password: hashedPassword,
  name: name,
  role: userRole
});

// 2. Генерируем токены, используя user._id
const accessToken = await JWT.sign(
  { _id: user._id, name: user.name, email: user.email, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: "15m" }
);

const refreshToken = await JWT.sign(
  { _id: user._id },
  process.env.JWT_REFRESH_SECRET,
  { expiresIn: "1d" }
);

// 3. Записываем refreshToken в объект пользователя и сохраняем в БД
user.refreshToken = refreshToken;
await user.save();

// 4. Отправляем куку
reply.setCookie('refreshToken', refreshToken, {
  httpOnly: true,
 // secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000
});

// 5. Отдаем ответ клиенту
return reply.code(201).send({
  success: true,
  message: "User Register Successfully",
  token: accessToken,
  user,
});


  } catch (error) {
    console.log(error);
    return reply.code(500).send({
      success: false,
      message: "Error in Registration",
      error: error.message,
    });
  }
};

export const loginControllerr = async (request, reply) => {
  try {
    const { email, password } = request.body;

    // Валидация
    if (!email || !password) {
      return reply.code(404).send({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Поиск пользователя
    const user = await User.findOne({ email });
    if (!user) {
      return reply.code(404).send({
        success: false,
        message: "Email is not registered",
      });
    }

    // Проверка пароля
    const match = await comparePassword(password, user.password);
    if (!match) {
      return reply.code(200).send({
        success: false,
        message: "Invalid Password",
      });
    }

    // 1. Генерация короткоживущего Access Token (на 15 минут)
    const accessToken = await JWT.sign(
      {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "15m" } // Изменили с 7d на 15m
    );

    // 2. Генерация долгоживущего Refresh Token (на 7 дней)
    const refreshToken = await JWT.sign(
      { _id: user._id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: "7d" }
    );

    // 3. Обновляем Refresh Token в базе данных для этого пользователя
    user.refreshToken = refreshToken;
    await user.save();

    // 4. Отправляем Refresh Token в защищенной куке (HttpOnly)
    reply.setCookie('refreshToken', refreshToken, {
      httpOnly: true,
     // secure: process.env.NODE_ENV === 'production', // true в продакшене (HTTPS)
      sameSite: 'strict',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 дней в миллисекундах
    });

    // 5. Успешный ответ (Access Token отдаем в теле, user тоже можно вернуть)
    return reply.code(200).send({
      success: true,
      message: "login successfully",
      token: accessToken, // Теперь это короткий токен
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar
      }
    });

  } catch (error) {
    console.log(error);
    return reply.code(500).send({
      success: false,
      message: "Error in login",
      error: error.message,
    });
  }
};

export const registerController = async (request, reply) => {
  try {
    const { email, password } = request.body;

    // 1. Валидация входных данных
    if (!email || !password) {
      return reply.code(400).send({ success: false, message: "Email and password are required" });
    }

    // 2. Проверка существующего пользователя
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return reply.code(400).send({
        success: false,
        message: "Already registered, please login",
      });
    }

    // 3. Формирование имени и роли
    const name = email.split('@')[0];
    const userRole = email === process.env.ADMIN_SECRET_KEY ? 'admin' : 'user';

    // 4. Создаем экземпляр (пароль захешируется автоматически благодаря userSchema.pre("save"))
    const user = new User({
      email,
      password, 
      name,
      role: userRole
    });

    // 5. Генерируем токены методами из вашей схемы
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    // 6. Присваиваем рефреш-токен и сохраняем в базу данных
    user.refreshToken = refreshToken;
    await user.save();

    // 7. Отправляем Refresh Token в куку
    reply.setCookie('refreshToken', refreshToken, {
      httpOnly: true,
     // secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 дней
    });

    // Прячем конфиденциальные данные перед ответом клиенту
    user.password = undefined;
    user.refreshToken = undefined;

    return reply.code(201).send({
      success: true,
      message: "User Registered Successfully",
      token: accessToken,
      user,
    });

  } catch (error) {
    console.error(error);
    return reply.code(500).send({
      success: false,
      message: "Error in Registration",
      error: error.message,
    });
  }
};

export const loginController = async (request, reply) => {
  try {
    const { email, password } = request.body;

    if (!email || !password) {
      return reply.code(400).send({ success: false, message: "Email and password are required" });
    }

    // 1. Поиск пользователя
    const user = await User.findOne({ email });
    if (!user) {
      return reply.code(404).send({ success: false, message: "Email is not registered" });
    }

    // 2. Проверка пароля методом схемы user.comparePassword()
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return reply.code(401).send({ success: false, message: "Invalid Password" });
    }

    // 3. Генерация токенов методами схемы
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    // 4. Сохраняем рефреш-токен в сессию пользователя
    user.refreshToken = refreshToken;
    await user.save();

    // 5. Устанавливаем куку
    reply.setCookie('refreshToken', refreshToken, {
      httpOnly: true,
    //  secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return reply.code(200).send({
      success: true,
      message: "Login successfully",
      token: accessToken, 
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar
      }
    });

  } catch (error) {
    console.error(error);
    return reply.code(500).send({
      success: false,
      message: "Error in login",
      error: error.message,
    });
  }
};



export const  getAllUsersController = async (req, reply) => {

  try {
    // В Fastify используем req.query
    const { currentPage = 1, limit = 10,  userName } = req.query;

  
    const filter = {};

    

    // 3. Фильтр по имени (поиск)
    if (userName) {
      filter.userName = new RegExp(userName, 'i');
    }

    // Преобразуем параметры пагинации в числа
    const page = parseInt(currentPage, 10);
    const pageSize = parseInt(limit, 10);

    // 4. Получаем общее количество и сами посты
    const [usersCount, users] = await Promise.all([
      User.countDocuments(filter),
      User.find(filter)
        .populate('name') // Если хочешь видеть названия категорий, а не только ID
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .sort({ createdAt: -1 }) 
    ]);

   
    return reply.code(200).send({
      users,
      totalUsers: usersCount,
      totalPages: Math.ceil(usersCount / pageSize),
      currentPage: page
    });

  } catch (error) {
    req.log.error('Error fetching posts:', error);
    return reply.code(500).send({ error: 'Internal server error' });
  }
};
//deleteUsersController
export const deleteUsersController = async (req, reply) => {
  try {
    const { id } = req.params;
    await User.findByIdAndDelete(id);
    reply.code(200).send({
      success: true,
      message: "Deleted Successfully",
    });
  } catch (error) {
    console.log(error);
    reply.code(500).send({
      success: false,
      message: "error while deleting ",
      error,
    });
  }
};


export const updateUserController = async (req, reply) => {
  try {
    const  id  =  req.body.id?.value


    // 1. Ищем профиль (исправлено имя переменной на existingProfile для удобства)
    const existingProfile = await User.findById(id);

    if (!existingProfile) {
      return reply.code(404).send({ success: false, message: "User not found" });
    }

    // 2. Базовые данные (используем .value для multipart)
    const updateData = {
      name: req.body.name?.value || existingProfile.name,
      email: req.body.email?.value || existingProfile.email,
      phone: req.body.phone?.value || existingProfile.phone,
      address: req.body.address?.value || existingProfile.address,
    };

    // 3. Работа с аватаром
    if (req.body.avatar && req.body.avatar.file) {
      const currentUploadDir = path.join(process.cwd(), "uploads/avatar");

      // Сохраняем новый файл
      const fileName = await saveFile(req.body.avatar, currentUploadDir);
      updateData.avatar = fileName;

      // Удаляем старый файл, если он есть
      if (existingProfile.avatar) {
        // Если avatar в БД — это массив, берем первый элемент или перебираем
        const oldFileName = Array.isArray(existingProfile.avatar) 
          ? existingProfile.avatar[0] 
          : existingProfile.avatar;

        if (oldFileName) {
          const oldPath = path.join(currentUploadDir, oldFileName);
          try {
            await fs.unlink(oldPath);
          } catch (err) {
            console.error("Старый файл не найден на диске, пропускаем удаление");
          }
        }
      }
    }

    // 4. Сохранение в БД
    const updatedProfile = await User.findByIdAndUpdate(
      id, 
      { $set: updateData }, 
      { new: true }
    );

    return reply.send({ success: true, updatedProfile });

  } catch (error) {
    console.error("Update Error:", error);
    return reply.code(500).send({ success: false, error: error.message });
  }
};

