import mongoose from "mongoose";
import 'dotenv/config';


const connectDB = async () => {
  mongoose.set("strictQuery", false);
  try {
        const dbUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/test';
    const conn = await mongoose.connect(
     dbUri
   // 'mongodb://localhost:27017/test'
    );
    console.log(
      `Conneted To Mongodb Databse ${conn.connection.host}`
    );
  } catch (error) {
    console.log(`Errro in Mongodb ${error}`);
  }
};

export default connectDB;
