'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { generateCodeAction, refinePromptAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { useAppContext } from '@/contexts/AppContext';
import { Sparkles, Bot } from 'lucide-react';

export function PromptForm() {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const { toast } = useToast();
  const { setCode } = useAppContext();

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast({ title: 'Prompt is empty', description: 'Please enter a description of the app you want to create.', variant: 'destructive' });
      return;
    }
    setIsLoading(true);
    const result = await generateCodeAction(prompt);
    if (result.success && result.data) {
      setCode(result.data);
      toast({ title: 'Code Generated!', description: 'Your application is ready for preview.' });
    } else {
      toast({ title: 'Generation Failed', description: result.error, variant: 'destructive' });
    }
    setIsLoading(false);
  };
  
  const handleRefine = async () => {
    if (!prompt.trim()) {
      toast({ title: 'Prompt is empty', description: 'Please enter a prompt to refine.', variant: 'destructive' });
      return;
    }
    setIsRefining(true);
    const result = await refinePromptAction(prompt);
    if (result.success && result.data) {
        setPrompt(result.data);
        toast({ title: 'Prompt Refined!', description: 'Your prompt has been enhanced for better results.' });
    } else {
        toast({ title: 'Refinement Failed', description: result.error, variant: 'destructive' });
    }
    setIsRefining(false);
  }

  return (
    <div className="space-y-2">
      <Textarea
        placeholder="Describe the HTML application you want to create... e.g., 'a simple pomodoro timer with start, stop, and reset buttons'"
        value={prompt}
        onChange={e => setPrompt(e.target.value)}
        className="min-h-[80px] text-base"
        disabled={isLoading || isRefining}
      />
      <div className="flex justify-between items-center">
        <p className="text-xs text-muted-foreground">
          Tip: Be descriptive for best results. You can refine the prompt with AI.
        </p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRefine} disabled={isLoading || isRefining}>
            <Sparkles className={`mr-2 h-4 w-4 ${isRefining ? 'animate-spin' : ''}`} />
            Refine Prompt
          </Button>
          <Button onClick={handleGenerate} disabled={isLoading || isRefining}>
            <Bot className={`mr-2 h-4 w-4 ${isLoading ? 'animate-bounce' : ''}`} />
            {isLoading ? 'Generating...' : 'Generate'}
          </Button>
        </div>
      </div>
    </div>
  );
}
