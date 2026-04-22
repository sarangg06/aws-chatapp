import { useState } from 'react';
import { toast } from 'react-toastify';
import api from '../../api/axios';
import { useChat } from '../../context/ChatContext';

const GroupChatModal = ({ isOpen, onClose }) => {
  const [groupChatName, setGroupChatName] = useState('');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const { chats, setChats } = useChat();

  const handleSearch = async (query) => {
    setSearch(query);
    if (!query) {
      setSearchResults([]);
      return;
    }
    try {
      setLoading(true);
      const { data } = await api.get(`/users?search=${query}`);
      setSearchResults(data);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to Load Search Results');
      setLoading(false);
    }
  };

  const handleGroup = (userToAdd) => {
    if (selectedUsers.includes(userToAdd)) {
      toast.warning('User already added');
      return;
    }
    setSelectedUsers([...selectedUsers, userToAdd]);
  };

  const handleDelete = (delUser) => {
    setSelectedUsers(selectedUsers.filter((sel) => sel._id !== delUser._id));
  };

  const handleSubmit = async () => {
    if (!groupChatName || !selectedUsers.length) {
      toast.warning('Please fill all the fields');
      return;
    }
    try {
      const { data } = await api.post('/chats/group', {
        name: groupChatName,
        users: JSON.stringify(selectedUsers.map((u) => u._id)),
      });
      setChats([data, ...chats]);
      onClose();
      toast.success('New Group Chat Created!');
      // reset state
      setGroupChatName('');
      setSelectedUsers([]);
      setSearch('');
      setSearchResults([]);
    } catch (error) {
      toast.error('Failed to Create the Chat');
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000,
      display: 'flex', justifyContent: 'center', alignItems: 'center'
    }}>
      <div className="clay-box animate-pop" style={{ width: '400px', padding: '30px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold' }}>Create Group Chat</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: 'var(--danger)' }}>✖</button>
        </div>

        <input 
          className="clay-input" 
          placeholder="Chat Name" 
          value={groupChatName} 
          onChange={(e) => setGroupChatName(e.target.value)} 
        />
        
        <input 
          className="clay-input" 
          placeholder="Search Users (e.g. John, Piyush)" 
          value={search} 
          onChange={(e) => handleSearch(e.target.value)} 
        />

        {/* Selected Users Badges */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
          {selectedUsers.map(u => (
            <span key={u._id} className="clay-btn" style={{ padding: '5px 10px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}>
              {u.name} <span style={{ cursor: 'pointer', fontWeight: 'bold', marginLeft: '5px' }} onClick={() => handleDelete(u)}>x</span>
            </span>
          ))}
        </div>

        {/* Search Results */}
        {loading ? <div>Loading...</div> : (
          <div style={{ maxHeight: '150px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {searchResults?.slice(0, 4).map(user => (
              <div 
                key={user._id} 
                className="clay-box" 
                onClick={() => handleGroup(user)}
                style={{ padding: '10px', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', boxShadow: 'none', border: '1px solid var(--shadow-dark)' }}
              >
                <img src={user.avatar} style={{ width: '30px', height: '30px', borderRadius: '50%' }} />
                <span>{user.name}</span>
              </div>
            ))}
          </div>
        )}

        <button className="clay-btn" onClick={handleSubmit} style={{ marginTop: '10px' }}>Create Chat</button>
      </div>
    </div>
  );
};

export default GroupChatModal;
