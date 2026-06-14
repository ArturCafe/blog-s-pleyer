import categoryModel from "../models/categoryModel.js";

import { postModel} from "../models/postModel.js";
import commentModel from "../models/commentModel.js";
import fs from "fs";
import path from "path";


import dotenv from "dotenv";


dotenv.config();





export const getPostsCategoryController = async (req, reply) => {
  try {
  
    const { id } = req.params; 
    

    const { page = 1, limit = 5 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    if (!id) {
      return reply.code(400).send({
        success: false,
        message: "Category ID is required",
      });
    }

 
    const [posts, total] = await Promise.all([
      postModel
        .find({ category: id }) 
        .populate("category")  
        .skip(skip)
        .limit(Number(limit))
        .sort({ createdAt: -1 }), 
      postModel.countDocuments({ category: id })
    ]);

   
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

    const { currentPage = 1, limit = 10, category, name } = req.query;
    

    const categories = Array.isArray(category) 
      ? [...new Set(category)] 
      : (category ? [category] : []);

    const filter = {};

    if (categories.length > 0) {
      filter.category = { $in: categories };
    }

    if (name) {
      filter.name = new RegExp(name, 'i');
    }

    const page = parseInt(currentPage, 10) || 1;
    const pageSize = parseInt(limit, 10) || 10;

    
    const [postsCount, posts] = await Promise.all([

      postModel.countDocuments(filter),

      postModel.find(filter)
      
        .populate({
          path: 'category',
          options: { strictPopulate: false } 
        }) 

        .populate({ 
          path: 'comments',
          options: { strictPopulate: false } 
        })

        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .sort({ createdAt: -1 })
        .lean() 
    ]);

    return reply.code(200).send({
      posts,
      totalPosts: postsCount,
      totalPages: Math.ceil(postsCount / pageSize) || 1,
      currentPage: page
    });

  } catch (error) {
    req.log.error('Error fetching posts:', error);
    return reply.code(500).send({ error: 'Internal server error' });
  }
};



export const getPostIdController = async (req, reply) => {
  try {
    const { id } = req.params; 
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


export const createCommentPostController = async (req, reply) => {

try {

    const text = req.body.text?.value;
    const userComment = req.body.userComment?.value;
    const commentPost = req.body.commentPost?.value;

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
  
      const userId = req.body.userId?.value || req.body.userId;
      const { postId } = req.params;

      if (!userId) {
        return reply.code(404).send({ error: "id not " });
      }
  
      const post = await postModel.findById(postId);
  
      if (!post) {
        return reply.code(404).send({ error: "Post not found" });
      }


const userLikedPost = post.likes.some(id => id?.toString() === userId.toString());

if (userLikedPost) {

  post.likes = post.likes.filter(id => id && id.toString() !== userId.toString());
} else {
  post.likes.push(userId);
}
      await post.save();
  
    
      return reply.code(200).send({ 
        message: userLikedPost ? "Unliked" : "Liked", 
        post 
      });

    } catch (err) {
      return reply.code(500).send({ error: err.message });
    }
};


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

    const skip = parseInt(req.query.skip) || 0; 
    const limit = 5;

    const comments = await commentModel
      .find({ commentPost: postId })
      .populate('userComment', 'name avatar email')
      .sort({ createdAt: -1 }) 
      .skip(skip)   
      .limit(limit); 

    const totalComments = await commentModel.countDocuments({ commentPost: postId });

    res.status(200).send({
      success: true,
      comments,
      totalComments,
      count: comments.length 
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
  const userId = req.user._id; 


  const comment = await commentModel.findById(id);
  
  if (!comment) return reply.code(404).send({ message: "Не найдено" });

  
  if (comment.userComment.toString() !== userId.toString() && req.user.role !== 1) {
    return reply.code(403).send({ message: "Нет доступа" });
  }

  await commentModel.findByIdAndDelete(id);
  return { success: true };
};




export const deleteCommentaryControllerr = async (req, reply) => {
  try {
   
    const { id } = req.params; 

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


