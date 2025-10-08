const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { requireAuth, authenticateToken } = require('../middleware/auth');

/**
 * @swagger
 * components:
 *   schemas:
 *     CreateCategoryRequest:
 *       type: object
 *       required:
 *         - name
 *         - type
 *       properties:
 *         name:
 *           type: string
 *           description: Category or subcategory name
 *         description:
 *           type: string
 *           description: Category or subcategory description
 *         type:
 *           type: string
 *           enum: [category, subcategory]
 *           description: Type of category
 *         parentCategory:
 *           type: string
 *           description: Parent category ID (required for subcategories)
 *     UpdateCategoryRequest:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *           description: Category or subcategory name
 *         description:
 *           type: string
 *           description: Category or subcategory description
 */

/**
 * @swagger
 * /api/categories:
 *   get:
 *     summary: Get all categories with their subcategories
 *     tags: [Categories]
 *     responses:
 *       200:
 *         description: Categories retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 categories:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       name:
 *                         type: string
 *                       description:
 *                         type: string
 *                       subcategories:
 *                         type: array
 *                         items:
 *                           type: object
 *       500:
 *         description: Internal server error
 */
router.get('/', categoryController.getAllCategories);

/**
 * @swagger
 * /api/categories/subcategories:
 *   get:
 *     summary: Get all subcategories with their parent category names
 *     tags: [Categories]
 *     responses:
 *       200:
 *         description: Subcategories retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 subcategories:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       name:
 *                         type: string
 *                       description:
 *                         type: string
 *                       parentCategoryName:
 *                         type: string
 *       500:
 *         description: Internal server error
 */
router.get('/subcategories', categoryController.getAllSubcategories);

/**
 * @swagger
 * /api/categories:
 *   post:
 *     summary: Create new category or subcategory (all authenticated users)
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCategoryRequest'
 *     responses:
 *       201:
 *         description: Category or subcategory created successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.post('/', authenticateToken, requireAuth, categoryController.createCategory);

/**
 * @swagger
 * /api/categories/{id}:
 *   get:
 *     summary: Get category or subcategory by ID
 *     tags: [Categories]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Category or subcategory ID
 *     responses:
 *       200:
 *         description: Category or subcategory retrieved successfully
 *       404:
 *         description: Category or subcategory not found
 *       500:
 *         description: Internal server error
 */
router.get('/:id', categoryController.getCategoryById);

/**
 * @swagger
 * /api/categories/{id}:
 *   put:
 *     summary: Update category or subcategory (all authenticated users)
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Category or subcategory ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateCategoryRequest'
 *     responses:
 *       200:
 *         description: Category or subcategory updated successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Category or subcategory not found
 *       500:
 *         description: Internal server error
 */
router.put('/:id', authenticateToken, requireAuth, categoryController.updateCategory);

/**
 * @swagger
 * /api/categories/{id}:
 *   delete:
 *     summary: Delete category or subcategory (all authenticated users)
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Category or subcategory ID
 *     responses:
 *       200:
 *         description: Category or subcategory deleted successfully
 *       400:
 *         description: Bad request - Cannot delete category with subcategories or products
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Category or subcategory not found
 *       500:
 *         description: Internal server error
 */
router.delete('/:id', authenticateToken, requireAuth, categoryController.deleteCategory);

module.exports = router;
