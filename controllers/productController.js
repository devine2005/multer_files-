const productModel = require('../models/productModel')
const fs = require('fs');
// 1. Add a new product to the Products Images while retaining the others (already implemented as addProduct)
// 2. Replace a particular image in the product images while retaining the others
exports.replaceProductImage = async (req, res) => {
    try {
        const productId = req.params.productId;
        const imageIndex = parseInt(req.body.imageIndex); // index of image to replace
        const product = await productModel.findById(productId);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        if (!req.file) {
            return res.status(400).json({ message: 'No image file uploaded' });
        }
        if (imageIndex < 0 || imageIndex >= product.images.length) {
            return res.status(400).json({ message: 'Invalid image index' });
        }
        // Remove old image file
        const oldImagePath = product.images[imageIndex];
        if (fs.existsSync(oldImagePath)) {
            fs.unlinkSync(oldImagePath);
        }
        // Replace image path
        product.images[imageIndex] = req.file.path;
        await product.save();
        res.status(200).json({ message: 'Image replaced successfully', data: product });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 3. Replace multiple images while retaining the ones not specified (dynamic)
exports.replaceMultipleProductImages = async (req, res) => {
    try {
        const productId = req.params.productId;
        // Expect body: { replacements: [{index: 0, file: ...}, ...] }
        // But multer only gives us files, so we expect files and a body array of indices
        const indices = req.body.indices ? JSON.parse(req.body.indices) : [];
        const product = await productModel.findById(productId);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        if (!req.files || req.files.length === 0 || indices.length !== req.files.length) {
            return res.status(400).json({ message: 'Files and indices mismatch' });
        }
        // Replace images at specified indices
        indices.forEach((idx, i) => {
            if (idx >= 0 && idx < product.images.length) {
                const oldImagePath = product.images[idx];
                if (fs.existsSync(oldImagePath)) {
                    fs.unlinkSync(oldImagePath);
                }
                product.images[idx] = req.files[i].path;
            }
        });
        await product.save();
        res.status(200).json({ message: 'Images replaced successfully', data: product });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.addProduct = async(req,res) =>{
    try{
        // Extract required fields
        const{ productName, description, quantity, price} = req.body;
     //Check if product already exists
     const productExists = await productModel.findOne({productName});
     if(productExists) {
        return res.status(400).json({
            message: `${productName} already exists,Please update the quantity instead`
        })
     }
     const files = req.files;
     // Get the paths of the files
     const imagePaths = files.map((element) => element.path)

     //instantiate the product model
     const product = new productModel({
        productName,
        description,
        quantity,
        price,
        images: imagePaths
     });

     //Save the changes to the database
     await product.save();

     // Send a success response
     res.status(201).json({
        message:"Product added successfully",
        data:product
     })
      
    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

exports.getAll = async (req, res) => {
    try {
        const products = await productModel.find({});
        return res.status(200).json({
            message: `All products available and the total is: ${products.length}`,
            data: products
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

exports.getOne = async(req, res) =>{
    try{
        //Get the product Id from the parrams
        const productid  = req.params.Id;
       
        const product = await productModel.findById(productId);

        if(!product) {
            return res.status(404).json({
                message:'Product not found'
            })
            return res.status(201).json({
                message: "Product successfully retrieved"
            })
        }
        }catch (error){
        return res.status(500).json({
            message: error.message
        })
    }
}

exports.update = async (req, res) => {
    try{
        //Extract the required fields from the request body
     const {productName, description, quantity, price} = req.body;
       //Get the product Id from the params
       const productId = req.params.id;
       //find the product in the database by the ID
       const product = await productModel.findById(productId);
       //check if product is found
       if(!product) {
        //Check if product is found
        if(!product) {
            return res.status(404).json({
                message: 'Product not found'
            })
        };
        
        //Create the product data to the updated 
        const data = {
            productName: productName || product.productName,
            description: description || description.description,
            quantity: quantity || quantity.quantity,
            price: price || price.price,
            images: product.images
        };
              if(req.files && req.files[0]) {
                //Get the old file paths
                const oldfilePaths = product.images;
                //Get the old file paths
                const imagePaths = req.files.map((element) => element.path);
                oldfilePaths.forEach((element) => {
                    const fileCheck = Fs.existsSync(element)
              if (fileCheck) {
                fs.unlinkSync(element)
              }
            })
            data.images = imagePaths;   
        }
        // Update the product document in the database with the provided data
        const updatedProduct = await productModel.findByIdAndUpdate(productId, data, {new: true})
        res.status(200).json({
            message:"Product updated successfully"
        })
    }
             } catch(error){
        return res(500).json({
            message: error.message

        })
    }
};
// Delete a product and its images
exports.deleteProduct = async (req, res) => {
    try {
        const productId = req.params.productId;
        const product = await productModel.findById(productId);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        // Delete all images from disk
        if (product.images && product.images.length > 0) {
            product.images.forEach(imgPath => {
                if (fs.existsSync(imgPath)) {
                    fs.unlinkSync(imgPath);
                }
            });
        }
        await productModel.findByIdAndDelete(productId);
        res.status(200).json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};