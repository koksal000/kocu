'use client';
import React, { createContext, useContext, useState, ReactNode, Dispatch, SetStateAction, useCallback, useEffect } from 'react';
import type { Project, FriendRequest } from '@/types';
import { useToast } from '@/hooks/use-toast';
import useLocalStorage from '@/hooks/use-local-storage';
import { getDBKey, setDBKey } from '@/lib/db';

export type Page = 'editor' | 'chat' | 'saved' | 'settings' | 'about';
export type Theme = 'light' | 'dark' | 'system';
export type UiSize = 'small' | 'medium' | 'large';

type CodeHistory = {
  past: string[];
  present: string;
  future: string[];
};

let audioCtx: AudioContext | null = null;

const playGeneratedClick = () => {
    if (typeof window === 'undefined') return;
    if (!audioCtx) {
        try {
            audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        } catch(e) {
            console.error("Web Audio API is not supported in this browser.");
            return;
        }
    }
    
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    const now = audioCtx.currentTime;

    // First oscillator
    const osc1 = audioCtx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(1000, now);
    osc1.frequency.exponentialRampToValueAtTime(400, now + 0.1);

    // Second oscillator for a bit of 'snap'
    const osc2 = audioCtx.createOscillator();
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(1200, now);
    osc2.frequency.exponentialRampToValueAtTime(200, now + 0.08);

    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.3, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    const gainNode2 = audioCtx.createGain();
    gainNode2.gain.setValueAtTime(0.1, now);
    gainNode2.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc1.connect(gainNode);
    osc2.connect(gainNode2);
    gainNode.connect(audioCtx.destination);
    gainNode2.connect(audioCtx.destination);
    
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.1);
    osc2.stop(now + 0.08);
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

  uiSize: UiSize;
  setUiSize: (size: UiSize) => void;

  soundEffectsEnabled: boolean;
  setSoundEffectsEnabled: (enabled: boolean) => void;
  playClickSound: () => void;

  apiKey: string;
  setApiKey: (key: string) => void;

  friendRequests: FriendRequest[];
  setFriendRequests: Dispatch<SetStateAction<FriendRequest[]>>;
  hasNewFriendRequests: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const initialCode = `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CodeCrafter AI'a Hoş Geldiniz</title>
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
        <h1>CodeCrafter AI'a Hoş Geldiniz</h1>
        <p>Başlamak için yukarıya bir istem yazın ve "Oluştur"a tıklayın.</p>
    </div>
</body>
</html>`;

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [activePage, setActivePage] = useState<Page>('editor');
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const { toast } = useToast();
  
  const [theme, setTheme] = useLocalStorage<Theme>('theme', 'dark');
  const [uiSize, setUiSize] = useLocalStorage<UiSize>('uiSize', 'medium');
  const [soundEffectsEnabled, setSoundEffectsEnabled] = useLocalStorage<boolean>('soundEffects', true);
  const [apiKey, setApiKeyState] = useState('');

  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const hasNewFriendRequests = friendRequests.length > 0;


  const [history, setHistory] = useState<CodeHistory>({
    past: [],
    present: initialCode,
    future: [],
  });

  useEffect(() => {
    const loadInitialData = async () => {
      const storedApiKey = await getDBKey('geminiApiKey');
      if(storedApiKey) setApiKeyState(storedApiKey);

      const storedRequests = await getDBKey('friend-requests');
      if (storedRequests && Array.isArray(storedRequests)) {
        setFriendRequests(storedRequests);
      }
    };
    loadInitialData();
  }, []);

  const setApiKey = (key: string) => {
    setApiKeyState(key);
    setDBKey('geminiApiKey', key);
  }

  const playClickSound = useCallback(() => {
    if (soundEffectsEnabled) {
      playGeneratedClick();
    }
  }, [soundEffectsEnabled]);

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
      title: "Proje Yüklendi",
      description: `"${project.name}" şimdi düzenleyicide aktif.`,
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

  useEffect(() => {
    const root = window.document.documentElement;
    root.dataset.uiSize = uiSize;
  }, [uiSize]);


  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  return (
    <AppContext.Provider value={{ 
      activePage, setActivePage,
      currentProject, setCurrentProject, loadProject,
      code: history.present, setCode,
      history, undo, redo, canUndo, canRedo,
      theme, setTheme,
      uiSize, setUiSize,
      soundEffectsEnabled, setSoundEffectsEnabled, playClickSound,
      apiKey, setApiKey,
      friendRequests, setFriendRequests, hasNewFriendRequests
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
