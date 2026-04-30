import categoryModel from "../models/categoryModel.js";




export const createCategoryController = async (req, reply) => {
  try {
    const { name } = req.body;
    if (!name) {
      return reply.code(400).send({ message: "Name is required" });
    }
    const existingCategory = await categoryModel.findOne({ name });
    if (existingCategory) {
      return reply.code(200).send({
        success: false,
        message: "Category Already Exisits",
      });
    }
    const category = await new categoryModel({
      name,
      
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


//update category
export const updateCategoryController = async (req, reply) => {
  try {
    const { name } = req.body; // Берем только имя
    const { id } = req.params;

    if (!name) {
      return reply.code(400).send({ message: "Name is required" });
    }

    const category = await categoryModel.findByIdAndUpdate(
      id,
      { name }, // Обновляем только поле name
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


export const categoryController = async (req, reply) => { // Используем reply
  try {
    const category = await categoryModel.find({});
    
    // В Fastify используем .code(), а не .status()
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


//delete category
export const deleteCategoryController = async (req, reply) => {
  try {
    const { id } = req.params;
    await categoryModel.findByIdAndDelete(id);
    reply.code(200).send({
      success: true,
      message: "Categry Deleted Successfully",
    });
  } catch (error) {
    console.log(error);
    reply.code(500).send({
      success: false,
      message: "error while deleting category",
      error,
    });
  }
};



// single category
export const singleCategoryController = async (req, res) => {
  try {
    const category = await categoryModel.findOne({ slug: req.params.slug });
    res.status(200).send({
      success: true,
      message: "Get SIngle Category SUccessfully",
      category,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      error,
      message: "Error While getting Single Category",
    });
  }
};
