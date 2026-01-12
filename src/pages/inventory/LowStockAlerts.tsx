import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  Download,
  Filter,
  Package,
  Search,
  ShoppingCart,
  Truck,
  XCircle,
} from 'lucide-react';
import { inventoryService, type InventoryItem } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

type Severity = 'critical' | 'warning' | 'watch';

type AlertRow = InventoryItem & {
  severity: Severity;
  shortageQty: number;
  suggestedOrderQty: number;
  stockRatio: number;
  riskScore: number;
};

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function formatMoney(n: number) {
  return n.toLocaleString(undefined, { style: 'currency', currency: 'USD' });
}

function toCsv(rows: Array<Record<string, unknown>>) {
  const headers = Object.keys(rows[0] ?? {});
  const escape = (v: unknown) => {
    const s = String(v ?? '');
    if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const lines = [headers.join(',')];
  for (const r of rows) {
    lines.push(headers.map((h) => escape(r[h])).join(','));
  }
  return lines.join('\n');
}

function downloadText(filename: string, text: string, mime = 'text/plain') {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const severityColors = {
  critical: { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-300', dot: 'bg-red-500' },
  warning: { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-800 dark:text-amber-200', dot: 'bg-amber-500' },
  watch: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-300', dot: 'bg-blue-500' },
};

export default function LowStockAlerts() {
  const { isAdmin } = useAuth();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'all' | Severity>('all');
  const [supplierFilter, setSupplierFilter] = useState<string>('all');
  const [onlyOutOfStock, setOnlyOutOfStock] = useState(false);
  const [sortBy, setSortBy] = useState<'risk' | 'shortage' | 'value'>('risk');
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      const data = await inventoryService.getAll();
      setItems(data);
      setLoading(false);
    };
    fetch();
  }, []);

  const alerts = useMemo<AlertRow[]>(() => {
    const rows: AlertRow[] = [];
    for (const it of items) {
      const min = Math.max(0, it.minStock ?? 0);
      const qty = Math.max(0, it.quantity ?? 0);
      const reorderPoint = it.reorderPoint ?? min;
      const stockRatio = min > 0 ? qty / min : qty > 0 ? 99 : 0;
      const shortageQty = Math.max(0, min - qty);
      const suggestedOrderQty = Math.max(
        0,
        (typeof it.maxStock === 'number' ? it.maxStock : min * 2) - qty
      );
      const lead = it.leadTimeDays ?? 3;

      let severity: Severity;
      if (qty === 0) severity = 'critical';
      else if (qty <= min) severity = 'warning';
      else if (qty <= reorderPoint || stockRatio <= 1.25) severity = 'watch';
      else continue;

      const ratioRisk = clamp(100 - clamp(stockRatio, 0, 2) * 50, 0, 100);
      const leadRisk = clamp((lead / 10) * 25, 0, 25);
      const oosRisk = qty === 0 ? 25 : 0;
      const riskScore = clamp(ratioRisk + leadRisk + oosRisk, 0, 100);

      rows.push({
        ...it,
        severity,
        stockRatio,
        shortageQty,
        suggestedOrderQty,
        riskScore,
      });
    }
    return rows;
  }, [items]);

  const suppliers = useMemo(() => {
    const set = new Set<string>();
    for (const a of alerts) {
      if (a.supplier) set.add(a.supplier);
    }
    return Array.from(set).sort();
  }, [alerts]);

  const filtered = useMemo(() => {
    let rows = alerts;

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      rows = rows.filter((r) =>
        [r.partName, r.sku, r.category, r.supplier, r.location]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q))
      );
    }

    if (severityFilter !== 'all') {
      rows = rows.filter((r) => r.severity === severityFilter);
    }

    if (supplierFilter !== 'all') {
      rows = rows.filter((r) => (r.supplier ?? 'Unknown') === supplierFilter);
    }

    if (onlyOutOfStock) {
      rows = rows.filter((r) => r.quantity === 0);
    }

    return [...rows].sort((a, b) => {
      if (sortBy === 'risk') return b.riskScore - a.riskScore;
      if (sortBy === 'shortage') return b.shortageQty - a.shortageQty;
      return b.suggestedOrderQty * b.unitPrice - a.suggestedOrderQty * a.unitPrice;
    });
  }, [alerts, query, severityFilter, supplierFilter, onlyOutOfStock, sortBy]);

  const summary = useMemo(() => ({
    total: alerts.length,
    critical: alerts.filter((a) => a.severity === 'critical').length,
    warning: alerts.filter((a) => a.severity === 'warning').length,
    watch: alerts.filter((a) => a.severity === 'watch').length,
    reorderValue: alerts.reduce((sum, a) => sum + a.suggestedOrderQty * a.unitPrice, 0),
  }), [alerts]);

  const selectedIds = useMemo(() => Object.keys(selected).filter((k) => selected[k]), [selected]);
  const selectedRows = useMemo(() => filtered.filter((r) => selectedIds.includes(r._id)), [filtered, selectedIds]);

  const toggleAll = (checked: boolean) => {
    const next: Record<string, boolean> = {};
    if (checked) {
      for (const r of filtered) next[r._id] = true;
    }
    setSelected(next);
  };

  const exportCsv = () => {
    const rows = (selectedRows.length ? selectedRows : filtered).map((r) => ({
      sku: r.sku,
      partName: r.partName,
      category: r.category,
      supplier: r.supplier ?? '',
      location: r.location ?? '',
      severity: r.severity,
      quantity: r.quantity,
      minStock: r.minStock,
      reorderPoint: r.reorderPoint ?? r.minStock,
      shortageQty: r.shortageQty,
      suggestedOrderQty: r.suggestedOrderQty,
      unitPrice: r.unitPrice,
      estimatedOrderValue: Number((r.suggestedOrderQty * r.unitPrice).toFixed(2)),
      riskScore: Math.round(r.riskScore),
    }));

    if (!rows.length) return;
    const csv = toCsv(rows);
    downloadText(`low-stock-alerts-${new Date().toISOString().slice(0, 10)}.csv`, csv, 'text/csv');
  };

  const createDraftPO = () => {
    if (!selectedRows.length) {
      window.alert('Select at least one item to create a draft purchase order.');
      return;
    }

    const po = {
      id: `PO-${Date.now()}`,
      createdAt: new Date().toISOString(),
      supplierGroups: selectedRows.reduce<Record<string, any[]>>((acc, r) => {
        const sup = r.supplier ?? 'Unknown Supplier';
        acc[sup] = acc[sup] ?? [];
        acc[sup].push({
          itemId: r._id,
          sku: r.sku,
          partName: r.partName,
          qty: r.suggestedOrderQty,
          unitPrice: r.unitPrice,
          lineTotal: Number((r.suggestedOrderQty * r.unitPrice).toFixed(2)),
          leadTimeDays: r.leadTimeDays ?? null,
        });
        return acc;
      }, {}),
      total: Number(selectedRows.reduce((sum, r) => sum + r.suggestedOrderQty * r.unitPrice, 0).toFixed(2)),
      status: 'Draft',
    };

    const key = 'fm_purchase_orders_v1';
    const raw = window.localStorage.getItem(key);
    const arr = raw ? (JSON.parse(raw) as any[]) : [];
    arr.unshift(po);
    window.localStorage.setItem(key, JSON.stringify(arr.slice(0, 100)));

    window.alert(`Draft PO created: ${po.id}`);
  };

  const clearSelection = () => setSelected({});

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Low Stock Alerts
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Risk-scored prioritization for smart restocking
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Export
          </button>

          {isAdmin && (
            <button
              onClick={createDraftPO}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              Draft PO
            </button>
          )}

          {!!selectedIds.length && (
            <button
              onClick={clearSelection}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:opacity-90 dark:bg-white dark:text-slate-900 transition-colors"
            >
              <XCircle className="h-3.5 w-3.5" />
              Clear ({selectedIds.length})
            </button>
          )}
        </div>
      </div>

      {/* Summary Cards - Compact */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Total</span>
            <Package className="h-4 w-4 text-blue-500" />
          </div>
          <div className="text-xl font-bold text-slate-900 dark:text-white">{summary.total}</div>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Critical</span>
            <div className="h-2 w-2 rounded-full bg-red-500" />
          </div>
          <div className="text-xl font-bold text-slate-900 dark:text-white">{summary.critical}</div>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Warning</span>
            <div className="h-2 w-2 rounded-full bg-amber-500" />
          </div>
          <div className="text-xl font-bold text-slate-900 dark:text-white">{summary.warning}</div>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Reorder Value</span>
            <Truck className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="text-lg font-bold text-slate-900 dark:text-white">{formatMoney(summary.reorderValue)}</div>
        </div>
      </div>

      {/* Filters - Compact */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search part, SKU, supplier..."
              className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 py-1.5 pl-8 pr-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as any)}
              className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 px-2 py-1.5 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            >
              <option value="all">All severity</option>
              <option value="critical">Critical</option>
              <option value="warning">Warning</option>
              <option value="watch">Watch</option>
            </select>

            <select
              value={supplierFilter}
              onChange={(e) => setSupplierFilter(e.target.value)}
              className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 px-2 py-1.5 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 max-w-[160px]"
            >
              <option value="all">All suppliers</option>
              {suppliers.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
              <option value="Unknown">Unknown</option>
            </select>

            <button
              onClick={() => setOnlyOutOfStock((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-semibold border transition-colors ${
                onlyOutOfStock
                  ? 'bg-red-600 text-white border-red-600'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <XCircle className="h-3.5 w-3.5" />
              OOS
            </button>

            <button
              onClick={() => setSortBy((prev) => (prev === 'risk' ? 'shortage' : prev === 'shortage' ? 'value' : 'risk'))}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              title="Cycle: Risk → Shortage → Value"
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              {sortBy === 'risk' ? 'Risk' : sortBy === 'shortage' ? 'Shortage' : 'Value'}
            </button>
          </div>
        </div>

        {!!filtered.length && (
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Showing <span className="font-semibold text-slate-700 dark:text-slate-300">{filtered.length}</span> item(s)
          </div>
        )}
      </div>

      {/* Table/Cards */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-hidden">
        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="min-w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="px-3 py-2 font-semibold text-slate-600 dark:text-slate-400">
                  <input
                    type="checkbox"
                    onChange={(e) => toggleAll(e.target.checked)}
                    checked={filtered.length > 0 && filtered.every((r) => selected[r._id])}
                    className="cursor-pointer"
                  />
                </th>
                <th className="px-3 py-2 font-semibold text-slate-600 dark:text-slate-400">Item</th>
                <th className="px-3 py-2 font-semibold text-slate-600 dark:text-slate-400">Severity</th>
                <th className="px-3 py-2 font-semibold text-slate-600 dark:text-slate-400">Stock</th>
                <th className="px-3 py-2 font-semibold text-slate-600 dark:text-slate-400">Shortage</th>
                <th className="px-3 py-2 font-semibold text-slate-600 dark:text-slate-400">Order Qty</th>
                <th className="px-3 py-2 font-semibold text-slate-600 dark:text-slate-400">Supplier</th>
                <th className="px-3 py-2 text-right font-semibold text-slate-600 dark:text-slate-400">Est. Value</th>
                <th className="px-3 py-2 text-right font-semibold text-slate-600 dark:text-slate-400">Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-3 py-6 text-center text-slate-500 dark:text-slate-400 text-xs">
                    Loading alerts...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-3 py-6 text-center text-slate-500 dark:text-slate-400 text-xs">
                    No alerts match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((r) => {
                  const estValue = r.suggestedOrderQty * r.unitPrice;
                  const colors = severityColors[r.severity];
                  return (
                    <tr key={r._id} className="hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors">
                      <td className="px-3 py-2">
                        <input
                          type="checkbox"
                          checked={!!selected[r._id]}
                          onChange={(e) => setSelected((p) => ({ ...p, [r._id]: e.target.checked }))}
                          className="cursor-pointer"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white truncate text-xs">{r.partName}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">{r.sku}</div>
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold ${colors.bg} ${colors.text}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${colors.dot}`} />
                          {r.severity}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <div className="text-xs font-semibold text-slate-900 dark:text-white">{r.quantity}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">min {r.minStock}</div>
                      </td>
                      <td className="px-3 py-2">
                        <div className="text-xs font-semibold text-slate-900 dark:text-white">{r.shortageQty}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{r.stockRatio.toFixed(2)}x</div>
                      </td>
                      <td className="px-3 py-2">
                        <div className="text-xs font-semibold text-slate-900 dark:text-white">{r.suggestedOrderQty}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{r.leadTimeDays ?? 3}d</div>
                      </td>
                      <td className="px-3 py-2">
                        <div className="text-xs text-slate-700 dark:text-slate-300 truncate">{r.supplier ?? 'Unknown'}</div>
                      </td>
                      <td className="px-3 py-2 text-right">
                        <div className="text-xs font-semibold text-slate-900 dark:text-white">{formatMoney(estValue)}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{formatMoney(r.unitPrice)}</div>
                      </td>
                      <td className="px-3 py-2 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {r.riskScore >= 80 ? (
                            <XCircle className="h-3.5 w-3.5 text-red-500" />
                          ) : r.riskScore >= 55 ? (
                            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                          )}
                          <span className="text-xs font-bold text-slate-900 dark:text-white">{Math.round(r.riskScore)}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden">
          {loading ? (
            <div className="p-4 text-center text-slate-500 dark:text-slate-400 text-xs">Loading alerts...</div>
          ) : filtered.length === 0 ? (
            <div className="p-4 text-center text-slate-500 dark:text-slate-400 text-xs">No alerts match filters.</div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {filtered.map((r) => {
                const estValue = r.suggestedOrderQty * r.unitPrice;
                const colors = severityColors[r.severity];
                return (
                  <div key={r._id} className="p-3">
                    <div className="flex items-start gap-2">
                      <input
                        type="checkbox"
                        className="mt-0.5 cursor-pointer"
                        checked={!!selected[r._id]}
                        onChange={(e) => setSelected((p) => ({ ...p, [r._id]: e.target.checked }))}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900 dark:text-white text-xs truncate">{r.partName}</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{r.sku}</div>
                          </div>
                          <span className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${colors.bg} ${colors.text}`}>
                            <span className={`h-1 w-1 rounded-full ${colors.dot}`} />
                            {r.severity}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                          <div className="rounded bg-slate-50 dark:bg-slate-900/40 p-2">
                            <div className="text-slate-500 dark:text-slate-400">Stock</div>
                            <div className="font-bold text-slate-900 dark:text-white">{r.quantity} / {r.minStock}</div>
                          </div>
                          <div className="rounded bg-slate-50 dark:bg-slate-900/40 p-2">
                            <div className="text-slate-500 dark:text-slate-400">Order</div>
                            <div className="font-bold text-slate-900 dark:text-white">{r.suggestedOrderQty}</div>
                          </div>
                          <div className="rounded bg-slate-50 dark:bg-slate-900/40 p-2">
                            <div className="text-slate-500 dark:text-slate-400">Supplier</div>
                            <div className="font-bold text-slate-900 dark:text-white truncate">{r.supplier ?? 'Unknown'}</div>
                          </div>
                          <div className="rounded bg-slate-50 dark:bg-slate-900/40 p-2">
                            <div className="text-slate-500 dark:text-slate-400">Value</div>
                            <div className="font-bold text-slate-900 dark:text-white">{formatMoney(estValue)}</div>
                          </div>
                        </div>

                        <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
                          <span>Risk: <span className="font-bold text-slate-900 dark:text-white">{Math.round(r.riskScore)}</span></span>
                          <span>Lead: {r.leadTimeDays ?? 3}d</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}