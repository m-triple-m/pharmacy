const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const { PHARMACY_PRODUCTS } = require('../js/products-data.js');

async function generateExactFourPagePDF() {
  const outputPath = path.join(__dirname, '../docs/Pankaj_Medicals_Medicine_Rate_List.pdf');
  const qrImagePath = path.join(__dirname, '../images/qr-code-rate-list.png');
  const logoPath = path.join(__dirname, '../images/logo.jpg');

  // Regenerate high-resolution QR code
  const targetUrl = 'https://pankajmedical.in/docs/Pankaj_Medicals_Medicine_Rate_List.pdf';
  await QRCode.toFile(qrImagePath, targetUrl, {
    width: 600,
    margin: 2,
    color: { dark: '#004289', light: '#ffffff' },
    errorCorrectionLevel: 'H'
  });

  const margin = 20;
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const usableWidth = pageWidth - (margin * 2); // 555.28 pt

  const doc = new PDFDocument({
    size: 'A4',
    margin: margin,
    bufferPages: true,
    autoFirstPage: true,
    info: {
      Title: 'Pankaj Medicals - Official Medicine Rate List (4 Pages)',
      Author: 'Dr. Pankaj Srivastava - Pankaj Medicals',
      Subject: 'Official 120-Medicine Rate List with NET Rate & MRP',
      Keywords: 'Pankaj Medicals, Medicine Rate List, NET Rate, MRP, Lucknow'
    }
  });

  const writeStream = fs.createWriteStream(outputPath);
  doc.pipe(writeStream);

  // Colors
  const NAVY = '#004289';
  const EMERALD = '#008733';
  const DARK_SLATE = '#1e293b';
  const LIGHT_SLATE = '#64748b';
  const ROW_BG_ALT = '#f8fafc';
  const BORDER_COLOR = '#e2e8f0';

  // Table Column Coordinates
  const col = {
    sno: { x: margin, w: 34 },
    name: { x: margin + 34, w: 225 },
    cat: { x: margin + 259, w: 130 },
    net: { x: margin + 389, w: 80 },
    mrp: { x: margin + 469, w: 86 }
  };

  function drawTableHeader(y) {
    doc.rect(margin, y, usableWidth, 16).fill(NAVY);
    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(7.5);
    
    doc.text('S.No', col.sno.x, y + 4.5, { width: col.sno.w, align: 'center', lineBreak: false });
    doc.text('Medicine Name & Form', col.name.x + 4, y + 4.5, { width: col.name.w - 8, align: 'left', lineBreak: false });
    doc.text('Category / Primary Use', col.cat.x + 4, y + 4.5, { width: col.cat.w - 8, align: 'left', lineBreak: false });
    doc.text('NET Rate', col.net.x, y + 4.5, { width: col.net.w - 6, align: 'right', lineBreak: false });
    doc.text('MRP (Rs.)', col.mrp.x, y + 4.5, { width: col.mrp.w - 6, align: 'right', lineBreak: false });

    return y + 16;
  }

  function drawFirstPageHeader() {
    let y = margin;

    // Top Brand Color Bar
    doc.rect(margin, y, usableWidth, 4).fill(NAVY);
    y += 8;

    // Logo
    if (fs.existsSync(logoPath)) {
      try {
        doc.image(logoPath, margin, y, { width: 110, fit: [110, 52] });
      } catch (e) {}
    }

    const titleX = margin + 120;
    doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(19).text('PANKAJ MEDICALS', titleX, y, { lineBreak: false });
    doc.fillColor(EMERALD).font('Helvetica-Bold').fontSize(9.5).text('In Association with PANKAJ ENT HOSPITAL', titleX, y + 21, { lineBreak: false });
    doc.fillColor(LIGHT_SLATE).font('Helvetica').fontSize(8).text('Physical Direct-Sale Allopathic Pharmacy · Open 24 Hours · 7 Days a Week', titleX, y + 33, { lineBreak: false });

    // QR Code
    if (fs.existsSync(qrImagePath)) {
      try {
        const qrSize = 52;
        const qrX = margin + usableWidth - qrSize;
        doc.image(qrImagePath, qrX, y, { width: qrSize, height: qrSize });
        doc.fillColor(LIGHT_SLATE).font('Helvetica').fontSize(5.5).text('Scan for PDF', qrX - 4, y + qrSize + 2, { width: qrSize + 8, align: 'center', lineBreak: false });
      } catch (e) {}
    }

    y += 62;

    // Store & Statutory Info Box
    doc.roundedRect(margin, y, usableWidth, 48, 4).fillAndStroke('#f1f5f9', '#cbd5e1');

    doc.fillColor(DARK_SLATE).font('Helvetica-Bold').fontSize(8);
    doc.text('Owner: Dr. Pankaj Srivastava', margin + 8, y + 5, { lineBreak: false });
    doc.font('Helvetica').fontSize(7.5);
    doc.text('Pharmacists: Mr. Rajjan Lal (D. Pharma · Reg. 114868) · Mr. Vishesh Tripathi (B. Pharma · Reg. 98210)', margin + 8, y + 16, { lineBreak: false });
    doc.text('Address: 56-C, Seth Ghannumal Road, Singar Nagar, Alambagh, Lucknow – 226005, UP', margin + 8, y + 26, { lineBreak: false });
    doc.text('Phone: 0522-4010637 · Helpline: +91 86048 32357 (Ext: 205, 219) · WhatsApp: +91 86048 32357', margin + 8, y + 36, { lineBreak: false });

    const licX = margin + usableWidth - 195;
    doc.font('Helvetica-Bold').fontSize(7.5).fillColor(NAVY);
    doc.text('GST No: 09AHYPS0236R1Z8', licX, y + 5, { width: 187, align: 'right', lineBreak: false });
    doc.fillColor(DARK_SLATE).font('Helvetica').fontSize(7.5);
    doc.text('D.L. 1: UP322000004253 · D.L. 2: UP322100004248', licX, y + 16, { width: 187, align: 'right', lineBreak: false });
    doc.fillColor(EMERALD).font('Helvetica-Bold').fontSize(7.5);
    doc.text('PHYSICAL DIRECT SALE ONLY (NO ONLINE DELIVERY)', licX, y + 28, { width: 187, align: 'right', lineBreak: false });

    y += 54;

    // Title banner
    doc.rect(margin, y, usableWidth, 18).fill('#e0f2fe');
    doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(9.5).text('OFFICIAL MEDICINE RATE LIST (NET RATE vs MRP)', margin, y + 4.5, { width: usableWidth, align: 'center', lineBreak: false });

    y += 22;
    return drawTableHeader(y);
  }

  function drawPageSubHeader(pageNum) {
    let y = margin;
    doc.rect(margin, y, usableWidth, 2).fill(NAVY);
    y += 5;
    doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(8.5).text('PANKAJ MEDICALS · IN ASSOCIATION WITH PANKAJ ENT HOSPITAL', margin, y, { lineBreak: false });
    doc.fillColor(LIGHT_SLATE).font('Helvetica').fontSize(7.5).text('Singar Nagar, Lucknow · Ph: 0522-4010637 · GST: 09AHYPS0236R1Z8', margin, y, { width: usableWidth, align: 'right', lineBreak: false });
    y += 13;
    return drawTableHeader(y);
  }

  function drawRow(med, index, y, rowHeight) {
    if (index % 2 === 1) {
      doc.rect(margin, y, usableWidth, rowHeight).fill(ROW_BG_ALT);
    }

    doc.moveTo(margin, y + rowHeight).lineTo(margin + usableWidth, y + rowHeight).strokeColor(BORDER_COLOR).lineWidth(0.5).stroke();

    const textOffsetY = y + Math.floor((rowHeight - 8) / 2);

    doc.fillColor(LIGHT_SLATE).font('Helvetica').fontSize(7);
    doc.text(String(med.sno || (index + 1)), col.sno.x, textOffsetY, { width: col.sno.w, align: 'center', lineBreak: false });

    doc.fillColor(DARK_SLATE).font('Helvetica-Bold').fontSize(7);
    doc.text(med.name, col.name.x + 4, textOffsetY, { width: col.name.w - 8, ellipsis: true, lineBreak: false });

    doc.fillColor(LIGHT_SLATE).font('Helvetica').fontSize(6.5);
    const catText = med.categoryName || med.uses || 'Allopathic';
    doc.text(catText, col.cat.x + 4, textOffsetY, { width: col.cat.w - 8, ellipsis: true, lineBreak: false });

    doc.fillColor(EMERALD).font('Helvetica-Bold').fontSize(7.5);
    doc.text('Rs. ' + Number(med.netRate).toFixed(2), col.net.x, textOffsetY, { width: col.net.w - 6, align: 'right', lineBreak: false });

    doc.fillColor(DARK_SLATE).font('Helvetica-Bold').fontSize(7);
    doc.text('Rs. ' + Number(med.mrp).toFixed(2), col.mrp.x, textOffsetY, { width: col.mrp.w - 6, align: 'right', lineBreak: false });

    return y + rowHeight;
  }

  // Exact 4-page partition for 119 items:
  // Page 1: 25 items (0 to 24)
  // Page 2: 32 items (25 to 56)
  // Page 3: 32 items (57 to 88)
  // Page 4: 30 items (89 to 118)
  const pageSlices = [
    { start: 0, count: 25, rowHeight: 23 },
    { start: 25, count: 32, rowHeight: 22.5 },
    { start: 57, count: 32, rowHeight: 22.5 },
    { start: 89, count: 30, rowHeight: 21 }
  ];

  // PAGE 1
  let y1 = drawFirstPageHeader();
  for (let i = 0; i < pageSlices[0].count; i++) {
    const idx = pageSlices[0].start + i;
    if (idx < PHARMACY_PRODUCTS.length) {
      y1 = drawRow(PHARMACY_PRODUCTS[idx], idx, y1, pageSlices[0].rowHeight);
    }
  }

  // PAGE 2
  doc.addPage();
  let y2 = drawPageSubHeader(2);
  for (let i = 0; i < pageSlices[1].count; i++) {
    const idx = pageSlices[1].start + i;
    if (idx < PHARMACY_PRODUCTS.length) {
      y2 = drawRow(PHARMACY_PRODUCTS[idx], idx, y2, pageSlices[1].rowHeight);
    }
  }

  // PAGE 3
  doc.addPage();
  let y3 = drawPageSubHeader(3);
  for (let i = 0; i < pageSlices[2].count; i++) {
    const idx = pageSlices[2].start + i;
    if (idx < PHARMACY_PRODUCTS.length) {
      y3 = drawRow(PHARMACY_PRODUCTS[idx], idx, y3, pageSlices[2].rowHeight);
    }
  }

  // PAGE 4
  doc.addPage();
  let y4 = drawPageSubHeader(4);
  for (let i = 0; i < pageSlices[3].count; i++) {
    const idx = pageSlices[3].start + i;
    if (idx < PHARMACY_PRODUCTS.length) {
      y4 = drawRow(PHARMACY_PRODUCTS[idx], idx, y4, pageSlices[3].rowHeight);
    }
  }

  // Disclaimer Box at bottom of Page 4
  y4 += 6;
  doc.roundedRect(margin, y4, usableWidth, 42, 4).fillAndStroke('#f0fdf4', '#86efac');
  doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(7.5);
  doc.text('Official Disclaimer & Patient Guidance:', margin + 8, y4 + 5, { lineBreak: false });
  doc.fillColor(DARK_SLATE).font('Helvetica').fontSize(6);
  doc.text('1. All rates listed are verified dispensary counter rates at Pankaj Medicals, Singar Nagar, Alambagh, Lucknow.\n' +
           '2. Schedule H & H1 prescription drugs will strictly only be dispensed upon presentation of a valid doctor\'s prescription.\n' +
           '3. All products are sourced from authorized licensed pharmaceutical manufacturers with verified batch quality and cold-chain compliance.\n' +
           '4. Rates and manufacturer MRP are subject to official revision without prior notice. Direct physical in-store purchase only (No online delivery).',
           margin + 8, y4 + 14, { width: usableWidth - 16, lineGap: 1, lineBreak: false });

  // Draw Footers on exactly the 4 pages
  const totalPages = 4;
  for (let p = 0; p < totalPages; p++) {
    doc.switchToPage(p);
    
    const footerLineY = 806;
    doc.moveTo(margin, footerLineY).lineTo(margin + usableWidth, footerLineY).strokeColor('#cbd5e1').lineWidth(0.5).stroke();

    const footerTextY = 810;
    doc.fillColor(LIGHT_SLATE).font('Helvetica').fontSize(6.5);
    doc.text('Pankaj Medicals · In Association with Pankaj ENT Hospital · Lucknow, UP · Helpline: +91 86048 32357', margin, footerTextY, { lineBreak: false });
    doc.text(`Page ${p + 1} of ${totalPages}`, margin, footerTextY, { width: usableWidth, align: 'right', lineBreak: false });
  }

  doc.end();

  return new Promise((resolve, reject) => {
    writeStream.on('finish', () => {
      console.log(`PDF successfully generated: ${outputPath}`);
      resolve(outputPath);
    });
    writeStream.on('error', reject);
  });
}

generateExactFourPagePDF().catch(err => {
  console.error('Error generating PDF:', err);
  process.exit(1);
});
