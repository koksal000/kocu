'use client';
import { PromptForm } from '@/components/editor/PromptForm';
import { EditorToolbar } from '@/components/editor/EditorToolbar';
import { CodeView } from '@/components/editor/CodeView';
import { PreviewView } from '@/components/editor/PreviewView';
import { Chatbot } from '@/components/editor/Chatbot';
import { useState } from 'react';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Separator } from '../ui/separator';

export function EditorPage() {
  const [view, setView] = useState<'code' | 'preview'>('preview');

  return (
    <div className="flex h-full flex-col">
      <div className="p-4 border-b">
        <PromptForm />
      </div>
      <ResizablePanelGroup direction="vertical" className="flex-1">
        <ResizablePanel defaultSize={60}>
          <div className="h-full flex flex-col">
            <EditorToolbar view={view} setView={setView} />
            {view === 'code' ? <CodeView /> : <PreviewView />}
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={40} minSize={20}>
           <div className="h-full flex flex-col">
            <div className="flex items-center p-2 border-b">
                <h2 className="text-lg font-headline">AI Code Assistant</h2>
            </div>
            <Chatbot />
           </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
