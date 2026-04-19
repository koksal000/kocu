'use client';
import {
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/Logo';
import {
  FileCode,
  MessageSquare,
  Bookmark,
  Settings,
  Info,
  FilePlus2,
} from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import { Button } from './ui/button';

export function SidebarNav() {
  const { activePage, setActivePage, loadProject, playClickSound, hasNewFriendRequests } = useAppContext();
  const { isMobile, setOpenMobile } = useSidebar();
  
  const navItems = [
    { id: 'editor', label: 'Düzenleyici', icon: FileCode },
    { id: 'chat', label: 'P2P Sohbet', icon: MessageSquare },
    { id: 'saved', label: 'Kayıtlı Uygulamalar', icon: Bookmark },
    { id: 'settings', label: 'Ayarlar', icon: Settings },
    { id: 'about', label: 'Hakkında', icon: Info },
  ];

  const handleNewProject = () => {
    playClickSound();
    // A null project represents a new, unsaved project
    loadProject({
      id: '',
      name: 'Yeni Proje',
      code: `<!DOCTYPE html>
<html>
<head>
  <title>Yeni Proje</title>
</head>
<body>
  <h1>Merhaba, Dünya!</h1>
</body>
</html>`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    if (isMobile) {
      setOpenMobile(false);
    }
  }
  
  const handleNavClick = (page: any) => {
    playClickSound();
    setActivePage(page);
    if (isMobile) {
      setOpenMobile(false);
    }
  }

  return (
    <>
      <SidebarHeader className="border-b">
        <div className="flex items-center gap-2 p-2">
          <Logo />
          <span className="font-headline font-semibold">CodeCrafter AI</span>
        </div>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <div className="flex flex-col gap-4">
          <Button onClick={handleNewProject}><FilePlus2/>Yeni Proje</Button>
          <SidebarMenu>
            {navItems.map(item => (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton
                  onClick={() => handleNavClick(item.id as any)}
                  isActive={activePage === item.id}
                  tooltip={{ children: item.label, side: 'right' }}
                >
                  <item.icon />
                  <span>{item.label}</span>
                   {item.id === 'chat' && hasNewFriendRequests && (
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 flex h-3 w-3 group-data-[collapsible=icon]:right-1.5 group-data-[collapsible=icon]:top-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                    </span>
                  )}
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </div>
      </SidebarContent>
      <SidebarFooter>
        <p className="px-4 text-xs text-muted-foreground">
          &copy; 2024 Firebase Studio
        </p>
      </SidebarFooter>
    </>
  );
}
