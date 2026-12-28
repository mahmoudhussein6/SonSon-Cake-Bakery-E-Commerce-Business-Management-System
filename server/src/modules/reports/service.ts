import { ExpenseModel } from '../expenses/model.js';
import { OrderModel } from '../orders/model.js';
import { PaymentModel } from '../payments/model.js';

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
const endOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0);
const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Financial Recognition Rules:
 * - Recognized Sales: sum of order.total for completed/delivered orders (excludes cancelled & uncompleted orders).
 * - Product Costs: sum of historical order.totalCostSnapshot for recognized orders.
 * - Operating Expenses: sum of recorded Expense documents in the date range.
 * - Recognized Profit = Recognized Sales - Product Costs - Operating Expenses.
 * - Pending/unverified payments are NEVER counted as received cash.
 * - Refunds reduce net collected cash and are reported separately.
 */
const computePeriodFinancials = async (from: Date, to: Date) => {
  const [orders, expenses, payments] = await Promise.all([
    OrderModel.find({ createdAt: { $gte: from, $lte: to } }).lean(),
    ExpenseModel.find({ date: { $gte: from, $lte: to } }).lean(),
    PaymentModel.find({ paymentDate: { $gte: from, $lte: to } }).lean(),
  ]);

  const recognizedOrders = orders.filter(
    (o) => o.orderStatus === 'completed' || o.orderStatus === 'delivered'
  );
  const cancelledOrders = orders.filter((o) => o.orderStatus === 'cancelled');
  const uncompletedOrders = orders.filter(
    (o) =>
      o.orderStatus !== 'completed' &&
      o.orderStatus !== 'delivered' &&
      o.orderStatus !== 'cancelled'
  );

  const recognizedSales = recognizedOrders.reduce((s, o) => s + (o.total || 0), 0);
  const productCosts = recognizedOrders.reduce((s, o) => s + (o.totalCostSnapshot || 0), 0);
  const operatingExpenses = expenses.reduce((s, e) => s + (e.amount || 0), 0);
  const recognizedProfit = recognizedSales - productCosts - operatingExpenses;

  const uncompletedOrderValue = uncompletedOrders.reduce((s, o) => s + (o.total || 0), 0);
  const uncompletedDeposits = uncompletedOrders.reduce((s, o) => s + (o.amountPaid || 0), 0);

  const verifiedPaymentsCollected = payments
    .filter((p) => p.type === 'payment' && p.verificationStatus === 'verified')
    .reduce((s, p) => s + p.amount, 0);

  const refundedTotal = payments
    .filter((p) => p.type === 'refund' && (p.verificationStatus === 'verified' || p.verificationStatus === 'refunded'))
    .reduce((s, p) => s + p.amount, 0);

  const pendingVerificationAmount = payments
    .filter((p) => p.type === 'payment' && p.verificationStatus === 'pending_verification')
    .reduce((s, p) => s + p.amount, 0);

  return {
    totalOrders: orders.length,
    completedOrders: recognizedOrders.length,
    cancelledOrders: cancelledOrders.length,
    uncompletedOrders: uncompletedOrders.length,
    recognizedSales: round2(recognizedSales),
    productCosts: round2(productCosts),
    operatingExpenses: round2(operatingExpenses),
    recognizedProfit: round2(recognizedProfit),
    uncompletedOrderValue: round2(uncompletedOrderValue),
    uncompletedDeposits: round2(uncompletedDeposits),
    verifiedPaymentsCollected: round2(verifiedPaymentsCollected),
    refundedTotal: round2(refundedTotal),
    netCollectedCash: round2(Math.max(0, verifiedPaymentsCollected - refundedTotal)),
    pendingVerificationAmount: round2(pendingVerificationAmount),
  };
};

export const getDashboardOverview = async (fromParam?: string, toParam?: string) => {
  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);
  const monthStart = startOfMonth(now);

  const rangeFrom = fromParam ? startOfDay(new Date(fromParam)) : monthStart;
  const rangeTo = toParam ? endOfDay(new Date(toParam)) : todayEnd;

  const [today, month, allActiveOrders, pendingPaymentsCount, recentOrders, rangeOrders] = await Promise.all([
    computePeriodFinancials(todayStart, todayEnd),
    computePeriodFinancials(monthStart, todayEnd),
    OrderModel.find({ orderStatus: { $ne: 'cancelled' } })
      .select('orderStatus paymentStatus remainingBalance total isCustomQuoteRequest')
      .lean(),
    PaymentModel.countDocuments({ verificationStatus: 'pending_verification' }),
    OrderModel.find()
      .select('orderNumber source customerSnapshot total orderStatus paymentStatus paymentMethod createdAt isCustomQuoteRequest')
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    OrderModel.find({
      createdAt: { $gte: rangeFrom, $lte: rangeTo },
      orderStatus: { $ne: 'cancelled' },
    }).lean(),
  ]);

  const statusCounts: Record<string, number> = {
    new: 0,
    confirmed: 0,
    preparing: 0,
    ready: 0,
    out_for_delivery: 0,
    delivered: 0,
    completed: 0,
    cancelled: 0,
  };

  let outstandingBalances = 0;
  let customQuoteRequests = 0;

  for (const order of allActiveOrders) {
    statusCounts[order.orderStatus] = (statusCounts[order.orderStatus] || 0) + 1;
    outstandingBalances += order.remainingBalance || 0;
    if (order.isCustomQuoteRequest && order.orderStatus === 'new') {
      customQuoteRequests += 1;
    }
  }

  const cancelledTotal = await OrderModel.countDocuments({ orderStatus: 'cancelled' });
  statusCounts.cancelled = cancelledTotal;

  // Daily sales chart for selected range (up to 31 days)
  const dailyMap = new Map<string, { date: string; sales: number; orders: number }>();
  const paymentMethodMap = new Map<string, { method: string; count: number; total: number }>();
  const productSalesMap = new Map<string, { name: { en: string; ar: string }; qty: number; revenue: number }>();

  for (const o of rangeOrders) {
    const key = o.createdAt.toISOString().slice(0, 10);
    const dayEntry = dailyMap.get(key) || { date: key, sales: 0, orders: 0 };
    dayEntry.sales += o.total || 0;
    dayEntry.orders += 1;
    dailyMap.set(key, dayEntry);

    const pmEntry = paymentMethodMap.get(o.paymentMethod) || { method: o.paymentMethod, count: 0, total: 0 };
    pmEntry.count += 1;
    pmEntry.total += o.total || 0;
    paymentMethodMap.set(o.paymentMethod, pmEntry);

    for (const item of o.items) {
      const pKey = item.nameSnapshot.en;
      const pEntry = productSalesMap.get(pKey) || { name: item.nameSnapshot, qty: 0, revenue: 0 };
      pEntry.qty += item.quantity;
      pEntry.revenue += item.itemTotal;
      productSalesMap.set(pKey, pEntry);
    }
  }

  const salesChart = Array.from(dailyMap.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((d) => ({ ...d, sales: round2(d.sales) }));

  const paymentMethodDistribution = Array.from(paymentMethodMap.values()).map((p) => ({
    ...p,
    total: round2(p.total),
  }));

  const bestSellers = Array.from(productSalesMap.values())
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 6)
    .map((p) => ({ ...p, revenue: round2(p.revenue) }));

  return {
    today,
    month,
    statusCounts,
    outstandingBalances: round2(outstandingBalances),
    pendingPaymentsCount,
    customQuoteRequests,
    recentOrders,
    salesChart,
    paymentMethodDistribution,
    bestSellers,
  };
};

export const getFinancialReport = async (fromParam?: string, toParam?: string) => {
  const now = new Date();
  const from = fromParam ? startOfDay(new Date(fromParam)) : startOfMonth(now);
  const to = toParam ? endOfDay(new Date(toParam)) : endOfDay(now);

  const [summary, orders, expenses] = await Promise.all([
    computePeriodFinancials(from, to),
    OrderModel.find({
      createdAt: { $gte: from, $lte: to },
      orderStatus: { $ne: 'cancelled' },
    }).lean(),
    ExpenseModel.find({ date: { $gte: from, $lte: to } }).lean(),
  ]);

  const byProduct = new Map<string, { name: { en: string; ar: string }; qty: number; revenue: number; cost: number }>();
  const byCategory = new Map<string, { name: { en: string; ar: string }; qty: number; revenue: number }>();
  const bySource = { website: { count: 0, total: 0 }, whatsapp: { count: 0, total: 0 } };
  const byPaymentMethod: Record<string, { count: number; total: number }> = {
    cash: { count: 0, total: 0 },
    vodafone_cash: { count: 0, total: 0 },
    instapay: { count: 0, total: 0 },
  };
  const dailyBreakdownMap = new Map<string, { date: string; sales: number; costs: number; expenses: number; profit: number; orders: number }>();

  for (const o of orders) {
    const src = o.source === 'whatsapp' ? 'whatsapp' : 'website';
    bySource[src].count += 1;
    bySource[src].total += o.total || 0;

    if (byPaymentMethod[o.paymentMethod]) {
      byPaymentMethod[o.paymentMethod].count += 1;
      byPaymentMethod[o.paymentMethod].total += o.total || 0;
    }

    const isRecognized = o.orderStatus === 'completed' || o.orderStatus === 'delivered';
    const dKey = o.createdAt.toISOString().slice(0, 10);
    const dayRow = dailyBreakdownMap.get(dKey) || { date: dKey, sales: 0, costs: 0, expenses: 0, profit: 0, orders: 0 };
    dayRow.orders += 1;
    if (isRecognized) {
      dayRow.sales += o.total || 0;
      dayRow.costs += o.totalCostSnapshot || 0;
    }
    dailyBreakdownMap.set(dKey, dayRow);

    if (isRecognized) {
      for (const item of o.items) {
        const pKey = item.nameSnapshot.en;
        const p = byProduct.get(pKey) || { name: item.nameSnapshot, qty: 0, revenue: 0, cost: 0 };
        p.qty += item.quantity;
        p.revenue += item.itemTotal;
        p.cost += item.itemCostTotal;
        byProduct.set(pKey, p);

        const cKey = item.categorySnapshot?.en || 'Uncategorized';
        const c = byCategory.get(cKey) || {
          name: { en: cKey, ar: item.categorySnapshot?.ar || 'غير مصنف' },
          qty: 0,
          revenue: 0,
        };
        c.qty += item.quantity;
        c.revenue += item.itemTotal;
        byCategory.set(cKey, c);
      }
    }
  }

  const expensesByCategory: Record<string, number> = { packaging: 0, delivery: 0, electricity: 0, other: 0 };
  for (const exp of expenses) {
    expensesByCategory[exp.category] = (expensesByCategory[exp.category] || 0) + exp.amount;
    const dKey = exp.date.toISOString().slice(0, 10);
    const dayRow = dailyBreakdownMap.get(dKey) || { date: dKey, sales: 0, costs: 0, expenses: 0, profit: 0, orders: 0 };
    dayRow.expenses += exp.amount;
    dailyBreakdownMap.set(dKey, dayRow);
  }

  const dailyBreakdown = Array.from(dailyBreakdownMap.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((r) => ({
      ...r,
      sales: round2(r.sales),
      costs: round2(r.costs),
      expenses: round2(r.expenses),
      profit: round2(r.sales - r.costs - r.expenses),
    }));

  return {
    range: { from: from.toISOString(), to: to.toISOString() },
    summary,
    accountingRules: {
      profitFormula: 'Recognized Profit = Recognized Sales (completed/delivered) - Product Cost Snapshots - Operating Expenses',
      notes: [
        'Cancelled orders are excluded from recognized sales and profit.',
        'Uncompleted orders and deposits are reported separately.',
        'Pending or unverified payments are not counted as received cash.',
        'Historical cost snapshots are used so future price/cost edits never alter past reports.',
        'Product raw-material costs are included in product cost snapshots and should not be duplicated as operating expenses.',
      ],
    },
    salesByProduct: Array.from(byProduct.values())
      .sort((a, b) => b.revenue - a.revenue)
      .map((p) => ({ ...p, revenue: round2(p.revenue), cost: round2(p.cost) })),
    salesByCategory: Array.from(byCategory.values())
      .sort((a, b) => b.revenue - a.revenue)
      .map((c) => ({ ...c, revenue: round2(c.revenue) })),
    ordersBySource: {
      website: { count: bySource.website.count, total: round2(bySource.website.total) },
      whatsapp: { count: bySource.whatsapp.count, total: round2(bySource.whatsapp.total) },
    },
    paymentMethodDistribution: Object.entries(byPaymentMethod).map(([method, v]) => ({
      method,
      count: v.count,
      total: round2(v.total),
    })),
    expensesByCategory: Object.fromEntries(
      Object.entries(expensesByCategory).map(([k, v]) => [k, round2(v)])
    ),
    dailyBreakdown,
  };
};
