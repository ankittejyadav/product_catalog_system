import React, { useState, useEffect } from 'react';
import { getInventoryAlerts } from '../../services/api';

export default function AdminLayout({ children, currentPage, onNavigate }) {
  const [alertCount, setAlertCount] = useState(0);

  useEffect(() => {
    getInventoryAlerts().then((alerts) => setAlertCount(alerts.length)).catch(() => {});
  }, [currentPage]);

  const navItems = [
    { key: 'products', label: 'Products' },
    { key: 'inventory', label: 'Inventory' },
    { key: 'alerts', label: `Alerts${alertCount > 0 ? ` (${alertCount})` : ''}` },
  ];

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', minHeight: '100vh', background: '#f5f5f5' }}>
      <header style={{ background: '#1a1a2e', color: 'white', padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 24 }}>
        <h1 style={{ margin: 0, fontSize: 20 }}>Admin Dashboard</h1>
        <nav style={{ display: 'flex', gap: 8 }}>
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => onNavigate(item.key)}
              style={{
                padding: '8px 16px',
                background: currentPage === item.key ? '#e94560' : 'transparent',
                color: 'white',
                border: 'none',
                borderRadius: 4,
                cursor: 'pointer',
                fontSize: 14,
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>
      <main style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}>{children}</main>
    </div>
  );
}
