import categoryModel from "../models/categoryModel.js";
import userModel from "../models/userModel.js";
import { postModel} from "../models/postModel.js";
import commentModel from "../models/commentModel.js";
import fs from "fs";
import path from "path";


import dotenv from "dotenv";


dotenv.config();





export const getPostsCategoryController = async (req, reply) => {
  try {
    // 1. Preluăm ID-ul din parametrii URL-ului (conform rutei tale)
    const { id } = req.params; 
    
    // 2. Preluăm query params pentru paginare
    const { page = 1, limit = 5 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    if (!id) {
      return reply.code(400).send({
        success: false,
        message: "Category ID is required",
      });
    }

    // 3. Executăm interogările în paralel pentru performanță
    const [posts, total] = await Promise.all([
      postModel
        .find({ category: id }) // Folosim ID-ul primit în query
        .populate("category")   // Opțional: dacă vrei și detaliile categoriei
        .skip(skip)
        .limit(Number(limit))
        .sort({ createdAt: -1 }), // Cele mai noi primele
      postModel.countDocuments({ category: id })
    ]);

    // 4. Trimitem răspunsul
    return reply.code(200).send({
      success: true,
      message: "Posts fetched successfully",
      total,
      currentPage: Number(page),
      totalPages: Math.ceil(total / limit),
      posts,
    });

  } catch (error) {
    console.error(error);
    return reply.code(500).send({
      success: false,
      message: "Error while fetching posts by category",
      error: error.message,
    });
  }
};





export const getPostsController = async (req, reply) => {
  try {
    // В Fastify используем req.query
    const { currentPage = 1, limit = 10, category, name } = req.query;

    // 1. Парсим категории (Fastify может вернуть строку или массив)
    const categories = Array.isArray(category) 
      ? [...new Set(category)] 
      : (category ? [category] : []);

    const filter = {};

    // 2. Фильтр по категориям
    if (categories.length > 0) {
      filter.category = { $in: categories };
    }

    // 3. Фильтр по имени (поиск)
    if (name) {
      filter.name = new RegExp(name, 'i');
    }

    // Преобразуем параметры пагинации в числа
    const page = parseInt(currentPage, 10);
    const pageSize = parseInt(limit, 10);

    // 4. Получаем общее количество и сами посты
    const [postsCount, posts] = await Promise.all([
      postModel.countDocuments(filter),
      postModel.find(filter)
        .populate('category') // Если хочешь видеть названия категорий, а не только ID
       .populate({
      path: 'comments',
     //populate: { path: 'postedBy', select: 'name avatar' } 
    })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .sort({ createdAt: -1 }) 
    ]);

   
    return reply.code(200).send({
      posts,
      totalPosts: postsCount,
      totalPages: Math.ceil(postsCount / pageSize),
      currentPage: page
    });

  } catch (error) {
    req.log.error('Error fetching posts:', error);
    return reply.code(500).send({ error: 'Internal server error' });
  }
};




export const getPostIdController = async (req, reply) => {
  try {
    const { id } = req.params; // Деструктуризация pid
    const post = await postModel
      .findById(id)
      .populate("category")
      .populate("postedBy")
      .populate("comments");

    if (!post) {
      return reply.code(404).send({ message: "Postarea nu a fost găsită" });
    }

    return reply.code(200).send({ post });
  } catch (error) {
    req.log.error('Error fetching post:', error);
    return reply.code(500).send({ error: 'Internal server error' });
  }
};



////////////

//  userComment   commentPost

export const createCommentPostController = async (req, reply) => {

try {
    // Извлекаем .value из каждого поля multipart-формы
    const text = req.body.text?.value;
    const userComment = req.body.userComment?.value;
    const commentPost = req.body.commentPost?.value;

    // Дальше логика остается прежней
    if (!text) return reply.code(400).send({ message: 'Комментарий не может быть пустым' });
    if (!commentPost) return reply.code(400).send({ message: 'ID поста обязателен' });
    if (!userComment) return reply.code(400).send({ message: 'ID пользователя обязателен' });

    const newComment = await new commentModel({
      text,
      userComment,
      commentPost
    }).save();
    const updatedPost = await postModel.findByIdAndUpdate(
      commentPost,
      { $push: { comments: newComment._id } },
      { new: true }
    );

    if (!updatedPost) {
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


 export const likePostController = async (req, reply) => {
    try {
      // Поддержка и JSON, и FormData
      const userId = req.body.userId?.value || req.body.userId;
      const { postId } = req.params;

      if (!userId) {
        return reply.code(404).send({ error: "id not " });
      }
  
      const post = await postModel.findById(postId);
  
      if (!post) {
        return reply.code(404).send({ error: "Post not found" });
      }

// 2. Безопасный поиск (добавляем ?. и проверку id)
const userLikedPost = post.likes.some(id => id?.toString() === userId.toString());

if (userLikedPost) {
  // 3. Безопасная фильтрация
  post.likes = post.likes.filter(id => id && id.toString() !== userId.toString());
} else {
  post.likes.push(userId);
}
      await post.save();
  
      // ВАЖНО: Отправляем объект с ключом 'post', чтобы Angular его увидел
      return reply.code(200).send({ 
        message: userLikedPost ? "Unliked" : "Liked", 
        post // Было 'data', стало 'post'
      });

    } catch (err) {
      return reply.code(500).send({ error: err.message });
    }
};



// product list base on page
export const postListController = async (req, res) => {
  try {
    const perPage = 6;
    const page = req.params.page ? req.params.page : 1;
    const posts = await postModel
      .find({})
      .select("-photo")
      .skip((page - 1) * perPage)
      .limit(perPage)
      .sort({ createdAt: -1 });
    res.status(200).send({
      success: true,
      posts,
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
export const realtedPostController = async (req, res) => {
  try {
    const { pid, cid } = req.params;
    const posts = await postModel
      .find({
        category: cid,
        _id: { $ne: pid },
      })
      .select("-photo")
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



export const getpostCommentaryController = async (req, res) => {
  try {
    const postId = req.params.id;
    // Получаем из запроса, сколько пропустить (по дефолту 0)
    const skip = parseInt(req.query.skip) || 0; 
    const limit = 5; // Жестко по 5, как ты хотел

    const comments = await commentModel
      .find({ commentPost: postId })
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


