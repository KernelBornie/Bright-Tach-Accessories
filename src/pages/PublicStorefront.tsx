import React from 'react';
import { Link } from 'react-router-dom';
import Storefront from '../components/Storefront';
import { useAuth } from '../contexts/AuthContext';

export default function PublicStorefront() {
  const { user } = useAuth();

  // We still need the same props as the original Storefront.
  // Since we don't have the state here, we'll fetch data inside Storefront itself.
  // But Storefront expects props from App. We'll need to adjust.
  // For simplicity, we'll replicate the data fetching logic from the old App.
  // Alternatively, we can keep the old App's logic and just render Storefront conditionally.
  // But to keep things clean, we'll create a new component that fetches the data and passes it.

  // Actually, to avoid duplicating code, we can make Storefront self-contained.
  // But the current Storefront relies on props from App. We'll refactor slightly:
  // We'll create a new component that fetches data and renders Storefront.
  // However, the user already has Storefront with props, so we can just pass the props from this page.

  // For a quick fix, we'll duplicate the fetch logic here (or we can move it to a custom hook).
  // I'll create a simple version that fetches inventory and orders and passes them.

  // But given the user already has a working App with data fetching, we might want to keep that.
  // Instead, we can have the PublicStorefront render the existing Storefront with fetched data.
  // I'll provide a minimal implementation that uses the same fetchState pattern from the original App.

  // For brevity, I'll assume we have a custom hook useStoreData that returns all needed data.
  // But to keep it simple, we'll just copy the fetch logic from App.tsx.

  const [orders, setOrders] = React.useState([]);
  const [inventory, setInventory] = React.useState([]);
  const [customizer, setCustomizer] = React.useState({});
  const [dispatches, setDispatches] = React.useState([]);

  const fetchData = async () => {
    try {
      const [ordersRes, inventoryRes, customizerRes, dispatchesRes] = await Promise.all([
        fetch('/api/orders'),
        fetch('/api/inventory'),
        fetch('/api/customizer'),
        fetch('/api/dispatches')
      ]);
      if (ordersRes.ok) setOrders(await ordersRes.json());
      if (inventoryRes.ok) setInventory(await inventoryRes.json());
      if (customizerRes.ok) setCustomizer(await customizerRes.json());
      if (dispatchesRes.ok) setDispatches(await dispatchesRes.json());
    } catch (err) {
      console.error(err);
    }
  };

  React.useEffect(() => {
    fetchData();
  }, []);

  return (
    <div>
      <header className="bg-slate-900 text-white p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">Bright Tach & Accessories</h1>
        <div className="space-x-4">
          {user ? (
            <Link to="/customer" className="text-orange-400 hover:underline">My Account</Link>
          ) : (
            <>
              <Link to="/login" className="hover:underline">Login</Link>
              <Link to="/register" className="hover:underline">Register</Link>
            </>
          )}
        </div>
      </header>
      <Storefront
        orders={orders}
        inventory={inventory}
        customizer={customizer}
        dispatches={dispatches}
        onRefreshInventory={fetchData}
        onOrderPlaced={() => {}}
        activeTab="storefront"
        setActiveTab={() => {}}
      />
    </div>
  );
}