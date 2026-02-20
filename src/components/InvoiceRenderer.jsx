import React, { useMemo } from 'react';
import ClassicTemplate from './templates/ClassicTemplate';
import ModernTemplate from './templates/ModernTemplate';
import ThermalTemplate from './templates/ThermalTemplate';
import DetailedTemplate from './templates/DetailedTemplate';
import { normalizeInvoiceData } from '../utils/printUtils';

const InvoiceRenderer = React.forwardRef(({ data, company, title, type }, ref) => {
    // Memoize the normalized data to prevent re-calculations during render
    const normalizedData = useMemo(() =>
        normalizeInvoiceData(data, type, company),
        [data, type, company]);

    if (!normalizedData) return null;

    // Default to classic if no setting found
    const templateType = company?.settings?.invoiceTemplate || 'classic';

    const renderTemplate = () => {
        const props = { data: normalizedData }; // Pass standardized data

        switch (templateType) {
            case 'modern':
                return <ModernTemplate {...props} />;
            case 'thermal':
                return <ThermalTemplate {...props} />;
            case 'detailed':
                return <DetailedTemplate {...props} />;
            case 'classic':
            default:
                return <ClassicTemplate {...props} />;
        }
    };

    return (
        <div ref={ref} className="invoice-print-container">
            {renderTemplate()}
        </div>
    );
});

InvoiceRenderer.displayName = 'InvoiceRenderer';

export default InvoiceRenderer;
