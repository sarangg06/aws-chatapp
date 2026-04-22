import { useEffect, useState, useRef } from 'react';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import api from '../../api/axios';
import { toast } from 'react-toastify';
import MessageInput from './MessageInput';
import MessageBubble from './MessageBubble';

const ChatWindow = ({ fetchAgain, setFetchAgain }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const { selectedChat, setSelectedChat, notification, setNotification } = useChat();
  const { user } = useAuth();
  const { socket, socketConnected } = useSocket();
  const [typing, setTyping] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const fetchMessages = async () => {
    if (!selectedChat) return;

    try {
      setLoading(true);
      const { data } = await api.get(`/messages/${selectedChat._id}`);
      setMessages(data.messages);
      setLoading(false);
      socket.emit('join chat', selectedChat._id);
    } catch (error) {
      toast.error('Failed to Load Messages');
      setLoading(false);
    }
  };

  const sendMessage = async (content, file) => {
    socket.emit('stop typing', selectedChat._id);
    try {
      const formData = new FormData();
      formData.append('chatId', selectedChat._id);
      
      if (content) formData.append('content', content);
      if (file) {
        formData.append('file', file);
      }

      const { data } = await api.post('/messages', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      socket.emit('new message', data);
      setMessages([...messages, data]);
      setFetchAgain(!fetchAgain);
    } catch (error) {
      toast.error('Failed to send the Message');
    }
  };

  useEffect(() => {
    fetchMessages();
  }, [selectedChat]);

  useEffect(() => {
    if (!socket) return;
    
    socket.on('message recieved', (newMessageRecieved) => {
      if (!selectedChat || selectedChat._id !== newMessageRecieved.chat._id) {
        if (!notification.includes(newMessageRecieved)) {
          setNotification([newMessageRecieved, ...notification]);
          setFetchAgain(!fetchAgain);
        }
      } else {
        setMessages([...messages, newMessageRecieved]);
      }
    });
    
    socket.on('typing', () => setIsTyping(true));
    socket.on('stop typing', () => setIsTyping(false));

    return () => {
      socket.off('message recieved');
      socket.off('typing');
      socket.off('stop typing');
    }
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const typingHandler = (e) => {
    if (!socketConnected) return;
    
    if (!typing) {
      setTyping(true);
      socket.emit('typing', selectedChat._id);
    }
    
    let lastTypingTime = new Date().getTime();
    var timerLength = 3000;
    setTimeout(() => {
      var timeNow = new Date().getTime();
      var timeDiff = timeNow - lastTypingTime;
      if (timeDiff >= timerLength && typing) {
        socket.emit('stop typing', selectedChat._id);
        setTyping(false);
      }
    }, timerLength);
  };

  return (
    <>
      {selectedChat ? (
        <div className="animate-pop" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <div style={{ padding: '20px', borderBottom: '1px solid var(--shadow-dark)', fontWeight: 'bold', fontSize: '20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
            <button className="mobile-back-btn" onClick={() => setSelectedChat(null)} title="Back to Chats">
              ⬅️
            </button>
            <img 
              src={!selectedChat.isGroupChat 
                ? (selectedChat.users[0]._id === user._id ? selectedChat.users[1].avatar : selectedChat.users[0].avatar)
                : selectedChat.groupAvatar || 'https://cdn-icons-png.flaticon.com/512/1214/1214336.png'
              } 
              alt="avatar" 
              style={{ width: '45px', height: '45px', borderRadius: '50%', border: '2px solid var(--primary)' }} 
            />
            <span style={{ background: 'var(--gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {!selectedChat.isGroupChat 
                ? (selectedChat.users[0]._id === user._id ? selectedChat.users[1].name : selectedChat.users[0].name)
                : selectedChat.chatName.toUpperCase()
              }
            </span>
          </div>
          
          <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {loading ? (
              <p>Loading messages...</p>
            ) : (
              <div className="messages" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {messages && messages.map((m) => (
                  <div key={m._id} className="animate-slide">
                    <MessageBubble message={m} user={user} />
                  </div>
                ))}
                {isTyping ? <div className="animate-pop" style={{ alignSelf: 'flex-start', padding: '10px', fontStyle: 'italic', color: 'var(--primary)', opacity: 0.8 }}>Typing...</div> : <></>}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
          
          <div style={{ padding: '20px', borderTop: '1px solid var(--shadow-dark)' }}>
            <MessageInput sendMessage={sendMessage} typingHandler={typingHandler} />
          </div>
        </div>
      ) : (
        <div className="animate-pop" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '20px' }}>
          <div style={{ fontSize: '80px', animation: 'popIn 1s infinite alternate' }}>💬</div>
          <div style={{ fontSize: '28px', background: 'var(--gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontWeight: 'bold' }}>
            Welcome to MERN Chat
          </div>
          <p style={{ color: 'var(--primary-dark)' }}>Select a user to start chatting beautifully</p>
        </div>
      )}
    </>
  );
};

export default ChatWindow;
