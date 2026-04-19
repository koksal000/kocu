'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, User, Sparkles, Pencil } from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import { editCodeAction, enhanceCodeAction } from '@/app/actions';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Label } from '../ui/label';

type Message = {
  sender: 'user' | 'ai';
  text: string;
};

type ChatMode = 'chat' | 'edit' | 'enhance';

export function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<ChatMode>('chat');
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { code, setCode, playClickSound } = useAppContext();
  const { toast } = useToast();

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() && mode !== 'enhance') return;
    
    playClickSound();

    const userMessage: Message = { sender: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    let result: { success: boolean, data?: string, error?: string };

    try {
        if (mode === 'edit') {
            result = await editCodeAction(code, input);
        } else if (mode === 'enhance') {
            // "Enhance" does not use user input text, just triggers the enhancement
            result = await enhanceCodeAction(code);
        } else { // 'chat' mode
            // Placeholder for conversational chat with history
            result = { success: true, data: "Sohbet özelliği şu anda geliştirme aşamasındadır. Şimdilik 'Kodu Düzenle' veya 'Kodu Geliştir' modlarını deneyin."};
        }

        if (result.success && result.data) {
            if(mode === 'edit' || mode === 'enhance') {
                setCode(result.data);
                toast({ title: `Kod ${mode === 'edit' ? 'Düzenlendi' : 'Geliştirildi'}!`, description: `Yapay zeka yardımcısı kodunuzu güncelledi.` });
            }
            setMessages(prev => [...prev, { sender: 'ai', text: result.data as string }]);
        } else {
            toast({ title: `AI Eylemi Başarısız`, description: result.error, variant: 'destructive' });
            setMessages(prev => [...prev, { sender: 'ai', text: result.error || "Bilinmeyen bir hata oluştu."}]);
        }

    } catch (error: any) {
        toast({ title: 'Hata', description: error.message, variant: 'destructive' });
        setMessages(prev => [...prev, { sender: 'ai', text: error.message }]);
    } finally {
        setIsLoading(false);
    }
  };

  const getModeDescription = () => {
    switch(mode) {
      case 'chat': return "Kodunuz hakkında yapay zeka ile konuşun.";
      case 'edit': return "Yapay zekaya kodda belirli değişiklikler yapması için talimat verin.";
      case 'enhance': return "Yapay zekanın kodu önemli ölçüde genişletmesine ve iyileştirmesine izin verin.";
    }
  }

  return (
    <div className="flex h-full flex-col">
      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-4">
          {messages.map((message, index) => (
            <div key={index} className={`flex items-start gap-3 ${message.sender === 'user' ? 'justify-end' : ''}`}>
              {message.sender === 'ai' && <Bot className="h-6 w-6 shrink-0 text-primary" />}
              <div className={`rounded-lg p-3 text-sm ${
                  message.sender === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : `bg-secondary ${(mode === 'edit' || mode === 'enhance') && index === messages.length-1 ? 'hidden' : ''}`
                }`}
              >
                <p>{message.text}</p>
              </div>
              {message.sender === 'user' && <User className="h-6 w-6 shrink-0" />}
            </div>
          ))}
           {isLoading && (
                <div className="flex items-start gap-3">
                    <Bot className="h-6 w-6 shrink-0 text-primary animate-pulse" />
                    <div className="rounded-lg p-3 text-sm bg-secondary">
                        <div className="h-2 w-4 bg-muted-foreground/30 rounded animate-pulse"></div>
                    </div>
                </div>
           )}
        </div>
      </ScrollArea>
      <div className="border-t p-4">
        <form onSubmit={handleSendMessage} className="space-y-4">
            <RadioGroup defaultValue="chat" onValueChange={(value: ChatMode) => setMode(value)} className="flex gap-4">
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="chat" id="r1" />
                    <Label htmlFor="r1">Sohbet</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="edit" id="r2" />
                    <Label htmlFor="r2">Kodu Düzenle</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="enhance" id="r3" />
                    <Label htmlFor="r3">Kodu Geliştir</Label>
                </div>
            </RadioGroup>
          <div className="relative">
            <Input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder={getModeDescription()}
              disabled={isLoading || mode === 'enhance'}
              className="pr-24"
            />
            <Button type="submit" size="sm" className="absolute right-1 top-1/2 -translate-y-1/2" disabled={isLoading || (mode !== 'enhance' && !input.trim())}>
              {
                mode === 'edit' ? <Pencil className="h-4 w-4" /> : 
                mode === 'enhance' ? <Sparkles className="h-4 w-4" /> :
                'Gönder'
              }
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
