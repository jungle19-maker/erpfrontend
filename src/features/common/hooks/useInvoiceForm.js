import { useState, useCallback } from 'react';

/**
 * useInvoiceForm - Manages dynamic line items and row interactions.
 * Handles adding/removing rows, field updates, and smart keyboard navigation.
 */
const useInvoiceForm = (initialItems = [], products = []) => {
    const [items, setItems] = useState(initialItems);
    const [highlightedRow, setHighlightedRow] = useState(null);
    const [duplicateMessage, setDuplicateMessage] = useState('');

    const addItem = useCallback((defaultValues = {}) => {
        setItems(prev => [...prev, {
            productId: '',
            qty: 1,
            rate: 0,
            discount: 0,
            gstRate: 18,
            ...defaultValues
        }]);
    }, []);

    const removeItem = useCallback((index) => {
        setItems(prev => prev.filter((_, i) => i !== index));
    }, []);

    const updateItem = useCallback((index, field, value) => {
        setItems(prev => {
            const newItems = [...prev];

            // Duplicate Product Check
            if (field === 'productId') {
                const existingIndex = newItems.findIndex((item, i) => i !== index && item.productId === value);
                if (existingIndex !== -1) {
                    newItems[existingIndex].qty = (Number(newItems[existingIndex].qty) || 0) + 1;
                    setHighlightedRow(existingIndex);
                    setTimeout(() => setHighlightedRow(null), 2000);
                    setDuplicateMessage('Product already exists. Quantity updated.');
                    setTimeout(() => setDuplicateMessage(''), 3000);
                    newItems[index].productId = '';
                    return newItems;
                }

                // Auto-populate from product catalog
                const product = products.find(p => p._id === value);
                if (product) {
                    newItems[index] = {
                        ...newItems[index],
                        productId: value,
                        name: product.name,
                        rate: product.salePrice || product.purchasePrice || 0,
                        gstRate: product.taxRate || 18,
                        hsnCode: product.hsnCode || '',
                        unit: product.unit || 'PCS'
                    };
                    return newItems;
                }
            }

            if (['qty', 'rate', 'discount'].includes(field)) {
                const numVal = Number(value);
                newItems[index][field] = numVal < 0 ? 0 : value;
            } else {
                newItems[index][field] = value;
            }
            return newItems;
        });
    }, [products]);

    // Handle Smart Tabbing: Tab on last field of last row -> Add New Item
    const handleSmartTab = useCallback((e, index, isLastField) => {
        if (e.key === 'Tab' && !e.shiftKey && isLastField && index === items.length - 1) {
            e.preventDefault();
            addItem();
        }
    }, [items.length, addItem]);

    return {
        items,
        setItems,
        addItem,
        removeItem,
        updateItem,
        handleSmartTab,
        highlightedRow,
        duplicateMessage
    };
};

export default useInvoiceForm;
