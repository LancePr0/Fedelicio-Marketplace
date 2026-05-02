const express    = require('express');
const router     = express.Router();
const controller = require('../controllers/productController');
const authController = require('../controllers/authController');

// Aliasing route - top 3 cheapest
router
  .route('/top-3-cheap')
  .get(controller.aliasTopProducts, controller.getAllProducts);

// Aggregation pipeline - product category
router
  .route('/product-category')
  .get(controller.getProductCategory);

router.route('/')
  .get(authController.protect, controller.getAllProducts)
  .post(controller.createProduct);

router.route('/:id')
  .get(controller.getProduct)
  .patch(controller.updateProduct)
  .delete(
    authController.protect,
    authController.restrictTo('admin'),
    controller.deleteProduct
  );

module.exports = router;