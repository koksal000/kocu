'use client';
import {
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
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
  const { activePage, setActivePage, loadProject } = useAppContext();
  
  const navItems = [
    { id: 'editor', label: 'Editor', icon: FileCode },
    { id: 'chat', label: 'P2P Chat', icon: MessageSquare },
    { id: 'saved', label: 'Saved Apps', icon: Bookmark },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'about', label: 'About', icon: Info },
  ];

  const handleNewProject = () => {
    // A null project represents a new, unsaved project
    loadProject({
      id: '',
      name: 'New Project',
      code: `<!DOCTYPE html>
<html>
<head>
  <title>New Project</title>
</head>
<body>
  <h1>Hello, World!</h1>
</body>
</html>`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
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
          <Button onClick={handleNewProject}><FilePlus2/>New Project</Button>
          <SidebarMenu>
            {navItems.map(item => (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton
                  onClick={() => setActivePage(item.id as any)}
                  isActive={activePage === item.id}
                  tooltip={{ children: item.label, side: 'right' }}
                >
                  <item.icon />
                  <span>{item.label}</span>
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
