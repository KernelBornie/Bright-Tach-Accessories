import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Dashboard from '../components/Dashboard';
import { useAuth } from '../contexts/AuthContext';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [orders, setOrders] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [customizer, setCustomizer] = useState({});
  const [dispatches, setDispatches] = useState([]);
  const [logs, setLogs] = useState([]);

  const token = localStorage.getItem('bright_tach_token');

  const fetchState = async () => {
    setLoading(true);
    setError(null);
    try {
      const [ordersRes, inventoryRes, customizerRes, dispatchesRes, logsRes] = await Promise.all([
        fetch('/api/orders', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/inventory'),
        fetch('/api/customizer'),
        fetch('/api/dispatches', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/logs', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (!ordersRes.ok) throw new Error('Failed to fetch orders');
      if (!inventoryRes.ok) throw new Error('Failed to fetch inventory');
      if (!customizerRes.ok) throw new Error('Failed to fetch customizer');
      if (!dispatchesRes.ok) throw new Error('Failed to fetch dispatches');
      if (!logsRes.ok) throw new Error('Failed to fetch logs');

      setOrders(await ordersRes.json());
      setInventory(await inventoryRes.json());
      setCustomizer(await customizerRes.json());
      setDispatches(await dispatchesRes.json());
      setLogs(await logsRes.json());
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to load admin data. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchState();
  }, []);

  const handleUpdateStatus = async (orderId: string, status: string) => {
    try {
      await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      await fetchState();
    } catch (err) {
      console.error('Failed to update order status:', err);
    }
  };

  const handleClearLogs = async () => {
    try {
      await fetch('/api/logs/clear', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      await fetchState();
    } catch (err) {
      console.error('Failed to clear logs:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-white text-sm">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 max-w-md text-center">
          <p className="text-red-600 font-semibold mb-2">⚠️ Error loading admin data</p>
          <p className="text-red-500 text-sm">{error}</p>
          <button
            onClick={fetchState}
            className="mt-4 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-slate-900 text-white p-4 flex flex-wrap justify-between items-center gap-3">
        <h1 className="text-xl font-bold">Admin Dashboard</h1>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={fetchState}
            className="px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded text-sm transition"
            title="Refresh data"
          >
            🔄 Refresh
          </button>
          <button
            onClick={() => navigate('/customer')}
            className="px-3 py-1 bg-orange-500 hover:bg-orange-600 rounded text-sm transition"
          >
            Switch to Customer View
          </button>
          <button
            onClick={logout}
            className="px-3 py-1 bg-red-500 hover:bg-red-600 rounded text-sm transition"
          >
            Logout
          </button>
        </div>
      </div>

      {/* The full admin command suite – all settings, product manager, dispatch, etc. */}
      <Dashboard
        orders={orders}
        inventory={inventory}
        customizer={customizer}
        dispatches={dispatches}
        onRefreshCustomizer={fetchState}
        onRefreshInventory={fetchState}
        onUpdateStatus={handleUpdateStatus}
        logs={logs}
        onClearLogs={handleClearLogs}
      />
    </div>
  );
}