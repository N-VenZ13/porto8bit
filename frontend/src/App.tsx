import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { HeroSection } from './features/hero/HeroSection';
import { QuestsSection } from './features/quests/QuestsSection';
import { InventorySection } from './features/inventory/InventorySection';
import { ContactSection } from './features/comms/ContactSection';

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

        {/* The admin panel lives on the `fullstack-archive` branch. */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
