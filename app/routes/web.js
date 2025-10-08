const express = require('express');
const router = express.Router();
const webController = require('../controllers/webController');
const { authenticateToken, requireAuth } = require('../middleware/auth');

// Public routes
router.get('/login', webController.renderLogin);

// Protected routes
router.get('/dashboard', authenticateToken, requireAuth, webController.renderDashboard);
router.get('/users', authenticateToken, requireAuth, webController.renderUsers);
router.get('/products', authenticateToken, requireAuth, webController.renderProducts);
router.get('/categories', authenticateToken, requireAuth, webController.renderCategories);
router.get('/subcategories', authenticateToken, requireAuth, webController.renderSubcategories);
router.get('/profile', authenticateToken, requireAuth, webController.renderProfile);

// Root route redirects to dashboard
router.get('/', (req, res) => {
  res.redirect('/dashboard');
});

module.exports = router;
