import { useEffect, useRef, useState } from "react";
import API from "../Services/api";
import socket from "../socket";

import "./Chat.css"

function getInitials(name) {
    if (!name) return "?";
    const parts = name.trim().split(/\s+/);
    return parts.slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("") || "?";
}

function Chat() {
    const [users, setUsers] = useState([])
    const [selectedUser, setSelectedUser] = useState(null)
    const [conversation, setConversation] = useState(null)
    const [messages, setMessages] = useState([])
    const [newMessage, setNewMessage] = useState("")

    const [usersLoading, setUsersLoading] = useState(true)
    const [messagesLoading, setMessagesLoading] = useState(false)

    const messagesEndRef = useRef(null)

    const currentUser = JSON.parse(
        localStorage.getItem("user")
    );

    const handleUserClick = async(user) => {
        try{
            setSelectedUser(user)
            setMessages([])
            setMessagesLoading(true)

            const response = await API.post(
                "/chat/conversations",
                {
                    userId: user.id
                }
            )

            setConversation(response.data)
            fetchMessages(response.data.id)
        }catch(err){
            console.log(err)
            setMessagesLoading(false)
        }
    }

    const handleSendMessage = async() => {
        if(!newMessage.trim()) return;

        try{
            await API.post(
                "/chat/message",
                {
                    conversationsId: conversation.id,
                    message: newMessage
                }
            );
            fetchMessages(conversation.id)

            socket.emit("sendMessage", {
                receiverId: selectedUser.id,
                conversationId: conversation.id
            })
            
            setNewMessage("")
        }catch(err){
            console.log(err)
        }
    }

    const fetchMessages = async(conversationsId) => {
        try{
            const response = await API.get(
                `/chat/messages/${conversationsId}`
            )

            setMessages(response.data)
        }catch(err){
            console.log(err)
        }finally{
            setMessagesLoading(false)
        }
    }

    const fetchUsers = async() => {
        try{
            const response = await API.get("/chat/users")

            setUsers(response.data)
        } catch(err){
            console.log(err)
        } finally {
            setUsersLoading(false)
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        window.location.href = "/";
    }

    useEffect(() => {
        fetchUsers();

        const interval = setInterval(fetchUsers, 20000);

        const onFocus = () => fetchUsers();

        window.addEventListener("focus", onFocus);

        return () => {
            clearInterval(interval);
            window.removeEventListener("focus", onFocus);
        };
    }, []);

    useEffect(() => {
        const join = () => socket.emit("join", currentUser.id);

        if(socket.connected) join();
        socket.on("connect", join);

        return () => {
            socket.off("connect", join);
        };
    },[])

    useEffect(() => {
        const handleReceiveMessage = (data) => {
            if(conversation && conversation.id === data.conversationId){
                fetchMessages(data.conversationId)
            }
        }
        socket.on("receiveMessage", handleReceiveMessage)
        return () => {
            socket.off("receiveMessage", handleReceiveMessage)
        }
    },[conversation])

    // Fallback: refresh the open conversation every 5s in case a socket event is missed
    useEffect(() => {
        if(!conversation) return;

        const interval = setInterval(() => fetchMessages(conversation.id), 5000);
        return () => clearInterval(interval);
    },[conversation])

    // Scroll to the newest message when a message is added or a chat is opened
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
    },[messages.length, selectedUser?.id])


    return(
        <div className="chat-container">

            <div className="sidebar">
                <div className="sidebar-header">
                    <div className="sidebar-user">
                        <div className="avatar">{getInitials(currentUser?.name)}</div>
                        <h2>{currentUser?.name}</h2>
                    </div>

                    <button className="logout-btn" onClick={handleLogout}>Logout</button>
                </div>

                <div className="user-list">
                    {
                        usersLoading ? (
                            <div className="loader-wrap">
                                <div className="loader-spinner"></div>
                                <p>Loading chats...</p>
                            </div>
                        ) : users.length === 0 ? (
                            <p className="empty-text">No other users yet.</p>
                        ) : (
                            users.map((user) => (
                                <div key={user.id}
                                    className={`user-item ${selectedUser?.id === user.id ? "active" : ""}`}
                                    onClick={() => handleUserClick(user)}>
                                        <div className="avatar">{getInitials(user.name)}</div>
                                        <span>{user.name}</span>
                                </div>
                            ))
                        )
                    }
                </div>
            </div>

            <div className="chat-area">
                {
                    selectedUser ? (
                        <>
                        <div className="chat-header">
                            <div className="avatar">{getInitials(selectedUser.name)}</div>
                            <h3>{selectedUser.name}</h3> 
                        </div>
                        
                        <div className="messages">
                            {
                                messagesLoading && messages.length === 0 ? (
                                    <div className="loader-wrap">
                                        <div className="loader-spinner"></div>
                                        <p>Loading messages...</p>
                                    </div>
                                ) : messages.length === 0 ? (
                                    <p className="empty-text">No messages yet. Say hello!</p>
                                ) : (
                                    messages.map((msg) => (
                                        <div
                                        key={msg.id}
                                        className={
                                            Number(msg.sender_id) === Number(currentUser.id)
                                            ? "my-message" : "other-message"
                                        }>
                                            {msg.message}
                                        </div>
                                    ))
                                )
                            }
                            <div ref={messagesEndRef}></div>
                        </div>

                        <div className="message-input">
                            <input 
                            type="text"
                            placeholder="Type a message..."
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            onKeyDown={(e) => {
                                if(e.key == "Enter"){
                                    handleSendMessage()
                                }
                            }}
                            />
                            <button onClick={handleSendMessage}>Send</button>
                        </div>
                        </>
                    ) : (
                        <div className="no-chat">
                            Select a conversation to start chatting
                        </div>
                    )
                }
            </div>
        </div>
    )
}

export default Chat;