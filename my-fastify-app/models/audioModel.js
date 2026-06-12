
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";


const audioSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: false,
    },
    // URL или путь к аудиофайлу
    audioUrl: {
      type: String,
      required: true, 
    },
    // URL или путь к обложке трека
    coverUrl: {
      type: String,
      default: "default-cover.jpg", // Лучше дефолтный URL, чем строка "undefined"
    },
    // Длительность трека в секундах (нужно для плеера до загрузки файла)
    duration: {
      type: Number,
      required: true,
      default: 0,
    },
    // Количество прослушиваний
    views: {
      type: Number,
      default: 0,
    },
    likes: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "User",
      default: [],
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    category: {
     type: [mongoose.Schema.Types.ObjectId],
     ref: "CategoryAudio",
      default: [],
    },
    comments: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Comment",
      default: [],
    },
    // Флаг приватности (по желанию)
    isPrivate: {
      type: Boolean,
      default: false,
    }
  },
  { timestamps: true }
);

// Исправлено: передаем правильную схему audioSchema
const Audio = mongoose.model("Audio", audioSchema);
export { Audio as audioModel };
