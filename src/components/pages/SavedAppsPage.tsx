'use client';
import { useEffect, useState } from 'react';
import { getProjects, deleteProject, clearProjectData } from '@/lib/db';
import type { Project } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { MoreVertical, Trash2, Eraser, FileCode, Clock, Bookmark } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { useAppContext } from '@/contexts/AppContext';

export function SavedAppsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const { loadProject } = useAppContext();
  const { toast } = useToast();

  useEffect(() => {
    loadSavedProjects();
  }, []);

  const loadSavedProjects = async () => {
    const savedProjects = await getProjects();
    setProjects(savedProjects);
  };

  const handleDelete = async (id: string, name: string) => {
    await deleteProject(id);
    toast({
      title: 'Project Deleted',
      description: `"${name}" has been removed.`,
    });
    loadSavedProjects();
  };
  
  const handleClearData = async (id: string, name: string) => {
    await clearProjectData(id);
     toast({
      title: 'Project Data Cleared',
      description: `Local storage data for "${name}" has been cleared.`,
    });
  }

  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }

  return (
    <div className="p-4 lg:p-6 h-full">
      <h1 className="text-2xl font-headline mb-4">Saved Applications</h1>
      {projects.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {projects.map(project => (
            <Card key={project.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="font-headline">{project.name}</CardTitle>
                    <CardDescription>
                      Updated {new Date(project.updatedAt).toLocaleDateString()}
                    </CardDescription>
                  </div>
                   <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <AlertDialog>
                          <AlertDialogTrigger asChild>
                             <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                <Trash2 className="mr-2 h-4 w-4"/>Delete Project
                              </DropdownMenuItem>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete the project "{project.name}". This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(project.id, project.name)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>

                        <DropdownMenuItem onClick={() => handleClearData(project.id, project.name)}>
                            <Eraser className="mr-2 h-4 w-4"/>Clear Saved Data
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground space-y-2">
                    <div className="flex items-center gap-2">
                        <FileCode className="h-4 w-4" />
                        <span>Code Size: {formatBytes(project.code.length)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        <span>Created: {new Date(project.createdAt).toLocaleDateString()}</span>
                    </div>
                </div>
                <Button className="w-full mt-4" onClick={() => loadProject(project)}>
                  Load in Editor
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground border-2 border-dashed rounded-lg p-8">
            <Bookmark className="h-12 w-12 mb-4" />
            <h2 className="text-xl font-semibold">No Saved Applications</h2>
            <p>Your saved projects will appear here. Create an app and click "Save" in the editor!</p>
        </div>
      )}
    </div>
  );
}
