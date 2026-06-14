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

  
  return fileName; 
};


export const getAudiosController = async (req, reply) => {
  try {
  
    const { currentPage = 1, limit = 10, category, name } = req.query;

    const page = parseInt(currentPage, 10) || 1;
    const pageSize = parseInt(limit, 10) || 10;


    const filter = {};


    if (category && category.trim() !== '') {
      filter.category = category.trim(); 
    }


    if (name && name.trim() !== '') {
      filter.name = { $regex: name.trim(), $options: 'i' }; 
    }

    
    const [audiosCount, audios] = await Promise.all([
      
      audioModel.countDocuments(filter),

      
      audioModel.find(filter)
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .sort({ createdAt: -1 })
        .lean() 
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

export const createAudioListController = async (req, reply) => {
  try {
    
    const name = req.body.name?.value ?? req.body.name;
    const postedBy = req.body.postedBy?.value ?? req.body.postedBy;

   
    if (!name || !postedBy) {
      return reply.code(400).send({ 
        error: "Поля 'name' и 'postedBy' обязательны для заполнения" 
      });
    }

   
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



export const getAudiosListIdController = async (req, reply) => {
  try {
    const { id } = req.params; 

   
    const audioList = await audiolistModel
      .findById(id)
      .populate({
        path: "list",          
        populate: { path: "category" } 
      })
      .populate("postedBy", "name email"); 


    if (!audioList) {
      return reply.code(404).send({ 
        success: false, 
        message: "Lista de audio nu a fost găsită"
      });
    }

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

export const deleteAudioListController= async (req, reply) => {
  try {
    const { id } = req.body; 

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
    
    const audioslist = await audiolistModel.find()
      .populate("postedBy", "name email") 
      .populate("list")                  
      .sort({ createdAt: -1 });         

    return reply.code(200).send({
      success: true,
      message: "Audio lists fetched successfully",
      totalLists: audioslist.length, 
      audioslist
    });

  } catch (error) {
    req.log.error('Error fetching audio lists:', error); 
    return reply.code(500).send({ 
      success: false,
      message: "Internal server error while fetching audio lists",
      error: error.message 
    });
  }
};



export const createmp3ListController = async (req, reply) => {
  try {
    
    const listId = req.body.listId?.value ?? req.body.listId;
    const selectedAudioIds = req.body.selectedAudioIds?.value ?? req.body.selectedAudioIds;

    
    if (!listId || !selectedAudioIds || !Array.isArray(selectedAudioIds)) {
      return reply.code(400).send({ 
        error: "Поля 'listId' и массив 'selectedAudioIds' обязательны для заполнения" 
      });
    }

    
    const addedAudios = await audioModel.find({ _id: { $in: selectedAudioIds } });
    const additionalDuration = addedAudios.reduce((sum, track) => sum + (track.duration || 0), 0);

   
    const updatedList = await audiolistModel.findByIdAndUpdate(
      listId,
      { 
        $addToSet: { list: { $each: selectedAudioIds } },
        $inc: { duration: additionalDuration }
      },
      { new: true }
    ).populate("list");

    if (!updatedList) {
      return reply.code(404).send({ error: "Указанный список аудио не найден" });
    }

   
    return reply.code(200).send({ 
      success: true,
      message: "Треки успешно добавлены в список аудио", 
      audioslist: updatedList 
    });

  } catch (error) {
    console.error("Controller Error:", error);
    return reply.code(500).send({ error: error.message });
  }
};



export const createAudioController = async (req, reply) => {
  
  try {
   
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

    
   if (audioData) {

  const file = Array.isArray(audioData) ? audioData[0] : audioData;
  const fileName = await saveFile(file, uploadDir); 
  audioPath = fileName; 
}

    const createdMedia = await audioModel.create({
      name: nameVal,
      postedBy: postedByVal,
     
      category: req.body.category?.value,
      audioUrl: audioPath,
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

    
    const updateData = {
   
      name: req.body.name !== undefined ? (req.body.name?.value || req.body.name) : existingAudio.name,
      postedBy: req.body.postedBy !== undefined ? (req.body.postedBy?.value || req.body.postedBy) : existingAudio.postedBy,
      category: req.body.category !== undefined ? (req.body.category?.value || req.body.category) : existingAudio.category,
    };

   
    if (updateData.name === "") updateData.name = existingAudio.name;

   
    let currentUploadDir = "";
    let fieldName = "";


    if (req.body.audioUrl) {
      currentUploadDir = path.join(process.cwd(), "uploads/audios");
      fieldName = "audioUrl"; 
    }

    if (fieldName && req.body[fieldName]) {
      const incomingData = req.body[fieldName];
      const files = Array.isArray(incomingData) ? incomingData : [incomingData];
      let newFilesPaths = [];

      for (const file of files) {
        
        if (file && file.file) {
          const fileName = await saveFile(file, currentUploadDir);
          newFilesPaths.push(fileName);
        }
      }

      if (newFilesPaths.length > 0) {
       
        const oldFile = existingAudio[fieldName];
        
        
        if (oldFile && oldFile !== "undefined" && typeof oldFile === "string") {
          const oldPath = path.join(currentUploadDir, oldFile);
          try {
            await fs.unlink(oldPath);
            
          } catch (err) {
            console.error(`Не удалось удалить файл с диска: ${oldFile}`, err.message);
          }
        }
        
        
        updateData[fieldName] = newFilesPaths[0]; 
      }
    }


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
  
    const { selectedIds } = req.body;

    if (!Array.isArray(selectedIds) || selectedIds.length === 0) {
      return reply.code(400).send({
        success: false,
        message: "Invalid selectedIds. It must be a non-empty array."
      });
    }

  
    const audios = await audioModel.find({ _id: { $in: selectedIds } });

    if (audios.length === 0) {
      return reply.code(404).send({
        success: false,
        message: "No audios found matching the provided IDs."
      });
    }


    const audiosToDelete = [];
    
    audios.forEach(audio => {
      if (audio.audioUrl) {
       
        if (Array.isArray(audio.audioUrl)) {
          audio.audioUrl.forEach(url => {
            if (url) audiosToDelete.push(path.basename(url));
          });
        } 

        else if (typeof audio.audioUrl === 'string' && audio.audioUrl.trim() !== '') {
          audiosToDelete.push(path.basename(audio.audioUrl));
        }
      }
    });

    
    await Promise.all(audiosToDelete.map(async (fileName) => {
   
      const filePath = path.resolve(process.cwd(), 'uploads/audios', fileName);
      try {
        await fs.access(filePath); 
        await fs.unlink(filePath); 
        console.log(`Файл успешно удален с диска: ${fileName}`);
      } catch (err) {
        console.error(`Ошибка при удалении файла ${fileName}:`, err.code === 'ENOENT' ? "Файл не найден на диске" : err.message);
      }
    }));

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
 
export const getCategoryController = async (req, reply) => {

  try {
    const { id } = req.params; 

    if (!id) {
      return reply.code(400).send({ 
        success: false, 
        message: "Category ID is required" 
      });
    }


    const audios = await audioModel.find({ category: id })
      .populate("postedBy", "name email") 
      .populate("category", "name slug")  
      .sort({ createdAt: -1 });           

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



export const getAudioIdController = async (req, reply) => {
  try {
    const { id } = req.params; 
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
  
    const text = req.body.text?.value;
    const userComment = req.body.userComment?.value;
    const commentAudio = req.body.commentAudio?.value;

    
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
    
      const userId = req.body.userId?.value || req.body.userId;
      const { audioId } = req.params;

      if (!userId) {
        return reply.code(404).send({ error: "id not " });
      }
  
      const audio = await audioModel.findById(audioId);
  
      if (!audio) {
        return reply.code(404).send({ error: "Post not found" });
      }


const userLikedAudio = audio.likes.some(id => id?.toString() === userId.toString());

if (userLikedAudio) {

  audio.likes = audio.likes.filter(id => id && id.toString() !== userId.toString());
} else {
  audio.likes.push(userId);
}
      await audio.save();
  

      return reply.code(200).send({ 
        message: userLikedAudio ? "Unliked" : "Liked", 
        audio 
      });

    } catch (err) {
      return reply.code(500).send({ error: err.message });
    }
};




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

    const skip = parseInt(req.query.skip) || 0; 
    const limit = 5; 

    const comments = await commentModel
      .find({ commentAudio: audioId })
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


