import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import MyDashboard from './components/MyDashboard';
import LiveOps from './components/LiveOps';
import CampaignList from './components/CampaignList';
import CampaignOverview from './components/CampaignOverview';
import CampaignDetail from './components/CampaignDetail';
import Analytics from './components/Analytics';
import Tasks from './components/Tasks';
import DailyRoutines from './components/DailyRoutines';
import MistakeLogger from './components/MistakeLogger';
import UpdateOrganizer from './components/UpdateOrganizer';
import MemberViews from './components/MemberViews';
import Reports from './components/Reports';
import Archive from './components/Archive';
import Team from './components/Team';
import Settings from './components/Settings';
import Configuration from './components/Configuration';
import Chatbot from './components/Chatbot';
import NewCampaignModal from './components/NewCampaignModal';
import CommandPalette from './components/CommandPalette';

function AppContent() {
  const { currentView, selectedCampaign, newCampaignOpen, commandPaletteOpen } = useApp();

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <Dashboard />;
      case 'my-dashboard': return <MyDashboard />;
      case 'live-ops': return <LiveOps />;
      case 'campaigns': return <CampaignList />;
      case 'campaign-overview': return <CampaignOverview />;
      case 'analytics': return <Analytics />;
      case 'tasks': return <Tasks />;
      case 'daily-routines': return <DailyRoutines />;
      case 'mistake-logger': return <MistakeLogger />;
      case 'update-organizer': return <UpdateOrganizer />;
      case 'member-views': return <MemberViews />;
      case 'reports': return <Reports />;
      case 'archive': return <Archive />;
      case 'team': return <Team />;
      case 'settings': return <Settings />;
      case 'configuration': return <Configuration />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-zinc-50 overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        {renderView()}
      </main>
      {selectedCampaign && <CampaignDetail />}
      {newCampaignOpen && <NewCampaignModal />}
      {commandPaletteOpen && <CommandPalette />}
      <Chatbot />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
