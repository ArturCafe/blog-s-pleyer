import mongoose from "mongoose";

const audiolistSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    
    duration: {
      type: Number,
      required: true,
      default: 0,
    },
  list: {
  type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Audio" }],
  default: [],
},

    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);


const AudioList = mongoose.model("AudioList", audiolistSchema);

export { AudioList as audiolistModel };
