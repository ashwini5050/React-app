// src/pages/ChatPage.js
import React, { useState, useEffect, useRef } from 'react';
import { getSocket } from '../services/socket';
import axios from 'axios';
import { useLocation } from 'react-router-dom';

export default function ChatPage() {
  const location = useLocation();
  const { toId } = location.state; // user we are chatting with
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  const [messages,setMessages] = useState([]);
  const [text,setText] = useState('');
  const [typing,setTyping] = useState(false);
  const socket = getSocket();
  const scrollRef = useRef();

  // Fetch previous messages
  useEffect(()=>{
    axios.get(`http://localhost:5000/conversations/${userId}-${toId}/messages`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res=>setMessages(res.data))
      .catch(err=>console.log(err));
  },[]);

  // Listen for new messages
  useEffect(()=>{
    if(!socket) return;
    socket.on('message:new', msg => {
      if(msg.from === toId || msg.to === toId){
        setMessages(prev => [...prev,msg]);
      }
    });
    socket.on('typing:start', (data)=>{
      if(data.from === toId) setTyping(true);
    });
    socket.on('typing:stop', (data)=>{
      if(data.from === toId) setTyping(false);
    });
    return ()=>{
      socket.off('message:new');
      socket.off('typing:start');
      socket.off('typing:stop');
    }
  },[socket]);

  // Scroll to bottom when new message
  useEffect(()=>{
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  },[messages]);

  // Send message
  const sendMessage = () => {
    if(!text) return;
    const msg = { conversationId: `${userId}-${toId}`, from: userId, to: toId, text };
    socket.emit('message:send', msg);
    setMessages(prev => [...prev,msg]);
    setText('');
    socket.emit('typing:stop', { from:userId, to:toId });
  }

  // Typing indicator
  const handleTyping = (e) => {
    setText(e.target.value);
    if(socket) socket.emit('typing:start', { from:userId, to:toId });
    setTimeout(()=> socket?.emit('typing:stop', { from:userId, to:toId }), 1000);
  }

  return (
    <div style={{width:'400px',margin:'20px auto',border:'1px solid #ccc',padding:'10px'}}>
      <h3>Chat</h3>
      <div style={{height:'300px',overflowY:'scroll',border:'1px solid #eee',padding:'5px'}}>
        {messages.map((m,i)=>(
          <p key={i} style={{textAlign: m.from===userId?'right':'left'}}>
            <b>{m.from===userId?'You':'Friend'}</b>: {m.text}
          </p>
        ))}
        <div ref={scrollRef}></div>
      </div>
      {typing && <p style={{fontSize:'12px',color:'gray'}}>Typing...</p>}
      <input
        type="text"
        value={text}
        onChange={handleTyping}
        placeholder="Type a message"
        style={{width:'80%'}}
      />
      <button onClick={sendMessage} style={{width:'18%'}}>Send</button>
    </div>
  )
}
