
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

    audioUrl: {
      type: String,
      required: true, 
    },

    coverUrl: {
      type: String,
      default: "default-cover.jpg",
    },

    duration: {
      type: Number,
      required: true,
      default: 0,
    },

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
    
    isPrivate: {
      type: Boolean,
      default: false,
    }
  },
  
  { timestamps: true }
);



const Audio = mongoose.model("Audio", audioSchema);
export { Audio as audioModel };
