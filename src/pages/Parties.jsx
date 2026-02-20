import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { getParties, createParty, deleteParty, reset } from '../features/parties/partySlice';
import { Loader2, Plus, Trash2, Search, FileText, ArrowRight } from 'lucide-react';

import PageHeader from '../components/layout/PageHeader';
import { TableContainer, Table, TableHead, TableRow, TableHeader, TableBody, TableCell, EmptyState } from '../components/ui/Table';
import { TableSkeleton } from '../components/SkeletonLoaders';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import ConfirmDialog from '../components/ui/ConfirmDialog';

const Parties = () => {
    const dispatch = useDispatch();
    const { parties, isLoading, isError, message } = useSelector((state) => state.party);

    const [showModal, setShowModal] = useState(false);
    const [deleteId, setDeleteId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        type: 'customer',
        gstin: '',
        state: '',
        stateCode: '',
        phone: '',
        email: '',
    });

    const { name, type, gstin, state, stateCode, phone, email } = formData;

    useEffect(() => {
        if (isError) {
            console.error(message);
        }
        dispatch(getParties());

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
        dispatch(createParty(formData));
        setShowModal(false);
        setFormData({
            name: '',
            type: 'customer',
            gstin: '',
            state: '',
            stateCode: '',
            phone: '',
            email: '',
        });
    };

    const handleDeleteClick = (id) => {
        setDeleteId(id);
    };

    const confirmDelete = () => {
        if (deleteId) {
            dispatch(deleteParty(deleteId));
            setDeleteId(null);
        }
    };

    const filteredParties = parties?.filter(party =>
        party.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        party.gstin?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <PageHeader
                title="Parties & Contacts"
                subtitle="Manage your customers and vendors, view their ledgers, and add new contacts."
                action={
                    <Button onClick={() => setShowModal(true)} leftIcon={<Plus size={18} />}>
                        Add Party
                    </Button>
                }
            />

            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-2">
                <div className="w-full sm:w-80">
                    <Input
                        placeholder="Search by name or GSTIN..."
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
                ) : filteredParties && filteredParties.length > 0 ? (
                    <TableContainer className="border-none shadow-none rounded-none">
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableHeader>Name</TableHeader>
                                    <TableHeader>Type</TableHeader>
                                    <TableHeader>GSTIN</TableHeader>
                                    <TableHeader>State</TableHeader>
                                    <TableHeader align="right">Actions</TableHeader>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredParties.map((party) => (
                                    <TableRow key={party._id}>
                                        <TableCell>
                                            <div className="font-semibold text-slate-800">{party.name}</div>
                                            {(party.email || party.phone) && (
                                                <div className="text-xs text-slate-500 mt-1">
                                                    {[party.email, party.phone].filter(Boolean).join(' • ')}
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={party.type === 'customer' ? 'primary' : 'warning'} className="capitalize">
                                                {party.type}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            {party.gstin ? (
                                                <span className="font-mono text-sm text-slate-600">{party.gstin}</span>
                                            ) : (
                                                <span className="text-sm text-slate-400 italic">Unregistered</span>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-slate-600">
                                            {party.state} {party.stateCode ? `(${party.stateCode})` : ''}
                                        </TableCell>
                                        <TableCell align="right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link
                                                    to={`/parties/${party._id}/ledger`}
                                                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors group relative"
                                                    title="View Ledger"
                                                >
                                                    <FileText size={18} />
                                                </Link>
                                                <button
                                                    onClick={() => handleDeleteClick(party._id)}
                                                    className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors group relative"
                                                    title="Delete Party"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                ) : (
                    <TableContainer className="border-none shadow-none rounded-none">
                        <EmptyState
                            title={searchTerm ? "No matching parties" : "No parties found"}
                            description={searchTerm ? "Try adjusting your search query." : "Add your first customer or vendor to start managing transactions."}
                            icon={Search}
                            actionLabel={searchTerm ? "Clear Search" : "Add Party"}
                            onAction={() => searchTerm ? setSearchTerm('') : setShowModal(true)}
                        />
                    </TableContainer>
                )}
            </div>

            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title="Add New Party"
                description="Enter the details of your new customer or vendor."
            >
                <form id="party-form" onSubmit={onSubmit} className="space-y-4 pt-4">
                    <Input
                        label="Party Name"
                        name="name"
                        value={name}
                        onChange={onChange}
                        required
                        placeholder="e.g. Acme Corp"
                    />

                    <div className="space-y-1">
                        <label className="block text-sm font-medium text-slate-700">Party Type</label>
                        <select
                            name="type"
                            value={type}
                            onChange={onChange}
                            className="block w-full rounded-lg border-0 py-2 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 pl-3"
                        >
                            <option value="customer">Customer</option>
                            <option value="vendor">Vendor</option>
                        </select>
                    </div>

                    <Input
                        label="GSTIN (Optional)"
                        name="gstin"
                        value={gstin}
                        onChange={onChange}
                        placeholder="22AAAAA0000A1Z5"
                    />

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="State"
                            name="state"
                            value={state}
                            onChange={onChange}
                            required
                            placeholder="e.g. Maharashtra"
                        />
                        <Input
                            label="State Code"
                            name="stateCode"
                            value={stateCode}
                            onChange={onChange}
                            required
                            placeholder="e.g. 27"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="Email (Optional)"
                            name="email"
                            type="email"
                            value={email}
                            onChange={onChange}
                            placeholder="hello@example.com"
                        />
                        <Input
                            label="Phone (Optional)"
                            name="phone"
                            value={phone}
                            onChange={onChange}
                            placeholder="+91 9876543210"
                        />
                    </div>

                    <div className="pt-4 flex justify-end gap-3 mt-6 border-t border-slate-100 pt-5">
                        <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="primary">
                            Save Party
                        </Button>
                    </div>
                </form>
            </Modal>

            <ConfirmDialog
                isOpen={!!deleteId}
                onClose={() => setDeleteId(null)}
                onConfirm={confirmDelete}
                title="Delete Party"
                description="Are you sure you want to delete this party? All associated records may be affected. This action cannot be undone."
                confirmText="Delete"
            />
        </div>
    );
};

export default Parties;
