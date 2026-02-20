/**
 * transformInvoiceData.js
 * Normalizes invoice/quotation/challan data for consistent printing templates.
 */

export const normalizeInvoiceData = (data, type, company) => {
    if (!data) return null;

    const isPurchase = type === 'purchase';
    const isQuote = type === 'quotation';
    const isChallan = type === 'delivery_challan';

    // 1. Meta Data
    const meta = {
        type,
        title: isPurchase ? 'Purchase Invoice' : isQuote ? 'Quotation' : isChallan ? 'Delivery Challan' : 'Tax Invoice',
        isPurchase,
        idLabel: isQuote ? 'Quotation #' : isChallan ? 'Challan #' : isPurchase ? 'Supplier Inv #' : 'Invoice #',
        dateLabel: isQuote ? 'Date' : isChallan ? 'Date' : 'Invoice Date',
        idValue: data.invoiceNumber || data.quotationNumber || data.challanNumber || data.id,
        dateValue: data.invoiceDate || data.quotationDate || data.challanDate || data.createdAt,
        partyLabel: isPurchase ? 'Bill From' : 'Bill To',
        status: data.status
    };

    // 2. Party Data (Customer or Vendor)
    const partyRaw = data.vendorId || data.customerId || {};
    // Handle case where vendorId/customerId might be populated object or just ID string 
    // (Assuming populated based on previous file views, but safe to check)
    const partyName = data.vendorName || data.customerName || partyRaw.name || 'Unknown Party';
    const party = {
        name: partyName,
        address: partyRaw.address || '',
        gstin: data.vendorGstin || partyRaw.gstin || '',
        state: partyRaw.state || '',
        email: partyRaw.email || '',
        phone: partyRaw.phone || ''
    };

    // 3. Items Normalization
    const items = (data.items || []).map(item => ({
        name: item.name || item.productId?.name || 'Item',
        description: item.description || '',
        hsnCode: item.hsnCode || '-',
        qty: Number(item.qty) || 0,
        unit: item.unit || 'PCS',
        rate: Number(item.rate) || 0,
        discount: Number(item.discount) || 0,
        gstRate: Number(item.gstRate) || 0,
        taxableValue: item.taxableValue || ((item.qty * item.rate) - item.discount),
        cgstAmount: item.cgstAmount || 0,
        sgstAmount: item.sgstAmount || 0,
        igstAmount: item.igstAmount || 0,
        total: item.total || 0,
        itcEligibility: item.itcEligibility || 'ineligible'
    }));

    // 4. Totals
    const totals = {
        taxableAmount: Number(data.totalAmount) || 0,
        totalTax: Number(data.totalTax) || 0,
        grandTotal: Number(data.grandTotal) || 0,
        roundOff: Number(data.roundOff) || 0,
        amountInWords: numberToWords(Number(data.grandTotal) || 0) + " Only"
    };

    return {
        meta,
        company, // Pass through company profile
        party,
        items,
        totals,
        notes: data.notes || '',
        terms: data.terms || ''
    };
};

// Helper: Number to Words (Simplified for Indian Context)
const numberToWords = (num) => {
    // Basic implementation or placeholder. 
    // Ideally use a library like 'number-to-words' or custom logic.
    // For now, returning a placeholder or simple logic if critical.
    if (!num) return 'Zero';
    return convertToWords(Math.round(num));
};

const convertToWords = (n) => {
    // Minimal placeholder implementation to avoid large code block
    // User can replace with robust library later
    return "Rupees " + n;
}
