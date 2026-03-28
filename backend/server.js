const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const PDFDocument = require('pdfkit');
const os = require('os');

const app = express();
app.use(cors());
app.use(express.json());

// In-memory array to simulate a database containing our generated tickets
const db = {};

// Helper function to get the local network IP address
function getLocalIp() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

// 1. Endpoint to generate a unique ticket and return the QR code URL
app.post('/api/generate', (req, res) => {
  const { ticketData } = req.body;
  if (!ticketData) {
    return res.status(400).json({ error: 'Missing ticket data' });
  }

  // Always generate a unique ID
  const id = uuidv4();
  db[id] = ticketData;

  // The QR URL points to the backend download route, using the actual network IP of the computer
  const networkIp = getLocalIp();
  const downloadUrl = `http://${networkIp}:5000/api/download/${id}`;
  
  res.json({ success: true, id, downloadUrl });
});

// 2. Endpoint that auto-downloads the ticket when the QR code is scanned
app.get('/api/download/:id', (req, res) => {
  const id = req.params.id;
  const ticketData = db[id];

  if (!ticketData) {
    return res.status(404).send('Ticket not found or expired.');
  }

  // Construct a beautifully formatted PDF to act as our downloaded ticket file
  const doc = new PDFDocument({ size: [600, 300], margin: 40 });
  
  // Important: these headers guarantee a true file download prompt on mobile & desktop browsers!
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=Ticket_${ticketData.ticketId || id.slice(0,6)}.pdf`);
  
  doc.pipe(res);

  // PDF Ticket Aesthetics
  // Background
  doc.rect(0, 0, 600, 300).fill('#0f172a');
  
  // Sidebar (colored)
  doc.rect(0, 0, 150, 300).fill('#6366f1');
  doc.fillColor('#ffffff').fontSize(24).text('VIP PASS', 20, 140, { width: 110, align: 'center' });

  // Main Text content
  doc.fillColor('#ffffff').fontSize(20).text(`Event: ${ticketData.event || 'Unknown Event'}`, 170, 40);
  
  doc.fontSize(12).fillColor('#94a3b8').text('Attendee Name', 170, 80);
  doc.fontSize(16).fillColor('#ffffff').text(ticketData.name || '---', 170, 95);

  doc.fontSize(12).fillColor('#94a3b8').text('Date & Time', 170, 130);
  doc.fontSize(16).fillColor('#ffffff').text(ticketData.date || '---', 170, 145);

  doc.fontSize(12).fillColor('#94a3b8').text('Seat / Section', 400, 130);
  doc.fontSize(16).fillColor('#ffffff').text(ticketData.seat || '---', 400, 145);

  doc.fontSize(12).fillColor('#94a3b8').text('Location', 170, 180);
  doc.fontSize(16).fillColor('#ffffff').text(ticketData.location || '---', 170, 195);
  
  doc.fontSize(12).fillColor('#94a3b8').text('Ticket ID Number', 170, 230);
  doc.fontSize(14).fillColor('#ec4899').text(ticketData.ticketId || id, 170, 245);

  doc.end();
});

const PORT = 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Backend server running on port ${PORT}`);
});
