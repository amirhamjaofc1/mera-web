/**
 * @file profit.service.ts
 * @description Real-Time Net Profit & Bangladesh E-Commerce Accounting Engine.
 * Formula: Net Profit = Gross Revenue - (Perfume COGS + Luxury Packaging + Ad Spend + Courier Delivery/Return Charges + Operational Expenses)
 * Includes BD-specific operational metrics: COD Pending with Courier, RTO Return Loss, AOV, CPO, and ROAS.
 */

import { AdSpendModel } from '../models/AdSpend.model';
import { ExpenseModel } from '../models/Expense.model';
import { OrderModel } from '../models/Order.model';

export interface ProfitSummary {
  periodDays: number;
  grossRevenue: number;
  totalOrders: number;
  deliveredOrders: number;
  returnedOrders: number;
  returnRatePercent: number;
  totalCogs: number;
  totalPackaging: number;
  totalCourierCharges: number;
  totalAdSpend: number;
  totalOperationalExpenses: number;
  netProfit: number;
  profitMarginPercent: number;
  // Bangladesh E-Commerce / F-Commerce specific operational KPIs
  codPendingWithCourier: number;
  rtoLossBdt: number;
  averageOrderValue: number;
  costPerOrder: number;
  roas: number;
  dailySeries: Array<{
    date: string;
    revenue: number;
    netProfit: number;
    orders: number;
  }>;
  topPerfumes: Array<{
    productName: string;
    unitsSold: number;
    revenue: number;
    estimatedProfit: number;
  }>;
}

/**
 * Computes real-time financial P&L metrics over the requested lookback window (default 30 days).
 */
export async function computeNetProfitSummary(days = 30): Promise<ProfitSummary> {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const [orders, adSpends, expenses] = await Promise.all([
    OrderModel.find({
      createdAt: { $gte: since },
      status: { $ne: 'CANCELLED' },
    }).lean(),
    AdSpendModel.find({ date: { $gte: since } }).lean(),
    ExpenseModel.find({ date: { $gte: since } }).lean(),
  ]);

  let grossRevenue = 0;
  let totalCogs = 0;
  let totalPackaging = 0;
  let totalCourierCharges = 0;
  let deliveredOrders = 0;
  let returnedOrders = 0;
  let codPendingWithCourier = 0;
  let rtoLossBdt = 0;

  const dailyMap = new Map<string, { revenue: number; cost: number; orders: number }>();
  const productMap = new Map<
    string,
    { productName: string; unitsSold: number; revenue: number; cost: number }
  >();

  for (const order of orders) {
    const dayKey = new Date(order.createdAt).toISOString().slice(0, 10);
    const dayEntry = dailyMap.get(dayKey) || { revenue: 0, cost: 0, orders: 0 };
    dayEntry.orders += 1;

    if (order.status === 'DELIVERED') deliveredOrders += 1;
    if (order.status === 'RETURNED') returnedOrders += 1;

    // COD cash currently in transit or awaiting courier settlement
    if (order.status === 'SHIPPED' && order.pricing.codDue > 0) {
      codPendingWithCourier += order.pricing.codDue;
    }

    const orderCourier = (order.courier?.deliveryCharge || 0) + (order.courier?.returnCharge || 0);
    totalCourierCharges += orderCourier;

    let orderCogs = 0;
    let orderPackaging = 0;

    if (order.status === 'RETURNED') {
      // Returned parcels still burn courier fees + box packaging
      const wastedPack = order.items.reduce((s, i) => s + i.unitPackaging * i.quantity, 0);
      totalPackaging += wastedPack;
      rtoLossBdt += orderCourier + wastedPack;
    } else {
      grossRevenue += order.pricing.grandTotal;
      dayEntry.revenue += order.pricing.grandTotal;

      for (const item of order.items) {
        const itemCogs = item.unitCogs * item.quantity;
        const itemPack = item.unitPackaging * item.quantity;
        orderCogs += itemCogs;
        orderPackaging += itemPack;

        const existingProd = productMap.get(item.productName) || {
          productName: item.productName,
          unitsSold: 0,
          revenue: 0,
          cost: 0,
        };
        existingProd.unitsSold += item.quantity;
        existingProd.revenue += item.unitPrice * item.quantity;
        existingProd.cost += itemCogs + itemPack;
        productMap.set(item.productName, existingProd);
      }
      totalCogs += orderCogs;
      totalPackaging += orderPackaging;
    }

    dayEntry.cost += orderCogs + orderPackaging + orderCourier;
    dailyMap.set(dayKey, dayEntry);
  }

  const totalAdSpend = adSpends.reduce((acc, a) => acc + a.amount, 0);
  const totalOperationalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);

  const totalCosts =
    totalCogs + totalPackaging + totalCourierCharges + totalAdSpend + totalOperationalExpenses;
  const netProfit = grossRevenue - totalCosts;
  const profitMarginPercent =
    grossRevenue > 0 ? Number(((netProfit / grossRevenue) * 100).toFixed(1)) : 0;

  const completedOrReturned = deliveredOrders + returnedOrders;
  const returnRatePercent =
    completedOrReturned > 0 ? Number(((returnedOrders / completedOrReturned) * 100).toFixed(1)) : 0;

  const nonReturnedCount = Math.max(1, orders.length - returnedOrders);
  const averageOrderValue = grossRevenue > 0 ? Math.round(grossRevenue / nonReturnedCount) : 0;
  const costPerOrder = orders.length > 0 ? Math.round(totalAdSpend / orders.length) : 0;
  const roas = totalAdSpend > 0 ? Number((grossRevenue / totalAdSpend).toFixed(2)) : 0;

  const dailySeries = Array.from(dailyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, val]) => ({
      date,
      revenue: val.revenue,
      netProfit: val.revenue - val.cost,
      orders: val.orders,
    }));

  const topPerfumes = Array.from(productMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6)
    .map((p) => ({
      productName: p.productName,
      unitsSold: p.unitsSold,
      revenue: p.revenue,
      estimatedProfit: p.revenue - p.cost,
    }));

  return {
    periodDays: days,
    grossRevenue,
    totalOrders: orders.length,
    deliveredOrders,
    returnedOrders,
    returnRatePercent,
    totalCogs,
    totalPackaging,
    totalCourierCharges,
    totalAdSpend,
    totalOperationalExpenses,
    netProfit,
    profitMarginPercent,
    codPendingWithCourier,
    rtoLossBdt,
    averageOrderValue,
    costPerOrder,
    roas,
    dailySeries,
    topPerfumes,
  };
}
