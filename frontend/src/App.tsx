import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { HeroSection } from './features/hero/HeroSection';
import { QuestsSection } from './features/quests/QuestsSection';
import { InventorySection } from './features/inventory/InventorySection';
import { ContactSection } from './features/comms/ContactSection';
import { ArcadeSection } from './features/arcade/ArcadeSection';
import { BootScreen } from './features/boot/BootScreen';
import { shouldShowBootScreen } from './features/boot/bootSession';
import { useState } from 'react';

function PublicPortfolio() {
  return (
    <Layout>
      <HeroSection />
      <div className="w-full h-8 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiMwMGZmMDAiIGZpbGwtb3BhY2l0eT0iMC4yIi8+PC9zdmc+')] my-8"></div>
      <QuestsSection />
      <div className="w-full h-8 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiMwMGZmMDAiIGZpbGwtb3BhY2l0eT0iMC4yIi8+PC9zdmc+')] my-8"></div>
      <InventorySection />
      <div className="w-full h-8 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiMwMGZmMDAiIGZpbGwtb3BhY2l0eT0iMC4yIi8+PC9zdmc+')] my-8"></div>
      <ArcadeSection />
      <div className="w-full h-8 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiMwMGZmMDAiIGZpbGwtb3BhY2l0eT0iMC4yIi8+PC9zdmc+')] my-8"></div>
      <ContactSection />
    </Layout>
  );
}

function App() {
  const [booting, setBooting] = useState(shouldShowBootScreen);

  const finishBoot = () => {
    setBooting(false);
    // The scroll lock swallowed any #section jump in the URL; honour it now.
    if (window.location.hash) {
      requestAnimationFrame(() => document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView());
    }
  };

  return (
    <Router>
      {booting && <BootScreen onDone={finishBoot} />}
      <Routes>
        <Route path="/" element={<PublicPortfolio />} />

        {/* The admin panel lives on the `fullstack-archive` branch. */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
