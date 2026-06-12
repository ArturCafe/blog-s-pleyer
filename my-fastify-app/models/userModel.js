import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      default: "user",
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    refreshToken: {
      type: String,
      default: "",
    },
    phone: {
      type: String,
      default: "00000000",
    },
    posts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
      },
    ],
    address: {
      type: String,
      default: "00000000",
    },
    avatar: [
      {
        type: String,
        default: "undefined",
      },
    ],
    role: {
      type: String,
      default: "user",
    },
  },
  { timestamps: true }
);

// 1. ИСПРАВЛЕНО: Полностью рабочий асинхронный хук без использования next
userSchema.pre("save", async function () {
  // Если пароль не менялся (например, при логине обновился только refreshToken), выходим из функции
  if (!this.isModified("password")) return;
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  } catch (error) {
    throw error; // В async-функциях Mongoose сам перехватит эту ошибку
  }
});


// 2. Метод для проверки правильности пароля при логине
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// 3. Метод генерации короткоживущего Access Token
userSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    { 
      _id: this._id, 
      role: this.role, 
      email: this.email 
    },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: "15m" }
  );
};

// 4. Метод генерации долгоживущего Refresh Token
userSchema.methods.generateRefreshToken = function () {
  return jwt.sign(
    { _id: this._id },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: "7d" }
  );
};

const User = mongoose.model("User", userSchema);
export default User;

/*
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
       default:"user"
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },

     refreshToken: {
      type: String,
      default: "" 
    },

    phone: {
      type: String,
      default:"00000000"
     // required: true,
    },

   
    posts: [{
  type: mongoose.Schema.Types.ObjectId,
  ref: 'Post'
}],

   
  
    address: {
      type: String,
      default:"00000000"
    },
  
   
    avatar: [
    {
      type: String,
      default: "undefined"
    }],

    role: {
      type: String,
      default: "user",
    },
  },
  { timestamps: true }
);
const User = mongoose.model("User", userSchema);
export default User;

*/
