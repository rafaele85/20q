import { useEffect } from 'react';
import {
  BrowserRouter as Router, Routes, Route, 
} from 'react-router-dom';
import { Landing } from './pages/Landing';
import { NewGame } from './pages/NewGame';
import { JoinGame } from './pages/JoinGame';
import { LobbyPage } from './pages/LobbyPage';
import { WordGenerationPage } from './pages/WordGenerationPage';
import { ActiveGamePage } from './pages/ActiveGamePage';
import Home from './pages/Home';
import * as socketService from './lib/socket';

const App = () => {
  useEffect(() => {
    // Connect socket once at app startup
    socketService.connect();
    
    // Cleanup on app unmount
    return () => {
      socketService.disconnect();
    };
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/new-game" element={<NewGame />} />
        <Route path="/join-game" element={<JoinGame />} />
        <Route path="/room/:roomId/lobby" element={<LobbyPage />} />
        <Route path="/room/:roomId/generating" element={<WordGenerationPage />} />
        <Route path="/room/:roomId/game" element={<ActiveGamePage />} />
        <Route path="/game" element={<Home />} />
      </Routes>
    </Router>
  );
};

export default App;
