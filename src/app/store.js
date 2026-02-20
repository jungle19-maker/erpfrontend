import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import dashboardReducer from '../features/dashboard/dashboardSlice';
import partyReducer from '../features/parties/partySlice';
import productReducer from '../features/products/productSlice';
import salesReducer from '../features/sales/salesSlice';
import purchaseReducer from '../features/purchases/purchaseSlice';
import expenseReducer from '../features/expenses/expenseSlice';
import paymentReducer from '../features/payments/paymentSlice';

import quotationReducer from '../features/quotation/quotationSlice';
import deliveryChallanReducer from '../features/deliveryChallan/deliveryChallanSlice';
import companyReducer from '../features/company/companySlice';
import ledgerReducer from '../features/ledger/ledgerSlice';
import itcReducer from '../features/itc/itcSlice';
import inventoryReducer from '../features/inventory/inventorySlice';
import { errorMiddleware } from '../middleware/errorMiddleware';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        dashboard: dashboardReducer,
        party: partyReducer,
        product: productReducer,
        sales: salesReducer,
        purchase: purchaseReducer,
        expense: expenseReducer,
        payment: paymentReducer,
        quotation: quotationReducer,
        deliveryChallan: deliveryChallanReducer,
        company: companyReducer,
        ledger: ledgerReducer,
        itc: itcReducer,
        inventory: inventoryReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(errorMiddleware),
});
