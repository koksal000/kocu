export interface Project {
  id: string;
  name: string;
  code: string;
  createdAt: number;
  updatedAt: number;
}

export interface Friend {
  id: string;
  username: string;
  profilePic?: string;
  status: 'online' | 'offline';
}

export interface FriendRequest {
  id: string;
  username: string;
  profilePic?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | string; // 'me' or friend's id
  text: string;
  timestamp: number;
}
