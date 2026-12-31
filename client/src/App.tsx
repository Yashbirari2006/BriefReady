
import { Routes, Route } from "react-router-dom";
import Clarifications from "./pages/Clarifications";
import AppLayout from "./components/layout/AppLayout";

import Dashboard from "./pages/Dashboard";
import NewRequest from "./pages/NewRequest";
import Analysis from "./pages/Analysis";
import UpdatedRequirements from "./pages/UpdatedRequirements";
import BriefEditor from "./pages/BriefEditor";
import AllBriefs from "./pages/AllBriefs";
import Settings from "./pages/Settings";

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/new-request" element={<NewRequest />} />
        <Route path="/analysis" element={<Analysis />} />
        <Route path="/clarifications" element={<Clarifications />} />
        <Route path="/updated-requirements" element={<UpdatedRequirements />} />
        <Route path="/brief-editor" element={<BriefEditor />} />
        <Route path="/briefs" element={<AllBriefs />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

export default App;
