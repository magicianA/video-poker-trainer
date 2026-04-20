import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Navigation } from './components/Navigation';
import { TrainingMode } from './pages/TrainingMode';
import { PlayMode } from './pages/PlayMode';
import { StrategyGuide } from './pages/StrategyGuide';
import { SimulatorMode } from './pages/SimulatorMode';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-950">
        <Navigation />
        <Routes>
          <Route path="/" element={<TrainingMode />} />
          <Route path="/play" element={<PlayMode />} />
          <Route path="/strategy" element={<StrategyGuide />} />
          <Route path="/simulator" element={<SimulatorMode />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
