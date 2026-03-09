import React from 'react';
import { Client, ClientStatus } from '../types';
import { Users, TrendingUp, CheckCircle, Clock } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

interface DashboardProps {
  clients: Client[];
  onNavigate: (view: 'clients' | 'board' | 'client_detail', clientId?: string) => void;
  searchTerm?: string;
}

const COLORS = {
  Lead: '#f59e0b',
  Potential: '#6366f1',
  Closed: '#10b981',
  Lost: '#f43f5e'
};

export default function Dashboard({ clients, onNavigate, searchTerm = '' }: DashboardProps) {
  const totalClients = clients.length;
  const activeLeads = clients.filter(c => c.status === 'Lead').length;
  const potentialClients = clients.filter(c => c.status === 'Potential').length;
  const closedClients = clients.filter(c => c.status === 'Closed').length;
  
  const totalRevenue = clients
    .filter(c => c.status === 'Closed')
    .reduce((sum, client) => sum + client.value, 0);

  const filteredClients = clients.filter(c => 
    searchTerm === '' || 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const recentClients = [...filteredClients]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const statusData = [
    { name: 'Lead', value: activeLeads },
    { name: 'Potential', value: potentialClients },
    { name: 'Closed', value: closedClients },
    { name: 'Lost', value: clients.filter(c => c.status === 'Lost').length },
  ].filter(d => d.value > 0);

  const revenueByStatus = [
    { name: 'Lead', value: clients.filter(c => c.status === 'Lead').reduce((sum, c) => sum + c.value, 0) },
    { name: 'Potential', value: clients.filter(c => c.status === 'Potential').reduce((sum, c) => sum + c.value, 0) },
    { name: 'Closed', value: clients.filter(c => c.status === 'Closed').reduce((sum, c) => sum + c.value, 0) },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Clients" 
          value={totalClients} 
          icon={<Users className="text-blue-600" size={24} />} 
          bg="bg-blue-50"
        />
        <StatCard 
          title="Active Leads" 
          value={activeLeads} 
          icon={<Clock className="text-amber-600" size={24} />} 
          bg="bg-amber-50"
        />
        <StatCard 
          title="Potential Deals" 
          value={potentialClients} 
          icon={<TrendingUp className="text-indigo-600" size={24} />} 
          bg="bg-indigo-50"
        />
        <StatCard 
          title="Closed Revenue" 
          value={`₹${totalRevenue.toLocaleString()}`} 
          icon={<CheckCircle className="text-emerald-600" size={24} />} 
          bg="bg-emerald-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="font-semibold text-slate-800 mb-6">Clients by Status</h3>
          <div className="h-64">
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">No data available</div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="font-semibold text-slate-800 mb-6">Pipeline Value (₹)</h3>
          <div className="h-64">
            {totalClients > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueByStatus} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `₹${value >= 1000 ? (value/1000).toFixed(0) + 'k' : value}`} />
                  <Tooltip cursor={{fill: '#f8fafc'}} formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Value']} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {revenueByStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">No data available</div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-semibold text-slate-800">Recent Clients</h3>
          <button 
            onClick={() => onNavigate('clients')}
            className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
          >
            View All
          </button>
        </div>
        <div className="divide-y divide-slate-100">
          {recentClients.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No clients yet. Add one to get started!</div>
          ) : (
            recentClients.map(client => (
              <div 
                key={client.id} 
                className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 cursor-pointer transition-colors"
                onClick={() => onNavigate('client_detail', client.id)}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-medium">
                    {client.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-medium text-slate-900">{client.name}</div>
                    <div className="text-sm text-slate-500">{client.company}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <StatusBadge status={client.status} />
                  <div className="text-sm font-medium text-slate-900 w-24 text-right">
                    ₹{client.value.toLocaleString()}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, bg }: { title: string, value: string | number, icon: React.ReactNode, bg: string }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-lg ${bg} flex items-center justify-center`}>
        {icon}
      </div>
      <div>
        <div className="text-sm font-medium text-slate-500 mb-1">{title}</div>
        <div className="text-2xl font-bold text-slate-900">{value}</div>
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: Client['status'] }) {
  const colors = {
    Lead: 'bg-amber-100 text-amber-800 border-amber-200',
    Potential: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    Closed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    Lost: 'bg-rose-100 text-rose-800 border-rose-200',
  };

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${colors[status]}`}>
      {status}
    </span>
  );
}
