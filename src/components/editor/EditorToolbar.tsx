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
import { v4 as uuidv4 } from 'uuid';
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
  const { code, currentProject, setCurrentProject, undo, redo, canUndo, canRedo } = useAppContext();
  const { toast } = useToast();
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [projectName, setProjectName] = useState('');

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    toast({ title: 'Code copied to clipboard!' });
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentProject?.name.replace(/\s+/g, '_') || 'codecrafter-app'}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: 'Download started!' });
  };
  
  const openSaveModal = () => {
    setProjectName(currentProject?.name || 'My New App');
    setIsSaveModalOpen(true);
  }

  const handleSave = async () => {
    if (!projectName.trim()) {
      toast({ title: "Project name required", variant: 'destructive' });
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
    toast({ title: 'Project Saved!', description: `"${projectName}" has been saved.` });
  };

  const handleFullScreen = () => {
    const element = document.getElementById(view === 'code' ? 'code-view-wrapper' : 'preview-view-iframe');
    if (element) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        element.requestFullscreen().catch(err => {
          toast({ title: 'Fullscreen Error', description: err.message, variant: 'destructive' });
        });
      }
    }
  }


  return (
    <div className="flex items-center justify-between p-2 border-b bg-muted/30">
      <div className="flex items-center gap-1">
        <Button variant={view === 'code' ? 'secondary' : 'ghost'} size="sm" onClick={() => setView('code')}>
          <Code className="mr-2 h-4 w-4" /> Code
        </Button>
        <Button variant={view === 'preview' ? 'secondary' : 'ghost'} size="sm" onClick={() => setView('preview')}>
          <Eye className="mr-2 h-4 w-4" /> Preview
        </Button>
      </div>

      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" onClick={handleFullScreen}><Expand className="h-4 w-4" /></Button>
        <div className="h-6 border-l mx-2"></div>
        <Button variant="ghost" size="icon" onClick={undo} disabled={!canUndo}><Undo className="h-4 w-4" /></Button>
        <Button variant="ghost" size="icon" onClick={redo} disabled={!canRedo}><Redo className="h-4 w-4" /></Button>
        <div className="h-6 border-l mx-2"></div>
        <Button variant="ghost" size="icon" onClick={handleCopy}><Copy className="h-4 w-4" /></Button>
        <Button variant="ghost" size="icon" onClick={handleDownload}><Download className="h-4 w-4" /></Button>
        <Button size="sm" onClick={openSaveModal}><Save className="mr-2 h-4 w-4" /> Save</Button>
      </div>
      
      <Dialog open={isSaveModalOpen} onOpenChange={setIsSaveModalOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>{currentProject?.id ? 'Rename Project' : 'Save New Project'}</DialogTitle>
            </DialogHeader>
            <Input 
                placeholder="Enter project name" 
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            />
            <DialogFooter>
                <Button variant="outline" onClick={() => setIsSaveModalOpen(false)}>Cancel</Button>
                <Button onClick={handleSave}>Save Project</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
