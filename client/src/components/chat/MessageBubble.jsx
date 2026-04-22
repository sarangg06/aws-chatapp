import { format } from 'date-fns';

const MessageBubble = ({ message, user }) => {
  const isMine = message.sender._id === user._id;

  const getDownloadUrl = (url) => {
    if (!url) return '';
    // Insert Cloudinary's fl_attachment flag to force a browser download
    if (url.includes('cloudinary.com') && url.includes('/upload/')) {
      return url.replace('/upload/', '/upload/fl_attachment/');
    }
    return url;
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: isMine ? 'flex-end' : 'flex-start',
      alignItems: 'flex-end',
      gap: '10px'
    }}>
      {!isMine && (
        <img 
          src={message.sender.avatar} 
          alt="avatar" 
          style={{ width: '30px', height: '30px', borderRadius: '50%' }} 
        />
      )}
      
      <div 
        className={isMine ? "clay-btn" : "clay-box"}
        style={{ 
          maxWidth: '70%', 
          padding: '10px 15px', 
          borderRadius: isMine ? '20px 20px 0 20px' : '20px 20px 20px 0',
          cursor: 'default',
          boxShadow: isMine ? undefined : '3px 3px 6px var(--shadow-dark), -3px -3px 6px var(--shadow-light)'
        }}
      >
        {message.type === 'text' && <p style={{ wordBreak: 'break-word' }}>{message.content}</p>}
        {message.type === 'image' && (
          <img src={message.fileUrl} alt="attachment" style={{ maxWidth: '100%', borderRadius: '10px' }} />
        )}
        {message.type === 'video' && (
          <video src={message.fileUrl} controls style={{ maxWidth: '100%', borderRadius: '10px' }} />
        )}
        {message.type === 'file' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255,255,255,0.2)', padding: '10px', borderRadius: '10px' }}>
            <span style={{ fontSize: '24px' }}>📄</span>
            <span style={{ wordBreak: 'break-word', fontWeight: 'bold' }}>{message.fileName || 'Document File'}</span>
          </div>
        )}
        
        {/* Download Button for all media types */}
        {message.type !== 'text' && (
          <div style={{ marginTop: '8px', textAlign: 'right' }}>
            <a 
              href={getDownloadUrl(message.fileUrl)} 
              download={message.fileName || 'download'} 
              target="_blank" 
              rel="noreferrer" 
              style={{ 
                display: 'inline-flex', 
                alignItems: 'center',
                gap: '5px',
                fontSize: '12px', 
                color: isMine ? 'white' : 'white', 
                backgroundColor: isMine ? 'rgba(0,0,0,0.2)' : 'var(--primary)',
                textDecoration: 'none',
                fontWeight: 'bold',
                padding: '5px 10px',
                borderRadius: '12px',
                transition: 'all 0.2s ease'
              }}
            >
              ⬇️ Download {message.type !== 'file' ? message.type : ''}
            </a>
          </div>
        )}
        
        <span style={{ 
          fontSize: '10px', 
          opacity: 0.7, 
          display: 'block', 
          textAlign: 'right', 
          marginTop: '5px' 
        }}>
          {format(new Date(message.createdAt), 'p')}
        </span>
      </div>
    </div>
  );
};

export default MessageBubble;
