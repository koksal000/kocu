import { DataConnection } from "peerjs";

export interface Project {
  id: string;
  name: string;
  code: string;
  createdAt: number;
  updatedAt: number;
}

export interface Friend {
  id: string; // This will be the peer ID
  username: string;
  profilePic?: string;
  status: 'online' | 'offline';
}

export interface FriendRequest {
  id: string; // This will be the peer ID
  username: string;
  profilePic?: string;
  conn?: DataConnection; // The temporary connection object
}

export interface ChatMessage {
  id: string;
  sender: string; // sender's peer id
  text: string;
  timestamp: number;
}
