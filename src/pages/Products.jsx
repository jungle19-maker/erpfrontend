import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getProducts, createProduct, deleteProduct, getHSNs, reset } from '../features/products/productSlice';
import { Loader2, Plus, Trash2, Search, Package } from 'lucide-react';

import PageHeader from '../components/layout/PageHeader';
import { TableContainer, Table, TableHead, TableRow, TableHeader, TableBody, TableCell, EmptyState } from '../components/ui/Table';
import { TableSkeleton } from '../components/SkeletonLoaders';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import ConfirmDialog from '../components/ui/ConfirmDialog';

const Products = () => {
    const dispatch = useDispatch();
    const { products, hsns, isLoading, isError, message } = useSelector((state) => state.product);

    const [showModal, setShowModal] = useState(false);
    const [deleteId, setDeleteId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        type: 'finished_goods',
        hsnCode: '',
        unit: 'PCS',
        purchasePrice: 0,
        salePrice: 0,
        taxRate: 18,
        openingStock: 0,
        minStockLevel: 0,
    });

    const { name, type, hsnCode, unit, purchasePrice, salePrice, taxRate, openingStock, minStockLevel } = formData;

    useEffect(() => {
        if (isError) {
            console.error(message);
        }

        dispatch(getProducts());
        dispatch(getHSNs());

        return () => {
            dispatch(reset());
        };
    }, [isError, message, dispatch]);

    const onChange = (e) => {
        setFormData((prevState) => ({
            ...prevState,
            [e.target.name]: e.target.value,
        }));
    };

    const onSubmit = (e) => {
        e.preventDefault();
        dispatch(createProduct(formData));
        setShowModal(false);
        setFormData({
            name: '',
            type: 'finished_goods',
            hsnCode: '',
            unit: 'PCS',
            purchasePrice: 0,
            salePrice: 0,
            taxRate: 18,
            openingStock: 0,
            minStockLevel: 0,
        });
    };

    const handleDeleteClick = (id) => {
        setDeleteId(id);
    };

    const confirmDelete = () => {
        if (deleteId) {
            dispatch(deleteProduct(deleteId));
            setDeleteId(null);
        }
    };

    const filteredProducts = products?.filter(product =>
        product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.hsnCode?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <PageHeader
                title="Products & Inventory"
                subtitle="Manage your items, set pricing, and monitor stock levels."
                action={
                    <Button onClick={() => setShowModal(true)} leftIcon={<Plus size={18} />}>
                        Add Product
                    </Button>
                }
            />

            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-2">
                <div className="w-full sm:w-80">
                    <Input
                        placeholder="Search by name or HSN..."
                        leftIcon={<Search size={18} />}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                {isLoading ? (
                    <div className="p-6">
                        <TableSkeleton rows={5} columns={5} />
                    </div>
                ) : filteredProducts && filteredProducts.length > 0 ? (
                    <TableContainer className="border-none shadow-none rounded-none">
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableHeader>Name</TableHeader>
                                    <TableHeader>HSN / Tax</TableHeader>
                                    <TableHeader align="right">Price (In/Out)</TableHeader>
                                    <TableHeader align="right">Stock</TableHeader>
                                    <TableHeader align="right">Actions</TableHeader>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredProducts.map((product) => (
                                    <TableRow key={product._id}>
                                        <TableCell>
                                            <div className="font-semibold text-slate-800">{product.name}</div>
                                            <div className="text-xs text-slate-500 capitalize mt-1">
                                                {product.type.replace('_', ' ')}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono text-sm text-slate-700">{product.hsnCode}</span>
                                                <Badge variant="default" size="sm">{product.taxRate}%</Badge>
                                            </div>
                                        </TableCell>
                                        <TableCell align="right" className="tabular-nums font-medium text-slate-700">
                                            <span className="text-slate-500 font-normal">₹{product.purchasePrice}</span>
                                            <span className="mx-1 text-slate-300">/</span>
                                            <span className="text-indigo-600">₹{product.salePrice}</span>
                                        </TableCell>
                                        <TableCell align="right">
                                            <Badge
                                                variant={product.currentStock <= product.minStockLevel ? 'danger' : 'success'}
                                                className="tabular-nums"
                                            >
                                                {product.currentStock} {product.unit}
                                            </Badge>
                                        </TableCell>
                                        <TableCell align="right">
                                            <button
                                                onClick={() => handleDeleteClick(product._id)}
                                                className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors group relative"
                                                title="Delete Product"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                ) : (
                    <TableContainer className="border-none shadow-none rounded-none">
                        <EmptyState
                            title={searchTerm ? "No matching products" : "No products found"}
                            description={searchTerm ? "Try adjusting your search query." : "Add your first product to start managing inventory and sales."}
                            icon={Package}
                            actionLabel={searchTerm ? "Clear Search" : "Add Product"}
                            onAction={() => searchTerm ? setSearchTerm('') : setShowModal(true)}
                        />
                    </TableContainer>
                )}
            </div>

            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title="Add New Product"
                description="Enter item details for inventory and invoicing."
                maxWidth="max-w-2xl"
            >
                <form id="product-form" onSubmit={onSubmit} className="space-y-4 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                            <Input
                                label="Product Name"
                                name="name"
                                value={name}
                                onChange={onChange}
                                required
                                placeholder="e.g. Premium Widget"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="block text-sm font-medium text-slate-700">Type</label>
                            <select
                                name="type"
                                value={type}
                                onChange={onChange}
                                className="block w-full rounded-lg border-0 py-2 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 pl-3"
                            >
                                <option value="finished_goods">Finished Goods</option>
                                <option value="raw_material">Raw Material</option>
                                <option value="semi_finished">Semi Finished</option>
                            </select>
                        </div>

                        <div className="space-y-1">
                            <label className="block text-sm font-medium text-slate-700">Unit</label>
                            <select
                                name="unit"
                                value={unit}
                                onChange={onChange}
                                className="block w-full rounded-lg border-0 py-2 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 pl-3"
                            >
                                <option value="PCS">PCS</option>
                                <option value="KG">KG</option>
                                <option value="MTR">MTR</option>
                                <option value="BOX">BOX</option>
                            </select>
                        </div>

                        <Input
                            label="HSN Code"
                            name="hsnCode"
                            value={hsnCode}
                            onChange={onChange}
                            placeholder="e.g. 8471"
                        />

                        <Input
                            label="Tax Rate (%)"
                            name="taxRate"
                            type="number"
                            value={taxRate}
                            onChange={onChange}
                            required
                        />

                        <Input
                            label="Purchase Price (₹)"
                            name="purchasePrice"
                            type="number"
                            value={purchasePrice}
                            onChange={onChange}
                        />

                        <Input
                            label="Sale Price (₹)"
                            name="salePrice"
                            type="number"
                            value={salePrice}
                            onChange={onChange}
                        />

                        <Input
                            label="Opening Stock"
                            name="openingStock"
                            type="number"
                            value={openingStock}
                            onChange={onChange}
                        />

                        <Input
                            label="Min Stock Level"
                            name="minStockLevel"
                            type="number"
                            value={minStockLevel}
                            onChange={onChange}
                        />
                    </div>

                    <div className="pt-4 flex justify-end gap-3 mt-6 border-t border-slate-100 pt-5">
                        <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="primary">
                            Save Product
                        </Button>
                    </div>
                </form>
            </Modal>

            <ConfirmDialog
                isOpen={!!deleteId}
                onClose={() => setDeleteId(null)}
                onConfirm={confirmDelete}
                title="Delete Product"
                description="Are you sure you want to delete this product? Transactions containing this product will retain its historical data, but it will be removed from your catalog. This action cannot be undone."
                confirmText="Delete"
            />
        </div>
    );
};

export default Products;
