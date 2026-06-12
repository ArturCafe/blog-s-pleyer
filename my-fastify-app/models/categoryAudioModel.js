import mongoose from "mongoose";

// 1. Инициализация схемы Mongoose
const categoryAudioSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true, 
    unique: true 
  },
  slug: { 
    type: String, 
    required: true, 
    unique: true 
  }
});

// 2. Создание и экспорт модели Mongoose
const CategoryAudio = mongoose.model("CategoryAudio", categoryAudioSchema);
export default CategoryAudio;

// 3. Статический массив музыкальных категорий
export const music_categories = [
  { "_id": "660d1a2b3c4d5e6f7a8b9c01", "name": "pop", "slug": "pop" },
  { "_id": "660d1a2b3c4d5e6f7a8b9c02", "name": "rock", "slug": "rock" },
  { "_id": "660d1a2b3c4d5e6f7a8b9c03", "name": "hip-hop / rap", "slug": "hip-hop-rap" },
  { "_id": "660d1a2b3c4d5e6f7a8b9c04", "name": "r&b / soul", "slug": "rb-soul" },
  { "_id": "660d1a2b3c4d5e6f7a8b9c05", "name": "house", "slug": "house" },
  { "_id": "660d1a2b3c4d5e6f7a8b9c06", "name": "techno", "slug": "techno" },
  { "_id": "660d1a2b3c4d5e6f7a8b9c07", "name": "trance", "slug": "trance" },
  { "_id": "660d1a2b3c4d5e6f7a8b9c08", "name": "drum & bass", "slug": "drum-bass" },
  { "_id": "660d1a2b3c4d5e6f7a8b9c09", "name": "ambient / chillout", "slug": "ambient-chillout" },
  { "_id": "660d1a2b3c4d5e6f7a8b9c10", "name": "synthwave", "slug": "synthwave" },
  { "_id": "660d1a2b3c4d5e6f7a8b9c11", "name": "jazz", "slug": "jazz" },
  { "_id": "660d1a2b3c4d5e6f7a8b9c12", "name": "blues", "slug": "blues" },
  { "_id": "660d1a2b3c4d5e6f7a8b9c13", "name": "classical", "slug": "classical" },
  { "_id": "660d1a2b3c4d5e6f7a8b9c14", "name": "acoustic", "slug": "acoustic" },
  { "_id": "660d1a2b3c4d5e6f7a8b9c15", "name": "reggae", "slug": "reggae" },
  { "_id": "660d1a2b3c4d5e6f7a8b9c16", "name": "latin", "slug": "latin" }
];

// 4. Функция автоматического наполнения базы данных при старте
const seedCategories = async () => {
  try {
    // Подготовка операций: если _id совпадает, данные не перезаписываются благодаря $setOnInsert
    const operations = music_categories.map(category => ({
      updateOne: {
        filter: { _id: category._id },
        update: { $setOnInsert: category },
        upsert: true
      }
    }));

    const result = await CategoryAudio.bulkWrite(operations);
    
    if (result.upsertedCount > 0) {
      console.log(`[Database] Добавлено новых категорий: ${result.upsertedCount}`);
    }
  } catch (error) {
    console.error("[Database Error] Ошибка инициализации категорий:", error);
  }
};

// 5. Слушатель подключения к БД (сработает один раз сразу после успешного коннекта)
mongoose.connection.once("open", () => {
  seedCategories();
});
