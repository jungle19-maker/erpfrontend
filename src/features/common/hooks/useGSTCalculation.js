/**
 * useGSTCalculation - Centralized hook for GST tax splitting logic.
 * Handles Inter-state (IGST) vs Intra-state (CGST + SGST) logic.
 */
export const useGSTCalculation = () => {
    /**
     * calculateTax - Computes individual tax components
     * @param {number} taxableValue Base amount after discounts
     * @param {number} gstRate Overall GST rate (e.g. 18)
     * @param {boolean} isInterState Whether to use IGST or SGST/CGST
     */
    const calculateTax = (taxableValue, gstRate, isInterState) => {
        const totalTax = (taxableValue * gstRate) / 100;

        let cgstRate = 0, sgstRate = 0, igstRate = 0;
        let cgstAmount = 0, sgstAmount = 0, igstAmount = 0;

        if (isInterState) {
            igstRate = gstRate;
            igstAmount = totalTax;
        } else {
            cgstRate = gstRate / 2;
            sgstRate = gstRate / 2;
            cgstAmount = totalTax / 2;
            sgstAmount = totalTax / 2;
        }

        return {
            totalTax,
            cgstRate, sgstRate, igstRate,
            cgstAmount, sgstAmount, igstAmount,
            total: taxableValue + totalTax
        };
    };

    return { calculateTax };
};

export default useGSTCalculation;
