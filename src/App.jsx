import { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import './App.css'

function App() {
  const [username, setUsername] = useState('')
  const [isInChat, setIsInChat] = useState(false)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [notifications, setNotifications] = useState([])
  const [isTyping, setIsTyping] = useState(false)
  const [typingUsers, setTypingUsers] = useState([])
  const [connectedUsers, setConnectedUsers] = useState([])
  const messagesEndRef = useRef(null)
  const socketRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    // Initialize socket connection
    socketRef.current = io('http://localhost:3001')

    // Socket event listeners
    socketRef.current.on('userJoined', (data) => {
      addNotification(`${data.username} has joined the chat!`, 'join')
    })

    socketRef.current.on('userLeft', (data) => {
      addNotification(`${data.username} has left the chat!`, 'leave')
    })

    socketRef.current.on('newMessage', (message) => {
      setMessages(prev => [...prev, message])
    })

    socketRef.current.on('userTyping', (data) => {
      if (data.isTyping) {
        setTypingUsers(prev => [...prev.filter(user => user !== data.username), data.username])
      } else {
        setTypingUsers(prev => prev.filter(user => user !== data.username))
      }
    })

    socketRef.current.on('userList', (users) => {
      setConnectedUsers(users)
    })

    // Cleanup on unmount
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect()
      }
    }
  }, [])

  const addNotification = (text, type = 'info') => {
    const notification = {
      id: Date.now(),
      text,
      type,
      timestamp: new Date().toLocaleTimeString()
    }
    setNotifications(prev => [...prev, notification])
    
    // Auto-remove notification after 3 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== notification.id))
    }, 3000)
  }

  const handleJoinChat = (e) => {
    e.preventDefault()
    if (username.trim() && socketRef.current) {
      socketRef.current.emit('joinChat', username)
      setIsInChat(true)
      addNotification(`${username} has joined the chat!`, 'join')
    }
  }

  const handleSendMessage = (e) => {
    e.preventDefault()
    if (newMessage.trim() && socketRef.current) {
      // Send to server - the server will emit back to all users including sender
      socketRef.current.emit('sendMessage', { text: newMessage })
      setNewMessage('')
      setIsTyping(false)
      socketRef.current.emit('typing', false)
    }
  }

  const handleMessageChange = (e) => {
    const value = e.target.value
    setNewMessage(value)
    
    if (socketRef.current) {
      if (value && !isTyping) {
        setIsTyping(true)
        socketRef.current.emit('typing', true)
      } else if (!value && isTyping) {
        setIsTyping(false)
        socketRef.current.emit('typing', false)
      }
    }
  }

  const handleLeaveChat = () => {
    if (socketRef.current) {
      socketRef.current.disconnect()
    }
    addNotification(`${username} has left the chat!`, 'leave')
    setTimeout(() => {
      setIsInChat(false)
      setUsername('')
      setMessages([])
      setNewMessage('')
      setNotifications([])
      setTypingUsers([])
      setConnectedUsers([])
      // Reconnect socket for next session
      socketRef.current = io('http://localhost:3001')
    }, 1000)
  }

  if (!isInChat) {
    return (
      <div className="app">
        <div className="welcome-container">
          <div className="welcome-card">
            <h1>Welcome to ChatRoom</h1>
            <p>Enter your name to join the conversation</p>
            <form onSubmit={handleJoinChat} className="name-form">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your name"
                className="name-input"
                required
              />
              <button type="submit" className="join-btn">
                Join Chat
              </button>
            </form>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <div className="chat-container">
        <div className="chat-header">
          <h2>ChatRoom</h2>
          <div className="user-info">
            <span>Welcome, {username}!</span>
            <span className="user-count">({connectedUsers.length} online)</span>
            <button onClick={handleLeaveChat} className="leave-btn">
              Leave Chat
            </button>
          </div>
        </div>
        
        {/* Floating Notifications */}
        <div className="notifications-container">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`notification notification-${notification.type}`}
            >
              <span className="notification-text">{notification.text}</span>
              <span className="notification-time">{notification.timestamp}</span>
            </div>
          ))}
        </div>
        
        <div className="messages-container">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`message ${message.sender === username ? 'own-message' : 'other-message'}`}
            >
              <div className="message-header">
                <span className="sender">{message.sender}</span>
                <span className="timestamp">{message.timestamp}</span>
              </div>
              <div className="message-text">{message.text}</div>
            </div>
          ))}
          {typingUsers.length > 0 && (
            <div className="typing-indicator">
              {typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        
        <form onSubmit={handleSendMessage} className="message-form">
          <input
            type="text"
            value={newMessage}
            onChange={handleMessageChange}
            placeholder="Type your message..."
            className="message-input"
          />
          <button type="submit" className="send-btn">
            Send
          </button>
        </form>
      </div>
    </div>
  )
}

export default App
