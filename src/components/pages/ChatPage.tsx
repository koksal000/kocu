'use client';
import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { UserPlus, Send, MessageSquare, Users, Check, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { getDBKey, setDBKey } from '@/lib/db';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '../ui/card';
import { ScrollArea } from '../ui/scroll-area';
import { Label } from '../ui/label';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import type { Friend, FriendRequest, ChatMessage } from '@/types';
import { useAppContext } from '@/contexts/AppContext';

// Mock Data
const MOCK_FRIENDS: Friend[] = [
  { id: 'friend-1', username: 'Ali Veli', status: 'online', profilePic: 'https://i.pravatar.cc/150?u=friend-1' },
  { id: 'friend-2', username: 'Ayşe Yılmaz', status: 'offline', profilePic: 'https://i.pravatar.cc/150?u=friend-2' },
];

const MOCK_MESSAGES: Record<string, ChatMessage[]> = {
  'friend-1': [
    { id: 'msg-1', sender: 'friend-1', text: 'Selam! Naber?', timestamp: Date.now() - 60000 },
    { id: 'msg-2', sender: 'me', text: 'İyilik, senden naber?', timestamp: Date.now() - 30000 },
  ],
};

const generatePeerId = () => Math.random().toString(36).substring(2, 10);

export function ChatPage() {
  // User Profile State
  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [peerId, setPeerId] = useState('');
  const [profilePic, setProfilePic] = useState<string | null>(null);
  
  // App Context
  const { friendRequests, setFriendRequests, hasNewFriendRequests, playClickSound } = useAppContext();
  const { toast } = useToast();

  // Chat UI State
  const [friends, setFriends] = useState<Friend[]>(MOCK_FRIENDS);
  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>(MOCK_MESSAGES);
  const [activeChat, setActiveChat] = useState<Friend | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const [newFriendId, setNewFriendId] = useState('');

  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Initial user data loading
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
    
    // Simulate receiving a friend request for demonstration
    if (friendRequests.length === 0) {
      setTimeout(() => {
        setFriendRequests([{ id: 'request-1', username: 'Zeynep Kaya', profilePic: 'https://i.pravatar.cc/150?u=request-1' }]);
      }, 5000);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Scroll to bottom of chat
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight });
    }
  }, [messages, activeChat]);

  const handleSetup = async () => {
    playClickSound();
    if (!username.trim()) {
      toast({ title: "Kullanıcı adı gerekli", description: "Lütfen bir kullanıcı adı girin.", variant: "destructive" });
      return;
    }
    const newPeerId = `p2p-${generatePeerId()}`;
    await setDBKey('username', username);
    await setDBKey('peerId', newPeerId);
    if (profilePic) await setDBKey('profilePic', profilePic);
    
    setPeerId(newPeerId);
    setIsSetupOpen(false);
    toast({ title: "Kurulum tamamlandı!", description: `Hoş geldin, ${username}!` });
  };
  
  const handleProfilePicUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        toast({ title: "Dosya çok büyük", description: "Lütfen 2MB'den küçük bir resim seçin.", variant: "destructive" });
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => setProfilePic(event.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAcceptRequest = (request: FriendRequest) => {
    playClickSound();
    setFriendRequests(prev => prev.filter(r => r.id !== request.id));
    const newFriend: Friend = { ...request, status: 'offline' }; // Assume offline until a real connection is made
    setFriends(prev => [...prev, newFriend]);
    toast({ title: "İstek Kabul Edildi", description: `${request.username} artık arkadaş listende.` });
  };

  const handleRejectRequest = (request: FriendRequest) => {
    playClickSound();
    setFriendRequests(prev => prev.filter(r => r.id !== request.id));
    toast({ title: "İstek Reddedildi" });
  };
  
  const handleAddFriend = (e: React.FormEvent) => {
    e.preventDefault();
    playClickSound();
    if (!newFriendId.trim()) return;
    toast({ title: "Arkadaş İsteği Gönderildi (Simülasyon)", description: `${newFriendId} ID'li kullanıcıya istek gönderildi.` });
    setNewFriendId('');
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !activeChat) return;

    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'me',
      text: messageInput,
      timestamp: Date.now(),
    };

    setMessages(prev => ({
      ...prev,
      [activeChat.id]: [...(prev[activeChat.id] || []), newMessage],
    }));
    setMessageInput('');

    // Simulate a reply
    setTimeout(() => {
      const replyMessage: ChatMessage = {
        id: `msg-reply-${Date.now()}`,
        sender: activeChat.id,
        text: "Bu otomatik bir yanıttır. P2P bağlantısı simüle edilmektedir.",
        timestamp: Date.now(),
      };
      setMessages(prev => ({
        ...prev,
        [activeChat.id]: [...(prev[activeChat.id] || []), replyMessage],
      }));
    }, 1500);
  };
  
  const copyPeerId = () => {
    playClickSound();
    navigator.clipboard.writeText(peerId);
    toast({ title: "Kullanıcı ID'si Kopyalandı" });
  }

  return (
    <div className="flex h-full flex-col">
      <Dialog open={isSetupOpen}>
        <DialogContent showCloseButton={false} onEscapeKeyDown={e => e.preventDefault()} onPointerDownOutside={e => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle>P2P Sohbete Hoş Geldiniz</DialogTitle>
            <DialogDescription>Arkadaşlarınızla bağlantı kurmaya başlamak için profilinizi ayarlayın.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
             <div className="flex flex-col items-center gap-2">
                <Label htmlFor="profile-pic-upload" className="cursor-pointer rounded-full"><Avatar className="h-24 w-24"><AvatarImage src={profilePic ?? undefined} alt={username} /><AvatarFallback>{username ? username.charAt(0).toUpperCase() : <UserPlus className="h-8 w-8"/>}</AvatarFallback></Avatar></Label>
                <Input id="profile-pic-upload" type="file" accept="image/*" onChange={handleProfilePicUpload} className="hidden"/>
                <Button variant="outline" size="sm" onClick={() => document.getElementById('profile-pic-upload')?.click()}>Resim seç</Button>
            </div>
            <div className="space-y-1.5">
                <Label htmlFor="username-input">Kullanıcı Adı</Label>
                <Input id="username-input" placeholder="Kullanıcı adınızı girin" value={username} onChange={(e) => setUsername(e.target.value)} />
            </div>
          </div>
          <DialogFooter><Button onClick={handleSetup} className="w-full">Kaydet ve Devam Et</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Top Bar & Friends Drawer */}
      <div className="border-b p-2">
        <Collapsible>
          <div className="flex justify-between items-center">
             <div className="flex items-center gap-3 overflow-hidden">
              <Avatar><AvatarImage src={profilePic ?? undefined} /><AvatarFallback>{username.charAt(0)}</AvatarFallback></Avatar>
              <div className="overflow-hidden">
                <p className="font-semibold truncate">{username}</p>
                <p className="text-xs text-muted-foreground font-mono cursor-pointer truncate" onClick={copyPeerId} title="Kopyalamak için tıkla">{peerId}</p>
              </div>
            </div>
            <CollapsibleTrigger asChild>
                <Button variant="ghost" className="relative flex-shrink-0">
                    <Users className="mr-2"/> Arkadaş Listesi
                    {hasNewFriendRequests && <span className="absolute -top-1 -right-1 flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span></span>}
                </Button>
            </CollapsibleTrigger>
          </div>
          <CollapsibleContent className="mt-2">
            <Card>
                <CardContent className="p-2">
                    <Tabs defaultValue="friends">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="friends">Arkadaşlar</TabsTrigger>
                            <TabsTrigger value="requests" className="relative">
                                İstekler {hasNewFriendRequests && <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 p-0 justify-center">{friendRequests.length}</Badge>}
                            </TabsTrigger>
                        </TabsList>
                        <TabsContent value="friends" className="mt-2">
                           <form onSubmit={handleAddFriend} className="flex gap-2 p-2 border-b">
                               <Input placeholder="Arkadaş ID'si ile ekle" value={newFriendId} onChange={e => setNewFriendId(e.target.value)} />
                               <Button type="submit" size="icon"><UserPlus/></Button>
                           </form>
                           <ScrollArea className="h-48">
                            <div className="p-2 space-y-2">
                               {friends.map(friend => (
                                   <button key={friend.id} onClick={() => { playClickSound(); setActiveChat(friend); }} className={`w-full flex items-center gap-3 p-2 rounded-md text-left transition-colors hover:bg-muted ${activeChat?.id === friend.id ? 'bg-muted' : ''}`}>
                                       <Avatar className="h-9 w-9"><AvatarImage src={friend.profilePic} /><AvatarFallback>{friend.username.charAt(0)}</AvatarFallback></Avatar>
                                       <div className="flex-1 text-left"><p className="font-medium">{friend.username}</p><p className={`text-xs ${friend.status === 'online' ? 'text-green-500' : 'text-muted-foreground'}`}>{friend.status}</p></div>
                                   </button>
                               ))}
                            </div>
                           </ScrollArea>
                        </TabsContent>
                         <TabsContent value="requests" className="mt-2">
                            <ScrollArea className="h-48">
                                <div className="p-2 space-y-2">
                                {friendRequests.length === 0 && <p className="text-center text-sm text-muted-foreground py-4">Yeni arkadaş isteği yok.</p>}
                                {friendRequests.map(req => (
                                    <div key={req.id} className="w-full flex items-center gap-3 p-2 rounded-md">
                                        <Avatar className="h-9 w-9"><AvatarImage src={req.profilePic} /><AvatarFallback>{req.username.charAt(0)}</AvatarFallback></Avatar>
                                        <p className="flex-1 font-medium">{req.username}</p>
                                        <Button size="icon" variant="ghost" className="text-green-500 hover:text-green-500 hover:bg-green-500/10" onClick={() => handleAcceptRequest(req)}><Check/></Button>
                                        <Button size="icon" variant="ghost" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleRejectRequest(req)}><X/></Button>
                                    </div>
                                ))}
                                </div>
                            </ScrollArea>
                         </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
          </CollapsibleContent>
        </Collapsible>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-muted/20 overflow-y-auto">
        {!activeChat ? (
          <div className="m-auto text-center p-4">
            <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium">Sohbet seçilmedi</h3>
            <p className="mt-1 text-sm text-muted-foreground">Sohbete başlamak için bir arkadaş seçin.</p>
          </div>
        ) : (
          <>
            <div className="p-3 border-b flex items-center gap-3 bg-background/95 backdrop-blur-sm sticky top-0">
              <Avatar><AvatarImage src={activeChat.profilePic} /><AvatarFallback>{activeChat.username.charAt(0)}</AvatarFallback></Avatar>
              <div>
                <p className="font-semibold">{activeChat.username}</p>
                <p className={`text-xs font-medium ${activeChat.status === 'online' ? 'text-green-500' : 'text-muted-foreground'}`}>{activeChat.status}</p>
              </div>
            </div>
            <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
              <div className="space-y-4">
                {(messages[activeChat.id] || []).map(msg => (
                  <div key={msg.id} className={`flex items-end gap-2 ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                    {msg.sender !== 'me' && <Avatar className="h-8 w-8"><AvatarImage src={activeChat.profilePic} /><AvatarFallback>{activeChat.username.charAt(0)}</AvatarFallback></Avatar>}
                    <div className={`max-w-xs md:max-w-md rounded-lg p-3 text-sm ${msg.sender === 'me' ? 'bg-primary text-primary-foreground' : 'bg-background shadow'}`}>
                      <p>{msg.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
            <div className="border-t p-4 bg-background">
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <Input placeholder="Bir mesaj yazın..." value={messageInput} onChange={e => setMessageInput(e.target.value)} autoComplete="off" />
                <Button type="submit" size="icon"><Send /></Button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
