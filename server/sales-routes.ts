import { Router, Request, Response } from 'express';
import { SalesService, CreateSaleInput, UpdateSaleInput } from './sales-service';
import { verifyToken } from './auth-middleware';

const router = Router();

// Middleware para verificar autenticação
router.use(verifyToken);

/**
 * POST /api/sales
 * Registrar nova venda
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const businessId = (req as any).businessId || userId;

    const input: CreateSaleInput = {
      businessId,
      productId: parseInt(req.body.productId),
      quantity: parseInt(req.body.quantity),
      unitPrice: parseFloat(req.body.unitPrice),
      discount: req.body.discount ? parseFloat(req.body.discount) : 0,
      paymentMethod: req.body.paymentMethod,
      customerName: req.body.customerName,
      notes: req.body.notes,
    };

    const sale = await SalesService.createSale(input);
    res.status(201).json({ success: true, data: sale });
  } catch (error: any) {
    console.error('Erro ao registrar venda:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/sales
 * Listar vendas
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const businessId = (req as any).businessId || userId;
    const limit = parseInt(req.query.limit as string) || 100;
    const offset = parseInt(req.query.offset as string) || 0;

    const sales = await SalesService.listSales(businessId, limit, offset);
    res.json({ success: true, data: sales });
  } catch (error: any) {
    console.error('Erro ao listar vendas:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/sales/stats
 * Obter estatísticas de vendas
 */
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const businessId = (req as any).businessId || userId;
    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;

    const stats = await SalesService.getSalesStats(businessId, startDate, endDate);
    res.json({ success: true, data: stats });
  } catch (error: any) {
    console.error('Erro ao obter estatísticas:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/sales/:id
 * Obter venda por ID
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const businessId = (req as any).businessId || userId;
    const saleId = parseInt(req.params.id);

    const sale = await SalesService.getSaleById(saleId, businessId);
    if (!sale) {
      return res.status(404).json({ success: false, error: 'Venda não encontrada' });
    }

    res.json({ success: true, data: sale });
  } catch (error: any) {
    console.error('Erro ao obter venda:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * PUT /api/sales/:id
 * Atualizar venda
 */
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const businessId = (req as any).businessId || userId;
    const saleId = parseInt(req.params.id);

    const input: UpdateSaleInput = {};

    if (req.body.quantity !== undefined) input.quantity = parseInt(req.body.quantity);
    if (req.body.unitPrice !== undefined) input.unitPrice = parseFloat(req.body.unitPrice);
    if (req.body.discount !== undefined) input.discount = parseFloat(req.body.discount);
    if (req.body.paymentMethod !== undefined) input.paymentMethod = req.body.paymentMethod;
    if (req.body.customerName !== undefined) input.customerName = req.body.customerName;
    if (req.body.notes !== undefined) input.notes = req.body.notes;

    const sale = await SalesService.updateSale(saleId, businessId, input);
    res.json({ success: true, data: sale });
  } catch (error: any) {
    console.error('Erro ao atualizar venda:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * DELETE /api/sales/:id
 * Deletar venda
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const businessId = (req as any).businessId || userId;
    const saleId = parseInt(req.params.id);

    const success = await SalesService.deleteSale(saleId, businessId);
    res.json({ success, message: 'Venda deletada com sucesso' });
  } catch (error: any) {
    console.error('Erro ao deletar venda:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
