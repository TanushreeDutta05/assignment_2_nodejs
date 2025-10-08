const Category = require('../models/Category');

// Get all categories with their subcategories
const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.aggregate([
      {
        $match: { type: 'category', isActive: true }
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: 'parentCategory',
          as: 'subcategories',
          pipeline: [
            {
              $match: { type: 'subcategory', isActive: true }
            },
            {
              $project: {
                _id: 1,
                name: 1,
                description: 1,
                slug: 1
              }
            }
          ]
        }
      },
      {
        $project: {
          _id: 1,
          name: 1,
          description: 1,
          slug: 1,
          subcategories: 1,
          createdAt: 1
        }
      },
      {
        $sort: { name: 1 }
      }
    ]);

    res.json({ categories });
  } catch (error) {
    console.error('Get all categories error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get all subcategories with their parent category names
const getAllSubcategories = async (req, res) => {
  try {
    const subcategories = await Category.aggregate([
      {
        $match: { type: 'subcategory', isActive: true }
      },
      {
        $lookup: {
          from: 'categories',
          localField: 'parentCategory',
          foreignField: '_id',
          as: 'parentCategoryInfo',
          pipeline: [
            {
              $project: {
                _id: 1,
                name: 1,
                slug: 1
              }
            }
          ]
        }
      },
      {
        $addFields: {
          parentCategoryName: { $arrayElemAt: ['$parentCategoryInfo.name', 0] }
        }
      },
      {
        $project: {
          _id: 1,
          name: 1,
          description: 1,
          slug: 1,
          parentCategory: 1,
          parentCategoryName: 1,
          createdAt: 1
        }
      },
      {
        $sort: { name: 1 }
      }
    ]);

    res.json({ subcategories });
  } catch (error) {
    console.error('Get all subcategories error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Create new category
const createCategory = async (req, res) => {
  try {
    const { name, description, type, parentCategory } = req.body;

    if (!name || !type) {
      return res.status(400).json({ message: 'Name and type are required' });
    }

    if (type === 'subcategory' && !parentCategory) {
      return res.status(400).json({ message: 'Parent category is required for subcategories' });
    }

    if (type === 'subcategory') {
      // Verify parent category exists and is a category (not subcategory)
      const parent = await Category.findOne({ _id: parentCategory, type: 'category' });
      if (!parent) {
        return res.status(400).json({ message: 'Invalid parent category' });
      }
    }

    const newCategory = new Category({
      name,
      description,
      type,
      parentCategory: type === 'subcategory' ? parentCategory : undefined
    });

    await newCategory.save();

    res.status(201).json({
      message: `${type} created successfully`,
      category: newCategory
    });
  } catch (error) {
    console.error('Create category error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Category with this name already exists' });
    }
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Update category
const updateCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    const { id } = req.params;

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    category.name = name || category.name;
    category.description = description || category.description;

    await category.save();

    res.json({
      message: 'Category updated successfully',
      category
    });
  } catch (error) {
    console.error('Update category error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Category with this name already exists' });
    }
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Delete category
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    if (category.type === 'category') {
      // Check if category has subcategories
      const subcategories = await Category.find({ parentCategory: id });
      if (subcategories.length > 0) {
        return res.status(400).json({ 
          message: 'Cannot delete category with existing subcategories' 
        });
      }
    }

    // Check if category is used in products
    const Product = require('./Product');
    const products = await Product.find({
      $or: [
        { category: id },
        { subcategory: id }
      ]
    });

    if (products.length > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete category that is used in products' 
      });
    }

    await Category.findByIdAndDelete(id);

    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get category by ID
const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    if (category.type === 'category') {
      // Get subcategories for this category
      const subcategories = await Category.find({ 
        parentCategory: id, 
        type: 'subcategory',
        isActive: true 
      });
      
      category.subcategories = subcategories;
    } else {
      // Get parent category info for subcategory
      const parentCategory = await Category.findById(category.parentCategory);
      category.parentCategoryInfo = parentCategory;
    }

    res.json({ category });
  } catch (error) {
    console.error('Get category by ID error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  getAllCategories,
  getAllSubcategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoryById
};
