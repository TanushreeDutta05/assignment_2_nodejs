const Product = require('../models/Product');
const Category = require('../models/Category');
const User = require('../models/User');

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    // Get total counts
    const totalProducts = await Product.countDocuments({ isActive: true });
    const totalCategories = await Category.countDocuments({ type: 'category', isActive: true });
    const totalSubcategories = await Category.countDocuments({ type: 'subcategory', isActive: true });
    const totalUsers = await User.countDocuments({ isActive: true });

    // Get products count by category
    const productsByCategory = await Product.aggregate([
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
                name: 1
              }
            }
          ]
        }
      },
      {
        $addFields: {
          categoryName: { $arrayElemAt: ['$categoryInfo.name', 0] }
        }
      },
      {
        $group: {
          _id: '$category',
          categoryName: { $first: '$categoryName' },
          productCount: { $sum: 1 }
        }
      },
      {
        $sort: { productCount: -1 }
      }
    ]);

    // Get products count by subcategory
    const productsBySubcategory = await Product.aggregate([
      {
        $match: { isActive: true }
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
                name: 1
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
        $group: {
          _id: '$subcategory',
          subcategoryName: { $first: '$subcategoryName' },
          productCount: { $sum: 1 }
        }
      },
      {
        $sort: { productCount: -1 }
      }
    ]);

    // Get categories with their subcategory counts
    const categoriesWithSubcategoryCounts = await Category.aggregate([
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
            }
          ]
        }
      },
      {
        $addFields: {
          subcategoryCount: { $size: '$subcategories' }
        }
      },
      {
        $project: {
          _id: 1,
          name: 1,
          subcategoryCount: 1
        }
      },
      {
        $sort: { name: 1 }
      }
    ]);

    // Get recent products
    const recentProducts = await Product.aggregate([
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
                name: 1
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
                name: 1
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
          price: 1,
          categoryName: 1,
          subcategoryName: 1,
          createdAt: 1
        }
      },
      {
        $sort: { createdAt: -1 }
      },
      {
        $limit: 10
      }
    ]);

    // Get users count by role
    const usersByRole = await User.aggregate([
      {
        $match: { isActive: true }
      },
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    return {
      totals: {
        products: totalProducts,
        categories: totalCategories,
        subcategories: totalSubcategories,
        users: totalUsers
      },
      productsByCategory,
      productsBySubcategory,
      categoriesWithSubcategoryCounts,
      recentProducts,
      usersByRole
    };
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    throw error;
  }
};

module.exports = {
  getDashboardStats
};
