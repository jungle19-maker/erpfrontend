import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import PrivateRoute from './components/PrivateRoute';
import Dashboard from './pages/Dashboard';
import Parties from './pages/Parties';
import Products from './pages/Products';
import Sales from './pages/Sales';
import Settings from './pages/Settings';
import Purchases from './pages/Purchases';
import Expenses from './pages/Expenses';
import Payments from './pages/Payments';
import Quotations from './pages/Quotations';
import DeliveryChallans from './pages/DeliveryChallans';
import PartyLedger from './pages/PartyLedger';
import ITCReport from './pages/ITCReport';
import InventoryOverview from './pages/InventoryOverview';
import ErrorBoundary from './components/ErrorBoundary';
import GlobalLoader from './components/GlobalLoader';

// Placeholder for Reports
const Reports = () => <div className="p-4"><h1 className="text-2xl font-bold mb-4">Reports</h1><p>Business Reports & GST Analytics</p></div>;

function App() {
  const { isLoading } = useSelector((state) => state.auth);

  return (
    <>
      <Toaster position="top-right" reverseOrder={false} />
      {isLoading && <GlobalLoader />}
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<PrivateRoute />}>
            <Route element={<ErrorBoundary><Layout /></ErrorBoundary>}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/parties" element={<Parties />} />
              <Route path="/parties/:id/ledger" element={<PartyLedger />} />
              <Route path="/products" element={<Products />} />
              <Route path="/sales" element={<Sales />} />
              <Route path="/purchases" element={<Purchases />} />
              <Route path="/expenses" element={<Expenses />} />
              <Route path="/payments" element={<Payments />} />
              <Route path="/quotations" element={<Quotations />} />
              <Route path="/delivery-challans" element={<DeliveryChallans />} />
              <Route path="/inventory" element={<InventoryOverview />} />
              <Route path="/reports/itc" element={<ITCReport />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
          </Route>
        </Routes>
      </Router>
    </>
  );
}

export default App;
