import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import NewCircleModal from './components/NewCircleModal';
import DemoPlayer from './components/DemoPlayer';
import DemoCursor from './components/DemoCursor';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Circles from './pages/Circles';
import Circle from './pages/Circle';
import Sessions from './pages/Sessions';
import Room from './pages/Room';
import Reports from './pages/Reports';
import Report from './pages/Report';
import Impact from './pages/Impact';
import NotFound from './pages/NotFound';

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <div className="app">
      <div className="bg-grid" aria-hidden="true" />
      <Navbar />
      <main className="page" key={pathname}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/circles" element={<Circles />} />
          <Route path="/circles/:id" element={<Circle />} />
          <Route path="/sessions" element={<Sessions />} />
          <Route path="/room/:id" element={<Room />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/reports/:id" element={<Report />} />
          <Route path="/impact" element={<div className="page-inner"><Impact /></div>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <NewCircleModal />
      <DemoPlayer />
      <DemoCursor />
    </div>
  );
}
