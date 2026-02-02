import { BookingEvent } from '../types';

// This simulates a Socket.IO connection shared across browser tabs
class MockSocketService {
  private channel: BroadcastChannel;
  private listeners: ((event: BookingEvent) => void)[] = [];
  public clientId: string;

  constructor() {
    this.channel = new BroadcastChannel('cinema_socket_v1');
    this.clientId = Math.random().toString(36).substr(2, 9);
    
    this.channel.onmessage = (ev) => {
      const event = ev.data as BookingEvent;
      // Filter out events sent by self if strictly needed, but usually we want to process state updates locally too
      this.notifyListeners(event);
    };
  }

  // Simulate emitting an event to the "Server" (which broadcasts to all clients)
  public emit(type: BookingEvent['type'], payload: any) {
    const event: BookingEvent = {
      type,
      payload,
      senderId: this.clientId
    };
    
    // In a real socket, we send to server, server broadcasts.
    // Here, we broadcast to others directly:
    this.channel.postMessage(event);
    
    // We also need to trigger our own listener because BroadcastChannel doesn't fire on the sender tab
    this.notifyListeners(event); 
  }

  public subscribe(callback: (event: BookingEvent) => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  private notifyListeners(event: BookingEvent) {
    this.listeners.forEach(cb => cb(event));
  }
}

export const socketService = new MockSocketService();