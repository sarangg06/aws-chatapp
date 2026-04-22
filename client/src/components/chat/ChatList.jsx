import { useEffect, useState } from 'react';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { toast } from 'react-toastify';
import GroupChatModal from './GroupChatModal';

const ChatList = ({ fetchAgain }) => {
  const [loggedUser, setLoggedUser] = useState();
  const { selectedChat, setSelectedChat, chats, setChats, notification, setNotification } = useChat();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);

  const fetchChats = async () => {
    try {
      const { data } = await api.get('/chats');
      setChats(data);
    } catch (error) {
      toast.error('Failed to load chats');
    }
  };

  const handleSearch = async (e) => {
    setSearch(e.target.value);
    if (!e.target.value) {
      setSearchResults([]);
      return;
    }
    try {
      const { data } = await api.get(`/users?search=${e.target.value}`);
      setSearchResults(data);
    } catch (error) {
      toast.error('Failed to search users');
    }
  };

  const accessChat = async (userId) => {
    try {
      const { data } = await api.post('/chats', { userId });
      if (!chats.find((c) => c._id === data._id)) setChats([data, ...chats]);
      setSelectedChat(data);
      setSearch('');
      setSearchResults([]);
    } catch (error) {
      toast.error('Error fetching chat');
    }
  };

  const handleChatSelect = (chat) => {
    setSelectedChat(chat);
    setNotification(notification.filter((n) => n.chat._id !== chat._id));
  };

  useEffect(() => {
    setLoggedUser(JSON.parse(localStorage.getItem('userInfo')));
    fetchChats();
  }, [fetchAgain]);

  return (
    <div style={{ padding: '20px', height: '100%', display: 'flex', flexDirection: 'column', gap: '15px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '26px', fontWeight: 'bold', background: 'var(--gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>My Chats</h2>
        <button 
          onClick={() => setIsGroupModalOpen(true)}
          className="clay-btn" 
          style={{ padding: '8px 12px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '5px' }}
        >
          New Group <span style={{ fontSize: '16px', fontWeight: 'bold' }}>+</span>
        </button>
      </div>

      <div className="animate-pop">
        <input
          type="text"
          className="clay-input"
          placeholder="Search Users to start chat"
          value={search}
          onChange={handleSearch}
        />
      </div>

      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', paddingRight: '5px' }}>
        {search ? (
          searchResults.map((searchUser, index) => (
            <div
              key={searchUser._id}
              onClick={() => accessChat(searchUser._id)}
              className="clay-box animate-slide"
              style={{
                padding: '15px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '15px',
                animationDelay: `${index * 0.05}s`
              }}
            >
              <img src={searchUser.avatar} alt="avatar" style={{ width: '45px', height: '45px', borderRadius: '50%' }} />
              <div>
                <p style={{ fontWeight: 'bold', color: 'var(--primary-dark)' }}>{searchUser.name}</p>
                <p style={{ fontSize: '12px', opacity: 0.7 }}>{searchUser.email}</p>
              </div>
            </div>
          ))
        ) : (
          chats ? (
            chats.map((chat, index) => {
              const unreadMessagesForChat = notification.filter((n) => n.chat._id === chat._id);
              const unreadCount = unreadMessagesForChat.length;
              
              // Show notification message immediately if unread, else fallback to DB latestMessage
              const latestMessagePreview = unreadCount > 0 ? unreadMessagesForChat[0] : chat.latestMessage;

              const getChatUser = (chat) => {
                if (chat.isGroupChat) return null;
                return chat.users[0]._id === loggedUser?._id ? chat.users[1] : chat.users[0];
              };
              
              const chatUser = getChatUser(chat);
              const avatar = chat.isGroupChat ? (chat.groupAvatar || 'https://cdn-icons-png.flaticon.com/512/1214/1214336.png') : chatUser?.avatar;
              const chatName = chat.isGroupChat ? chat.chatName : chatUser?.name;

              return (
                <div
                  key={chat._id}
                  onClick={() => handleChatSelect(chat)}
                  className={`animate-slide ${selectedChat === chat ? "clay-box-inset" : "clay-box"}`}
                  style={{
                    padding: '15px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '15px',
                    backgroundColor: selectedChat === chat ? 'var(--primary)' : '',
                    color: selectedChat === chat ? 'white' : 'var(--text-color)',
                    animationDelay: `${index * 0.05}s`,
                    position: 'relative'
                  }}
                >
                  <div style={{ position: 'relative' }}>
                    <img 
                      src={avatar} 
                      alt="avatar" 
                      style={{ width: '45px', height: '45px', borderRadius: '50%', objectFit: 'cover' }} 
                    />
                    {unreadCount > 0 && (
                      <span style={{
                        position: 'absolute', top: '-2px', right: '-2px',
                        width: '14px', height: '14px', backgroundColor: 'var(--danger)',
                        borderRadius: '50%', border: '2px solid white',
                        boxShadow: '0 0 5px rgba(229, 62, 62, 0.8)'
                      }} title="New Message"></span>
                    )}
                  </div>

                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <p style={{ fontWeight: 'bold', fontSize: '16px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      {chatName}
                      {unreadCount > 0 && <span style={{ fontSize: '12px', color: selectedChat === chat ? 'white' : 'var(--danger)' }}>✨ New</span>}
                    </p>
                    {latestMessagePreview && (
                      <p style={{ 
                        fontSize: '13px', 
                        marginTop: '5px', 
                        opacity: selectedChat === chat ? 0.9 : 0.6,
                        fontWeight: unreadCount > 0 ? 'bold' : 'normal',
                        color: unreadCount > 0 && selectedChat !== chat ? 'var(--primary-dark)' : 'inherit',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}>
                        <b>{latestMessagePreview.sender.name}: </b>
                        {latestMessagePreview.content}
                      </p>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <span className="notification-badge animate-pop" style={{ padding: '4px 8px', fontSize: '12px' }}>
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </div>
              );
            })
          ) : (
            <p>Loading...</p>
          )
        )}
      </div>

      {/* Logged in User Profile at Bottom */}
      {loggedUser && (
        <div className="clay-box animate-pop" style={{ marginTop: 'auto', padding: '15px', display: 'flex', alignItems: 'center', gap: '15px', background: 'var(--gradient)', color: 'white' }}>
          <img 
            src={loggedUser.avatar || user?.avatar} 
            alt="profile" 
            style={{ width: '50px', height: '50px', borderRadius: '50%', border: '2px solid white', boxShadow: '0 4px 8px rgba(0,0,0,0.2)' }} 
          />
          <div>
            <p style={{ fontWeight: 'bold', fontSize: '18px' }}>{loggedUser.name || user?.name}</p>
            <p style={{ fontSize: '12px', opacity: 0.8 }}>{loggedUser.email || user?.email}</p>
          </div>
        </div>
      )}

      <GroupChatModal isOpen={isGroupModalOpen} onClose={() => setIsGroupModalOpen(false)} />
    </div>
  );
};

export default ChatList;
