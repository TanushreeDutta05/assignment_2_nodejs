const Product = require('../models/Product');
const Category = require('../models/Category');

// Get all products with category and subcategory names
const getAllProducts = async (req, res) => {
  try {
    const products = await Product.aggregate([
      {
        $match: { isActive: true }
      },
      {
        $lookup: {
          from: 'categories',
          localField: 'category',
          foreignField: '_id',
          as: 'categoryInfo',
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
        $lookup: {
          from: 'categories',
          localField: 'subcategory',
          foreignField: '_id',
          as: 'subcategoryInfo',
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
          categoryName: { $arrayElemAt: ['$categoryInfo.name', 0] },
          subcategoryName: { $arrayElemAt: ['$subcategoryInfo.name', 0] }
        }
      },
      {
        $project: {
          _id: 1,
          name: 1,
          description: 1,
          price: 1,
          sku: 1,
          stock: 1,
          category: 1,
          categoryName: 1,
          subcategory: 1,
          subcategoryName: 1,
          images: 1,
          tags: 1,
          isActive: 1,
          createdAt: 1
        }
      },
      {
        $sort: { createdAt: -1 }
      }
    ]);

    res.json({ products });
  } catch (error) {
    console.error('Get all products error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get product by ID
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.aggregate([
      {
        $match: { _id: new require('mongoose').Types.ObjectId(id) }
      },
      {
        $lookup: {
          from: 'categories',
          localField: 'category',
          foreignField: '_id',
          as: 'categoryInfo',
          pipeline: [
            {
              $project: {
                _id: 1,
                name: 1,
                slug: 1,
                description: 1
              }
            }
          ]
        }
      },
      {
        $lookup: {
          from: 'categories',
          localField: 'subcategory',
          foreignField: '_id',
          as: 'subcategoryInfo',
          pipeline: [
            {
              $project: {
                _id: 1,
                name: 1,
                slug: 1,
                description: 1
              }
            }
          ]
        }
      },
      {
        $addFields: {
          categoryName: { $arrayElemAt: ['$categoryInfo.name', 0] },
          subcategoryName: { $arrayElemAt: ['$subcategoryInfo.name', 0] }
        }
      }
    ]);

    if (product.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ product: product[0] });
  } catch (error) {
    console.error('Get product by ID error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Create new product
const createProduct = async (req, res) => {
  try {
    const { 
      name, 
      description, 
      price, 
      category, 
      subcategory, 
      stock, 
      images, 
      tags, 
      specifications 
    } = req.body;

    if (!name || !price || !category || !subcategory) {
      return res.status(400).json({ 
        message: 'Name, price, category, and subcategory are required' 
      });
    }

    // Verify category and subcategory exist and are valid
    const categoryDoc = await Category.findOne({ _id: category, type: 'category' });
    if (!categoryDoc) {
      return res.status(400).json({ message: 'Invalid category' });
    }

    const subcategoryDoc = await Category.findOne({ 
      _id: subcategory, 
      type: 'subcategory',
      parentCategory: category 
    });
    if (!subcategoryDoc) {
      return res.status(400).json({ message: 'Invalid subcategory for this category' });
    }

    const newProduct = new Product({
      name,
      description,
      price,
      category,
      subcategory,
      stock: stock || 0,
      images: images || [],
      tags: tags || [],
      specifications: specifications || {}
    });

    await newProduct.save();

    res.status(201).json({
      message: 'Product created successfully',
      product: newProduct
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Update product
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // If updating category or subcategory, validate them
    if (updateData.category || updateData.subcategory) {
      if (updateData.category) {
        const categoryDoc = await Category.findOne({ 
          _id: updateData.category, 
          type: 'category' 
        });
        if (!categoryDoc) {
          return res.status(400).json({ message: 'Invalid category' });
        }
      }

      if (updateData.subcategory) {
        const subcategoryDoc = await Category.findOne({ 
          _id: updateData.subcategory, 
          type: 'subcategory',
          parentCategory: updateData.category || (await Product.findById(id)).category
        });
        if (!subcategoryDoc) {
          return res.status(400).json({ message: 'Invalid subcategory for this category' });
        }
      }
    }

    const product = await Product.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({
      message: 'Product updated successfully',
      product
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Delete product
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByIdAndDelete(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get products by category
const getProductsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;

    const products = await Product.aggregate([
      {
        $match: { 
          category: new require('mongoose').Types.ObjectId(categoryId),
          isActive: true 
        }
      },
      {
        $lookup: {
          from: 'categories',
          localField: 'subcategory',
          foreignField: '_id',
          as: 'subcategoryInfo',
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
          subcategoryName: { $arrayElemAt: ['$subcategoryInfo.name', 0] }
        }
      },
      {
        $project: {
          _id: 1,
          name: 1,
          price: 1,
          sku: 1,
          stock: 1,
          subcategory: 1,
          subcategoryName: 1,
          images: 1
        }
      },
      {
        $sort: { name: 1 }
      }
    ]);

    res.json({ products });
  } catch (error) {
    console.error('Get products by category error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get products by subcategory
const getProductsBySubcategory = async (req, res) => {
  try {
    const { subcategoryId } = req.params;

    const products = await Product.aggregate([
      {
        $match: { 
          subcategory: new require('mongoose').Types.ObjectId(subcategoryId),
          isActive: true 
        }
      },
      {
        $project: {
          _id: 1,
          name: 1,
          price: 1,
          sku: 1,
          stock: 1,
          images: 1
        }
      },
      {
        $sort: { name: 1 }
      }
    ]);

    res.json({ products });
  } catch (error) {
    console.error('Get products by subcategory error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductsByCategory,
  getProductsBySubcategory
};
