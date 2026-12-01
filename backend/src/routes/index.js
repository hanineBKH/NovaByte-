const router = require('express').Router();
const validate = require('../middleware/validate');
const { requireAuth, optionalAuth, requireAdmin } = require('../middleware/auth');
const s = require('../validators/schemas');
const products = require('../controllers/productController');
const cart = require('../controllers/cartController');
const orders = require('../controllers/orderController');
const auth = require('../controllers/authController');
const reviews = require('../controllers/reviewController');
const wishlist = require('../controllers/wishlistController');
const admin = require('../controllers/adminController');

router.get('/health', (req, res) => res.json({ status: 'ok', uptime: process.uptime() }));

// Produits
router.get('/products', validate(s.productQuery, 'query'), products.list);
router.get('/products/categories', products.categories);
router.get('/products/:idOrSlug', products.getOne);
router.get('/products/:idOrSlug/reviews', reviews.list);
router.post('/products/:idOrSlug/reviews', requireAuth, validate(s.reviewBody), reviews.create);

// Panier (identifié par un cartId anonyme)
router.get('/cart/:cartId', validate(s.cartIdParams, 'params'), cart.getCart);
router.post('/cart/:cartId/items', validate(s.cartIdParams, 'params'), validate(s.addItemBody), cart.addItem);
router.patch('/cart/:cartId/items/:productId', validate(s.cartItemParams, 'params'), validate(s.updateItemBody), cart.updateItem);
router.delete('/cart/:cartId/items/:productId', validate(s.cartItemParams, 'params'), cart.removeItem);
router.delete('/cart/:cartId', validate(s.cartIdParams, 'params'), cart.clearCart);
router.post('/cart/:cartId/coupon', validate(s.cartIdParams, 'params'), validate(s.couponBody), cart.applyCoupon);
router.delete('/cart/:cartId/coupon', validate(s.cartIdParams, 'params'), cart.removeCoupon);

// Commandes
router.post('/orders/checkout', optionalAuth, validate(s.checkoutBody), orders.checkout);
router.get('/orders/mine', requireAuth, orders.mine);
router.get('/orders/:id', orders.getOne);

// Authentification
router.post('/auth/register', validate(s.registerBody), auth.register);
router.post('/auth/login', validate(s.loginBody), auth.login);
router.get('/auth/me', requireAuth, auth.me);

// Favoris (connecté)
router.get('/wishlist', requireAuth, wishlist.list);
router.post('/wishlist/:productId', requireAuth, wishlist.add);
router.delete('/wishlist/:productId', requireAuth, wishlist.remove);

// Administration (rôle admin)
router.get('/admin/stats', requireAdmin, admin.stats);
router.get('/admin/orders', requireAdmin, validate(s.adminListQuery, 'query'), admin.orders);
router.patch('/admin/orders/:id/status', requireAdmin, validate(s.adminOrderStatus), admin.updateOrderStatus);
router.get('/admin/products', requireAdmin, validate(s.adminListQuery, 'query'), admin.products);
router.post('/admin/products', requireAdmin, validate(s.adminProductBody), admin.createProduct);
router.patch('/admin/products/:id', requireAdmin, validate(s.adminProductUpdate), admin.updateProduct);
router.delete('/admin/products/:id', requireAdmin, admin.deleteProduct);

module.exports = router;
