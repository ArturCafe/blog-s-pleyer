import categoryAydioModel from '../models/categoryAudioModel.js'

// Вспомогательная функция для генерации обязательного поля slug
const generateSlug = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')           // Пробелы в дефисы
    .replace(/&/g, '-and-')         // Замена знака &
    .replace(/[^\w\-]+/g, '')       // Удаление спецсимволов
    .replace(/\-\-+/g, '-');        // Удаление двойных дефисов
};

// 1. Создание категории
export const createACategoryController = async (req, reply) => {
  try {
    const { name } = req.body;
    if (!name) {
      return reply.code(400).send({ message: "Name is required" });
    }
    
    // ИСПРАВЛЕНО: Заменено ошибочное categoryModel на корректное categoryAydioModel
    const existingCategory = await categoryAydioModel.findOne({ name });
    if (existingCategory) {
      return reply.code(200).send({
        success: false,
        message: "Category Already Exisits",
      });
    }
    
    // ИСПРАВЛЕНО: Добавлен обязательный для вашей схемы slug
    const category = await new categoryAydioModel({
      name,
      slug: generateSlug(name)
    }).save();
    
    return reply.code(201).send({
      success: true,
      message: "new category created",
      category,
    });
  } catch (error) {
    req.log.error('Error fetching post:', error)
    return reply.code(500).send({ error: 'Internal server error' })
  }
}

// 2. Обновление категории
export const updateACategoryController = async (req, reply) => {
  try {
    const { name } = req.body; 
    const { id } = req.params;

    if (!name) {
      return reply.code(400).send({ message: "Name is required" });
    }

    // ИСПРАВЛЕНО: При изменении имени также автоматически обновляется slug
    const category = await categoryAydioModel.findByIdAndUpdate(
      id,
      { name, slug: generateSlug(name) }, 
      { new: true }
    );

    if (!category) {
      return reply.code(404).send({ success: false, message: "Category not found" });
    }

    return reply.code(200).send({
      success: true,
      message: "Category Updated Successfully",
      category,
    });
  } catch (error) {
    console.error(error);
    return reply.code(500).send({
      success: false,
      message: "Error while updating category",
    });
  }
};

// 3. Получение всех категорий
export const categoryAController = async (req, reply) => { 
  try {
    const category = await categoryAydioModel.find({});
    
    return reply.code(200).send({
      success: true,
      message: "All Categories List",
      category,
    });
  } catch (error) {
    console.log(error);
    return reply.code(500).send({
      success: false,
      error: error.message,
      message: "Error while getting all categories",
    });
  }
};

// 4. Удаление категории
export const deleteACategoryController = async (req, reply) => {
  try {
    const { id } = req.params;
    await categoryAydioModel.findByIdAndDelete(id);
    
    // ИСПРАВЛЕНО: Добавлен return, чтобы завершить выполнение функции
    return reply.code(200).send({
      success: true,
      message: "Categry Deleted Successfully",
    });
  } catch (error) {
    console.log(error);
    // ИСПРАВЛЕНО: Добавлен return
    return reply.code(500).send({
      success: false,
      message: "error while deleting category",
      error: error.message,
    });
  }
};

// 5. Получение одной категории
export const singleACategoryController = async (req, reply) => { // ИСПРАВЛЕНО: Аргумент res заменен на reply для Fastify
  try {
    const category = await categoryAydioModel.findOne({ slug: req.params.slug });
    
    if (!category) {
      return reply.code(404).send({ success: false, message: "Category not found" });
    }

    // ИСПРАВЛЕНО: Express-метод .status() изменен на .code() для Fastify
    return reply.code(200).send({
      success: true,
      message: "Get SIngle Category SUccessfully",
      category,
    });
  } catch (error) {
    console.log(error);
    // ИСПРАВЛЕНО: Express-метод .status() изменен на .code() для Fastify
    return reply.code(500).send({
      success: false,
      error: error.message,
      message: "Error While getting Single Category",
    });
  }
};
