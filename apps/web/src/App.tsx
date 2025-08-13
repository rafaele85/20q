import {
  BrowserRouter as Router, Routes, Route, 
} from 'react-router-dom';
import { Landing } from './pages/Landing';
import { NewGame } from './pages/NewGame';
import { JoinGame } from './pages/JoinGame';
import Home from './pages/Home';

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/new-game" element={<NewGame />} />
        <Route path="/join-game" element={<JoinGame />} />
        <Route path="/game" element={<Home />} />
      </Routes>
    </Router>
  );
};

export default App;
