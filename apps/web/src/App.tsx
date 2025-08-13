import {
  BrowserRouter as Router, Routes, Route, 
} from 'react-router-dom';
import { Landing } from './pages/Landing';
import Home from './pages/Home';

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/game" element={<Home />} />
      </Routes>
    </Router>
  );
};

export default App;
