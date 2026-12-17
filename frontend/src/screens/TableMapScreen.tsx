import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';

import {
  Users, Clock, ArrowRightLeft, Check, Utensils,
  DollarSign, PieChart, User, X,
  ChevronRight, Armchair
} from 'lucide-react';
import { useTableStore, DiningTable, Floor } from '../store/useTableStore';
import { STATUS_CONFIG, ZONE_ICON } from './tables/tableStatusConfig';
import { TableCard } from './tables/TableCard';

// ─── Main Screen ──────────────────────────────────────────────────────────────
export const TableMapScreen: React.FC = () => {
  const navigate = useNavigate();
  const { tables, floors, setTableStatus, transferTable, mergeTable, unmergeTable } = useTableStore();
  const [selectedTable, setSelectedTable] = useState<DiningTable | null>(null);
  const [transferTarget, setTransferTarget] = useState<string>('');
  const [mergeTarget, setMergeTarget] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [floorFilter, setFloorFilter] = useState<string>('ALL');
  const { setTable: setPosTable, heldOrders, resumeOrder } = useCartStore();

  const [, setTick] = useState(0);
  React.useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 30000); // 30s update for time relative formatting
    return () => clearInterval(interval);
  }, []);

  const handleSelectForBilling = (table: DiningTable) => {
    // If merged into another table, route to the primary table
    const targetTable = table.mergedInto ? tables.find(t => t.id === table.mergedInto) || table : table;
    const existingOrder = heldOrders.find((o) => o.tableId === targetTable.id);
    if (existingOrder) {
      resumeOrder(existingOrder.id);
    } else {
      setPosTable(targetTable.id, targetTable.number);
    }
    navigate('/app/pos');
  };

  const handleStatusChange = (tableId: string, newStatus: 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'BILLED') => {
    setTableStatus(tableId, newStatus);
    setSelectedTable((curr) => (curr?.id === tableId ? { ...curr, status: newStatus } : curr));
  };

  const handleTransferTable = () => {
    if (!selectedTable || !transferTarget) return;
    transferTable(selectedTable.id, transferTarget);
    setSelectedTable(null);
    setTransferTarget('');
  };

  const handleMergeTable = () => {
    if (!selectedTable || !mergeTarget) return;
    const targetTable = tables.find(t => t.number === mergeTarget);
    if (targetTable) {
      mergeTable(selectedTable.id, targetTable.id);
    }
    setMergeTarget('');
    setSelectedTable(null); // Close modal
  };

  const handleUnmergeTable = () => {
    if (!selectedTable) return;
    unmergeTable(selectedTable.id);
    setSelectedTable(null);
  };

  // ─── Computed data ────────────────────────────────────────────────────────
  const sortedFloors = useMemo(() => [...floors].sort((a, b) => a.sortOrder - b.sortOrder), [floors]);

  const stats = useMemo(() => {
    const totalRevenue = tables.reduce((sum, t) => sum + (t.currentBill || 0), 0);
    const occupied = tables.filter((t) => t.status === 'OCCUPIED' || t.status === 'BILLED').length;
    const available = tables.filter((t) => t.status === 'AVAILABLE').length;
    const reserved = tables.filter((t) => t.status === 'RESERVED').length;
    const rate = tables.length ? Math.round((occupied / tables.length) * 100) : 0;
    return { totalRevenue, occupied, available, reserved, rate, total: tables.length };
  }, [tables]);

  const filteredTables = useMemo(() =>
    tables.filter((t) => {
      if (floorFilter !== 'ALL' && t.floorId !== floorFilter) return false;
      if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
      return true;
    }),
    [tables, floorFilter, statusFilter]
  );

  // Group tables by floor for sectioned view
  const tablesByFloor = useMemo(() => {
    const map = new Map<string, DiningTable[]>();
    filteredTables.forEach((t) => {
      const group = map.get(t.floorId) || [];
      group.push(t);
      map.set(t.floorId, group);
    });
    return map;
  }, [filteredTables]);

  const floorMap = useMemo(() => {
    const map = new Map<string, Floor>();
    floors.forEach((f) => map.set(f.id, f));
    return map;
  }, [floors]);

  // ─── Filter pills ────────────────────────────────────────────────────────
  const filterPills = [
    { key: 'ALL', label: 'All', count: tables.length },
    { key: 'AVAILABLE', label: 'Open', count: stats.available, color: 'emerald' },
    { key: 'OCCUPIED', label: 'Busy', count: stats.occupied, color: 'rose' },
    { key: 'RESERVED', label: 'Reserved', count: stats.reserved, color: 'amber' },
    { key: 'BILLED', label: 'Billed', count: tables.filter(t => t.status === 'BILLED').length, color: 'blue' },
  ];

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden bg-[linear-gradient(135deg,#ecfccb,#ede9fe_35%,#e0f2fe_65%,#ecfccb)] pb-20 lg:pb-0">
      {/* ─── Sticky Header ─────────────────────────────────────────────── */}
      <div className="sticky top-0 z-20 bg-white/60 backdrop-blur-2xl border-b border-white/50 shadow-sm">
        {/* Title row */}
        <div className="px-3 sm:px-5 pt-3 sm:pt-4 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#8cc63f] to-[#6a9a2a] flex items-center justify-center shadow-sm">
              <Armchair className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-black text-slate-800 leading-tight">Floor Plan</h1>
              <p className="text-[10px] sm:text-xs text-slate-500 font-medium">Tap a table to open billing</p>
            </div>
          </div>

          {/* Quick stats — desktop */}
          <div className="hidden sm:flex items-center gap-3">
            <div className="flex items-center gap-2 bg-white/70 backdrop-blur-xl px-4 py-2 rounded-2xl border border-white/60 shadow-sm">
              <DollarSign className="h-4 w-4 text-emerald-600" />
              <span className="text-sm font-black text-slate-800">₹{stats.totalRevenue.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-2 bg-white/70 backdrop-blur-xl px-4 py-2 rounded-2xl border border-white/60 shadow-sm">
              <PieChart className="h-4 w-4 text-teal-600" />
              <span className="text-xs font-black text-slate-700">{stats.rate}%</span>
              <span className="text-[10px] text-slate-400 font-medium">full</span>
            </div>
          </div>
        </div>

        {/* Mobile quick stats bar */}
        <div className="sm:hidden px-3 pb-3 flex gap-2">
          <div className="flex-1 flex items-center justify-center gap-1.5 bg-white/70 backdrop-blur-md rounded-xl py-2 border border-white/50 shadow-sm">
            <DollarSign className="h-3.5 w-3.5 text-emerald-600" />
            <span className="text-xs font-black text-slate-800">₹{stats.totalRevenue.toLocaleString()}</span>
          </div>
          <div className="flex-1 flex items-center justify-center gap-1.5 bg-white/70 backdrop-blur-md rounded-xl py-2 border border-white/50 shadow-sm">
            <PieChart className="h-3.5 w-3.5 text-teal-600" />
            <span className="text-xs font-black text-slate-800">{stats.rate}% Seated</span>
          </div>
          <div className="flex-1 flex items-center justify-center gap-1.5 bg-white/70 backdrop-blur-md rounded-xl py-2 border border-white/50 shadow-sm">
            <Armchair className="h-3.5 w-3.5 text-slate-500" />
            <span className="text-xs font-black text-slate-800">{stats.available} open</span>
          </div>
        </div>

        {/* Floor tabs + Status filter */}
        <div className="px-3 sm:px-5 pb-3 flex flex-col gap-3">
          {/* Floor tabs — horizontal scroll */}
          {sortedFloors.length > 1 && (
            <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-2 px-2 pb-1">
              <button
                onClick={() => setFloorFilter('ALL')}
                className={`shrink-0 px-4 py-2 rounded-2xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
                  floorFilter === 'ALL'
                    ? 'bg-slate-800 text-white shadow-md scale-105'
                    : 'bg-white/60 backdrop-blur-md text-slate-600 border border-white/50 hover:bg-white/90 hover:text-slate-800'
                }`}
              >
                All Floors
              </button>
              {sortedFloors.map((floor) => (
                <button
                  key={floor.id}
                  onClick={() => setFloorFilter(floor.id)}
                  className={`shrink-0 px-4 py-2 rounded-2xl text-xs sm:text-sm font-black transition-all flex items-center gap-2 cursor-pointer ${
                    floorFilter === floor.id
                      ? 'bg-slate-800 text-white shadow-md scale-105'
                      : 'bg-white/60 backdrop-blur-md text-slate-600 border border-white/50 hover:bg-white/90 hover:text-slate-800'
                  }`}
                >
                  {ZONE_ICON[floor.zone] || null}
                  {floor.name}
                </button>
              ))}
            </div>
          )}

          {/* Status filter pills */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-2 px-2 pb-1">
            {filterPills.map((pill) => (
              <button
                key={pill.key}
                onClick={() => setStatusFilter(pill.key)}
                className={`shrink-0 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer border ${
                  statusFilter === pill.key
                    ? 'bg-white border-white shadow-md text-slate-800'
                    : 'bg-white/40 border-white/30 text-slate-600 hover:bg-white/60'
                }`}
              >
                {pill.key !== 'ALL' && (
                  <span className={`w-2.5 h-2.5 rounded-full shadow-sm bg-${pill.color}-500`} />
                )}
                {pill.label}
                <span className={`text-[10px] sm:text-xs font-black px-1.5 py-0.5 rounded-md ${statusFilter === pill.key ? 'bg-slate-100 text-slate-600' : 'bg-white/50 text-slate-500'}`}>
                  {pill.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Table Grid (sectioned by floor) ───────────────────────────── */}
      <div className="px-3 sm:px-5 pt-3 sm:pt-4 pb-24 sm:pb-8 space-y-5 sm:space-y-6">
        {sortedFloors
          .filter((f) => floorFilter === 'ALL' || f.id === floorFilter)
          .map((floor) => {
            const floorTables = tablesByFloor.get(floor.id);
            if (!floorTables || floorTables.length === 0) return null;

            return (
              <section key={floor.id}>
                {/* Floor section header */}
                {(floorFilter === 'ALL' || sortedFloors.length === 1) && (
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`
                      flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold
                      bg-white border border-slate-200 text-slate-600 shadow-sm
                    `}>
                      {ZONE_ICON[floor.zone] || <Armchair className="h-3 w-3" />}
                      {floor.name}
                    </div>
                    <div className="flex-1 h-px bg-slate-200" />
                    <span className="text-[10px] font-bold text-slate-400">
                      {floorTables.length} table{floorTables.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                )}

                {/* Table cards grid */}
                <div className="grid grid-cols-2 min-[400px]:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-2.5 sm:gap-4 lg:gap-5">
                  {floorTables.map((table) => {
                    const activeOrder = heldOrders.find((o) => o.tableName === table.number);
                    return (
                      <TableCard
                        key={table.id}
                        table={table}
                        waiterName={activeOrder?.waiterName}
                        tables={tables}
                        onSelect={() => handleSelectForBilling(table)}
                        onManage={(e) => {
                          e.stopPropagation();
                          setSelectedTable(table);
                        }}
                      />
                    );
                  })}
                </div>
              </section>
            );
          })}

        {/* Empty state */}
        {filteredTables.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 sm:py-24 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
              <Armchair className="h-8 w-8 text-slate-300" />
            </div>
            <p className="text-sm font-bold text-slate-500">No tables match the current filter</p>
            <button
              onClick={() => { setStatusFilter('ALL'); setFloorFilter('ALL'); }}
              className="mt-3 text-xs font-bold text-[#8cc63f] hover:underline cursor-pointer"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>

      {/* ─── Table Management Modal ────────────────────────────────────── */}
      {selectedTable && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSelectedTable(null)}
        >
          <div
            className="bg-white w-full sm:max-w-md sm:rounded-2xl rounded-t-3xl border-t sm:border border-slate-200 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className={`
                  w-12 h-12 rounded-xl flex items-center justify-center font-black text-white text-lg
                  bg-gradient-to-br ${STATUS_CONFIG[selectedTable.status].gradient}
                `}>
                  {selectedTable.number}
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-800">Table {selectedTable.number}</h3>
                  <span className={`
                    text-[11px] font-bold uppercase tracking-wider
                    ${STATUS_CONFIG[selectedTable.status].text}
                  `}>
                    {STATUS_CONFIG[selectedTable.status].label} · {selectedTable.capacity} seats
                  </span>
                </div>
              </div>
              <button
                onClick={() => {
                  setSelectedTable(null);
                  setTransferTarget('');
                  setMergeTarget('');
                }}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-4">
              {/* Status toggles */}
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Change Status</p>
                <div className="grid grid-cols-2 gap-2">
                  {(['AVAILABLE', 'OCCUPIED', 'RESERVED', 'BILLED'] as const).map((st) => {
                    const cfg = STATUS_CONFIG[st];
                    const isActive = selectedTable.status === st;
                    return (
                      <button
                        key={st}
                        onClick={() => handleStatusChange(selectedTable.id, st)}
                        className={`
                          py-2.5 px-3 rounded-xl text-xs font-bold border-2 transition-all cursor-pointer
                          flex items-center gap-2
                          ${isActive
                            ? `${cfg.bg} ${cfg.border} ${cfg.text} shadow-sm scale-[1.02]`
                            : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-700'
                          }
                        `}
                      >
                        <span className={`w-2.5 h-2.5 rounded-full ${isActive ? cfg.bgDark : 'bg-slate-300'}`} />
                        {cfg.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Table Transfer */}
              {selectedTable.status !== 'AVAILABLE' && !selectedTable.mergedInto && (
                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <ArrowRightLeft className="h-3.5 w-3.5 text-blue-500" />
                      Transfer Order To
                    </label>
                    {transferTarget && (
                      <button
                        onClick={handleTransferTable}
                        className="px-3 py-1 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-black text-[10px] rounded-lg shadow-sm transition-all active:scale-95 cursor-pointer flex items-center gap-1"
                      >
                        Transfer to T{transferTarget}
                        <Check className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                  
                  {tables.filter((t) => t.status === 'AVAILABLE' && t.id !== selectedTable.id).length > 0 ? (
                    <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-[140px] overflow-y-auto pr-1">
                      {tables
                        .filter((t) => t.status === 'AVAILABLE' && t.id !== selectedTable.id)
                        .map((t) => {
                          const isSelected = transferTarget === t.number;
                          return (
                            <button
                              key={t.id}
                              onClick={() => setTransferTarget(t.number)}
                              className={`
                                py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer border-2 flex flex-col items-center justify-center gap-0.5
                                ${isSelected 
                                  ? 'bg-blue-50 border-blue-400 text-blue-700 shadow-sm scale-[1.02]' 
                                  : 'bg-slate-50 border-slate-100 text-slate-500 hover:bg-slate-100 hover:border-slate-200'
                                }
                              `}
                            >
                              <span>T{t.number}</span>
                              <span className={`text-[9px] font-bold ${isSelected ? 'text-blue-500' : 'text-slate-400'}`}>
                                {t.capacity} <Users className="inline h-2 w-2" />
                              </span>
                            </button>
                          );
                        })}
                    </div>
                  ) : (
                    <div className="p-4 bg-slate-50 rounded-xl text-center border border-slate-100">
                      <p className="text-[11px] font-bold text-slate-400">No available tables to transfer to.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Table Merging */}
              {(selectedTable.mergedInto || (selectedTable.mergedWith && selectedTable.mergedWith.length > 0)) ? (
                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      {selectedTable.mergedInto ? 'Merged Table' : 'Primary Merged Table'}
                    </label>
                    <button
                      onClick={handleUnmergeTable}
                      className="px-3 py-1 bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-700 font-black text-[10px] rounded-lg shadow-sm transition-all active:scale-95 cursor-pointer"
                    >
                      Unmerge {selectedTable.mergedInto ? 'from Primary' : 'All Secondary Tables'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-amber-500" />
                      Merge with Table
                    </label>
                    {mergeTarget && (
                      <button
                        onClick={handleMergeTable}
                        className="px-3 py-1 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-black text-[10px] rounded-lg shadow-sm transition-all active:scale-95 cursor-pointer flex items-center gap-1"
                      >
                        Merge T{mergeTarget}
                        <Check className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                  
                  {tables.filter((t) => t.status === 'AVAILABLE' && t.id !== selectedTable.id && !t.mergedInto).length > 0 ? (
                    <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-[100px] overflow-y-auto pr-1">
                      {tables
                        .filter((t) => t.status === 'AVAILABLE' && t.id !== selectedTable.id && !t.mergedInto)
                        .map((t) => {
                          const isSelected = mergeTarget === t.number;
                          return (
                            <button
                              key={t.id}
                              onClick={() => setMergeTarget(t.number)}
                              className={`
                                py-2 rounded-xl text-xs font-black transition-all cursor-pointer border-2 flex flex-col items-center justify-center gap-0.5
                                ${isSelected 
                                  ? 'bg-amber-50 border-amber-400 text-amber-700 shadow-sm scale-[1.02]' 
                                  : 'bg-slate-50 border-slate-100 text-slate-500 hover:bg-slate-100 hover:border-slate-200'
                                }
                              `}
                            >
                              <span>T{t.number}</span>
                            </button>
                          );
                        })}
                    </div>
                  ) : (
                    <div className="p-3 bg-slate-50 rounded-xl text-center border border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400">No available tables to merge.</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Primary CTA */}
            <div className="p-4 sm:p-5 pt-0">
              <button
                onClick={() => handleSelectForBilling(selectedTable)}
                className="w-full py-3.5 bg-gradient-to-r from-[#8cc63f] to-[#6a9a2a] hover:from-[#7ab036] hover:to-[#5d8c24] text-white font-black text-sm rounded-xl shadow-md transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
              >
                <Utensils className="h-4 w-4" />
                Open POS for Table {selectedTable.number}
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Safe area spacer for mobile bottom sheet */}
            <div className="h-safe-bottom sm:hidden" />
          </div>
        </div>
      )}
    </div>
  );
};
