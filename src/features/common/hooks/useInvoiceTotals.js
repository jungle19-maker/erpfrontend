import { useMemo } from 'react';
import useGSTCalculation from './useGSTCalculation';

/**
 * useInvoiceTotals - Real-time aggregation of invoice items.
 * Calculates subtotal, tax breakdown, and grand total.
 */
const useInvoiceTotals = (items, isInterState) => {
    const { calculateTax } = useGSTCalculation();

    const totals = useMemo(() => {
        let taxableAmount = 0;
        let totalTax = 0;
        let cgstTotal = 0;
        let sgstTotal = 0;
        let igstTotal = 0;
        let eligibleITC = 0;

        const calculatedItems = items.map(item => {
            const qty = Number(item.qty) || 0;
            const rate = Number(item.rate) || 0;
            const discount = Number(item.discount) || 0;
            const gstRate = Number(item.gstRate) || 0;

            const taxableValue = (qty * rate) - discount;
            const taxes = calculateTax(taxableValue, gstRate, isInterState);

            taxableAmount += taxableValue;
            totalTax += taxes.totalTax;
            cgstTotal += taxes.cgstAmount;
            sgstTotal += taxes.sgstAmount;
            igstTotal += taxes.igstAmount;

            if (item.itcEligibility === 'eligible') {
                eligibleITC += taxes.totalTax;
            }

            return {
                ...item,
                taxableValue,
                ...taxes
            };
        });

        const grandTotal = Math.round(taxableAmount + totalTax);
        const roundOff = (grandTotal - (taxableAmount + totalTax)).toFixed(2);

        return {
            calculatedItems,
            taxableAmount,
            totalTax,
            cgstTotal,
            sgstTotal,
            igstTotal,
            grandTotal,
            roundOff,
            eligibleITC
        };
    }, [items, isInterState, calculateTax]);

    return totals;
};

export default useInvoiceTotals;
