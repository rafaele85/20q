import { useEffect } from 'react';
import {
  BrowserRouter as Router, Routes, Route, Navigate,
} from 'react-router-dom';
import { Landing } from './pages/Landing';
import { NewGame } from './pages/NewGame';
import { JoinGame } from './pages/JoinGame';
import { LobbyPage } from './pages/LobbyPage';
import { WordGenerationPage } from './pages/WordGenerationPage';
import { ActiveGamePage } from './pages/ActiveGamePage';
import Home from './pages/Home';
import * as socketService from './lib/socket';
import { DEFAULT_LANGUAGE } from '@20q/types';
import './i18n/i18nIndex';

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
        {/* Redirect root to default language */}
        <Route path="/" element={<Navigate to={`/${DEFAULT_LANGUAGE}/`} replace />} />
        
        {/* Language-aware routes */}
        <Route path="/:lang/" element={<Landing />} />
        <Route path="/:lang/new-game" element={<NewGame />} />
        <Route path="/:lang/join-game" element={<JoinGame />} />
        <Route path="/:lang/room/:roomId/lobby" element={<LobbyPage />} />
        <Route path="/:lang/room/:roomId/generating" element={<WordGenerationPage />} />
        <Route path="/:lang/room/:roomId/game" element={<ActiveGamePage />} />
        <Route path="/:lang/game" element={<Home />} />
      </Routes>
    </Router>
  );
};

export default App;
