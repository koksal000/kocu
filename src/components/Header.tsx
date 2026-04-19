'use client';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Logo } from '@/components/Logo';
import { useAppContext } from '@/contexts/AppContext';

export function Header() {
  const { currentProject } = useAppContext();

  return (
    <header className="flex h-14 items-center gap-4 border-b bg-background/95 px-4 lg:h-[60px] lg:px-6 sticky top-0 z-30 backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <SidebarTrigger className="flex @lg/main:hidden" />
        <Logo />
        <h1 className="font-headline text-lg font-semibold tracking-tight">
          CodeCrafter AI
        </h1>
      </div>
      {currentProject && (
        <div className="ml-4 text-sm text-muted-foreground hidden sm:block">
          / <span className="font-semibold text-foreground">{currentProject.name}</span>
        </div>
      )}
    </header>
  );
}
