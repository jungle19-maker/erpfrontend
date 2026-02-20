import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateCompanyProfile } from '../features/company/companySlice';
import Input from './ui/Input';
import Button from './ui/Button';
import toast from 'react-hot-toast';
import { Save, Building2, CreditCard } from 'lucide-react';

const CompanyProfileForm = () => {
    const dispatch = useDispatch();
    const { company, isLoading } = useSelector((state) => state.company);

    const [formData, setFormData] = useState({
        name: '',
        address: '',
        gstin: '',
        email: '',
        phone: '',
        state: '',
        stateCode: '',
        bankName: '',
        accountNumber: '',
        branchName: '',
        ifscCode: '',
    });

    useEffect(() => {
        if (company) {
            setFormData({
                name: company.name || '',
                address: company.address || '',
                gstin: company.gstin || '',
                email: company.email || '',
                phone: company.phone || '',
                state: company.state || '',
                stateCode: company.stateCode || '',
                bankName: company.bankName || '',
                accountNumber: company.accountNumber || '',
                branchName: company.branchName || '',
                ifscCode: company.ifscCode || '',
            });
        }
    }, [company]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await dispatch(updateCompanyProfile(formData)).unwrap();
            toast.success('Company profile updated successfully');
        } catch (error) {
            toast.error(error.message || 'Failed to update company profile');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-8 pb-8 animate-in slide-in-from-bottom-4 duration-500">
            {/* Basic Info */}
            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
                <div className="flex items-center gap-4 mb-8">
                    <div className="bg-primary/10 p-3 rounded-2xl text-primary">
                        <Building2 size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">Company Details</h2>
                        <p className="text-sm text-slate-500">Update your primary business information</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                        <Input
                            label="Business Name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="md:col-span-2">
                        <Input
                            label="Registered Address"
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <Input
                        label="Email Address"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                    />
                    <Input
                        label="Phone Number"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                    />
                    <Input
                        label="GSTIN"
                        name="gstin"
                        value={formData.gstin}
                        onChange={handleChange}
                        className="uppercase"
                        maxLength={15}
                    />
                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="State"
                            name="state"
                            value={formData.state}
                            onChange={handleChange}
                            required
                        />
                        <Input
                            label="State Code"
                            name="stateCode"
                            value={formData.stateCode}
                            onChange={handleChange}
                            required
                        />
                    </div>
                </div>
            </div>

            {/* Bank Info */}
            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
                <div className="flex items-center gap-4 mb-8">
                    <div className="bg-emerald-50 p-3 rounded-2xl text-emerald-600">
                        <CreditCard size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">Bank Details</h2>
                        <p className="text-sm text-slate-500">This will appear on your printed invoices</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input
                        label="Bank Name"
                        name="bankName"
                        value={formData.bankName}
                        onChange={handleChange}
                    />
                    <Input
                        label="Account Number"
                        name="accountNumber"
                        value={formData.accountNumber}
                        onChange={handleChange}
                    />
                    <Input
                        label="Branch Name"
                        name="branchName"
                        value={formData.branchName}
                        onChange={handleChange}
                    />
                    <Input
                        label="IFSC Code"
                        name="ifscCode"
                        value={formData.ifscCode}
                        onChange={handleChange}
                        className="uppercase"
                    />
                </div>
            </div>

            <div className="flex justify-end pt-4">
                <Button
                    type="submit"
                    variant="primary"
                    isLoading={isLoading}
                    className="w-full md:w-auto px-8 py-3"
                    leftIcon={<Save size={18} />}
                >
                    Save Profile Changes
                </Button>
            </div>
        </form>
    );
};

export default CompanyProfileForm;
