'use client';
import { Button } from '@/components/ui/button';
import {
  Code,
  Eye,
  Copy,
  Download,
  Save,
  Undo,
  Redo,
  Expand,
} from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import { saveProject } from '@/lib/db';
import { v4 as uuidv4 } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import type { Project } from '@/types';

interface EditorToolbarProps {
  view: 'code' | 'preview';
  setView: (view: 'code' | 'preview') => void;
}

export function EditorToolbar({ view, setView }: EditorToolbarProps) {
  const { code, currentProject, setCurrentProject, undo, redo, canUndo, canRedo, playClickSound } = useAppContext();
  const { toast } = useToast();
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [projectName, setProjectName] = useState('');

  const handleCopy = () => {
    playClickSound();
    navigator.clipboard.writeText(code);
    toast({ title: 'Kod panoya kopyalandı!' });
  };

  const handleDownload = () => {
    playClickSound();
    const blob = new Blob([code], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentProject?.name.replace(/\s+/g, '_') || 'codecrafter-app'}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: 'İndirme başladı!' });
  };
  
  const openSaveModal = () => {
    playClickSound();
    setProjectName(currentProject?.name || 'Yeni Uygulamam');
    setIsSaveModalOpen(true);
  }

  const handleSave = async () => {
    playClickSound();
    if (!projectName.trim()) {
      toast({ title: "Proje adı gerekli", variant: 'destructive' });
      return;
    }
    
    let projectToSave: Project;
    if (currentProject && currentProject.id) {
        // Update existing project
        projectToSave = {
            ...currentProject,
            name: projectName,
            code,
            updatedAt: Date.now(),
        };
    } else {
        // Create new project
        projectToSave = {
            id: uuidv4(),
            name: projectName,
            code,
            createdAt: Date.now(),
            updatedAt: Date.now(),
        };
    }

    await saveProject(projectToSave);
    setCurrentProject(projectToSave);
    setIsSaveModalOpen(false);
    toast({ title: 'Proje Kaydedildi!', description: `"${projectName}" kaydedildi.` });
  };

  const handleFullScreen = () => {
    playClickSound();
    const element = document.getElementById(view === 'code' ? 'code-view-wrapper' : 'preview-view-iframe');
    if (element) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        element.requestFullscreen().catch(err => {
          toast({ title: 'Tam Ekran Hatası', description: err.message, variant: 'destructive' });
        });
      }
    }
  }

  const handleSetView = (newView: 'code' | 'preview') => {
    playClickSound();
    setView(newView);
  }

  const handleUndo = () => {
    playClickSound();
    undo();
  }

  const handleRedo = () => {
    playClickSound();
    redo();
  }

  return (
    <div className="flex items-center justify-between p-2 border-b bg-muted/30">
      <div className="flex items-center gap-1">
        <Button variant={view === 'code' ? 'secondary' : 'ghost'} size="icon" onClick={() => handleSetView('code')}>
          <Code className="h-4 w-4" />
        </Button>
        <Button variant={view === 'preview' ? 'secondary' : 'ghost'} size="icon" onClick={() => handleSetView('preview')}>
          <Eye className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={handleUndo} disabled={!canUndo}><Undo className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" onClick={handleRedo} disabled={!canRedo}><Redo className="h-4 w-4" /></Button>
        </div>
        
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={handleCopy}><Copy className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" onClick={handleDownload}><Download className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" onClick={openSaveModal}><Save className="h-4 w-4" /></Button>
        </div>

        <Button variant="ghost" size="icon" onClick={handleFullScreen}><Expand className="h-4 w-4" /></Button>
      </div>
      
      <Dialog open={isSaveModalOpen} onOpenChange={setIsSaveModalOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>{currentProject?.id ? 'Projeyi Yeniden Adlandır' : 'Yeni Projeyi Kaydet'}</DialogTitle>
            </DialogHeader>
            <Input 
                placeholder="Proje adını girin" 
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            />
            <DialogFooter>
                <Button variant="outline" onClick={() => setIsSaveModalOpen(false)}>İptal</Button>
                <Button onClick={handleSave}>Projeyi Kaydet</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
