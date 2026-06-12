import categoryAudioModel from "../models/categoryAudioModel.js";
import  {audioModel} from "../models/audioModel.js";
import commentModel from "../models/commentModel.js";
import fs from 'node:fs/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import  {audiolistModel} from '../models/audiolistModel.js'

import dotenv from "dotenv";

dotenv.config();


const saveFile = async (file, uploadDir) => {
  const fileName = `${file.filename}`;
  const targetPath = path.join(uploadDir, fileName);

  if (file.filepath) {
    await pipeline(
      createReadStream(file.filepath),
      createWriteStream(targetPath)
    );
    try { await fs.unlink(file.filepath); } catch {}
  } else {
    const buffer = await file.toBuffer();
    await fs.writeFile(targetPath, buffer);
  }

  // Возвращаем ТОЛЬКО имя файла, без всяких "uploads/"
  return fileName; 
};
// createAudioListController
    
export const createAudioListController = async (req, reply) => {
  try {
    // Поддержка обоих форматов: FormData (.value) и обычный JSON
    const name = req.body.name?.value ?? req.body.name;
    const postedBy = req.body.postedBy?.value ?? req.body.postedBy;

    // Валидация
    if (!name || !postedBy) {
      return reply.code(400).send({ 
        error: "Поля 'name' и 'postedBy' обязательны для заполнения" 
      });
    }

    // Создание документа в MongoDB
    const createdList = await audiolistModel.create({
      name,
      postedBy,
      duration: 0, 
      list: []     
    });

    return reply.code(201).send({ 
      message: "AudioList успешно создан", 
      createdList
    });

  } catch (error) {
    console.error("Controller Error:", error);
    return reply.code(500).send({ error: error.message });
  }
};
//getAudiosListIdController


export const getAudiosListIdController = async (req, reply) => {
  try {
    const { id } = req.params; // Получаем ID плейлиста из параметров маршрута

    // ИСПРАВЛЕНО: Добавлен метод findById и указаны корректные поля для связи (populate)
    const audioList = await audiolistModel
      .findById(id)
      .populate({
        path: "list",          // Подгружаем массив аудио-треков, который привязан к этому списку
        populate: { path: "category" } // Опционально: если у самого трека есть связь с категорией
      })
      .populate("postedBy", "name email"); // Подгружаем создателя списка (только имя и email)

    // Проверяем, существует ли такой плейлист
    if (!audioList) {
      return reply.code(404).send({ 
        success: false, 
        message: "Lista de audio nu a fost găsită" // Исправлен текст ошибки на корректный
      });
    }

    // Возвращаем найденный плейлист
    return reply.code(200).send({ 
      success: true, 
      audioList 
    });

  } catch (error) {
    req.log.error('Error fetching audio list by ID:', error);
    return reply.code(500).send({ 
      success: false, 
      error: 'Internal server error' 
    });
  }
};
///deleteAudioListController
//getAudiosController
export const deleteAudioListController= async (req, reply) => {
  try {
    const { id } = req.body; // Получаем ID плейлиста, который нужно удалить

    if (!id) {
      return reply.code(400).send({ 
        success: false, 
        message: "Invalid request. Playlist ID is required." 
      });
    }

    
    const playlist = await audiolistModel.findById(id);

    if (!playlist) {
      return reply.code(404).send({ 
        success: false, 
        message: "Audio list not found." 
      });
    }


    // 3. Удаляем сам документ плейлиста из базы данных
    await audiolistModel.findByIdAndDelete(id);

    return reply.code(200).send({ 
      success: true, 
      message: "Audio list and all associated data deleted successfully." 
    });

  } catch (error) {
    console.error(error);
    return reply.code(500).send({ 
      success: false, 
      message: "Internal server error during playlist deletion." 
    });
  }
};



export const getAudiosListController = async (req, reply) => {
  try {
    // Находим все списки аудио
    const audioslist = await audiolistModel.find()
      .populate("postedBy", "name email") // Подгружаем автора списка (только имя и email)
      .populate("list")                  // Подгружаем полные данные всех треков из массива ID
      .sort({ createdAt: -1 });          // Сортируем: сначала новые списки

    return reply.code(200).send({
      success: true,
      message: "Audio lists fetched successfully",
      totalLists: audioslist.length, // ИСПРАВЛЕНО: используем правильную переменную audioslist
      audioslist
    });

  } catch (error) {
    req.log.error('Error fetching audio lists:', error); // ИСПРАВЛЕНО: логирование ошибки
    return reply.code(500).send({ 
      success: false,
      message: "Internal server error while fetching audio lists",
      error: error.message 
    });
  }
};

//createmp3ListController

export const createmp3ListController = async (req, reply) => {
  try {
    // Извлекаем данные с учетом регистра, отправленного из Angular (listId и selectedAudioIds)
    const listId = req.body.listId?.value ?? req.body.listId;
    const selectedAudioIds = req.body.selectedAudioIds?.value ?? req.body.selectedAudioIds;

    // 1. Валидация входящих данных
    if (!listId || !selectedAudioIds || !Array.isArray(selectedAudioIds)) {
      return reply.code(400).send({ 
        error: "Поля 'listId' и массив 'selectedAudioIds' обязательны для заполнения" 
      });
    }

    // 2. Находим длительность всех добавляемых треков, чтобы обновить общую duration списка
    const addedAudios = await audioModel.find({ _id: { $in: selectedAudioIds } });
    const additionalDuration = addedAudios.reduce((sum, track) => sum + (track.duration || 0), 0);

    // 3. Обновляем документ в MongoDB: добавляем ID в массив и плюсуем длительность
    // $addToSet гарантирует, что ID треков не будут дублироваться, если их добавят повторно
    const updatedList = await audiolistModel.findByIdAndUpdate(
      listId,
      { 
        $addToSet: { list: { $each: selectedAudioIds } },
        $inc: { duration: additionalDuration }
      },
      { new: true } // Возвращает уже обновленный документ
    ).populate("list");

    if (!updatedList) {
      return reply.code(404).send({ error: "Указанный список аудио не найден" });
    }

    // 4. Успешный ответ (для обновления используется статус 200)
    return reply.code(200).send({ 
      success: true,
      message: "Треки успешно добавлены в список аудио", 
      audioslist: updatedList // Возвращаем обновленный плейлист фронтенду
    });

  } catch (error) {
    console.error("Controller Error:", error);
    return reply.code(500).send({ error: error.message });
  }
};



export const createAudioController = async (req, reply) => {
  
  try {
    // если используешь обычный JSON
    // Если используешь multipart (как в твоем примере с .value):
    const nameVal = req.body.name?.value;
    const postedByVal = req.body.postedBy?.value;

 const uploadDir = path.join(process.cwd(), 'uploads/audios');

try {
  await fs.access(uploadDir);
} catch {
  await fs.mkdir(uploadDir, { recursive: true });
}
    const audioData = req.body.audio;
    let audioPath = "";

    // Обработка одного или нескольких файлов
   if (audioData) {
  // Если пришел массив файлов, берем только первый, иначе сам файл
  const file = Array.isArray(audioData) ? audioData[0] : audioData;
  const fileName = await saveFile(file, uploadDir); 
  audioPath = fileName; // Просто присваиваем строку без .push()
}

    const createdMedia = await audioModel.create({
      name: nameVal,
      postedBy: postedByVal,
     // description: req.body.description?.value,
      category: req.body.category?.value,
      audioUrl: audioPath, // Сюда уйдет ['uploads/photo/123.jpg', ...]
    });

    return reply.send({ message: "Media created successfully", createdMedia });
  } catch (error) {
    console.error("Controller Error:", error);
    return reply.code(400).send({ error: error.message });
  }
};

export const updateAudioController = async (req, reply) => {
  try {
    const { id } = req.params;
    const existingAudio = await audioModel.findById(id);
    const nameVal = req.body.name?.value;
    if (!existingAudio) {
      return reply.code(404).send({ success: false, message: "Audio file not found" });
    }

    // В Fastify Multipart текстовые поля обернуты в объекты { value: "текст" }
    // Если поле не передано в req.body, берем старое значение из базы данных
    const updateData = {
   
      name: req.body.name !== undefined ? (req.body.name?.value || req.body.name) : existingAudio.name,
      postedBy: req.body.postedBy !== undefined ? (req.body.postedBy?.value || req.body.postedBy) : existingAudio.postedBy,
      category: req.body.category !== undefined ? (req.body.category?.value || req.body.category) : existingAudio.category,
    };

    // Очищаем от возможных пустых строк или непредвиденных undefined
    if (updateData.name === "") updateData.name = existingAudio.name;

    // --- ЛОГИКА ОБРАБОТКИ ФАЙЛОВ ---
    let currentUploadDir = "";
    let fieldName = "";

    // Проверяем, был ли загружен новый аудиофайл
    if (req.body.audioUrl) {
      currentUploadDir = path.join(process.cwd(), "uploads/audios");
      fieldName = "audioUrl"; // ИСПРАВЛЕНО: Поле в схеме называется audioUrl, а не audios
    }

    if (fieldName && req.body[fieldName]) {
      const incomingData = req.body[fieldName];
      const files = Array.isArray(incomingData) ? incomingData : [incomingData];
      let newFilesPaths = [];

      for (const file of files) {
        // Проверяем, что это действительно объект файла, а не строка/текст
        if (file && file.file) {
          const fileName = await saveFile(file, currentUploadDir);
          newFilesPaths.push(fileName);
        }
      }

      if (newFilesPaths.length > 0) {
        // ИСПРАВЛЕНО: Заменено ошибочное existingPost на корректное existingAudio
        const oldFile = existingAudio[fieldName];
        
        // Если старый файл существовал и это не дефолтное значение — удаляем его с диска
        if (oldFile && oldFile !== "undefined" && typeof oldFile === "string") {
          const oldPath = path.join(currentUploadDir, oldFile);
          try {
            await fs.unlink(oldPath);
            console.log(`Старый файл успешно удален: ${oldFile}`);
          } catch (err) {
            console.error(`Не удалось удалить файл с диска: ${oldFile}`, err.message);
          }
        }
        
        // Записываем имя нового файла в объект обновления
        updateData[fieldName] = newFilesPaths[0]; // Берем первый загруженный файл
      }
    }

    // Сохраняем обновленные данные в MongoDB
    const updatedAudio = await audioModel.findByIdAndUpdate(
      id, 
      { $set: updateData }, 
      { new: true, runValidators: true }
    );

    return reply.code(200).send({ 
      success: true, 
      message: "Audio updated successfully", 
      updatedAudio 
    });

  } catch (error) {
    req.log.error("Update Error:", error);
    return reply.code(500).send({ 
      success: false, 
      message: "Internal server error during update", 
      error: error.message 
    });
  }
};


export const deleteAudioController = async (req, reply) => {
  try {
    // Получаем массив ID из тела запроса (body)
    const { selectedIds } = req.body;

    if (!Array.isArray(selectedIds) || selectedIds.length === 0) {
      return reply.code(400).send({
        success: false,
        message: "Invalid selectedIds. It must be a non-empty array."
      });
    }

    // 1. Находим аудиозаписи для извлечения имен файлов
    const audios = await audioModel.find({ _id: { $in: selectedIds } });

    if (audios.length === 0) {
      return reply.code(404).send({
        success: false,
        message: "No audios found matching the provided IDs."
      });
    }

    // 2. Собираем имена файлов для удаления с диска
    const audiosToDelete = [];
    
    audios.forEach(audio => {
      if (audio.audioUrl) {
        // Если audioUrl сохранен как массив строк
        if (Array.isArray(audio.audioUrl)) {
          audio.audioUrl.forEach(url => {
            if (url) audiosToDelete.push(path.basename(url));
          });
        } 
        // Если audioUrl — это одиночная строка (самый частый случай)
        else if (typeof audio.audioUrl === 'string' && audio.audioUrl.trim() !== '') {
          audiosToDelete.push(path.basename(audio.audioUrl));
        }
      }
    });

    // 3. ИСПРАВЛЕНО: Удаляем физические файлы из папки uploads/audios с диска
    await Promise.all(audiosToDelete.map(async (fileName) => {
      // ИСПРАВЛЕНО: путь изменен с 'uploads/photo' на 'uploads/audios'
      const filePath = path.resolve(process.cwd(), 'uploads/audios', fileName);
      try {
        await fs.access(filePath); // Проверяем существование файла
        await fs.unlink(filePath); // Удаляем файл
        console.log(`Файл успешно удален с диска: ${fileName}`);
      } catch (err) {
        console.error(`Ошибка при удалении файла ${fileName}:`, err.code === 'ENOENT' ? "Файл не найден на диске" : err.message);
      }
    }));

    // 4. Удаляем записи из базы данных MongoDB
    await audioModel.deleteMany({ _id: { $in: selectedIds } });

    return reply.code(200).send({
      success: true,
      message: "Audios and associated files deleted successfully."
    });

  } catch (error) {
    console.error(error);
    return reply.code(500).send({
      success: false,
      message: "Internal server error during deletion."
    });
  }
};




///////////
// 
export const getCategoryController = async (req, reply) => {
  try {
    const { id } = req.params; // Получаем ID категории из URL (например: /getcategory-audios/:id)

    if (!id) {
      return reply.code(400).send({ 
        success: false, 
        message: "Category ID is required" 
      });
    }

    // Ищем все аудио, где в массиве или поле category присутствует данный id
    const audios = await audioModel.find({ category: id })
      .populate("postedBy", "name email") // Подгружаем имя и email автора трека
      .populate("category", "name slug")  // Подгружаем имя и слаг категории
      .sort({ createdAt: -1 });           // Сортируем: сначала новые треки

    return reply.code(200).send({
      success: true,
      message: "Audios fetched by category successfully",
      totalAudios: audios.length,
      audios
    });

  } catch (error) {
    req.log.error('Error fetching audios by category:', error);
    return reply.code(500).send({ 
      success: false,
      message: "Internal server error while fetching audios by category",
      error: error.message 
    });
  }
};


export const getAudiosController = async (req, reply) => {
  try {
    // 1. Извлекаем currentPage, limit И параметр фильтра category из query-параметров
    const { currentPage = 1, limit = 10, category, name } = req.query;

    const page = parseInt(currentPage, 10) || 1;
    const pageSize = parseInt(limit, 10) || 10;

    // 2. Динамически формируем объект фильтра для MongoDB
    const filter = {};

    // Если категория передана в запросе, добавляем её в фильтр поиска
    if (category && category.trim() !== '') {
      filter.category = category.trim(); 
    }

    // На будущее: если фронтенд передаст еще и строку поиска по имени
    if (name && name.trim() !== '') {
      filter.name = { $regex: name.trim(), $options: 'i' }; // Поиск без учета регистра
    }

    // 3. Делаем запросы к БД, передавая объект фильтра в оба метода
    const [audiosCount, audios] = await Promise.all([
      // Считаем количество треков только внутри выбранной категории
      audioModel.countDocuments(filter),

      // Находим треки только из выбранной категории с пагинацией
      audioModel.find(filter)
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .sort({ createdAt: -1 })
        .lean() // Обязательно для правильной JSON-сериализации в Fastify
    ]);

    return reply.code(200).send({
      audios,
      totalAudios: audiosCount,
      totalPages: Math.ceil(audiosCount / pageSize) || 1,
      currentPage: page
    });

  } catch (error) {
    req.log.error('Error fetching posts:', error);
    return reply.code(500).send({ error: 'Internal server error' });
  }
};

export const getAudiosControllerr = async (req, reply) => {

  try {

    const { currentPage = 1, limit = 10, } = req.query;


    



  
    const page = parseInt(currentPage, 10) || 1;
    const pageSize = parseInt(limit, 10) || 10;

    // Делаем запросы к базе данных через вашу настоящую модель (postModel)
    const [audiosCount, audios] = await Promise.all([

      audioModel.countDocuments(),

      audioModel.find()
      

        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .sort({ createdAt: -1 })
        .lean() // Обязательно для правильной JSON-сериализации в Fastify
    ]);

    return reply.code(200).send({
      audios,
      totalAudios: audiosCount,
      totalPages: Math.ceil(audiosCount / pageSize) || 1,
      currentPage: page
    });

  } catch (error) {
    req.log.error('Error fetching posts:', error);
    return reply.code(500).send({ error: 'Internal server error' });
  }
};



export const getAudioIdController = async (req, reply) => {
  try {
    const { id } = req.params; // Деструктуризация pid
    const audio = await audioModel
      .findById(id)
      .populate("categoryAudio")
      .populate("postedBy")
      .populate("comments");

    if (!audio) {
      return reply.code(404).send({ message: "Postarea nu a fost găsită" });
    }

    return reply.code(200).send({ audio });
  } catch (error) {
    req.log.error('Error fetching post:', error);
    return reply.code(500).send({ error: 'Internal server error' });
  }
};



export const  createCommentaryController= async (req, reply) => {

try {
    // Извлекаем .value из каждого поля multipart-формы
    const text = req.body.text?.value;
    const userComment = req.body.userComment?.value;
    const commentAudio = req.body.commentAudio?.value;

    // Дальше логика остается прежней
    if (!text) return reply.code(400).send({ message: 'Комментарий не может быть пустым' });
    if (!commentAudio) return reply.code(400).send({ message: 'ID поста обязателен' });
    if (!userComment) return reply.code(400).send({ message: 'ID пользователя обязателен' });

    const newComment = await new commentModel({
      text,
      userComment,
      commentAudio
    }).save();
    const updatedAudio = await audioModel.findByIdAndUpdate(
      commentAudio,
      { $push: { comments: newComment._id } },
      { new: true }
    );

    if (!updatedAudio) {
      return reply.code(404).send({ message: 'Пост не найден' });
    }

    return reply.code(201).send({ 
      message: 'Комментарий успешно добавлен', 
      newComment 
    });

  } catch (err) {
    // Исправлено: используем request, так как он указан в аргументах функции
    request.log.error(err); 
    return reply.code(500).send({ error: err.message });
  }
};


 export const getCommentsController = async (req, reply) => {
  try {
    const total = await commentModel.findById();

    
    return reply.cod(200).send({
      success: true,
      total,
    });
  } catch (error) {
    req.log.error('Error fetching post:', error);
    return reply.code(400).send({
      message: "Error in product count",
      error,
      success: false,
    });
  }
};


 export const likeAudioController = async (req, reply) => {
    try {
      // Поддержка и JSON, и FormData
      const userId = req.body.userId?.value || req.body.userId;
      const { audioId } = req.params;

      if (!userId) {
        return reply.code(404).send({ error: "id not " });
      }
  
      const audio = await audioModel.findById(audioId);
  
      if (!audio) {
        return reply.code(404).send({ error: "Post not found" });
      }

// 2. Безопасный поиск (добавляем ?. и проверку id)
const userLikedAudio = audio.likes.some(id => id?.toString() === userId.toString());

if (userLikedAudio) {
  // 3. Безопасная фильтрация
  audio.likes = audio.likes.filter(id => id && id.toString() !== userId.toString());
} else {
  audio.likes.push(userId);
}
      await audio.save();
  
      // ВАЖНО: Отправляем объект с ключом 'post', чтобы Angular его увидел
      return reply.code(200).send({ 
        message: userLikedAudio ? "Unliked" : "Liked", 
        audio // Было 'data', стало 'post'
      });

    } catch (err) {
      return reply.code(500).send({ error: err.message });
    }
};



// product list base on page
export const audioListController = async (req, res) => {
  try {
    const perPage = 6;
    const page = req.params.page ? req.params.page : 1;
    const audio = await audioModel
      .find({})
      .select("-audio")
      .skip((page - 1) * perPage)
      .limit(perPage)
      .sort({ createdAt: -1 });
    res.status(200).send({
      success: true,
      audio,
    });
  } catch (error) {
    console.log(error);
    res.status(400).send({
      success: false,
      message: "error in per page ctrl",
      error,
    });
  }
};


// similar products
export const realtedAudioController = async (req, res) => {
  try {
    const { aid, cid } = req.params;
    const audio = await audioModel
      .find({
        category: cid,
        _id: { $ne: aid },
      })
      .select("-audio")
      .limit(3)
      .populate("category");
    res.status(200).send({
      success: true,
      posts,
    });
  } catch (error) {
    console.log(error);
    res.status(400).send({
      success: false,
      message: "error while geting related product",
      error,
    });
  }
};



export const getCommentaryController = async (req, res) => {
  try {
    const audioId = req.params.id;
    // Получаем из запроса, сколько пропустить (по дефолту 0)
    const skip = parseInt(req.query.skip) || 0; 
    const limit = 5; // Жестко по 5, как ты хотел

    const comments = await commentModel
      .find({ commentAudio: audioId })
      .populate('userComment', 'name avatar email')
      .sort({ createdAt: -1 }) // Обычно новые сверху, добавь если нужно
      .skip(skip)   // Пропускаем те, что уже есть
      .limit(limit); // Берем следующие 5

    const totalComments = await commentModel.countDocuments({ commentPost: postId });

    res.status(200).send({
      success: true,
      comments,
      totalComments,
      count: comments.length // чтобы фронту было легче проверять
    });
  } catch (error) {
    console.log(error);
    res.status(400).send({
      message: "Error in fetching comments",
      error,
      success: false,
    });
  }
};

export const deleteCommentaryController = async (req, reply) => {
  const { id } = req.params;
  const userId = req.user._id; // Теперь это безопасно доступно благодаря verifyJWT


  const comment = await commentModel.findById(id);
  
  if (!comment) return reply.code(404).send({ message: "Не найдено" });

  // Проверка владельца или админа (role === 1)
  if (comment.userComment.toString() !== userId.toString() && req.user.role !== 1) {
    return reply.code(403).send({ message: "Нет доступа" });
  }

  await commentModel.findByIdAndDelete(id);
  return { success: true };
};


// const userId = req.user._id;

export const deleteCommentaryControllerr = async (req, reply) => {
  try {
    // Извлекаем id из параметров (например, /api/comment/:id)
    const { id } = req.params; 

    // Для одного ID используем findByIdAndDelete
    const deletedComment = await commentModel.findByIdAndDelete(id);

    if (!deletedComment) {
      return reply.code(404).send({
        success: false,
        message: "Комментарий не найден."
      });
    }

    return reply.code(200).send({
      success: true,
      message: "Комментарий успешно удален."
    });

  } catch (error) {
    console.error(error);
    return reply.code(500).send({
      success: false,
      message: "Ошибка сервера при удалении."
    });
  }
};


