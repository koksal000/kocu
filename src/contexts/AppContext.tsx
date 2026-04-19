'use client';
import React, { createContext, useContext, useState, ReactNode, Dispatch, SetStateAction, useCallback, useEffect } from 'react';
import type { Project } from '@/types';
import { useToast } from '@/hooks/use-toast';
import useLocalStorage from '@/hooks/use-local-storage';

export type Page = 'editor' | 'chat' | 'saved' | 'settings' | 'about';
export type Theme = 'light' | 'dark' | 'system';

type CodeHistory = {
  past: string[];
  present: string;
  future: string[];
};

interface AppContextType {
  activePage: Page;
  setActivePage: (page: Page) => void;
  
  currentProject: Project | null;
  setCurrentProject: Dispatch<SetStateAction<Project | null>>;
  loadProject: (project: Project) => void;
  
  code: string;
  setCode: (code: string, fromHistory?: boolean) => void;
  
  history: CodeHistory;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;

  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const initialCode = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to CodeCrafter AI</title>
    <style>
        body { 
          font-family: 'Inter', sans-serif;
          display: flex;
          justify-content: center;
          align-items: center;
          height: 100vh;
          background-color: #181C1E;
          color: #f0f0f0;
          margin: 0;
          text-align: center;
        }
        .container { 
          padding: 2rem;
        }
        h1 {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 3rem;
          color: #4D8CE6;
          margin-bottom: 1rem;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Welcome to CodeCrafter AI</h1>
        <p>Start by writing a prompt above and click "Generate".</p>
    </div>
</body>
</html>`;

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [activePage, setActivePage] = useState<Page>('editor');
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const { toast } = useToast();
  const [theme, setTheme] = useLocalStorage<Theme>('theme', 'dark');

  const [history, setHistory] = useState<CodeHistory>({
    past: [],
    present: initialCode,
    future: [],
  });

  const resetHistory = (initialCode: string) => {
    setHistory({ past: [], present: initialCode, future: [] });
  }

  const setCode = useCallback((newCode: string, fromHistory: boolean = false) => {
    if (fromHistory) {
      setHistory(h => ({ ...h, present: newCode }));
    } else {
      setHistory(h => {
        if (newCode === h.present) return h;
        return {
          past: [...h.past, h.present],
          present: newCode,
          future: [],
        };
      });
    }
  }, []);

  const undo = useCallback(() => {
    setHistory(h => {
      const { past, present, future } = h;
      if (past.length === 0) return h;
      const previous = past[past.length - 1];
      const newPast = past.slice(0, past.length - 1);
      return {
        past: newPast,
        present: previous,
        future: [present, ...future],
      };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory(h => {
      const { past, present, future } = h;
      if (future.length === 0) return h;
      const next = future[0];
      const newFuture = future.slice(1);
      return {
        past: [...past, present],
        present: next,
        future: newFuture,
      };
    });
  }, []);

  const loadProject = (project: Project) => {
    setCurrentProject(project);
    resetHistory(project.code);
    setActivePage('editor');
    toast({
      title: "Project Loaded",
      description: `"${project.name}" is now active in the editor.`,
    })
  }
  
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
  }, [theme]);


  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  return (
    <AppContext.Provider value={{ 
      activePage, setActivePage,
      currentProject, setCurrentProject, loadProject,
      code: history.present, setCode,
      history, undo, redo, canUndo, canRedo,
      theme, setTheme
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
