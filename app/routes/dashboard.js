const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { requireAuth, authenticateToken } = require('../middleware/auth');

/**
 * @swagger
 * /api/dashboard/stats:
 *   get:
 *     summary: Get dashboard statistics (all authenticated users)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totals:
 *                   type: object
 *                   properties:
 *                     products:
 *                       type: number
 *                       description: Total number of active products
 *                     categories:
 *                       type: number
 *                       description: Total number of active categories
 *                     subcategories:
 *                       type: number
 *                       description: Total number of active subcategories
 *                     users:
 *                       type: number
 *                       description: Total number of active users
 *                 productsByCategory:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         description: Category ID
 *                       categoryName:
 *                         type: string
 *                         description: Category name
 *                       productCount:
 *                         type: number
 *                         description: Number of products in this category
 *                 productsBySubcategory:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         description: Subcategory ID
 *                       subcategoryName:
 *                         type: string
 *                         description: Subcategory name
 *                       productCount:
 *                         type: number
 *                         description: Number of products in this subcategory
 *                 categoriesWithSubcategoryCounts:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         description: Category ID
 *                       name:
 *                         type: string
 *                         description: Category name
 *                       subcategoryCount:
 *                         type: number
 *                         description: Number of subcategories in this category
 *                 recentProducts:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       name:
 *                         type: string
 *                       price:
 *                         type: number
 *                       categoryName:
 *                         type: string
 *                       subcategoryName:
 *                         type: string
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                 usersByRole:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         description: Role name
 *                       count:
 *                         type: number
 *                         description: Number of users with this role
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get('/stats', authenticateToken, requireAuth, dashboardController.getDashboardStats);

module.exports = router;
