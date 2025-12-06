import React, { useState } from 'react';
import { Guest, GuestStatus } from '../types';
import { Trash2, Plus, QrCode, Search, Wand2, X, Download } from 'lucide-react';
import QRCode from 'react-qr-code';
import { generateMockGuests } from '../services/geminiService';

interface GuestListProps {
  guests: Guest[];
  onAddGuest: (guest: Guest) => void;
  onDeleteGuest: (id: string) => void;
  onBulkAddGuests: (guests: Guest[]) => void;
}

export const GuestList: React.FC<GuestListProps> = ({ guests, onAddGuest, onDeleteGuest, onBulkAddGuests }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState<Guest | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // New Guest Form State
  const [newGuest, setNewGuest] = useState({
    firstName: '',
    lastName: '',
    email: '',
    company: '',
    position: ''
  });

  const filteredGuests = guests.filter(g => 
    g.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    g.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    g.company?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleGenerateAI = async () => {
    setIsGenerating(true);
    try {
      const mockGuests = await generateMockGuests(5);
      onBulkAddGuests(mockGuests);
    } catch (e) {
      alert("Došlo je do greške prilikom generisanja.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const guest: Guest = {
      id: crypto.randomUUID(),
      ...newGuest,
      status: GuestStatus.PENDING
    };
    onAddGuest(guest);
    setShowAddModal(false);
    setNewGuest({ firstName: '', lastName: '', email: '', company: '', position: '' });
  };

  const downloadQR = () => {
    const svg = document.getElementById("guest-qr-code");
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        const pngFile = canvas.toDataURL("image/png");
        const downloadLink = document.createElement("a");
        downloadLink.download = `QR-${showQRModal?.firstName}-${showQRModal?.lastName}.png`;
        downloadLink.href = pngFile;
        downloadLink.click();
      }
    };
    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-bold text-white">Lista Gostiju</h2>
        
        <div className="flex gap-2">
           <button 
            onClick={handleGenerateAI}
            disabled={isGenerating}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors disabled:opacity-50"
          >
            <Wand2 size={18} className={isGenerating ? "animate-spin" : ""} />
            {isGenerating ? "Generisanje..." : "AI Generiši"}
          </button>
          
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-lg transition-colors"
          >
            <Plus size={18} />
            Dodaj Gosta
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
        <input 
          type="text" 
          placeholder="Pretraži po imenu, prezimenu ili kompaniji..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="bg-gray-800 rounded-xl overflow-hidden border border-gray-700 shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-900 text-gray-400 uppercase text-xs font-semibold">
              <tr>
                <th className="px-6 py-4">Ime i Prezime</th>
                <th className="px-6 py-4">Kompanija</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Akcije</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700 text-gray-300">
              {filteredGuests.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                    Nema pronađenih gostiju. Dodajte novog gosta ili koristite AI generisanje.
                  </td>
                </tr>
              ) : (
                filteredGuests.map((guest) => (
                  <tr key={guest.id} className="hover:bg-gray-750 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-white">{guest.firstName} {guest.lastName}</div>
                      <div className="text-sm text-gray-500">{guest.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div>{guest.company || '-'}</div>
                      <div className="text-xs text-gray-500">{guest.position}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        guest.status === GuestStatus.CHECKED_IN 
                          ? 'bg-green-500/20 text-green-400' 
                          : 'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {guest.status}
                      </span>
                      {guest.checkInTime && (
                        <div className="text-xs text-gray-500 mt-1">
                          {new Date(guest.checkInTime).toLocaleTimeString('sr-RS', {hour: '2-digit', minute:'2-digit'})}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button 
                        onClick={() => setShowQRModal(guest)}
                        className="p-2 text-brand-400 hover:bg-brand-500/10 rounded-lg transition-colors"
                        title="Prikaži QR"
                      >
                        <QrCode size={18} />
                      </button>
                      <button 
                        onClick={() => onDeleteGuest(guest.id)}
                        className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                        title="Obriši"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Guest Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 p-4">
          <div className="bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg border border-gray-700">
            <div className="flex justify-between items-center p-6 border-b border-gray-700">
              <h3 className="text-xl font-bold text-white">Novi Gost</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-white">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Ime</label>
                  <input required type="text" value={newGuest.firstName} onChange={e => setNewGuest({...newGuest, firstName: e.target.value})} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Prezime</label>
                  <input required type="text" value={newGuest.lastName} onChange={e => setNewGuest({...newGuest, lastName: e.target.value})} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
                <input required type="email" value={newGuest.email} onChange={e => setNewGuest({...newGuest, email: e.target.value})} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Kompanija</label>
                <input type="text" value={newGuest.company} onChange={e => setNewGuest({...newGuest, company: e.target.value})} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white" />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600">Otkaži</button>
                <button type="submit" className="px-4 py-2 bg-brand-600 text-white rounded hover:bg-brand-500">Sačuvaj</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {showQRModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-8 text-center relative">
            <button onClick={() => setShowQRModal(null)} className="absolute top-4 right-4 text-gray-500 hover:text-gray-800">
              <X size={24} />
            </button>
            <h3 className="text-xl font-bold text-gray-900 mb-2">{showQRModal.firstName} {showQRModal.lastName}</h3>
            <p className="text-gray-500 text-sm mb-6">{showQRModal.company}</p>
            
            <div className="bg-white p-4 inline-block rounded-lg border-2 border-gray-100">
              <QRCode 
                id="guest-qr-code"
                value={JSON.stringify({id: showQRModal.id})} 
                size={200}
                level="H"
              />
            </div>
            
            <p className="text-xs text-gray-400 mt-4">ID: {showQRModal.id}</p>
            
            <button 
              onClick={downloadQR}
              className="mt-6 w-full flex items-center justify-center gap-2 px-4 py-3 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors"
            >
              <Download size={18} />
              Preuzmi QR Kod
            </button>
          </div>
        </div>
      )}
    </div>
  );
};