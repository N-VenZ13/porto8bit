import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { HeroSection } from './features/hero/HeroSection';
import { QuestsSection } from './features/quests/QuestsSection';
import { InventorySection } from './features/inventory/InventorySection';
import { ContactSection } from './features/comms/ContactSection';

// Admin Imports
import { AdminLayout } from './features/admin/AdminLayout';
import { Login } from './features/admin/Login';
import { Dashboard } from './features/admin/Dashboard';
import { QuestManager } from './features/admin/QuestManager';
import { SkillManager } from './features/admin/SkillManager';
import { MessageLog } from './features/admin/MessageLog';
import { Settings } from './features/admin/Settings';

function PublicPortfolio() {
  return (
    <Layout>
      <HeroSection />
      <div className="w-full h-8 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiMwMGZmMDAiIGZpbGwtb3BhY2l0eT0iMC4yIi8+PC9zdmc+')] my-8"></div>
      <QuestsSection />
      <div className="w-full h-8 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiMwMGZmMDAiIGZpbGwtb3BhY2l0eT0iMC4yIi8+PC9zdmc+')] my-8"></div>
      <InventorySection />
      <div className="w-full h-8 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiMwMGZmMDAiIGZpbGwtb3BhY2l0eT0iMC4yIi8+PC9zdmc+')] my-8"></div>
      <ContactSection />
    </Layout>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<PublicPortfolio />} />

        <Route path="/admin/login" element={<Login />} />

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="quests" element={<QuestManager />} />
          <Route path="skills" element={<SkillManager />} />
          <Route path="messages" element={<MessageLog />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
