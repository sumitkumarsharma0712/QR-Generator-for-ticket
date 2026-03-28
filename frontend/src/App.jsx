import { useState, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Ticket, Calendar, MapPin, User, Hash, Download, CheckCircle, Smartphone } from 'lucide-react';
import './App.css';

function App() {
  const [ticketData, setTicketData] = useState({
    name: 'John Doe',
    event: 'Neon Music Festival',
    date: '2026-08-15',
    location: 'Cyber Arena, Neo Tokyo',
    ticketId: 'NMF-892401',
    seat: 'VIP-A42',
  });

  const [downloadUrl, setDownloadUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [ticketId, setTicketId] = useState('');

  const ticketRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setTicketData(prev => ({ ...prev, [name]: value }));
  };

  const handleGenerateAndDownload = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Connect to the new distinct backend server port using the generic hostname (like localhost or your network IP)
      const hostIp = window.location.hostname;
      const response = await fetch(`http://${hostIp}:5000/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ticketData, hostIp })
      });

      const data = await response.json();
      if (data.success) {
        setDownloadUrl(data.downloadUrl);
        setTicketId(data.id);
      }
    } catch (error) {
      console.error('Error generating ticket with backend:', error);
      alert('Could not connect to the backend server. Make sure it is running on port 5000!');
    } finally {
      setLoading(false);
    }
  };

  // Reusable component purely for the Ticket Visuals on the Frontend Tool
  const TicketPreview = () => (
    <div className="ticket" ref={ticketRef}>
      <div className="ticket-header">
        <h3>{ticketData.event || 'Event Name'}</h3>
        <div className="ticket-type">VIP PASS</div>
      </div>
      
      <div className="ticket-body">
        <div className="ticket-info">
          <div className="info-block">
            <span className="label">Name</span>
            <span className="value">{ticketData.name || '---'}</span>
          </div>
          
          <div className="info-row">
            <div className="info-block">
               <span className="label">Date</span>
               <span className="value">{ticketData.date || '---'}</span>
            </div>
            <div className="info-block">
               <span className="label">Seat</span>
               <span className="value">{ticketData.seat || '---'}</span>
            </div>
          </div>

          <div className="info-block">
            <span className="label">Location</span>
            <span className="value">{ticketData.location || '---'}</span>
          </div>
          
          <div className="info-block">
            <span className="label">Ticket-ID Number</span>
            <span className="value ticket-id">{ticketData.ticketId || '---'}</span>
          </div>
        </div>

        {downloadUrl ? (
          <div className="ticket-qr">
             <div className="qr-container">
               <QRCodeSVG 
                 value={downloadUrl} 
                 size={120}
                 bgColor={"#ffffff"}
                 fgColor={"#0f172a"}
                 level={"Q"}
                 includeMargin={false}
               />
             </div>
             <span className="qr-hint">Scan with phone to auto-download</span>
          </div>
        ) : (
          <div className="ticket-qr empty-qr">
             <span className="qr-hint">QR Code will appear here</span>
          </div>
        )}
      </div>
      
      {/* Visual perforations */}
      <div className="cutouts">
       <div className="cutout left"></div>
       <div className="cutout right"></div>
      </div>
    </div>
  );

  return (
    <div className="app-container">
      <div className="background-shapes">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
      </div>
      
      <main className="main-content">
        <header className="header">
          <div className="logo">
            <Ticket className="logo-icon" />
            <h1>QR<span>Ticket</span> System</h1>
          </div>
          <p className="subtitle">Connect to the backend properly to enforce an auto-download experience globally.</p>
        </header>

        <div className="grid">
          {/* Form Section */}
          <div className="card form-card">
            <div className="card-header-flex">
              <h2>Step 1: Fill Ticket Details</h2>
            </div>
            <form className="ticket-form" onSubmit={handleGenerateAndDownload}>
              <div className="form-group">
                <label><User size={16} /> Attendee Name</label>
                <input 
                  type="text" 
                  name="name" 
                  value={ticketData.name} 
                  onChange={handleChange} 
                  required 
                />
              </div>

              <div className="form-group">
                <label><Ticket size={16} /> Event Name</label>
                <input 
                  type="text" 
                  name="event" 
                  value={ticketData.event} 
                  onChange={handleChange} 
                  required 
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label><Calendar size={16} /> Date</label>
                  <input 
                    type="date" 
                    name="date" 
                    value={ticketData.date} 
                    onChange={handleChange} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label><Hash size={16} /> Ticket ID</label>
                  <input 
                    type="text" 
                    name="ticketId" 
                    value={ticketData.ticketId} 
                    onChange={handleChange} 
                    required 
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label><MapPin size={16} /> Location</label>
                  <input 
                    type="text" 
                    name="location" 
                    value={ticketData.location} 
                    onChange={handleChange} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label><Hash size={16} /> Seat/Section</label>
                  <input 
                    type="text" 
                    name="seat" 
                    value={ticketData.seat} 
                    onChange={handleChange} 
                    required 
                  />
                </div>
              </div>
              
              <button type="submit" className="btn-primary huge-btn" disabled={loading}>
                {loading ? "Generating Backend ID..." : "Generate Download Link & QR"}
              </button>
            </form>
          </div>

          {/* Ticket Preview & QR Generation */}
          <div className="card preview-card" style={{opacity: downloadUrl ? 1 : 0.8}}>
            <div className="card-header-flex">
               <h2>Step 2: Scan to Download PDF</h2>
            </div>
            
            <div className="ticket-wrapper">
               <TicketPreview />
            </div>

            {downloadUrl && (
              <>
                <div className="instruction-box" style={{ borderColor: '#10b981' }}>
                  <div className="instruction-icon" style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
                    <CheckCircle size={32} color="#10b981" />
                  </div>
                  <div className="instruction-text">
                    <h3>Ticket Download Ready!</h3>
                    <p>UUID Created: <span style={{ fontFamily: 'monospace', color: '#6366f1' }}>{ticketId.slice(0, 8)}...</span></p>
                    <p>Phone scanning the QR Code now immediately downloads the PDF file!</p>
                  </div>
                </div>

                <a href={downloadUrl} target="_blank" rel="noreferrer" className="btn-secondary">
                  <Download size={18} /> Test Download on PC
                </a>
              </>
            )}
            
            {!downloadUrl && (
              <div className="instruction-box">
                <div className="instruction-text">
                  <h3>Pending Generation</h3>
                  <p>Click the button on the left to securely send the design to the backend and generate the scannable auto-download link.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
