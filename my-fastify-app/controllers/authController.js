import userModel from "../models/userModel.js";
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


// В Fastify аргументы называются (request, reply)
export const registerController = async (request, reply) => {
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
    const exisitingUser = await userModel.findOne({ email });
    if (exisitingUser) {
      return reply.code(200).send({
        success: false,
        message: "Already Register please login",
      });
    }

    // Вспомогательная функция (убедитесь, что она объявлена в этом файле или импортирована)
    const getNameFromEmail = (email) => email.split('@')[0];
    const name = getNameFromEmail(email);

    // Хеширование и сохранение
    const hashedPassword = await hashPassword(password);
    const user = await new userModel({
      email,
      password: hashedPassword,
      name: name
    }).save();

    // Создание токена
    const token = await JWT.sign(
      {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role
      },
    process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Успешный ответ
    // .status() в Express -> .code() в Fastify
    return reply.code(201).send({
      success: true,
      message: "User Register Successfully",
      token,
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

export const loginController = async (request, reply) => {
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
    const user = await userModel.findOne({ email });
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

    // Генерация токена
    const token = await JWT.sign(
      {
       _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role
        // добавьте остальные поля по необходимости
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Успешный ответ
    return reply.code(200).send({
      success: true,
      message: "login successfully",
      token,
     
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
      userModel.countDocuments(filter),
      userModel.find(filter)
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
    await userModel.findByIdAndDelete(id);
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
console.log(id);

    // 1. Ищем профиль (исправлено имя переменной на existingProfile для удобства)
    const existingProfile = await userModel.findById(id);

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
    const updatedProfile = await userModel.findByIdAndUpdate(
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

