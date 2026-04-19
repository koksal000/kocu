'use client';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { UserPlus, Send, Paperclip, Share2, Video, Image as ImageIcon } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { getDBKey, setDBKey } from '@/lib/db';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '../ui/card';
import { ScrollArea } from '../ui/scroll-area';

// NOTE: This is a UI placeholder. Peer.js functionality is not implemented.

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
      toast({ title: "Username required", description: "Please enter a username.", variant: "destructive" });
      return;
    }
    const newPeerId = generatePeerId();
    await setDBKey('username', username);
    await setDBKey('peerId', newPeerId);
    if (profilePic) await setDBKey('profilePic', profilePic);
    
    setPeerId(newPeerId);
    setIsSetupOpen(false);
    toast({ title: "Setup complete!", description: `Welcome, ${username}!` });
  };
  
  const handleProfilePicUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast({ title: "File too large", description: "Profile picture must be under 10MB.", variant: "destructive" });
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => setProfilePic(event.target?.result as string);
      reader.readAsDataURL(file);
    }
  };


  return (
    <div className="flex h-full">
      <Dialog open={isSetupOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Welcome to P2P Chat</DialogTitle>
            <DialogDescription>Set up your profile to start connecting with friends.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex flex-col items-center gap-4">
              <Avatar className="h-24 w-24">
                <AvatarImage src={profilePic ?? undefined} alt={username} />
                <AvatarFallback>{username.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
              <Input type="file" accept="image/*" onChange={handleProfilePicUpload} />
            </div>
            <Input placeholder="Enter your username" value={username} onChange={(e) => setUsername(e.target.value)} />
          </div>
          <DialogFooter>
            <Button onClick={handleSetup}>Save and Continue</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Main Chat UI */}
      <div className="w-1/3 border-r flex flex-col">
        <div className="p-4 border-b">
          <div className="flex items-center gap-2">
            <Avatar>
              <AvatarImage src={profilePic ?? undefined} />
              <AvatarFallback>{username.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{username}</p>
              <p className="text-xs text-muted-foreground">ID: {peerId} (offline)</p>
            </div>
            <Button variant="ghost" size="icon" className="ml-auto"><UserPlus/></Button>
          </div>
        </div>
        <ScrollArea className="flex-1">
          {/* Friend List Placeholder */}
          <div className="p-4 text-center text-muted-foreground">
             <p>Add friends to start chatting.</p>
          </div>
        </ScrollArea>
      </div>

      <div className="w-2/3 flex flex-col bg-muted/20">
        <div className="flex-1 flex items-center justify-center">
          <Card className="text-center w-80">
            <CardContent className="p-6">
                <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-medium">Select a friend to chat</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Your conversations will appear here. P2P Chat functionality is currently in development.
                </p>
            </CardContent>
          </Card>
        </div>
        <div className="border-t p-4 bg-background">
          <div className="relative">
            <Input placeholder="Type a message... (feature disabled)" disabled className="pr-24"/>
            <div className="absolute top-1/2 right-2 -translate-y-1/2 flex items-center gap-1">
              <Button variant="ghost" size="icon" disabled><Paperclip /></Button>
              <Button disabled><Send /></Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
