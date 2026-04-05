import React, { useState, useEffect } from 'react';
import { getInventoryAlerts } from '../../services/api';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    getInventoryAlerts().then(setAlerts).catch(() => {});
  }, []);

  const alertStyle = (type) => ({
    padding: '2px 8px', borderRadius: 12, fontSize: 12, fontWeight: 'bold',
    background: type === 'OUT_OF_STOCK' ? '#f8d7da' : '#fff3cd',
    color: type === 'OUT_OF_STOCK' ? '#721c24' : '#856404',
  });

  return (
    <div>
      <h2>Low Stock Alerts</h2>
      {alerts.length === 0 ? (
        <div style={{ background: 'white', padding: 24, borderRadius: 8, textAlign: 'center', color: '#999', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          No alerts - all products are well stocked.
        </div>
      ) : (
        <table style={tableStyle}>
          <thead>
            <tr style={{ background: '#f8f9fa', textAlign: 'left' }}>
              <th style={th}>Product</th>
              <th style={th}>Current Quantity</th>
              <th style={th}>Threshold</th>
              <th style={th}>Alert Type</th>
              <th style={th}>Since</th>
            </tr>
          </thead>
          <tbody>
            {alerts.map((a) => (
              <tr key={a.productId} style={{ borderTop: '1px solid #eee' }}>
                <td style={td}>{a.productName}</td>
                <td style={{ ...td, fontWeight: 'bold', color: a.quantity === 0 ? '#dc3545' : '#ffc107' }}>{a.quantity}</td>
                <td style={td}>{a.lowStockThreshold}</td>
                <td style={td}><span style={alertStyle(a.alertType)}>{a.alertType.replace('_', ' ')}</span></td>
                <td style={td}>{new Date(a.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

const tableStyle = { width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: 8, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' };
const th = { padding: '12px 16px', fontSize: 13, fontWeight: 600 };
const td = { padding: '10px 16px', fontSize: 14 };
