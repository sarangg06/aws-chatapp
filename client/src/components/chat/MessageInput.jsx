import { useState, useRef } from 'react';
import EmojiPicker from 'emoji-picker-react';

const MessageInput = ({ sendMessage, typingHandler }) => {
  const [newMessage, setNewMessage] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const fileInputRef = useRef(null);

  const handleSend = (e) => {
    e.preventDefault();
    if (newMessage.trim()) {
      sendMessage(newMessage, null);
      setNewMessage('');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      sendMessage('', file);
      e.target.value = null; // Reset input
    }
  };

  const onEmojiClick = (emojiObject) => {
    setNewMessage(prev => prev + emojiObject.emoji);
  };

  return (
    <div style={{ position: 'relative' }}>
      {showEmoji && (
        <div style={{ position: 'absolute', bottom: '60px', zIndex: 10 }}>
          <EmojiPicker onEmojiClick={onEmojiClick} />
        </div>
      )}
      
      <form onSubmit={handleSend} style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
        <button 
          type="button" 
          onClick={() => setShowEmoji(!showEmoji)}
          className="clay-box"
          style={{ padding: '10px', borderRadius: '50%', width: '45px', height: '45px', display: 'flex', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', border: 'none' }}
        >
          😀
        </button>
        
        <button 
          type="button" 
          onClick={() => fileInputRef.current.click()}
          className="clay-box"
          style={{ padding: '10px', borderRadius: '50%', width: '45px', height: '45px', display: 'flex', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', border: 'none' }}
        >
          📎
        </button>
        <input 
          type="file" 
          ref={fileInputRef} 
          style={{ display: 'none' }} 
          onChange={handleFileChange} 
        />

        <input
          type="text"
          className="clay-input"
          placeholder="Enter a message..."
          value={newMessage}
          onChange={(e) => {
            setNewMessage(e.target.value);
            typingHandler(e);
          }}
          style={{ flex: 1 }}
        />
        
        <button type="submit" className="clay-btn">Send</button>
      </form>
    </div>
  );
};

export default MessageInput;
