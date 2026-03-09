import React, { useState, useRef, useMemo } from 'react';
import { Client, ClientStatus } from '../types';
import { StatusBadge } from './Dashboard';
import { MoreVertical, Mail, Phone, Building, Trash2, Edit, Download, Upload, Tag, ChevronLeft, ChevronRight, CheckSquare, Square } from 'lucide-react';

interface ClientListProps {
  clients: Client[];
  onNavigate: (view: 'client_detail', clientId: string) => void;
  onAddClient: (client: Omit<Client, 'id' | 'createdAt' | 'updatedAt' | 'activities' | 'tasks' | 'tags'>) => void;
  onDeleteClient: (id: string) => void;
  onImportClients: (clients: Client[]) => void;
  searchTerm: string;
  onUpdateClient: (id: string, updates: Partial<Client>) => void;
}

export default function ClientList({ clients, onNavigate, onAddClient, onDeleteClient, onImportClients, searchTerm, onUpdateClient }: ClientListProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [statusFilter, setStatusFilter] = useState<ClientStatus | 'All'>('All');
  const [tagFilter, setTagFilter] = useState<string>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedClients, setSelectedClients] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const itemsPerPage = 10;

  const allTags = Array.from(new Set(clients.flatMap(c => c.tags || []))).sort();

  const filteredClients = useMemo(() => {
    return clients.filter(c => {
      const matchStatus = statusFilter === 'All' || c.status === statusFilter;
      const matchTag = tagFilter === 'All' || (c.tags && c.tags.includes(tagFilter));
      const matchSearch = searchTerm === '' || 
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.phone.toLowerCase().includes(searchTerm.toLowerCase());
      return matchStatus && matchTag && matchSearch;
    });
  }, [clients, statusFilter, tagFilter, searchTerm]);

  const totalPages = Math.ceil(filteredClients.length / itemsPerPage);
  const paginatedClients = filteredClients.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const toggleSelectAll = () => {
    if (selectedClients.size === paginatedClients.length) {
      setSelectedClients(new Set());
    } else {
      setSelectedClients(new Set(paginatedClients.map(c => c.id)));
    }
  };

  const toggleSelectClient = (id: string) => {
    const newSelected = new Set(selectedClients);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedClients(newSelected);
  };

  const handleBulkDelete = () => {
    if (confirm(`Are you sure you want to delete ${selectedClients.size} clients? This action cannot be undone.`)) {
      Array.from(selectedClients).forEach(id => onDeleteClient(id));
      setSelectedClients(new Set());
    }
  };

  const handleBulkStatusChange = (status: ClientStatus) => {
    Array.from(selectedClients).forEach(id => onUpdateClient(id, { status }));
    setSelectedClients(new Set());
  };

  const handleExport = () => {
    const clientsToExport = selectedClients.size > 0 
      ? clients.filter(c => selectedClients.has(c.id))
      : clients;

    const csvContent = [
      ['ID', 'Name', 'Company', 'Email', 'Phone', 'Status', 'Value', 'Tags', 'Created At'].join(','),
      ...clients.map(c => [
        c.id,
        `"${c.name}"`,
        `"${c.company}"`,
        c.email,
        c.phone,
        c.status,
        c.value,
        `"${(c.tags || []).join(';')}"`,
        c.createdAt
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `clients_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const rows = text.split('\n').slice(1); // Skip header
        const importedClients: Client[] = rows.filter(row => row.trim()).map(row => {
          // Simple CSV parser (doesn't handle commas inside quotes perfectly, but good enough for basic use)
          const cols = row.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g)?.map(col => col.replace(/^"|"$/g, '')) || [];
          return {
            id: cols[0] || crypto.randomUUID(),
            name: cols[1] || 'Unknown',
            company: cols[2] || '',
            email: cols[3] || '',
            phone: cols[4] || '',
            status: (cols[5] as ClientStatus) || 'Lead',
            value: Number(cols[6]) || 0,
            tags: cols[7] ? cols[7].split(';').filter(Boolean) : [],
            activities: [],
            tasks: [],
            createdAt: cols[8] || new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
        });
        onImportClients(importedClients);
      } catch (error) {
        console.error('Failed to import clients', error);
        alert('Failed to parse CSV file.');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Clients</h2>
        <div className="flex flex-wrap items-center gap-3">
          {selectedClients.size > 0 && (
            <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-100 rounded-lg p-1 shadow-sm px-3 py-1.5 mr-2">
              <span className="text-sm font-medium text-indigo-700 mr-2">{selectedClients.size} selected</span>
              <select 
                onChange={(e) => {
                  if (e.target.value) {
                    handleBulkStatusChange(e.target.value as ClientStatus);
                    e.target.value = '';
                  }
                }}
                className="bg-white border border-indigo-200 rounded px-2 py-1 text-xs font-medium text-indigo-700 outline-none cursor-pointer"
                defaultValue=""
              >
                <option value="" disabled>Change Status...</option>
                <option value="Lead">Lead</option>
                <option value="Potential">Potential</option>
                <option value="Closed">Closed</option>
                <option value="Lost">Lost</option>
              </select>
              <button 
                onClick={handleBulkDelete}
                className="p-1.5 text-rose-600 hover:bg-rose-100 rounded transition-colors ml-1"
                title="Delete Selected"
              >
                <Trash2 size={16} />
              </button>
            </div>
          )}

          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg p-1 shadow-sm">
            <select 
              value={statusFilter} 
              onChange={(e) => {
                setStatusFilter(e.target.value as any);
                setCurrentPage(1);
              }}
              className="bg-transparent px-3 py-1.5 text-sm font-medium text-slate-700 outline-none cursor-pointer border-r border-slate-200"
            >
              <option value="All">All Statuses</option>
              <option value="Lead">Leads</option>
              <option value="Potential">Potential</option>
              <option value="Closed">Closed</option>
              <option value="Lost">Lost</option>
            </select>
            
            <select 
              value={tagFilter} 
              onChange={(e) => {
                setTagFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-transparent px-3 py-1.5 text-sm font-medium text-slate-700 outline-none cursor-pointer"
            >
              <option value="All">All Tags</option>
              {allTags.map(tag => (
                <option key={tag} value={tag}>{tag}</option>
              ))}
            </select>
          </div>
          
          <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
            <button 
              onClick={handleExport}
              className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              title="Export to CSV"
            >
              <Download size={20} />
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              title="Import from CSV"
            >
              <Upload size={20} />
            </button>
            <input 
              type="file" 
              accept=".csv" 
              className="hidden" 
              ref={fileInputRef}
              onChange={handleImport}
            />
          </div>

          <button 
            onClick={() => setIsAdding(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm whitespace-nowrap"
          >
            Add Client
          </button>
        </div>
      </div>

      {isAdding && (
        <AddClientModal 
          onClose={() => setIsAdding(false)} 
          onAdd={(client) => {
            onAddClient(client);
            setIsAdding(false);
          }} 
        />
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500">
                <th className="px-6 py-4 w-12 text-center">
                  <button onClick={toggleSelectAll} className="text-slate-400 hover:text-indigo-600">
                    {paginatedClients.length > 0 && selectedClients.size === paginatedClients.length ? (
                      <CheckSquare size={18} className="text-indigo-600" />
                    ) : (
                      <Square size={18} />
                    )}
                  </button>
                </th>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Company</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">Status & Tags</th>
                <th className="px-6 py-4">Value</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedClients.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                    No clients found matching your filters.
                  </td>
                </tr>
              ) : (
                paginatedClients.map(client => (
                  <tr key={client.id} className={`hover:bg-slate-50 transition-colors group ${selectedClients.has(client.id) ? 'bg-indigo-50/30' : ''}`}>
                    <td className="px-6 py-4 text-center">
                      <button onClick={() => toggleSelectClient(client.id)} className="text-slate-400 hover:text-indigo-600">
                        {selectedClients.has(client.id) ? (
                          <CheckSquare size={18} className="text-indigo-600" />
                        ) : (
                          <Square size={18} />
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div 
                        className="font-medium text-indigo-600 hover:text-indigo-800 cursor-pointer"
                        onClick={() => onNavigate('client_detail', client.id)}
                      >
                        {client.name}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Building size={16} className="text-slate-400" />
                        {client.company}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Mail size={14} className="text-slate-400" />
                          {client.email}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Phone size={14} className="text-slate-400" />
                          {client.phone}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-2">
                        <StatusBadge status={client.status} />
                        {client.tags && client.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {client.tags.map(tag => (
                              <span key={tag} className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600">
                                <Tag size={10} />
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900">
                      ₹{client.value.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => onNavigate('client_detail', client.id)}
                          className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="Edit Client"
                        >
                          <Edit size={16} />
                        </button>
                        <button 
                          onClick={() => {
                            if (confirm(`Are you sure you want to delete ${client.name}? This action cannot be undone.`)) {
                              onDeleteClient(client.id);
                            }
                          }}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete Client"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between bg-slate-50">
            <div className="text-sm text-slate-500">
              Showing <span className="font-medium text-slate-900">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-medium text-slate-900">{Math.min(currentPage * itemsPerPage, filteredClients.length)}</span> of <span className="font-medium text-slate-900">{filteredClients.length}</span> clients
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1 rounded-md text-slate-500 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={20} />
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 rounded-md text-sm font-medium transition-colors ${
                      currentPage === page 
                        ? 'bg-indigo-600 text-white' 
                        : 'text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>
              <button 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1 rounded-md text-slate-500 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function AddClientModal({ onClose, onAdd }: { onClose: () => void, onAdd: (client: any) => void }) {
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    status: 'Lead' as ClientStatus,
    value: 0
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">Add New Client</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
            <input 
              required
              type="text" 
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Company</label>
            <input 
              required
              type="text" 
              value={formData.company}
              onChange={e => setFormData({...formData, company: e.target.value})}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input 
                required
                type="email" 
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
              <input 
                required
                type="tel" 
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
              <select 
                value={formData.status}
                onChange={e => setFormData({...formData, status: e.target.value as ClientStatus})}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              >
                <option value="Lead">Lead</option>
                <option value="Potential">Potential</option>
                <option value="Closed">Closed</option>
                <option value="Lost">Lost</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Value (₹)</label>
              <input 
                required
                type="number" 
                min="0"
                value={formData.value}
                onChange={e => setFormData({...formData, value: Number(e.target.value)})}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>
          </div>
          <div className="pt-4 flex items-center justify-end gap-3">
            <button 
              type="button" 
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
            >
              Save Client
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
