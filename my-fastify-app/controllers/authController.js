import User from '../models/userModel.js';
import { comparePassword, hashPassword } from "./../helpers/authHelper.js";
import JWT from "jsonwebtoken";
import 'dotenv/config';
import path from 'path';



import fs from 'fs/promises'; 

const saveFile = async (fileObject, uploadDir) => {
 
  const fileName = `${Date.now()}-${fileObject.filename}`;
  const filePath = path.join(uploadDir, fileName);


  await fs.mkdir(uploadDir, { recursive: true });

  
  const buffer = await fileObject.toBuffer();

  await fs.writeFile(filePath, buffer);

  return fileName;
};


export const registerControllerr = async (request, reply) => {
  try {
    const { email, password } = request.body;


    if (!email) {
      return reply.send({ message: "Email is Required" });
    }
    if (!password) {
      return reply.send({ message: "Password is Required" });
    }

    const exisitingUser = await User.findOne({ email });
    if (exisitingUser) {
      return reply.code(200).send({
        success: false,
        message: "Already Register please login",
      });
    }

   
    const getNameFromEmail = (email) => email.split('@')[0];
    const name = getNameFromEmail(email);
   const userRole = email === process.env.ADMIN_SECRET_KEY ? 'admin' : 'user';
   

   

const hashedPassword = await hashPassword(password);

const user = new User({
  email,
  password: hashedPassword,
  name: name,
  role: userRole
});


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

user.refreshToken = refreshToken;
await user.save();


reply.setCookie('refreshToken', refreshToken, {
  httpOnly: true,

  sameSite: 'strict',
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000
});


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

    
    if (!email || !password) {
      return reply.code(404).send({
        success: false,
        message: "Invalid email or password",
      });
    }


    const user = await User.findOne({ email });
    if (!user) {
      return reply.code(404).send({
        success: false,
        message: "Email is not registered",
      });
    }


    const match = await comparePassword(password, user.password);
    if (!match) {
      return reply.code(200).send({
        success: false,
        message: "Invalid Password",
      });
    }

    const accessToken = await JWT.sign(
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


    const refreshToken = await JWT.sign(
      { _id: user._id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: "7d" }
    );


    user.refreshToken = refreshToken;
    await user.save();


    reply.setCookie('refreshToken', refreshToken, {
      httpOnly: true,

      sameSite: 'strict',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000 
    });


    return reply.code(200).send({
      success: true,
      message: "login successfully",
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

    if (!email || !password) {
      return reply.code(400).send({ success: false, message: "Email and password are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return reply.code(400).send({
        success: false,
        message: "Already registered, please login",
      });
    }


    const name = email.split('@')[0];
    const userRole = email === process.env.ADMIN_SECRET_KEY ? 'admin' : 'user';

    
    const user = new User({
      email,
      password, 
      name,
      role: userRole
    });


    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();


    user.refreshToken = refreshToken;
    await user.save();

 
    reply.setCookie('refreshToken', refreshToken, {
      httpOnly: true,

      sameSite: 'strict',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 дней
    });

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


    const user = await User.findOne({ email });
    if (!user) {
      return reply.code(404).send({ success: false, message: "Email is not registered" });
    }

    
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return reply.code(401).send({ success: false, message: "Invalid Password" });
    }

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();


    user.refreshToken = refreshToken;
    await user.save();


    reply.setCookie('refreshToken', refreshToken, {
      httpOnly: true,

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

    const { currentPage = 1, limit = 10,  userName } = req.query;

  
    const filter = {};

  
    if (userName) {
      filter.userName = new RegExp(userName, 'i');
    }

    const page = parseInt(currentPage, 10);
    const pageSize = parseInt(limit, 10);

    
    const [usersCount, users] = await Promise.all([
      User.countDocuments(filter),
      User.find(filter)
        .populate('name') 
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


   
    const existingProfile = await User.findById(id);

    if (!existingProfile) {
      return reply.code(404).send({ success: false, message: "User not found" });
    }

    const updateData = {
      name: req.body.name?.value || existingProfile.name,
      email: req.body.email?.value || existingProfile.email,
      phone: req.body.phone?.value || existingProfile.phone,
      address: req.body.address?.value || existingProfile.address,
    };


    if (req.body.avatar && req.body.avatar.file) {
      const currentUploadDir = path.join(process.cwd(), "uploads/avatar");


      const fileName = await saveFile(req.body.avatar, currentUploadDir);
      updateData.avatar = fileName;


      if (existingProfile.avatar) {
       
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

