import { useState } from 'react';
import ChatList from '../components/chat/ChatList';
import ChatWindow from '../components/chat/ChatWindow';
import { useChat } from '../context/ChatContext';

const ChatPage = () => {
  const [fetchAgain, setFetchAgain] = useState(false);
  const { selectedChat } = useChat();

  return (
    <div className="chat-page-container">
      <div className={`clay-box chat-list-container ${selectedChat ? 'hidden-mobile' : ''}`}>
        <ChatList fetchAgain={fetchAgain} />
      </div>
      <div className={`clay-box chat-window-container ${!selectedChat ? 'hidden-mobile' : ''}`}>
        <ChatWindow fetchAgain={fetchAgain} setFetchAgain={setFetchAgain} />
      </div>
    </div>
  );
};

export default ChatPage;
