import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, ScanLine, Menu, X, CheckCircle2 } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { GuestList } from './components/GuestList';
import { Scanner } from './components/Scanner';
import { Guest, GuestStatus } from './types';

// Helper for local storage
const STORAGE_KEY = 'event_check_guests';
const loadGuests = (): Guest[] => {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : [];
};

function AppContent() {
  const [guests, setGuests] = useState<Guest[]>(loadGuests);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lastCheckIn, setLastCheckIn] = useState<Guest | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(guests));
  }, [guests]);

  const addGuest = (guest: Guest) => {
    setGuests(prev => [guest, ...prev]);
  };

  const deleteGuest = (id: string) => {
    setGuests(prev => prev.filter(g => g.id !== id));
  };

  const bulkAddGuests = (newGuests: Guest[]) => {
    setGuests(prev => [...newGuests, ...prev]);
  };

  const handleScan = (data: string) => {
    try {
      // Expecting JSON { "id": "uuid..." }
      const parsed = JSON.parse(data);
      const guestId = parsed.id;
      
      const guestIndex = guests.findIndex(g => g.id === guestId);
      
      if (guestIndex !== -1) {
        const guest = guests[guestIndex];
        
        if (guest.status === GuestStatus.CHECKED_IN) {
          alert(`Gost ${guest.firstName} ${guest.lastName} je već čekiran!`);
          // Even if already checked in, show success to indicate valid code
          setLastCheckIn(guest);
          setIsScannerOpen(false);
          return;
        }

        const updatedGuests = [...guests];
        updatedGuests[guestIndex] = {
          ...guest,
          status: GuestStatus.CHECKED_IN,
          checkInTime: new Date().toISOString()
        };
        
        setGuests(updatedGuests);
        setLastCheckIn(updatedGuests[guestIndex]);
        setIsScannerOpen(false); // Close scanner on success
      } else {
        alert("QR kod nije validan ili gost nije na listi.");
      }
    } catch (e) {
      alert("Nevalidan QR format.");
    }
  };

  // Notification for successful check-in
  useEffect(() => {
    if (lastCheckIn) {
      const timer = setTimeout(() => setLastCheckIn(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [lastCheckIn]);

  const NavItem = ({ to, icon: Icon, label }: { to: string, icon: any, label: string }) => (
    <NavLink 
      to={to} 
      onClick={() => setMobileMenuOpen(false)}
      className={({ isActive }) => 
        `flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
          isActive 
            ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/30' 
            : 'text-gray-400 hover:bg-gray-800 hover:text-white'
        }`
      }
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </NavLink>
  );

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-gray-800 border-b border-gray-700">
        <h1 className="text-xl font-bold text-brand-500 flex items-center gap-2">
          <ScanLine /> EventCheck
        </h1>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-white">
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-gray-800 border-r border-gray-700 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6">
          <h1 className="text-2xl font-bold text-brand-500 flex items-center gap-2">
            <ScanLine size={28} /> EventCheck
          </h1>
          <p className="text-xs text-gray-500 mt-2">Upravljanje Događajima</p>
        </div>

        <nav className="px-4 space-y-2 mt-4">
          <NavItem to="/" icon={LayoutDashboard} label="Pregled" />
          <NavItem to="/guests" icon={Users} label="Lista Gostiju" />
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-gray-700">
          <button 
            onClick={() => {
              setMobileMenuOpen(false);
              setIsScannerOpen(true);
            }}
            className="w-full py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-lg flex items-center justify-center gap-2 transition-all shadow-lg shadow-brand-500/20"
          >
            <ScanLine size={20} />
            Skeniraj QR
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-[calc(100vh-64px)] md:h-screen p-4 md:p-8">
        <Routes>
          <Route path="/" element={<Dashboard guests={guests} />} />
          <Route path="/guests" element={
            <GuestList 
              guests={guests} 
              onAddGuest={addGuest} 
              onDeleteGuest={deleteGuest} 
              onBulkAddGuests={bulkAddGuests}
            />
          } />
        </Routes>
      </main>

      {/* Scanner Overlay */}
      {isScannerOpen && (
        <Scanner onScan={handleScan} onClose={() => setIsScannerOpen(false)} />
      )}

      {/* Success Notification */}
      {lastCheckIn && (
        <div className="fixed top-6 right-6 z-50 animate-bounce">
          <div className="bg-green-600 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-4 border-2 border-green-400">
            <div className="bg-white/20 p-2 rounded-full">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <h4 className="font-bold text-lg">Uspešan Ulazak!</h4>
              <p>{lastCheckIn.firstName} {lastCheckIn.lastName}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
}