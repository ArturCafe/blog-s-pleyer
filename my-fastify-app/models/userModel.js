import mongoose from "mongoose";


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


