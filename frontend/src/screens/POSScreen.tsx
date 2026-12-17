import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronUp } from 'lucide-react';
import { createId } from '../services/createId';
import { StockApprovalRequest } from '../components/modals/StockApprovalDialog';
import { useMenuStore } from '../store/useMenuStore';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/cartStore';
import { useTableStore } from '../store/useTableStore';
import { useKdsStore } from '../store/useKdsStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { toast } from '../store/useToastStore';
import { useDeliveryStore } from '../store/useDeliveryStore';
import { PaymentMethod, TenderState } from '../components/modals/SettlementModal';
import { autoPrintCheckoutReceipt, autoPrintKotReceipt } from '../services/quickPrint';
import { isCapacitor } from '../services/bluetoothPrinter';
import { FolioSidebar } from '../components/pos/FolioSidebar';
import { ReturnOrderData } from '../components/modals/ReturnOrderModal';
import { ParkedOrdersView } from '../components/pos/ParkedOrdersView';
import { MenuCatalogue } from '../components/pos/MenuCatalogue';
import { POSModals } from '../components/pos/POSModals';
import { calculatePosTotals } from '../components/pos/posTotals';
import { emitSettleBill } from '../services/socket';
import { getTerminalId } from '../services/serverConfig';
import { getPrinterProfile } from '../services/printerProfile';
import { receiptItemsFromSnapshot } from '../services/receiptData';

export const POSScreen: React.FC = () => {
  const shortcutActions = React.useRef({ kitchen: () => {}, prebill: () => {} });
  const {
    items, selectedTableId, selectedTableName, selectedWaiter,
    discount, heldOrders, customer, orderType, deliveryAddress, deliveryFee,
    addItem, holdCurrentOrder, clearCart, sendKot,
    isMobileCartOpen, setIsMobileCartOpen, setCustomer, setOrderType, setDeliveryAddress,
  } = useCartStore();

  const { tables, floors, setTableStatus } = useTableStore();
  const { orderPrefix, parcelChargeAmount, operatingMode } = useSettingsStore();
  const { currentUser } = useAuthStore();

  React.useEffect(() => {
    if (operatingMode === 'CLOUD_KITCHEN' && orderType !== 'DELIVERY' && orderType !== 'PARCEL') {
      setOrderType('DELIVERY');
    }
  }, [operatingMode, orderType, setOrderType]);

  React.useEffect(() => {
    const { serverRevision, products, fetchMenu } = useMenuStore.getState();
    if (serverRevision < 0 || products.length === 0) void fetchMenu();
  }, []);

  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [receiptType, setReceiptType] = useState<'CHECKOUT' | 'PREBILL' | 'KOT' | null>(null);
  const [lastBill, setLastBill] = useState<any>(null);
  const [customizeProduct, setCustomizeProduct] = useState<any | null>(null);
  const [returnModalData, setReturnModalData] = useState<ReturnOrderData | null>(null);
  const [managerAuthAction, setManagerAuthAction] = useState<{ isOpen: boolean; title: string; desc: string; onConfirm: (authBy: string) => void } | null>(null);
  const [showParkedOrders, setShowParkedOrders] = useState(false);
  const [stockApproval, setStockApproval] = useState<StockApprovalRequest | null>(null);
  const cartOperation = useCartStore((state) =>
    state.isParking ? 'Saving parked order…' : state.isSendingKot ? 'Sending kitchen order…' : state.isResuming ? 'Opening saved order…' : '',
  );
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [standaloneAddonModalOpen, setStandaloneAddonModalOpen] = useState(false);
  const expandMenuSearch = React.useCallback(() => setIsSearchExpanded(true), []);
  const closeMenuSearch = React.useCallback(() => { setSearchQuery(''); setIsSearchExpanded(false); }, []);
  const openMenuAddon = React.useCallback(() => setStandaloneAddonModalOpen(true), []);
  const [settleState, setSettleState] = useState<{ isOpen: boolean; method: PaymentMethod; isProcessing?: boolean }>({
    isOpen: false,
    method: 'CASH',
    isProcessing: false,
  });

  const { subtotal, cgst, sgst, grandTotal } = calculatePosTotals({
    items,
    discount,
    orderType,
    parcelChargeAmount: parcelChargeAmount || 0,
    selectedTableId,
    tables,
    floors,
  });

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (settleState.isProcessing || stockApproval || cartOperation) return;
      const target = e.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';

      if (e.key === 'Escape') {
        if (showCustomerModal) setShowCustomerModal(false);
        else if (showMapPicker) setShowMapPicker(false);
        else if (settleState.isOpen) setSettleState({ ...settleState, isOpen: false });
        else if (customizeProduct) setCustomizeProduct(null);
        else if (standaloneAddonModalOpen) setStandaloneAddonModalOpen(false);
        else if (returnModalData) setReturnModalData(null);
        else if (managerAuthAction) setManagerAuthAction(null);
        else if (isMobileCartOpen) setIsMobileCartOpen(false);
        else if (!isInput && items.length > 0) {
          if (selectedTableId) { holdCurrentOrder(); } else { clearCart(); }
        }
      }

      if (isInput || settleState.isOpen || receiptType) return;

      if (e.key === 'F1') {
        e.preventDefault();
        if (items.some((i) => i.status === 'NEW')) shortcutActions.current.kitchen();
      } else if (e.key === 'F2') {
        e.preventDefault();
        if (items.length > 0) shortcutActions.current.prebill();
      } else if (e.key === 'F9') {
        e.preventDefault();
        setShowCustomerModal(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    showCustomerModal, showMapPicker, settleState.isOpen,
    customizeProduct, returnModalData, managerAuthAction, isMobileCartOpen, stockApproval, cartOperation,
    items, selectedTableId, receiptType,
  ]);

  const handleCheckout = async (tenders: TenderState, stockAuthorization?: string) => {
    if (items.length === 0 || settleState.isProcessing) return;

    if (tenders.CREDIT > 0 && (!customer?.phone || !customer?.name)) {
      toast.error('Customer name and phone number are required for Credit (Ledger) sales.');
      setShowCustomerModal(true);
      return;
    }

    setSettleState((prev) => ({ ...prev, isProcessing: true }));

    const usedMethods = Object.entries(tenders).filter(([, amt]) => amt > 0);
    const primaryMethod = usedMethods.length > 1 ? 'SPLIT' : usedMethods.length === 1 ? usedMethods[0][0] : 'CASH';

    const termId = getTerminalId();
    const uniqueId = Math.random().toString(36).substring(2, 7).toUpperCase();
    const billData = {
      orderNumber: useCartStore.getState().currentOrderNumber || `${orderPrefix}-${termId}-${Date.now().toString(36).toUpperCase()}-${uniqueId}`,
      billNumber: useCartStore.getState().checkoutBillNumber || `INV-${termId}-${Date.now().toString(36).toUpperCase()}-${uniqueId}`,
      table: selectedTableName || 'Takeaway',
      cashier: currentUser?.name || 'System',
      waiter: selectedWaiter || 'Counter Staff',
      items: [...items],
      subtotal, discount, cgst, sgst, grandTotal,
      method: primaryMethod,
      tenders: { ...tenders },
      time: new Date().toLocaleTimeString(),
      date: new Date().toLocaleDateString(),
    };

    useCartStore.setState({ checkoutBillNumber: billData.billNumber, currentOrderNumber: billData.orderNumber });
    const result = await emitSettleBill({
      ...billData,
      stockAuthorization,
      orderType,
      tableId: selectedTableId,
      expectedOrderVersion: useCartStore.getState().orderVersion,
      customerName: customer?.name,
      customerPhone: customer?.phone,
    });

    if (result.status === 'ERROR') {
      setSettleState((prev) => ({ ...prev, isProcessing: false }));
      if (result.reason === 'STOCK_APPROVAL_REQUIRED' && result.stockChallenge) {
        setStockApproval({
          stockChallenge: result.stockChallenge,
          shortages: result.shortages,
          onApproved: async (authorization) => {
            setStockApproval(null);
            await handleCheckout(tenders, authorization);
          },
        });
        return;
      }
      toast.error(result.message || 'Checkout was not saved. Review pending actions.');
      return;
    }
    if (result.status === 'QUEUED') toast.info('Bill saved on this device and awaiting server confirmation.');

    if (selectedTableId) setTableStatus(selectedTableId, 'AVAILABLE');

    if (orderType === 'PARCEL') {
      await useDeliveryStore.getState().addOrder({
        billNumber: billData.billNumber,
        orderNumber: useCartStore.getState().currentOrderNumber || billData.orderNumber,
        orderType: 'PARCEL',
        customerName: customer?.name || 'Walk-In Guest',
        customerPhone: customer?.phone || '',
        items: items.map((i) => ({ productId: i.productId, name: i.name, quantity: i.quantity, price: i.price, addons: i.addons, notes: i.notes, variantId: i.variantId, variantName: i.variantName })),
        subtotal, grandTotal,
        status: 'RECEIVED',
        paymentStatus: 'COLLECTED',
        waiterName: selectedWaiter || undefined,
      });
    }

    if (selectedTableId && items.every((item) => item.status === 'SENT')) {
      useKdsStore.getState().clearTableTickets(selectedTableName || 'Takeaway');
    }

    const savedBill = result.status === 'OK' ? result.data : null;
    const invoiceItems = savedBill ? JSON.parse(savedBill.invoiceItems || 'null') : null;
    const finalBillData = {
      ...billData,
      ...(savedBill
        ? {
            subtotal: savedBill.subtotal,
            discount: savedBill.discount,
            cgst: savedBill.cgst,
            sgst: savedBill.sgst,
            grandTotal: savedBill.grandTotal,
            method: savedBill.paymentMethod,
            tenders: JSON.parse(savedBill.tenders || '{}'),
            checkoutPrint: savedBill.checkoutPrint,
            items: invoiceItems ? receiptItemsFromSnapshot(invoiceItems) : billData.items,
          }
        : {}),
      pendingConfirmation: result.status === 'QUEUED',
    };
    setLastBill(finalBillData);
    setSettleState({ isOpen: false, method: 'CASH', isProcessing: false });
    clearCart();
    void autoPrintCheckoutReceipt(finalBillData, orderType).then((printed) => {
      if (!printed) setReceiptType('CHECKOUT');
    });
    toast.success(`Bill #${finalBillData.billNumber} settled successfully (₹${finalBillData.grandTotal.toFixed(2)})`);
  };

  const handleDispatchDelivery = async (isPrepaid = false, stockAuthorization?: string) => {
    if (!items.length || settleState.isProcessing) return;
    setSettleState((previous) => ({ ...previous, isProcessing: true }));
    const identity = useCartStore.getState();
    const orderNumber = identity.currentOrderNumber || orderPrefix + '-' + createId();
    const billNumber = identity.checkoutBillNumber || 'DEL-' + createId();
    useCartStore.setState({ currentOrderNumber: orderNumber, checkoutBillNumber: billNumber });
    const total = Number((grandTotal + (deliveryFee || 0)).toFixed(2));
    const result = await useDeliveryStore.getState().addOrder({
      orderNumber, billNumber, orderType: 'DELIVERY', stockAuthorization,
      customerName: customer?.name || 'Guest', customerPhone: customer?.phone || '',
      deliveryAddress: deliveryAddress || '', deliveryFee: deliveryFee || 0,
      items: items.map((item) => ({ productId: item.productId, name: item.name, quantity: item.quantity, price: item.price, notes: item.notes, addons: item.addons, variantId: item.variantId, variantName: item.variantName })),
      subtotal, discount, grandTotal: total, status: 'RECEIVED',
      paymentStatus: isPrepaid ? 'COLLECTED' : 'PENDING', paymentMethod: isPrepaid ? 'UPI' : 'CASH',
      waiterName: selectedWaiter || undefined,
    });
    setSettleState((previous) => ({ ...previous, isProcessing: false }));
    if (result.status === 'ERROR') {
      if (result.reason === 'STOCK_APPROVAL_REQUIRED' && result.stockChallenge) {
        setStockApproval({
          stockChallenge: result.stockChallenge,
          shortages: result.shortages,
          onApproved: async (authorization) => {
            setStockApproval(null);
            await handleDispatchDelivery(isPrepaid, authorization);
          },
        });
      } else {
        toast.error(result.message || 'Delivery was not saved');
      }
      return;
    }
    if (result.status === 'QUEUED') toast.info('Delivery saved on this device; awaiting server confirmation.');
    const finalDeliveryBill = {
      orderNumber, billNumber, table: 'Delivery', cashier: currentUser?.name || 'Staff',
      waiter: selectedWaiter || 'Dispatch', items: [...items], subtotal, discount, cgst, sgst,
      deliveryFee: deliveryFee || 0, grandTotal: total, method: isPrepaid ? 'UPI' : 'COD',
      customerName: customer?.name, customerPhone: customer?.phone,
      time: new Date().toLocaleTimeString(), date: new Date().toLocaleDateString(),
      pendingConfirmation: result.status === 'QUEUED', paymentPending: !isPrepaid,
      checkoutPrint: result.data?.checkoutPrint,
    };
    setLastBill(finalDeliveryBill);
    clearCart();
    void autoPrintCheckoutReceipt(finalDeliveryBill, 'DELIVERY');
    toast.success(`Delivery #${billNumber} dispatched (₹${total.toFixed(2)})`);
  };

  const handlePrintPreBill = () => {
    if (items.length === 0) return;
    const termId = getTerminalId();
    setLastBill({
      billNumber: `PRE-${termId}-${Math.floor(100000 + Math.random() * 900000)}`,
      orderNumber: `${orderPrefix}-${termId}-${Math.floor(1000 + Math.random() * 9000)}`,
      table: selectedTableName || 'Takeaway',
      cashier: currentUser?.name || 'System',
      waiter: selectedWaiter || 'Counter Staff',
      items: items.map((i) => ({ ...i, variantName: i.variantName, variant: i.variantName })),
      customerName: customer?.name, customerPhone: customer?.phone,
      subtotal, discount, cgst, sgst, grandTotal,
      method: 'UNPAID', time: new Date().toLocaleTimeString(), date: new Date().toLocaleDateString(),
      tableId: selectedTableId,
    });
    setReceiptType('PREBILL');
    if (selectedTableId) setTableStatus(selectedTableId, 'BILLED', grandTotal);
  };

  const handleSendKitchen = async () => {
    const newItems = items.filter((i) => i.status === 'NEW');
    if (newItems.length === 0) return;
    const termId = getTerminalId();
    const kitchenOrderNumber = useCartStore.getState().currentOrderNumber || `${orderPrefix}-${termId}-${createId()}`;
    useCartStore.setState({ currentOrderNumber: kitchenOrderNumber });
    const kotData = {
      orderNumber: kitchenOrderNumber,
      billNumber: `KOT-${termId}-${Date.now().toString(36).toUpperCase().slice(-5)}`,
      table: selectedTableName || 'Takeaway',
      cashier: currentUser?.name || 'System',
      waiter: selectedWaiter || 'Counter Staff',
      items: newItems.map((i) => ({ name: i.name, quantity: i.quantity, notes: i.notes, addons: i.addons, variantName: i.variantName, variant: i.variantName })),
      subtotal: 0, discount: 0, cgst: 0, sgst: 0, grandTotal: 0,
      method: 'KOT_PRINT', time: new Date().toLocaleTimeString(), date: new Date().toLocaleDateString(),
    };
    const result = await sendKot();
    if (!result || result.status === 'ERROR') return;
    if (result.status === 'QUEUED') { toast.info('Kitchen printing will be decided when the server confirms this order.'); return; }
    if (result.data?.printJobId) { toast.info('Kitchen ticket queued for the restaurant printer.'); return; }
    if (isCapacitor()) { void autoPrintKotReceipt(kotData); return; }
    if (!getPrinterProfile().browserKitchenPrint) return;
    setLastBill({ ...kotData, pendingConfirmation: false });
    setReceiptType('KOT');
  };

  shortcutActions.current = { kitchen: () => { void handleSendKitchen(); }, prebill: handlePrintPreBill };

  return (
    <div className="flex min-w-0 min-h-0 flex-col lg:flex-row h-full overflow-hidden bg-[linear-gradient(135deg,#ecfccb,#ede9fe_35%,#e0f2fe_65%,#ecfccb)] transition-colors duration-300 text-slate-800 pb-[72px] md:pb-0">
      {cartOperation && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/40" role="status" aria-live="polite">
          <div className="rounded-2xl bg-white p-5 shadow-xl font-bold">{cartOperation}</div>
        </div>
      )}

      <div className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden relative">
        <div className="absolute top-1 left-1/2 -translate-x-1/2 z-40 w-max max-w-[94%]">
          <div className="flex items-center bg-white/80 backdrop-blur-xl p-1 rounded-full shadow-md border border-white/80 gap-1">
            <button
              onClick={() => setShowParkedOrders(false)}
              className={`relative whitespace-nowrap px-3.5 py-1 text-xs rounded-full font-bold transition-all z-10 ${!showParkedOrders ? 'text-white' : 'text-slate-600 hover:text-slate-800'}`}
            >
              {!showParkedOrders && (
                <motion.div layoutId="notchTab" className="absolute inset-0 bg-slate-800 rounded-full shadow-md -z-10" transition={{ type: 'spring', stiffness: 500, damping: 30 }} />
              )}
              Menu Catalogue
            </button>
            <button
              onClick={() => setShowParkedOrders(true)}
              className={`relative whitespace-nowrap flex items-center gap-1.5 px-3.5 py-1 text-xs rounded-full font-bold transition-all z-10 ${showParkedOrders ? 'text-white' : 'text-slate-600 hover:text-slate-800'}`}
            >
              {showParkedOrders && (
                <motion.div layoutId="notchTab" className="absolute inset-0 bg-slate-800 rounded-full shadow-md -z-10" transition={{ type: 'spring', stiffness: 500, damping: 30 }} />
              )}
              Parked Orders
              {heldOrders.length > 0 && (
                <span className={`${showParkedOrders ? 'bg-[#b5ef85] text-slate-900' : 'bg-slate-300 text-slate-600'} text-[11px] font-black px-2 py-0.5 rounded-full shadow-sm transition-colors`}>
                  {heldOrders.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {showParkedOrders ? (
          <div className="flex-1 flex flex-col overflow-hidden animate-in fade-in duration-300 pt-10 md:pt-14">
            <div className="flex-1 p-4 md:p-6 pb-[240px] lg:pb-6 overflow-y-auto">
              <ParkedOrdersView onClose={() => setShowParkedOrders(false)} />
            </div>
          </div>
        ) : (
          <MenuCatalogue
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            isSearchExpanded={isSearchExpanded}
            onSearchExpand={expandMenuSearch}
            onSearchClose={closeMenuSearch}
            onOpenAddonModal={openMenuAddon}
            onCustomize={setCustomizeProduct}
          />
        )}

        {!isMobileCartOpen && items.length > 0 && (
          <div className="lg:hidden fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] left-3 right-3 z-20 animate-in slide-in-from-bottom-6 duration-200">
            <div className="bg-[#0d212b]/95 backdrop-blur-md text-white p-2.5 px-3.5 rounded-2xl shadow-2xl flex items-center justify-between border border-white/10">
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  {items.length} Item{items.length !== 1 ? 's' : ''}
                </span>
                <span className="text-base font-black text-[#b5ef85]">₹{grandTotal.toFixed(2)}</span>
              </div>
              <button
                onClick={() => setIsMobileCartOpen(true)}
                className="bg-[#b5ef85] text-[#0d212b] px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 hover:bg-[#a2db74] active:scale-95 transition-all shadow-lg cursor-pointer"
              >
                <span>View Cart</span>
                <div className="w-4 h-4 bg-[#0d212b]/10 rounded-full flex items-center justify-center">
                  <ChevronUp className="w-3 h-3" />
                </div>
              </button>
            </div>
          </div>
        )}
      </div>

      <FolioSidebar
        isMobileCartOpen={isMobileCartOpen}
        setIsMobileCartOpen={setIsMobileCartOpen}
        onSettle={(method) => setSettleState({ isOpen: true, method, isProcessing: false })}
        onShowCustomerModal={setShowCustomerModal}
        onShowMapPicker={setShowMapPicker}
        onReturnFolio={() => {
          setReturnModalData({
            billNumber: lastBill?.billNumber || `FOLIO-${Date.now().toString().slice(-4)}`,
            orderType,
            customerName: customer?.name || 'Walk-in Guest',
            customerPhone: customer?.phone,
            items: items.length > 0 ? items.map((i: any) => ({ name: i.name, quantity: i.quantity, price: i.price })) : (lastBill?.items || []),
            grandTotal: grandTotal || lastBill?.grandTotal || 0,
            paymentMethod: 'CASH',
          });
        }}
        onPreBill={handlePrintPreBill}
        onSendKitchen={handleSendKitchen}
        onManagerAuthRequest={setManagerAuthAction}
        onDispatchDelivery={handleDispatchDelivery}
      />

      <POSModals
        settleState={settleState}
        onCloseSettle={() => { if (!settleState.isProcessing) setSettleState({ ...settleState, isOpen: false }); }}
        onConfirmCheckout={handleCheckout}
        grandTotal={grandTotal}
        customer={customer}
        onRequestCustomer={() => {
          setSettleState({ ...settleState, isOpen: false, isProcessing: false });
          setShowCustomerModal(true);
        }}
        receiptType={receiptType}
        lastBill={lastBill}
        orderType={orderType}
        onCloseReceipt={() => setReceiptType(null)}
        onOpenReturnFromReceipt={() => {
          setReturnModalData({
            billNumber: lastBill.billNumber,
            orderType,
            customerName: lastBill.customer || 'Walk-in Guest',
            items: lastBill.items.map((i: any) => ({ name: i.name, quantity: i.quantity, price: i.price })),
            grandTotal: lastBill.grandTotal,
            paymentMethod: lastBill.method,
          });
          setReceiptType(null);
        }}
        customizeProduct={customizeProduct}
        onConfirmCustomize={(note, addons, selectedVariant) => {
          addItem(
            {
              id: customizeProduct.id,
              name: customizeProduct.name,
              price: selectedVariant ? selectedVariant.price : customizeProduct.price,
              category: customizeProduct.category,
              variantId: selectedVariant?.id || customizeProduct.variantId,
              variantName: selectedVariant?.name || customizeProduct.variantName,
              isCombo: customizeProduct.isCombo,
              comboItems: customizeProduct.comboItems,
            },
            note,
            addons.length > 0 ? addons.map((a) => ({ id: a.id, name: a.name, price: a.price })) : undefined,
          );
          setCustomizeProduct(null);
        }}
        onCloseCustomize={() => setCustomizeProduct(null)}
        standaloneAddonModalOpen={standaloneAddonModalOpen}
        onCloseStandaloneAddon={() => setStandaloneAddonModalOpen(false)}
        showCustomerModal={showCustomerModal}
        onSelectCustomer={(c) => setCustomer(c)}
        onCloseCustomerModal={() => setShowCustomerModal(false)}
        showMapPicker={showMapPicker}
        deliveryAddress={deliveryAddress}
        onConfirmMapAddress={(address) => setDeliveryAddress(address)}
        onCloseMapPicker={() => setShowMapPicker(false)}
        returnModalData={returnModalData}
        onCloseReturnModal={() => setReturnModalData(null)}
        onConfirmReturn={(isFullOrder) => { if (isFullOrder && items.length > 0) clearCart(); }}
        managerAuthAction={managerAuthAction}
        onCloseManagerAuth={() => setManagerAuthAction(null)}
        stockApproval={stockApproval}
        onCloseStockApproval={() => setStockApproval(null)}
      />
    </div>
  );
};

export default POSScreen;
