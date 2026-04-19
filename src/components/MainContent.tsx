'use client';
import { useAppContext } from '@/contexts/AppContext';
import { EditorPage } from '@/components/pages/EditorPage';
import { ChatPage } from '@/components/pages/ChatPage';
import { SavedAppsPage } from '@/components/pages/SavedAppsPage';
import { SettingsPage } from '@/components/pages/SettingsPage';
import { AboutPage } from '@/components/pages/AboutPage';

export function MainContent() {
  const { activePage } = useAppContext();

  const renderPage = () => {
    switch (activePage) {
      case 'editor':
        return <EditorPage />;
      case 'chat':
        return <ChatPage />;
      case 'saved':
        return <SavedAppsPage />;
      case 'settings':
        return <SettingsPage />;
      case 'about':
        return <AboutPage />;
      default:
        return <EditorPage />;
    }
  };

  return <main className="flex-1 overflow-auto">{renderPage()}</main>;
}
