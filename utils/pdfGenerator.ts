
import { Sale, StoreSettings } from '../types';

export const generateReceiptPDF = (sale: Sale, settings: StoreSettings) => {
  // Use Browser Printing instead of jsPDF to perfectly support Bengali Unicode fonts
  const printWindow = window.open('', '_blank', 'width=800,height=900');
  if (!printWindow) {
    alert('Please allow popups to print the memo.');
    return;
  }

  const itemsHtml = sale.items.map(item => `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">৳${item.sellPrice.toFixed(2)}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">৳${(item.quantity * item.sellPrice).toFixed(2)}</td>
    </tr>
  `).join('');

  const html = `
    <!DOCTYPE html>
    <html lang="bn">
    <head>
      <meta charset="UTF-8">
      <title>Memo - ${sale.id}</title>
      <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;700&display=swap" rel="stylesheet">
      <style>
        * { box-sizing: border-box; }
        body { 
          font-family: 'Hind Siliguri', sans-serif; 
          margin: 0; 
          padding: 20px; 
          color: #1a1a1a;
          line-height: 1.5;
          background: #fff;
        }
        .memo-container { 
          max-width: 800px; 
          margin: 0 auto; 
          padding: 40px;
          border: 1px solid #f0f0f0;
        }
        .header { 
          text-align: center; 
          margin-bottom: 40px; 
          border-bottom: 3px solid #4f46e5; 
          padding-bottom: 20px; 
        }
        .store-name { 
          font-size: 32px; 
          font-weight: 700; 
          color: #4f46e5; 
          margin: 0 0 5px 0; 
        }
        .memo-label { 
          font-size: 18px; 
          color: #666; 
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 2px;
        }
        
        .details-grid { 
          display: grid; 
          grid-template-columns: 1fr 1fr; 
          gap: 40px; 
          margin-bottom: 40px; 
        }
        .detail-group h3 { 
          font-size: 14px; 
          color: #4f46e5; 
          margin: 0 0 10px 0; 
          border-bottom: 1px solid #e5e7eb;
          padding-bottom: 5px;
          text-transform: uppercase;
        }
        .detail-item { margin-bottom: 4px; font-size: 14px; }
        .detail-item strong { color: #374151; }

        table { 
          width: 100%; 
          border-collapse: collapse; 
          margin-bottom: 40px; 
        }
        th { 
          background: #f9fafb; 
          padding: 12px 10px; 
          text-align: left; 
          font-size: 13px; 
          color: #4b5563;
          border-bottom: 2px solid #e5e7eb;
        }
        
        .summary { 
          margin-left: auto; 
          width: 300px; 
        }
        .summary-row { 
          display: flex; 
          justify-content: space-between; 
          padding: 8px 0; 
          font-size: 15px;
          border-bottom: 1px dashed #e5e7eb;
        }
        .summary-row.grand-total { 
          border-top: 2px solid #4f46e5; 
          border-bottom: none;
          margin-top: 10px; 
          padding-top: 15px; 
          font-weight: 700; 
          font-size: 20px; 
          color: #4f46e5;
        }
        
        .footer { 
          text-align: center; 
          margin-top: 60px; 
          padding-top: 20px; 
          border-top: 1px solid #e5e7eb; 
          color: #9ca3af; 
          font-size: 12px; 
        }

        @media print {
          body { padding: 0; }
          .memo-container { border: none; max-width: 100%; padding: 20px; }
          button { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="memo-container">
        <div class="header">
          <h1 class="store-name">${settings.storeName}</h1>
          <div class="memo-label">ক্যাশ মেমো / CASH MEMO</div>
        </div>

        <div class="details-grid">
          <div class="detail-group">
            <h3>ইনভয়েস তথ্য (Invoice Info)</h3>
            <div class="detail-item"><strong>ইনভয়েস নং:</strong> #${sale.id}</div>
            <div class="detail-item"><strong>তারিখ:</strong> ${new Date(sale.date).toLocaleString('bn-BD')}</div>
            <div class="detail-item"><strong>পেমেন্ট:</strong> ${sale.status === 'CASH' ? 'নগদ (Cash)' : 'বাকি (Due)'}</div>
          </div>
          <div class="detail-group">
            <h3>ক্রেতার তথ্য (Customer Info)</h3>
            <div class="detail-item"><strong>নাম:</strong> ${sale.customerName || 'Walking Customer'}</div>
            <div class="detail-item"><strong>ফোন:</strong> ${sale.customerPhone || 'N/A'}</div>
            <div class="detail-item"><strong>ঠিকানা:</strong> ${sale.customerAddress || 'N/A'}</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>পণ্যের নাম (Product)</th>
              <th style="text-align: center;">পরিমাণ (Qty)</th>
              <th style="text-align: right;">মূল্য (Rate)</th>
              <th style="text-align: right;">মোট (Total)</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <div class="summary">
          <div class="summary-row">
            <span>সাবটোটাল (Subtotal):</span>
            <span>৳${sale.totalAmount.toFixed(2)}</span>
          </div>
          <div class="summary-row">
            <span>জমা (Paid):</span>
            <span style="color: #059669; font-weight: 600;">৳${sale.paidAmount.toFixed(2)}</span>
          </div>
          <div class="summary-row">
            <span>বাকি (Due):</span>
            <span style="color: #dc2626; font-weight: 600;">৳${sale.dueAmount.toFixed(2)}</span>
          </div>
          <div class="summary-row grand-total">
            <span>মোট বিল (Grand Total):</span>
            <span>৳${sale.totalAmount.toFixed(2)}</span>
          </div>
        </div>

        <div class="footer">
          <p style="font-size: 14px; color: #4f46e5; font-weight: 600; margin-bottom: 5px;">ধন্যবাদ! আবার আসবেন।</p>
          <p>This is a computer generated invoice.</p>
        </div>
      </div>
      <script>
        window.onload = () => {
          setTimeout(() => {
            window.print();
            // Optional: window.close(); // Close the tab after printing starts
          }, 500);
        };
      </script>
    </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
};
