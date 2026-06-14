import fs from 'node:fs/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { postModel } from "../models/postModel.js";
import User from '../models/userModel.js';



const saveFile = async (file, uploadDir) => {
  const fileName = `${Date.now()}-${file.filename}`;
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


export const createPhotoController = async (req, reply) => {
  
  try {
    
    const nameVal = req.body.name?.value;
    const postedByVal = req.body.postedBy?.value;

 const uploadDir = path.join(process.cwd(), 'uploads/photo');

try {
  await fs.access(uploadDir);
} catch {
  await fs.mkdir(uploadDir, { recursive: true });
}
    const photoData = req.body.photo;
    let photoPaths = [];

    
    if (photoData) {
      const files = Array.isArray(photoData) ? photoData : [photoData];
      for (const file of files) {
        const fileName = await saveFile(file, uploadDir); 
       
        photoPaths.push(`${fileName}`); 
      }
    }

    const createdMedia = await postModel.create({
      name: nameVal,
      postedBy: postedByVal,
      description: req.body.description?.value,
      category: req.body.category?.value,
      photo: photoPaths, 
    });

    return reply.send({ message: "Media created successfully", createdMedia });
  } catch (error) {
    console.error("Controller Error:", error);
    return reply.code(400).send({ error: error.message });
  }
};


export const createVideoController = async (req, reply) => {
  try {
    
    const name = req.body.name?.value;
    const postedBy = req.body.postedBy?.value;
    const description = req.body.description?.value;
    const category = req.body.category?.value;

   
    if (!name || !postedBy || !description || !category) {
      return reply.code(400).send({ error: "All fields are required" });
    }

   
    const uploadDir = path.join(process.cwd(), 'uploads/video');
    try {
      await fs.access(uploadDir);
    } catch {
      await fs.mkdir(uploadDir, { recursive: true });
    }

   
    const user = await User.findById(postedBy);
    if (!user) {
      return reply.code(404).send({ error: "User not found" });
    }

    
    const videoData = req.body.video; 
    let videoPaths = [];

    if (Array.isArray(videoData)) {
      for (const file of photoData) {
        videoPaths.push(await saveFile(file, uploadDir));
      }
    } else if (videoData) {
      videoPaths.push(await saveFile(videoData, uploadDir));
    }


    if (videoPaths.length === 0) {
      return reply.code(400).send({ error: "At least one video file is required" });
    }

    const createVideo = await postModel.create({
      name,
      postedBy,
      description,
      category,
      video: videoPaths, 
    });

    return reply.send({ message: "Video post created successfully", createVideo });

  } catch (error) {
    console.error("Video Controller Error:", error);
    return reply.code(400).send({
      error: error.message || "Something went wrong"
    });
  }
};

export const updatePostController = async (req, reply) => {
  try {
    const { id } = req.params;
    const existingPost = await postModel.findById(id);

    if (!existingPost) {
      return reply.code(404).send({ success: false, message: "Post not found" });
    }

    const updateData = {
      name: req.body.name?.value || existingPost.name,
      postedBy: req.body.postedBy?.value || existingPost.postedBy,
      description: req.body.description?.value || existingPost.description,
      category: req.body.category?.value || existingPost.category,
    };

    let currentUploadDir = "";
    let fieldName = "";

    if (req.body.photo) {
      currentUploadDir = path.join(process.cwd(), "uploads/photo");
      fieldName = "photo";
    } else if (req.body.video) {
      currentUploadDir = path.join(process.cwd(), "uploads/video");
      fieldName = "video";
    }


    if (fieldName) {
      const incomingData = req.body[fieldName];
      const files = Array.isArray(incomingData) ? incomingData : [incomingData];
      let newFilesPaths = [];

      for (const file of files) {
        if (file.file) {
          const fileName = await saveFile(file, currentUploadDir);
          newFilesPaths.push(fileName);
        }
      }

      if (newFilesPaths.length > 0) {
   
        const oldFiles = existingPost[fieldName];
        if (oldFiles && oldFiles.length > 0) {
          await Promise.all(
            oldFiles.map(async (oldFileName) => {
              const oldPath = path.join(currentUploadDir, oldFileName);
              try {
                await fs.unlink(oldPath);
              } catch (err) {
                console.error(`Nu s-a putut șterge: ${oldFileName}`);
              }
            })
          );
        }

        updateData[fieldName] = newFilesPaths;
      }
    }

    const updatedPost = await postModel.findByIdAndUpdate(id, updateData, { new: true });

    return reply.send({ success: true, updatedPost });
  } catch (error) {
    console.error("Update Error:", error);
    return reply.code(500).send({ success: false, error: error.message });
  }
};

export const deletePostsController = async (req, reply) => {
  try {
    const { selectedIds } = req.body;

    if (!Array.isArray(selectedIds) || selectedIds.length === 0) {
      return reply.code(400).send({
        success: false,
        message: "Invalid selectedIds. It must be a non-empty array."
      });
    }


    const posts = await postModel.find({ _id: { $in: selectedIds } });

    if (posts.length === 0) {
      return reply.code(404).send({
        success: false,
        message: "No posts found matching the provided IDs."
      });
    }

    
    const photosToDelete = [];
    posts.forEach(post => {
      if (post.photo && Array.isArray(post.photo) && post.photo.length > 0) {
        const photoFileName = path.basename(post.photo[0]);
        photosToDelete.push(photoFileName);
      }
    });

       await Promise.all(photosToDelete.map(async (fileName) => {
      const filePath = path.resolve(process.cwd(), 'uploads/photo', fileName);
      try {
        await fs.access(filePath); 
        await fs.unlink(filePath);
        console.log(`Șters cu succes: ${fileName}`);
      } catch (err) {
        console.error(`Eroare la fișierul ${fileName}:`, err.code === 'ENOENT' ? "Fișierul nu există" : err.message);
      }
    }));

    
    await postModel.deleteMany({ _id: { $in: selectedIds } });

    return reply.code(200).send({
      success: true,
      message: "Posts and associated photos deleted successfully."
    });

  } catch (error) {
    console.error(error);
    return reply.code(500).send({
      success: false,
      message: "Internal server error during deletion."
    });
  }
};



