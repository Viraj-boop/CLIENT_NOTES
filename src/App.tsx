import React, { useState } from 'react';
import { useClients } from './store';
import { LayoutDashboard, Users, Trello, Settings, Plus, Search } from 'lucide-react';
import { Client } from './types';
import Dashboard from './components/Dashboard';
import ClientList from './components/ClientList';
import KanbanBoard from './components/KanbanBoard';
import ClientDetail from './components/ClientDetail';
import { motion, AnimatePresence } from 'motion/react';

type View = 'dashboard' | 'clients' | 'board' | 'client_detail';

export default function App() {
  const { 
    clients, 
    addClient, 
    updateClient, 
    deleteClient, 
    addActivity, 
    deleteActivity,
    addTask,
    toggleTask,
    deleteTask,
    importClients
  } = useClients();
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const navigateTo = (view: View, clientId?: string) => {
    setCurrentView(view);
    if (clientId) {
      setSelectedClientId(clientId);
    } else {
      setSelectedClientId(null);
    }
  };

  const selectedClient = clients.find(c => c.id === selectedClientId);

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-6">
          <h1 className="text-2xl font-bold tracking-tight text-indigo-600 flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
              <Users size={18} />
            </div>
            ClientNotes
          </h1>
        </div>
        
        <nav className="flex-1 px-4 space-y-1">
          <NavItem 
            icon={<LayoutDashboard size={20} />} 
            label="Dashboard" 
            active={currentView === 'dashboard'} 
            onClick={() => navigateTo('dashboard')} 
          />
          <NavItem 
            icon={<Users size={20} />} 
            label="Clients" 
            active={currentView === 'clients' || currentView === 'client_detail'} 
            onClick={() => navigateTo('clients')} 
          />
          <NavItem 
            icon={<Trello size={20} />} 
            label="Board" 
            active={currentView === 'board'} 
            onClick={() => navigateTo('board')} 
          />
        </nav>
        
        <div className="p-4 border-t border-slate-200">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-medium">
              ME
            </div>
            <div className="text-sm font-medium">My Workspace</div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search clients..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-100 border-transparent rounded-lg focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all text-sm"
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigateTo('clients')}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
            >
              <Plus size={16} />
              New Client
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView + (selectedClientId || '')}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {currentView === 'dashboard' && (
                <Dashboard clients={clients} onNavigate={navigateTo} searchTerm={searchTerm} />
              )}
              {currentView === 'clients' && (
                <ClientList 
                  clients={clients} 
                  onNavigate={navigateTo} 
                  onAddClient={addClient}
                  onDeleteClient={deleteClient}
                  onImportClients={importClients}
                  searchTerm={searchTerm}
                  onUpdateClient={updateClient}
                />
              )}
              {currentView === 'board' && (
                <KanbanBoard 
                  clients={clients} 
                  onNavigate={navigateTo}
                  onUpdateClient={updateClient}
                  searchTerm={searchTerm}
                />
              )}
              {currentView === 'client_detail' && selectedClient && (
                <ClientDetail 
                  client={selectedClient} 
                  onBack={() => navigateTo('clients')}
                  onUpdate={updateClient}
                  onAddActivity={addActivity}
                  onDeleteActivity={deleteActivity}
                  onAddTask={addTask}
                  onToggleTask={toggleTask}
                  onDeleteTask={deleteTask}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
        active 
          ? 'bg-indigo-50 text-indigo-700' 
          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
