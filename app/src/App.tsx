import AppShell from '@/components/layout/AppShell';
import HomePage from '@/pages/HomePage';
import GeneratePage from '@/pages/GeneratePage';
import ScriptPage from '@/pages/ScriptPage';
import EditPage from '@/pages/EditPage';
import AssetsPage from '@/pages/AssetsPage';
import CommunityPage from '@/pages/CommunityPage';
import { Navigate, Route, Routes } from 'react-router-dom';

function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/generate" element={<GeneratePage />} />
        <Route path="/script" element={<ScriptPage />} />
        <Route path="/script/:scriptId" element={<ScriptPage />} />
        <Route path="/edit" element={<EditPage />} />
        <Route path="/assets" element={<AssetsPage />} />
        <Route path="/community" element={<CommunityPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

export default App;
