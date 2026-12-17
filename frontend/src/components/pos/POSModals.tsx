import React from 'react';
import { StockApprovalDialog, StockApprovalRequest } from '../modals/StockApprovalDialog';
import { CustomerSelectModal } from '../modals/CustomerSelectModal';
import { MapPickerModal } from '../modals/MapPickerModal';
import SettlementModal, { PaymentMethod, TenderState } from '../modals/SettlementModal';
import { ReturnOrderModal, ReturnOrderData } from '../modals/ReturnOrderModal';
import { ManagerAuthModal } from '../modals/ManagerAuthModal';
import { ReceiptModal } from './ReceiptModal';
import { CustomizeItemModal } from './CustomizeItemModal';
import { StandaloneAddonModal } from './StandaloneAddonModal';

interface POSModalsProps {
  settleState: { isOpen: boolean; method: PaymentMethod; isProcessing?: boolean };
  onCloseSettle: () => void;
  onConfirmCheckout: (tenders: TenderState) => void;
  grandTotal: number;
  customer: any;
  onRequestCustomer: () => void;
  receiptType: 'CHECKOUT' | 'PREBILL' | 'KOT' | null;
  lastBill: any;
  orderType: 'DINE_IN' | 'PARCEL' | 'DELIVERY';
  onCloseReceipt: () => void;
  onOpenReturnFromReceipt: () => void;
  customizeProduct: any | null;
  onConfirmCustomize: (note: string, addons: any[], selectedVariant: any) => void;
  onCloseCustomize: () => void;
  standaloneAddonModalOpen: boolean;
  onCloseStandaloneAddon: () => void;
  showCustomerModal: boolean;
  onSelectCustomer: (customer: any) => void;
  onCloseCustomerModal: () => void;
  showMapPicker: boolean;
  deliveryAddress: string;
  onConfirmMapAddress: (address: string) => void;
  onCloseMapPicker: () => void;
  returnModalData: ReturnOrderData | null;
  onCloseReturnModal: () => void;
  onConfirmReturn: (isFullOrder: boolean) => void;
  managerAuthAction: { isOpen: boolean; title: string; desc: string; onConfirm: (authBy: string) => void } | null;
  onCloseManagerAuth: () => void;
  stockApproval: StockApprovalRequest | null;
  onCloseStockApproval: () => void;
}

export const POSModals: React.FC<POSModalsProps> = ({
  settleState,
  onCloseSettle,
  onConfirmCheckout,
  grandTotal,
  customer,
  onRequestCustomer,
  receiptType,
  lastBill,
  orderType,
  onCloseReceipt,
  onOpenReturnFromReceipt,
  customizeProduct,
  onConfirmCustomize,
  onCloseCustomize,
  standaloneAddonModalOpen,
  onCloseStandaloneAddon,
  showCustomerModal,
  onSelectCustomer,
  onCloseCustomerModal,
  showMapPicker,
  deliveryAddress,
  onConfirmMapAddress,
  onCloseMapPicker,
  returnModalData,
  onCloseReturnModal,
  onConfirmReturn,
  managerAuthAction,
  onCloseManagerAuth,
  stockApproval,
  onCloseStockApproval,
}) => (
  <>
    <SettlementModal
      isOpen={settleState.isOpen}
      onClose={onCloseSettle}
      onConfirm={onConfirmCheckout}
      isProcessing={settleState.isProcessing}
      totalAmount={grandTotal}
      initialMethod={settleState.method}
      hasCustomer={!!customer}
      onRequestCustomer={onRequestCustomer}
    />

    {receiptType && lastBill && (
      <ReceiptModal
        receiptType={receiptType}
        bill={lastBill}
        orderType={orderType}
        onClose={onCloseReceipt}
        onReturn={onOpenReturnFromReceipt}
      />
    )}

    {customizeProduct && (
      <CustomizeItemModal
        product={customizeProduct}
        onConfirm={onConfirmCustomize}
        onClose={onCloseCustomize}
      />
    )}

    {standaloneAddonModalOpen && <StandaloneAddonModal onClose={onCloseStandaloneAddon} />}

    {showCustomerModal && (
      <CustomerSelectModal
        currentCustomer={customer}
        onSelect={onSelectCustomer}
        onClose={onCloseCustomerModal}
      />
    )}

    {showMapPicker && (
      <MapPickerModal
        initialAddress={deliveryAddress}
        onConfirm={onConfirmMapAddress}
        onClose={onCloseMapPicker}
      />
    )}

    <ReturnOrderModal
      isOpen={!!returnModalData}
      onClose={onCloseReturnModal}
      orderData={returnModalData}
      onConfirmReturn={(_returnedItems, _action, _reason, _refundDest, isFullOrder) =>
        onConfirmReturn(isFullOrder)
      }
    />

    <ManagerAuthModal
      isOpen={!!managerAuthAction?.isOpen}
      onClose={onCloseManagerAuth}
      actionTitle={managerAuthAction?.title || 'Manager Authorization Required'}
      actionDescription={managerAuthAction?.desc}
      onSuccess={(authBy) => {
        if (managerAuthAction?.onConfirm) managerAuthAction.onConfirm(authBy);
      }}
    />

    {stockApproval && (
      <StockApprovalDialog
        key={stockApproval.stockChallenge}
        request={stockApproval}
        onClose={onCloseStockApproval}
      />
    )}
  </>
);
