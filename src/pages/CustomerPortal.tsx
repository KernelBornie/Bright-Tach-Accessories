import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Order } from '../types';
import { Link } from 'react-router-dom';

export default function CustomerPortal() {
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [videoAds, setVideoAds] = useState<any[]>([]);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    fetch('/api/my-orders', {
      headers: { Authorization: `Bearer ${localStorage.getItem('bright_tach_token')}` }
    })
      .then(res => res.json())
      .then(setOrders)
      .catch(console.error);

    fetch('/api/video-ads')
      .then(res => res.json())
      .then(setVideoAds)
      .catch(console.error);
  }, []);

  const sendChat = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const msg = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', content: msg }]);
    setChatLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ history: chatMessages, userMessage: msg })
      });
      const data = await res.json();
      setChatMessages(prev => [...prev, { role: 'model', content: data.text }]);
    } catch (err) {
      console.error(err);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4">
      <div className="max-w-4xl mx-auto">
        <header className="flex justify-between items-center mb-6 bg-white p-4 rounded shadow">
          <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name}</h1>
          <div className="space-x-4">
            <Link to="/" className="text-orange-500 hover:underline">Shop</Link>
            {/* 👇 NEW: Show Admin link if user is admin */}
            {user?.role === 'Admin' && (
              <Link to="/admin" className="text-orange-600 font-bold hover:underline">Admin Dashboard</Link>
            )}
            <button onClick={logout} className="text-red-500 hover:underline">Logout</button>
          </div>
        </header>

        {/* Video Ads */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-slate-800 mb-4">Latest Promos</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {videoAds.map(ad => (
              <div key={ad.id} className="bg-white rounded shadow overflow-hidden">
                <video src={ad.url} controls className="w-full" />
                <div className="p-2">
                  <h3 className="font-semibold">{ad.title}</h3>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Orders */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-slate-800 mb-4">Your Orders</h2>
          {orders.length === 0 ? (
            <p className="text-slate-500">No orders yet.</p>
          ) : (
            <div className="space-y-4">
              {orders.map(order => (
                <div key={order.id} className="bg-white p-4 rounded shadow flex justify-between items-center">
                  <div>
                    <p className="font-bold">{order.id}</p>
                    <p className="text-sm text-slate-600">{order.product} x{order.quantity}</p>
                    <p className="text-sm font-mono">K{order.totalAmount.toFixed(2)}</p>
                  </div>
                  <div>
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      order.status === 'Pending' ? 'bg-amber-100 text-amber-800' :
                      order.status === 'Processing' ? 'bg-blue-100 text-blue-800' :
                      order.status === 'Shipped' ? 'bg-orange-100 text-orange-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* AI Chat */}
        <section className="bg-white p-4 rounded shadow">
          <h2 className="text-xl font-bold text-slate-800 mb-4">Bright AI Assistant</h2>
          <div className="h-64 overflow-y-auto border p-2 rounded mb-2 bg-slate-50">
            {chatMessages.map((msg, i) => (
              <div key={i} className={`mb-2 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                <span className={`inline-block p-2 rounded ${msg.role === 'user' ? 'bg-orange-500 text-white' : 'bg-slate-200 text-slate-800'}`}>
                  {msg.content}
                </span>
              </div>
            ))}
            {chatLoading && <div className="text-slate-400">Thinking...</div>}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendChat()}
              placeholder="Ask about products, prices, or anything..."
              className="flex-1 border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <button
              onClick={sendChat}
              disabled={!chatInput.trim() || chatLoading}
              className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 disabled:opacity-50"
            >
              Send
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}