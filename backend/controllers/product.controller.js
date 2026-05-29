const Product = require('../models/product.model');

exports.getProducts = async (req, res) => {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.subject) filter.subject = req.query.subject;
    if (req.query.tag) filter.tags = req.query.tag;

    const products = await Product.find(filter).sort('name');
    res.send(products);
};

exports.getProduct = async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).send('Product not found.');
    res.send(product);
};

exports.createProduct = async (req, res) => {
    const product = new Product({
        name: req.body.name,
        description: req.body.description,
        price: req.body.price,
        category: req.body.category,
        subject: req.body.subject,
        subcategory: req.body.subcategory,
        tags: req.body.tags,
        artist: req.body.artist,
        brand: req.body.brand,
        originalPrice: req.body.originalPrice,
        images: req.body.images,
        stock: req.body.stock,
        dimensions: req.body.dimensions,
        sizes: req.body.sizes,
        isAIGenerated: req.body.isAIGenerated,
        prompt: req.body.prompt
    });
    await product.save();
    res.send(product);
};
