const {
    addProduct, 
    getAll, 
    getOne,
    update, 
    replaceProductImage, 
    replaceMultipleProductImages,
    deleteProduct
    } = require('../controllers/productController');

const upload = require('../middleware/multer');

const router = require('express').Router();


// 1. Add new product (already present)
router.post('/product', upload.array('images',5), addProduct);

// 2. Replace a particular image in product images
router.put('/product/:productId/replace-image', upload.single('image'), replaceProductImage);

// 3. Replace multiple images dynamically
// expects: files[] and body.indices = JSON.stringify([0,2,...])
router.put('/product/:productId/replace-images', upload.array('images'), replaceMultipleProductImages);

router.get('/product/:productId', getOne);
router.get('/product', getAll);
router.put('/product/:productId', upload.single("profileImage"),update);
router.delete('/product/:productId', deleteProduct);

module.exports = router