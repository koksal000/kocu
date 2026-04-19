'use client';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { UserPlus, Send, MessageSquare } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { getDBKey, setDBKey } from '@/lib/db';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '../ui/card';
import { ScrollArea } from '../ui/scroll-area';
import { Label } from '../ui/label';

// NOT: Bu bir arayüz yer tutucusudur. Peer.js işlevselliği uygulanmamıştır.

const generatePeerId = () => Math.random().toString(36).substring(2, 10);

export function ChatPage() {
  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [peerId, setPeerId] = useState('');
  const [profilePic, setProfilePic] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const loadUserData = async () => {
      const storedUsername = await getDBKey('username');
      const storedPeerId = await getDBKey('peerId');
      const storedProfilePic = await getDBKey('profilePic');

      if (storedUsername && storedPeerId) {
        setUsername(storedUsername);
        setPeerId(storedPeerId);
        if (storedProfilePic) setProfilePic(storedProfilePic);
      } else {
        setIsSetupOpen(true);
      }
    };
    loadUserData();
  }, []);

  const handleSetup = async () => {
    if (!username.trim()) {
      toast({ title: "Kullanıcı adı gerekli", description: "Lütfen bir kullanıcı adı girin.", variant: "destructive" });
      return;
    }
    const newPeerId = generatePeerId();
    await setDBKey('username', username);
    await setDBKey('peerId', newPeerId);
    if (profilePic) await setDBKey('profilePic', profilePic);
    
    setPeerId(newPeerId);
    setIsSetupOpen(false);
    toast({ title: "Kurulum tamamlandı!", description: `Hoşgeldin, ${username}!` });
  };
  
  const handleProfilePicUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast({ title: "Dosya çok büyük", description: "Profil resmi 10MB'ın altında olmalıdır.", variant: "destructive" });
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => setProfilePic(event.target?.result as string);
      reader.readAsDataURL(file);
    }
  };


  return (
    <div className="flex h-full flex-col md:flex-row">
      <Dialog open={isSetupOpen}>
        <DialogContent 
            showCloseButton={false} 
            onEscapeKeyDown={e => e.preventDefault()} 
            onPointerDownOutside={e => e.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle>P2P Sohbete Hoş Geldiniz</DialogTitle>
            <DialogDescription>Arkadaşlarınızla bağlantı kurmaya başlamak için profilinizi ayarlayın.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex flex-col items-center gap-2">
                <Label htmlFor="profile-pic-upload" className="cursor-pointer rounded-full">
                  <Avatar className="h-24 w-24">
                    <AvatarImage src={profilePic ?? undefined} alt={username} />
                    <AvatarFallback>{username ? username.charAt(0).toUpperCase() : <UserPlus className="h-8 w-8"/>}</AvatarFallback>
                  </Avatar>
                </Label>
                <Input id="profile-pic-upload" type="file" accept="image/*" onChange={handleProfilePicUpload} className="hidden"/>
                <Button variant="outline" size="sm" onClick={() => document.getElementById('profile-pic-upload')?.click()}>
                    Resim seç
                </Button>
            </div>
            <div className="space-y-1.5">
                <Label htmlFor="username-input">Kullanıcı Adı</Label>
                <Input id="username-input" placeholder="Kullanıcı adınızı girin" value={username} onChange={(e) => setUsername(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSetup} className="w-full">Kaydet ve Devam Et</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Main Chat UI */}
      <div className="flex flex-col border-b md:w-1/3 md:border-r md:border-b-0">
        <div className="p-4 border-b">
          <div className="flex items-center gap-2">
            <Avatar>
              <AvatarImage src={profilePic ?? undefined} />
              <AvatarFallback>{username.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{username}</p>
              <p className="text-xs text-muted-foreground">ID: {peerId} (çevrimdışı)</p>
            </div>
            <Button variant="ghost" size="icon" className="ml-auto"><UserPlus/></Button>
          </div>
        </div>
        <ScrollArea className="flex-1">
          {/* Friend List Placeholder */}
          <div className="p-4 text-center text-muted-foreground">
             <p>Sohbete başlamak için arkadaş ekleyin.</p>
          </div>
        </ScrollArea>
      </div>

      <div className="flex w-full flex-1 flex-col bg-muted/20 md:w-2/3">
        <div className="flex-1 flex items-center justify-center p-4">
          <Card className="text-center w-full max-w-sm">
            <CardContent className="p-6">
                <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-medium">Sohbet için bir arkadaş seçin</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Konuşmalarınız burada görünecektir. P2P Sohbet işlevi şu anda geliştirme aşamasındadır.
                </p>
            </CardContent>
          </Card>
        </div>
        <div className="border-t p-4 bg-background">
          <div className="relative">
            <Input placeholder="Bir mesaj yazın... (özellik devre dışı)" disabled className="pr-24"/>
            <div className="absolute top-1/2 right-2 -translate-y-1/2 flex items-center gap-1">
              <Button disabled><Send /></Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
