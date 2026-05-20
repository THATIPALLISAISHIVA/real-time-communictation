import React, { useState, useEffect, useRef } from 'react';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

function App() {
  // ==========================================
  // STATE MANAGEMENT (React hooks to store data)
  // ==========================================
  
  // 'connected' tracks if the app is currently connected to the WebSocket server (true/false)
  const [connected, setConnected] = useState(false);
  
  // 'messages' is an array that stores all the chat messages received from the server
  const [messages, setMessages] = useState([]);
  
  // 'sender' stores the current value of the "Your name..." input field
  const [sender, setSender] = useState('');
  
  // 'messageInput' stores the current text typed in the "Type a message..." input field
  const [messageInput, setMessageInput] = useState('');
  
  // ==========================================
  // REFS (Persistent pointers that don't trigger re-render)
  // ==========================================
  
  // 'stompClientRef' keeps a reference to the active STOMP client so we can use it to send messages anywhere
  const stompClientRef = useRef(null);

  // ==========================================
  // WEBSOCKET CONNECTION LIFECYCLE (Runs once on start)
  // ==========================================
  useEffect(() => {
    // 1. Create a STOMP Client instance using a SockJS socket.
    // The relative path '/chat' is automatically proxied to 'http://localhost:8080/chat' by Vite config.
    const stompClient = new Client({
      webSocketFactory: () => new SockJS('/chat'),
      
      // Print debug logs to the browser console to help us track connection events
      debug: (str) => {
        console.log(str);
      },
      
      // If the connection drops, attempt to reconnect automatically every 5 seconds (5000ms)
      reconnectDelay: 5000,
      
      // Ping intervals to keep the socket connection alive
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      
      // Callback: Runs successfully once connection is established
      onConnect: (frame) => {
        setConnected(true); // Update state to show we are online
        console.log('Connected: ' + frame);
        
        // Subscribe to receive messages from the server on the channel '/topic/messages'
        stompClient.subscribe('/topic/messages', (message) => {
          // Parse the incoming JSON message body
          const body = JSON.parse(message.body);
          
          // Append the new message to our messages list in the state
          setMessages((prevMessages) => [...prevMessages, body]);
        });
      },
      
      // Callback: Runs if the client gets disconnected
      onDisconnect: () => {
        setConnected(false); // Update state to show we are offline
        console.log('Disconnected');
      },
      
      // Callback: Runs if any error is reported by the STOMP server/broker
      onStompError: (frame) => {
        console.error('Broker reported error: ' + frame.headers['message']);
        console.error('Additional details: ' + frame.body);
      }
    });

    // 2. Activate the connection (tells the client to start connecting)
    stompClient.activate();
    
    // 3. Store the client instance in our useRef so other functions can access it
    stompClientRef.current = stompClient;

    // Cleanup: When the component closes/unmounts, turn off the connection
    return () => {
      if (stompClientRef.current) {
        stompClientRef.current.deactivate();
      }
    };
  }, []); // Empty array '[]' means this block runs exactly ONCE when the page loads

  // ==========================================
  // AUTO-SCROLL LOGIC
  // ==========================================
  // Whenever the 'messages' list changes, scroll the chat box to the very bottom
  useEffect(() => {
    const chatContainer = document.getElementById('chat');
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  }, [messages]); // This effect re-runs every time a new message is added to 'messages'

  // ==========================================
  // USER ACTIONS (Sending messages)
  // ==========================================
  const sendMessage = () => {
    // Check if client is connected and message is not empty
    if (stompClientRef.current && stompClientRef.current.connected && messageInput.trim() !== '') {
      
      // Prepare the message payload (matching the backend ChatMessage properties)
      const chatMessage = {
        sender: sender.trim() || 'Anonymous', // Fallback to 'Anonymous' if name is left blank
        content: messageInput
      };
      
      // Publish the JSON message payload to the backend route '/app/sendMessage'
      stompClientRef.current.publish({
        destination: '/app/sendMessage',
        body: JSON.stringify(chatMessage)
      });
      
      // Clear the message input box so the user can type a new message
      setMessageInput('');
    }
  };

  // Helper to send messages when the user presses 'Enter' key inside the message input box
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  // ==========================================
  // RENDER (The HTML / Bootstrap layout)
  // ==========================================
  return (
    <div className="container mt-4" style={{ maxWidth: '600px' }}>
      <h1 className="text-center">Real-Time Chat Application</h1>
      
      {/* Visual connection status badge */}
      <div className="text-center mb-2">
        <span className={`badge ${connected ? 'bg-success' : 'bg-warning text-dark'}`}>
          {connected ? 'Connected' : 'Connecting...'}
        </span>
      </div>

      {/* Chat Messages Display Box */}
      <div 
        id="chat"
        className="border rounded p-3 mb-3 bg-white"
        style={{ height: '300px', overflowY: 'auto' }}
      >
        {messages.map((msg, index) => (
          <div key={index} className="border-bottom mb-1 text-start">
            <strong>{msg.sender}</strong>: {msg.content}
          </div>
        ))}
      </div>

      {/* Sender Name Input Field */}
      <div className="input-group mb-3">
        <input 
          id="senderInput" 
          type="text" 
          className="form-control"
          placeholder="Your name...."
          value={sender}
          onChange={(e) => setSender(e.target.value)} // Update state on typing
        />
      </div>

      {/* Message Input & Send Button */}
      <div className="input-group mb-3">
        <input 
          id="messageInput" 
          type="text" 
          className="form-control"
          placeholder="Type a message...."
          value={messageInput}
          onChange={(e) => setMessageInput(e.target.value)} // Update state on typing
          onKeyDown={handleKeyPress} // Trigger send on Enter key
          disabled={!connected} // Disable input if we aren't connected
        />
        <button 
          id="sendMessage" 
          className="btn btn-primary"
          onClick={sendMessage} // Trigger send on click
          disabled={!connected} // Disable button if we aren't connected
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default App;
