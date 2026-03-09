import React from 'react';
import { Client, ClientStatus } from '../types';
import { MoreHorizontal, MessageSquare, IndianRupee } from 'lucide-react';

interface KanbanBoardProps {
  clients: Client[];
  onNavigate: (view: 'client_detail', clientId: string) => void;
  onUpdateClient: (id: string, updates: Partial<Client>) => void;
  searchTerm?: string;
}

const COLUMNS: { id: ClientStatus; title: string; color: string }[] = [
  { id: 'Lead', title: 'Leads', color: 'bg-amber-100 text-amber-800' },
  { id: 'Potential', title: 'Potential', color: 'bg-indigo-100 text-indigo-800' },
  { id: 'Closed', title: 'Closed', color: 'bg-emerald-100 text-emerald-800' },
  { id: 'Lost', title: 'Lost', color: 'bg-rose-100 text-rose-800' },
];

export default function KanbanBoard({ clients, onNavigate, onUpdateClient, searchTerm = '' }: KanbanBoardProps) {
  
  const handleDragStart = (e: React.DragEvent, clientId: string) => {
    e.dataTransfer.setData('clientId', clientId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, status: ClientStatus) => {
    e.preventDefault();
    const clientId = e.dataTransfer.getData('clientId');
    if (clientId) {
      onUpdateClient(clientId, { status });
    }
  };

  const filteredClients = clients.filter(c => 
    searchTerm === '' || 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Pipeline Board</h2>
      </div>

      <div className="flex-1 overflow-x-auto">
        <div className="flex gap-6 h-full min-w-max pb-4">
          {COLUMNS.map(column => {
            const columnClients = filteredClients.filter(c => c.status === column.id);
            const totalValue = columnClients.reduce((sum, c) => sum + c.value, 0);

            return (
              <div 
                key={column.id}
                className="w-80 flex flex-col bg-slate-100/50 rounded-xl border border-slate-200"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, column.id)}
              >
                <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/80 rounded-t-xl">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${column.color}`}>
                      {column.title}
                    </span>
                    <span className="text-sm font-medium text-slate-500">
                      {columnClients.length}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-slate-700">
                    ₹{totalValue.toLocaleString()}
                  </div>
                </div>

                <div className="flex-1 p-4 overflow-y-auto space-y-3">
                  {columnClients.map(client => (
                    <div
                      key={client.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, client.id)}
                      onClick={() => onNavigate('client_detail', client.id)}
                      className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 cursor-grab active:cursor-grabbing hover:border-indigo-300 hover:shadow-md transition-all group"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                          {client.name}
                        </h4>
                        <button className="text-slate-400 hover:text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity">
                          <MoreHorizontal size={16} />
                        </button>
                      </div>
                      
                      <div className="text-sm text-slate-500 mb-4">
                        {client.company}
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                        <div className="flex items-center gap-3 text-slate-400 text-xs font-medium">
                          <div className="flex items-center gap-1">
                            <MessageSquare size={14} />
                            {client.notes.length}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-sm font-semibold text-slate-700">
                          <IndianRupee size={14} className="text-slate-400" />
                          {client.value.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                  {columnClients.length === 0 && (
                    <div className="h-24 border-2 border-dashed border-slate-200 rounded-lg flex items-center justify-center text-sm text-slate-400">
                      Drop clients here
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
