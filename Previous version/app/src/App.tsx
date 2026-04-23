import { useAppStore } from '@/stores/useAppStore';
import AppShell from '@/components/layout/AppShell';
import HomePage from '@/pages/HomePage';
import GeneratePage from '@/pages/GeneratePage';
import ScriptPage from '@/pages/ScriptPage';
import EditPage from '@/pages/EditPage';
import AssetsPage from '@/pages/AssetsPage';
import CommunityPage from '@/pages/CommunityPage';

const pageMap: Record<string, React.ComponentType> = {
  home: HomePage,
  generate: GeneratePage,
  script: ScriptPage,
  edit: EditPage,
  assets: AssetsPage,
  community: CommunityPage,
};

function App() {
  const { activeNav } = useAppStore();
  const PageComponent = pageMap[activeNav] || HomePage;

  return (
    <AppShell>
      <PageComponent />
    </AppShell>
  );
}

export default App;
