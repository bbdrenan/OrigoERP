import { Router, Request, Response } from 'express';
import { ProductService, CreateProductInput, UpdateProductInput } from './product-service';
import { verifyToken } from './auth-middleware';

const router = Router();

// Middleware para verificar autenticação
router.use(verifyToken);

/**
 * POST /api/products
 * Criar novo produto
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const businessId = (req as any).businessId || userId; // Usar userId como businessId por enquanto

    const input: CreateProductInput = {
      businessId,
      name: req.body.name,
      sku: req.body.sku,
      description: req.body.description,
      price: parseFloat(req.body.price),
      cost: parseFloat(req.body.cost),
      quantity: parseInt(req.body.quantity),
      minQuantity: parseInt(req.body.minQuantity) || 0,
      category: req.body.category,
      image: req.body.image,
    };

    const product = await ProductService.createProduct(input);
    res.status(201).json({ success: true, data: product });
  } catch (error: any) {
    console.error('Erro ao criar produto:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/products
 * Listar produtos
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const businessId = (req as any).businessId || userId;
    const limit = parseInt(req.query.limit as string) || 100;
    const offset = parseInt(req.query.offset as string) || 0;
    const search = req.query.search as string;

    let products;
    if (search) {
      products = await ProductService.searchProducts(businessId, search);
    } else {
      products = await ProductService.listProducts(businessId, limit, offset);
    }

    res.json({ success: true, data: products });
  } catch (error: any) {
    console.error('Erro ao listar produtos:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/products/:id
 * Obter produto por ID
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const businessId = (req as any).businessId || userId;
    const productId = parseInt(req.params.id);

    const product = await ProductService.getProductById(productId, businessId);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Produto não encontrado' });
    }

    res.json({ success: true, data: product });
  } catch (error: any) {
    console.error('Erro ao obter produto:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * PUT /api/products/:id
 * Atualizar produto
 */
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const businessId = (req as any).businessId || userId;
    const productId = parseInt(req.params.id);

    const input: UpdateProductInput = {};

    if (req.body.name !== undefined) input.name = req.body.name;
    if (req.body.description !== undefined) input.description = req.body.description;
    if (req.body.price !== undefined) input.price = parseFloat(req.body.price);
    if (req.body.cost !== undefined) input.cost = parseFloat(req.body.cost);
    if (req.body.quantity !== undefined) input.quantity = parseInt(req.body.quantity);
    if (req.body.minQuantity !== undefined) input.minQuantity = parseInt(req.body.minQuantity);
    if (req.body.category !== undefined) input.category = req.body.category;
    if (req.body.image !== undefined) input.image = req.body.image;

    const product = await ProductService.updateProduct(productId, businessId, input);
    res.json({ success: true, data: product });
  } catch (error: any) {
    console.error('Erro ao atualizar produto:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * DELETE /api/products/:id
 * Deletar produto
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const businessId = (req as any).businessId || userId;
    const productId = parseInt(req.params.id);

    const success = await ProductService.deleteProduct(productId, businessId);
    res.json({ success, message: 'Produto deletado com sucesso' });
  } catch (error: any) {
    console.error('Erro ao deletar produto:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/products/low-stock
 * Obter produtos com baixo estoque
 */
router.get('/low-stock', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const businessId = (req as any).businessId || userId;

    const products = await ProductService.getLowStockProducts(businessId);
    res.json({ success: true, data: products });
  } catch (error: any) {
    console.error('Erro ao obter produtos com baixo estoque:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
