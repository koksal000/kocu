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
  const { setCode, playClickSound } = useAppContext();

  const handleGenerate = async () => {
    playClickSound();
    if (!prompt.trim()) {
      toast({ title: 'İstem boş', description: 'Lütfen oluşturmak istediğiniz uygulamanın bir açıklamasını girin.', variant: 'destructive' });
      return;
    }
    setIsLoading(true);
    const result = await generateCodeAction(prompt);
    if (result.success && result.data) {
      setCode(result.data);
      toast({ title: 'Kod Oluşturuldu!', description: 'Uygulamanız önizlemeye hazır.' });
    } else {
      toast({ title: 'Oluşturma Başarısız', description: result.error, variant: 'destructive' });
    }
    setIsLoading(false);
  };
  
  const handleRefine = async () => {
    playClickSound();
    if (!prompt.trim()) {
      toast({ title: 'İstem boş', description: 'Lütfen iyileştirmek için bir istem girin.', variant: 'destructive' });
      return;
    }
    setIsRefining(true);
    const result = await refinePromptAction(prompt);
    if (result.success && result.data) {
        setPrompt(result.data);
        toast({ title: 'İstem İyileştirildi!', description: 'İsteminiz daha iyi sonuçlar için geliştirildi.' });
    } else {
        toast({ title: 'İyileştirme Başarısız', description: result.error, variant: 'destructive' });
    }
    setIsRefining(false);
  }

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">
        İpucu: En iyi sonuçlar için açıklayıcı olun. İsteminizi yapay zeka ile iyileştirebilirsiniz.
      </p>
      <Textarea
        placeholder="Oluşturmak istediğiniz HTML uygulamasını tanımlayın... örn., 'başlat, durdur ve sıfırla düğmeleri olan basit bir pomodoro zamanlayıcısı'"
        value={prompt}
        onChange={e => setPrompt(e.target.value)}
        className="min-h-[80px] text-base"
        disabled={isLoading || isRefining}
      />
      <div className="flex justify-end items-center">
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRefine} disabled={isLoading || isRefining}>
            <Sparkles className={`mr-2 h-4 w-4 ${isRefining ? 'animate-spin' : ''}`} />
            İstemi İyileştir
          </Button>
          <Button onClick={handleGenerate} disabled={isLoading || isRefining}>
            <Bot className={`mr-2 h-4 w-4 ${isLoading ? 'animate-bounce' : ''}`} />
            {isLoading ? 'Oluşturuluyor...' : 'Oluştur'}
          </Button>
        </div>
      </div>
    </div>
  );
}
