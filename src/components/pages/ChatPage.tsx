'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import Peer, { DataConnection } from 'peerjs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { UserPlus, Send, MessageSquare, Users, Check, X, Copy } from 'lucide-react';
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

export function ChatPage() {
  const { friendRequests, setFriendRequests, hasNewFriendRequests, playClickSound } = useAppContext();
  const { toast } = useToast();
  
  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [profilePic, setProfilePic] = useState<string | null>(null);
  const [myPeerId, setMyPeerId] = useState('');
  
  const [friends, setFriends] = useState<Friend[]>([]);
  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>({});
  const [activeChat, setActiveChat] = useState<Friend | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const [newFriendId, setNewFriendId] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);

  const peerRef = useRef<Peer | null>(null);
  const connectionsRef = useRef<Record<string, DataConnection>>({});
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  const updateAndSaveFriendRequests = useCallback((newRequests: FriendRequest[] | ((prev: FriendRequest[]) => FriendRequest[])) => {
    const requestsToStore = newRequests instanceof Function ? newRequests(friendRequests) : newRequests;
    setFriendRequests(requestsToStore);
    setDBKey('friend-requests', requestsToStore);
  }, [friendRequests, setFriendRequests]);

  const updateAndSaveFriends = useCallback(async (newFriends: Friend[] | ((prev: Friend[]) => Friend[])) => {
    const friendsToStore = newFriends instanceof Function ? newFriends(friends) : newFriends;
    setFriends(friendsToStore);
    await setDBKey('friends-list', friendsToStore);
  }, [friends]);

  const updateAndSaveMessages = useCallback(async (newMessages: Record<string, ChatMessage[]> | ((prev: Record<string, ChatMessage[]>) => Record<string, ChatMessage[]>)) => {
    const messagesToStore = newMessages instanceof Function ? newMessages(messages) : newMessages;
    setMessages(messagesToStore);
    await setDBKey('chat-history', messagesToStore);
  }, [messages]);

  const generateRandomId = (length: number) => {
    let result = '';
    const characters = 'abcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
  };

  const initializePeer = useCallback((id?: string) => {
    if (peerRef.current) {
        peerRef.current.destroy();
    }
    
    const peerId = id || generateRandomId(10);
    const peer = new Peer(peerId, {
        // For local development, you might need to run your own PeerJS server.
        // For production, you can use the public PeerJS server (with an API key).
    });
    peerRef.current = peer;

    peer.on('open', (id) => {
        console.log('My peer ID is: ' + id);
        setMyPeerId(id);
        setDBKey('peerId', id);
        // Re-establish connections with existing friends
        friends.forEach(friend => {
          if (!connectionsRef.current[friend.id]) {
            console.log(`Attempting to reconnect with ${friend.id}`);
            handleAddFriend(null, friend.id);
          }
        });
    });

    peer.on('connection', (conn) => {
        console.log('Incoming connection from', conn.peer);

        // Acknowledge the connection immediately to set it up
        conn.on('open', () => {
          const metadata = conn.metadata;
          const newRequest: FriendRequest = {
            id: conn.peer,
            username: metadata.username,
            profilePic: metadata.profilePic,
            conn,
          };
          updateAndSaveFriendRequests(prev => [...prev.filter(r => r.id !== newRequest.id), newRequest]);
          toast({ title: "Yeni Arkadaşlık İsteği", description: `${metadata.username} sizinle arkadaş olmak istiyor.` });
          playClickSound();
        });
    });

    peer.on('error', (err) => {
      // These are network-related errors that are often transient.
      // The 'disconnected' event handler will manage reconnection attempts.
      if (err.type === 'network' || err.type === 'socket-error' || err.type === 'server-error') {
          console.warn(`PeerJS network issue: ${err.type}. Reconnection will be attempted.`);
          // No need to show a user-facing error toast here as the 'disconnected'
          // handler will show a more appropriate "reconnecting..." message.
          return;
      }
      
      console.error('PeerJS error:', err);
      if (err.type === 'peer-unavailable') {
        toast({ title: "Kullanıcı Çevrimdışı", description: "Bu kullanıcıya şu anda ulaşılamıyor.", variant: 'destructive'});
        setIsConnecting(false);
      } else if (err.type === 'id-taken') {
        toast({ title: 'Oturum Hatası', description: 'Kimliğiniz başka bir sekmede/tarayıcıda zaten kullanılıyor. 10 haneli yeni bir oturum kimliği oluşturuluyor...', variant: 'destructive' });
        // The ID is taken, likely from a stale session in another tab. Re-initialize without an ID to get a new one.
        initializePeer();
      } else {
        toast({ title: 'Bağlantı Hatası', description: `Bir hata oluştu: ${err.message}`, variant: 'destructive' });
        setIsConnecting(false);
      }
    });

    peer.on('disconnected', () => {
      toast({ title: "Bağlantı Kesildi", description: "Sunucuyla bağlantı kesildi, yeniden bağlanmaya çalışılıyor..." });
      peer.reconnect();
    });

    peer.on('close', () => {
        console.log('Peer destroyed');
    });

  }, [friends, playClickSound, toast, updateAndSaveFriendRequests]);


  // Initial data loading effect
  useEffect(() => {
    const loadUserData = async () => {
      const storedUsername = await getDBKey('username');
      const storedPeerId = await getDBKey('peerId');
      const storedProfilePic = await getDBKey('profilePic');
      const storedFriends = await getDBKey('friends-list');
      const storedMessages = await getDBKey('chat-history');

      if (storedFriends) setFriends(storedFriends);
      if (storedMessages) setMessages(storedMessages);

      if (storedUsername) {
        setUsername(storedUsername);
        if (storedProfilePic) setProfilePic(storedProfilePic);
        initializePeer(storedPeerId);
      } else {
        setIsSetupOpen(true);
      }
    };
    loadUserData();
    
    return () => {
      if (peerRef.current) {
        peerRef.current.destroy();
      }
      Object.values(connectionsRef.current).forEach(conn => conn.close());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initializePeer]);
  
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight });
    }
  }, [messages, activeChat]);

  const handleSetup = async () => {
    playClickSound();
    if (!username.trim()) {
      toast({ title: "Kullanıcı adı gerekli", variant: "destructive" });
      return;
    }
    await setDBKey('username', username);
    if (profilePic) await setDBKey('profilePic', profilePic);
    
    initializePeer();
    setIsSetupOpen(false);
    toast({ title: "Kurulum tamamlandı!", description: `Hoş geldin, ${username}!` });
  };
  
  const handleProfilePicUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1 * 1024 * 1024) { // 1MB limit
        toast({ title: "Dosya çok büyük", description: "Lütfen 1MB'den küçük bir resim seçin.", variant: "destructive" });
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => setProfilePic(event.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const setupConnectionListeners = useCallback((conn: DataConnection) => {
    connectionsRef.current[conn.peer] = conn;

    conn.on('data', (data: any) => {
        console.log('Received data:', data);
        if (data.type === 'MESSAGE' && data.payload) {
          const msg = data.payload as ChatMessage;
          updateAndSaveMessages(prev => ({
              ...prev,
              [conn.peer]: [...(prev[conn.peer] || []), msg],
          }));
        } else if (data.type === 'PROFILE_UPDATE') {
          // A friend accepted our request and sent their profile
          const newFriend: Friend = { id: conn.peer, username: data.payload.username, profilePic: data.payload.profilePic, status: 'online' };
          updateAndSaveFriends(prev => [...prev.filter(f => f.id !== newFriend.id), newFriend]);
          toast({ title: "İstek Kabul Edildi", description: `${newFriend.username} artık arkadaş listende.` });
        }
    });

    conn.on('close', () => {
        console.log(`Connection to ${conn.peer} closed.`);
        toast({ title: "Bağlantı Kesildi", description: `${conn.metadata.username || 'Bir arkadaş'} çevrimdışı oldu.` });
        updateAndSaveFriends(prev => prev.map(f => f.id === conn.peer ? { ...f, status: 'offline' } : f));
        delete connectionsRef.current[conn.peer];
    });

    conn.on('error', (err) => {
        console.error('Connection error:', err);
    });
    
    // Set status to online
    updateAndSaveFriends(prev => prev.map(f => f.id === conn.peer ? { ...f, status: 'online' } : f));

  }, [toast, updateAndSaveFriends, updateAndSaveMessages]);

  const handleAcceptRequest = (request: FriendRequest) => {
    playClickSound();
    const { conn } = request;
    if (!conn) return;

    // Set up permanent listeners
    conn.on('open', () => {
      setupConnectionListeners(conn);
      // Send profile info back to the new friend
      conn.send({ type: 'PROFILE_UPDATE', payload: { username, profilePic, id: myPeerId } });
    });
    
    const newFriend: Friend = { id: request.id, username: request.username, profilePic: request.profilePic, status: 'online' };
    updateAndSaveFriends(prev => [...prev, newFriend]);
    updateAndSaveFriendRequests(prev => prev.filter(r => r.id !== request.id));
    toast({ title: "İstek Kabul Edildi", description: `${request.username} artık arkadaş listende.` });
  };

  const handleRejectRequest = (request: FriendRequest) => {
    playClickSound();
    request.conn?.close();
    updateAndSaveFriendRequests(prev => prev.filter(r => r.id !== request.id));
    toast({ title: "İstek Reddedildi" });
  };
  
  const handleAddFriend = (e: React.FormEvent | null, friendId?: string) => {
    e?.preventDefault();
    playClickSound();
    const idToAdd = friendId || newFriendId;
    if (!idToAdd.trim() || !peerRef.current) return;
    if (idToAdd === myPeerId) {
      toast({ title: "Kendini ekleyemezsin!", variant: "destructive" });
      return;
    }
    if (connectionsRef.current[idToAdd]) {
      toast({ title: "Bu kullanıcı zaten arkadaşın veya bekleyen bir isteğin var.", variant: "destructive" });
      return;
    }
    
    setIsConnecting(true);
    const conn = peerRef.current.connect(idToAdd, {
        metadata: { username, profilePic, id: myPeerId },
        reliable: true,
    });

    conn.on('open', () => {
      console.log(`Connection to ${idToAdd} opened.`);
      // Add friend optimistically, will be updated with profile info later
      const newFriend: Friend = { id: idToAdd, username: 'Bekleniyor...', status: 'online', profilePic: undefined };
      updateAndSaveFriends(prev => [...prev.filter(f => f.id !== newFriend.id), newFriend]);
      setupConnectionListeners(conn);
      setIsConnecting(false);
      setNewFriendId('');
    });
    
    conn.on('error', (err) => {
      console.log("Failed to connect:", err);
      setIsConnecting(false);
    });
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !activeChat) return;

    const conn = connectionsRef.current[activeChat.id];
    if (!conn || !conn.open) {
      toast({ title: 'Bağlı Değil', description: 'Bu arkadaşa mesaj göndermek için bağlantı kurulmadı.', variant: 'destructive' });
      return;
    }

    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: myPeerId,
      text: messageInput,
      timestamp: Date.now(),
    };
    
    conn.send({ type: 'MESSAGE', payload: newMessage });

    updateAndSaveMessages(prev => ({
      ...prev,
      [activeChat.id]: [...(prev[activeChat.id] || []), newMessage],
    }));
    setMessageInput('');
  };
  
  const copyPeerId = () => {
    playClickSound();
    navigator.clipboard.writeText(myPeerId);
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
      
      <div className="border-b p-2">
        <Collapsible>
          <div className="flex justify-between items-center">
             <div className="flex items-center gap-3 overflow-hidden">
              <Avatar><AvatarImage src={profilePic ?? undefined} /><AvatarFallback>{username.charAt(0)}</AvatarFallback></Avatar>
              <div className="overflow-hidden">
                <p className="font-semibold truncate">{username}</p>
                <div className="text-xs text-muted-foreground font-mono cursor-pointer truncate flex items-center gap-1" onClick={copyPeerId} title="Kopyalamak için tıkla">
                  <span>{myPeerId || "ID bekleniyor..."}</span>
                  <Copy className="h-3 w-3" />
                </div>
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
                               <Input placeholder="Arkadaş ID'si ile ekle" value={newFriendId} onChange={e => setNewFriendId(e.target.value)} disabled={isConnecting}/>
                               <Button type="submit" size="icon" disabled={isConnecting}><UserPlus/></Button>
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
                  <div key={msg.id} className={`flex items-end gap-2 ${msg.sender === myPeerId ? 'justify-end' : 'justify-start'}`}>
                    {msg.sender !== myPeerId && <Avatar className="h-8 w-8"><AvatarImage src={activeChat.profilePic} /><AvatarFallback>{activeChat.username.charAt(0)}</AvatarFallback></Avatar>}
                    <div className={`max-w-xs md:max-w-md rounded-lg p-3 text-sm ${msg.sender === myPeerId ? 'bg-primary text-primary-foreground' : 'bg-background shadow'}`}>
                      <p>{msg.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
            <div className="border-t p-4 bg-background">
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <Input placeholder="Bir mesaj yazın..." value={messageInput} onChange={e => setMessageInput(e.target.value)} autoComplete="off" disabled={activeChat.status === 'offline'}/>
                <Button type="submit" size="icon" disabled={activeChat.status === 'offline'}><Send /></Button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
