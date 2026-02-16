import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getProducts, createProduct, deleteProduct, getHSNs, reset } from '../features/products/productSlice';
import { Loader2, Plus, Trash2 } from 'lucide-react';

const Products = () => {
    const dispatch = useDispatch();
    const { products, hsns, isLoading, isError, message } = useSelector((state) => state.product);

    const [showModal, setShowModal] = useState(false);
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
            alert(message);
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

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-slate-800">Products</h1>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700 transition"
                >
                    <Plus size={20} className="mr-2" /> Add Product
                </button>
            </div>

            {/* List */}
            <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
                {isLoading ? (
                    <div className="p-8 flex justify-center"><Loader2 className="animate-spin" /></div>
                ) : (
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">HSN / Tax</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price (In/Out)</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {products.length > 0 ? products.map((product) => (
                                <tr key={product._id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {product.name}
                                        <span className="block text-xs text-gray-500 capitalize">{product.type.replace('_', ' ')}</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {product.hsnCode} <span className="text-xs">({product.taxRate}%)</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        ₹{product.purchasePrice} / ₹{product.salePrice}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${product.currentStock <= product.minStockLevel ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                                            }`}>
                                            {product.currentStock} {product.unit}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button onClick={() => dispatch(deleteProduct(product._id))} className="text-red-600 hover:text-red-900">
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="5" className="px-6 py-4 text-center text-gray-500">No products found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-2xl">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-semibold text-slate-800">Add New Product</h3>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">×</button>
                        </div>
                        <form onSubmit={onSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <label className="block text-sm font-medium text-gray-700">Product Name</label>
                                    <input type="text" name="name" value={name} onChange={onChange} required className="mt-1 block w-full input-field border border-gray-300 rounded p-2" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Type</label>
                                    <select name="type" value={type} onChange={onChange} className="mt-1 block w-full input-field border border-gray-300 rounded p-2">
                                        <option value="finished_goods">Finished Goods</option>
                                        <option value="raw_material">Raw Material</option>
                                        <option value="semi_finished">Semi Finished</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Unit</label>
                                    <select name="unit" value={unit} onChange={onChange} className="mt-1 block w-full input-field border border-gray-300 rounded p-2">
                                        <option value="PCS">PCS</option>
                                        <option value="KG">KG</option>
                                        <option value="MTR">MTR</option>
                                        <option value="BOX">BOX</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">HSN Code</label>
                                    <input type="text" name="hsnCode" value={hsnCode} onChange={onChange} className="mt-1 block w-full input-field border border-gray-300 rounded p-2" placeholder="Start typing..." />
                                    {/* Optional: HSN Suggestions from hsns state */}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Tax Rate (%)</label>
                                    <input type="number" name="taxRate" value={taxRate} onChange={onChange} required className="mt-1 block w-full input-field border border-gray-300 rounded p-2" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Purchase Price</label>
                                    <input type="number" name="purchasePrice" value={purchasePrice} onChange={onChange} className="mt-1 block w-full input-field border border-gray-300 rounded p-2" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Sale Price</label>
                                    <input type="number" name="salePrice" value={salePrice} onChange={onChange} className="mt-1 block w-full input-field border border-gray-300 rounded p-2" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Opening Stock</label>
                                    <input type="number" name="openingStock" value={openingStock} onChange={onChange} className="mt-1 block w-full input-field border border-gray-300 rounded p-2" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Min Stock Level</label>
                                    <input type="number" name="minStockLevel" value={minStockLevel} onChange={onChange} className="mt-1 block w-full input-field border border-gray-300 rounded p-2" />
                                </div>
                            </div>

                            <button type="submit" className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none mt-4">
                                Save Product
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Products;
