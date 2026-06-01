import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import KcalHome from "./pages/KcalHome";
import HabitsPage from "./pages/HabitsPage";
import InsightsPage from "./pages/InsightsPage";
import ProfilePage from "./pages/ProfilePage";
import JournalPage from "./pages/JournalPage";
import StatsPage from "./pages/StatsPage";
import AuthPage from "./pages/AuthPage";
import { AuthProvider } from "./context/AuthContext";
import Home from "./pages/Home"

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/nutrition" element={<KcalHome />} />
          <Route path="/habits" element={<HabitsPage/>}/>
          <Route path="/insights" element={<InsightsPage/>}/>
          <Route path="/profile" element={<ProfilePage/>}/>
          <Route path="/journal" element={<JournalPage/>}/>
          <Route path="/stats" element={<StatsPage/>}/>
          <Route path="/auth" element={<AuthPage/>}/>
          <Route path="/" element={<Home/>}/>
        </Routes>
      </Router>
    </AuthProvider>
   
  );
}

export default App;