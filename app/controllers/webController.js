const dashboardController = require('./dashboardController');

// Render dashboard home page
const renderDashboard = async (req, res) => {
  try {
    // Get dashboard stats
    const stats = await dashboardController.getDashboardStats(req, res);
    
    res.render('dashboard', {
      title: 'Dashboard',
      activePage: 'home',
      stats: stats
    });
  } catch (error) {
    console.error('Render dashboard error:', error);
    res.status(500).render('error', {
      title: 'Error',
      message: 'Failed to load dashboard data'
    });
  }
};

// Render users page
const renderUsers = (req, res) => {
  res.render('users', {
    title: 'Users',
    activePage: 'users'
  });
};

// Render products page
const renderProducts = (req, res) => {
  res.render('products', {
    title: 'Products',
    activePage: 'products'
  });
};

// Render categories page
const renderCategories = (req, res) => {
  res.render('categories', {
    title: 'Categories',
    activePage: 'categories'
  });
};

// Render subcategories page
const renderSubcategories = (req, res) => {
  res.render('subcategories', {
    title: 'Subcategories',
    activePage: 'subcategories'
  });
};

// Render profile page
const renderProfile = (req, res) => {
  res.render('profile', {
    title: 'Profile',
    user: req.user
  });
};

// Render login page
const renderLogin = (req, res) => {
  res.render('login', {
    title: 'Login'
  });
};

module.exports = {
  renderDashboard,
  renderUsers,
  renderProducts,
  renderCategories,
  renderSubcategories,
  renderProfile,
  renderLogin
};
