'use client';

import { Header } from '@/components/Header';
import { SidebarNav } from '@/components/SidebarNav';
import { MainContent } from '@/components/MainContent';
import { Sidebar, SidebarProvider, SidebarInset } from '@/components/ui/sidebar';

export default function Home() {
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" className="transition-all duration-300">
        <SidebarNav />
      </Sidebar>
      <SidebarInset className="flex flex-col @container/main">
        <Header />
        <MainContent />
      </SidebarInset>
    </SidebarProvider>
  );
}
