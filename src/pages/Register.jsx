import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { register, reset } from '../features/auth/authSlice';
import { User, Lock, Building, MapPin, Loader2 } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        companyName: '',
        gstin: '',
        state: '',
        stateCode: '',
    });

    const { name, email, password, companyName, gstin, state, stateCode } = formData;

    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { user, isLoading, isError, isSuccess, message } = useSelector(
        (state) => state.auth
    );

    useEffect(() => {
        if (isError) {
            alert(message);
        }

        if (isSuccess || user) {
            navigate('/');
        }

        dispatch(reset());
    }, [user, isError, isSuccess, message, navigate, dispatch]);

    const onChange = (e) => {
        setFormData((prevState) => ({
            ...prevState,
            [e.target.name]: e.target.value,
        }));
    };

    const onSubmit = (e) => {
        e.preventDefault();
        const userData = { name, email, password, companyName, gstin, state, stateCode };
        dispatch(register(userData));
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-900 py-12 px-4 sm:px-6 lg:px-8">
            <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-2xl">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-slate-800">Create Account</h1>
                    <p className="text-slate-500 mt-2">Register your company</p>
                </div>

                <form onSubmit={onSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* User Info */}
                        <div className="col-span-2">
                            <h3 className="text-lg font-medium text-slate-900 border-b pb-2 mb-4">User Details</h3>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                            <input type="text" name="name" value={name} onChange={onChange} required className="input-field w-full border border-gray-300 p-2 rounded" placeholder="John Doe" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                            <input type="email" name="email" value={email} onChange={onChange} required className="input-field w-full border border-gray-300 p-2 rounded" placeholder="john@example.com" />
                        </div>
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                            <input type="password" name="password" value={password} onChange={onChange} required className="input-field w-full border border-gray-300 p-2 rounded" placeholder="******" />
                        </div>

                        {/* Company Info */}
                        <div className="col-span-2 mt-4">
                            <h3 className="text-lg font-medium text-slate-900 border-b pb-2 mb-4">Company Details</h3>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Company Name</label>
                            <input type="text" name="companyName" value={companyName} onChange={onChange} required className="input-field w-full border border-gray-300 p-2 rounded" placeholder="Your Company Ltd" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">GSTIN</label>
                            <input type="text" name="gstin" value={gstin} onChange={onChange} required className="input-field w-full border border-gray-300 p-2 rounded" placeholder="27ABCDE1234F1Z5" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">State</label>
                            <input type="text" name="state" value={state} onChange={onChange} required className="input-field w-full border border-gray-300 p-2 rounded" placeholder="Maharashtra" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">State Code</label>
                            <input type="text" name="stateCode" value={stateCode} onChange={onChange} required className="input-field w-full border border-gray-300 p-2 rounded" placeholder="27" />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none transition-colors mt-6"
                        disabled={isLoading}
                    >
                        {isLoading ? <Loader2 className="animate-spin h-5 w-5" /> : 'Register & Setup Company'}
                    </button>
                </form>
                <div className="mt-6 text-center">
                    <p className="text-sm text-slate-600">
                        Already have an account?{' '}
                        <Link to="/login" className="font-medium text-blue-600 hover:text-blue-500">
                            Login here
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
