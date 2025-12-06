import React from 'react';
import { Guest, GuestStatus } from '../types';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Users, UserCheck, Clock } from 'lucide-react';

interface DashboardProps {
  guests: Guest[];
}

export const Dashboard: React.FC<DashboardProps> = ({ guests }) => {
  const totalGuests = guests.length;
  const checkedInCount = guests.filter(g => g.status === GuestStatus.CHECKED_IN).length;
  const pendingCount = totalGuests - checkedInCount;

  const data = [
    { name: 'Prisutni', value: checkedInCount },
    { name: 'Na Čekanju', value: pendingCount },
  ];

  const COLORS = ['#14b8a6', '#4b5563'];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white">Pregled Događaja</h2>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-400 text-sm font-medium">Ukupno Gostiju</p>
              <h3 className="text-4xl font-bold text-white mt-2">{totalGuests}</h3>
            </div>
            <div className="p-3 bg-indigo-500/20 rounded-lg text-indigo-400">
              <Users size={24} />
            </div>
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-400 text-sm font-medium">Čekirano</p>
              <h3 className="text-4xl font-bold text-brand-400 mt-2">{checkedInCount}</h3>
            </div>
            <div className="p-3 bg-brand-500/20 rounded-lg text-brand-400">
              <UserCheck size={24} />
            </div>
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-400 text-sm font-medium">Preostalo</p>
              <h3 className="text-4xl font-bold text-gray-300 mt-2">{pendingCount}</h3>
            </div>
            <div className="p-3 bg-gray-700/50 rounded-lg text-gray-400">
              <Clock size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg h-96">
        <h3 className="text-lg font-semibold text-white mb-4">Statistika Dolazaka</h3>
        {totalGuests === 0 ? (
          <div className="h-full flex items-center justify-center text-gray-500">
            Nema podataka za prikaz
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={80}
                outerRadius={120}
                fill="#8884d8"
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#f3f4f6' }}
                itemStyle={{ color: '#f3f4f6' }}
              />
              <Legend verticalAlign="bottom" height={36} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};