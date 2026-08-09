import React, { useEffect, useState, useRef } from 'react';
import userConversation from '../../Zustans/useConversation';
import { useAuth } from '../../context/AuthContext';
import { TiMessages } from 'react-icons/ti';
import { IoArrowBackSharp, IoSend } from 'react-icons/io5';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useSocketContext } from '../../context/SocketContext';
import Avatar from './Avatar';

const getSenderId = (senderId) => {
    if (!senderId) return '';
    return (senderId._id || senderId).toString();
};

const getSenderName = (senderId) => {
    if (!senderId || typeof senderId === 'string') return 'User';
    return senderId.username || senderId.fullname || 'User';
};

const MessageContainer = ({ onBackUser }) => {
    const { messages, selectedConversation, setMessage } = userConversation();
    const { socket } = useSocketContext();
    const { authUser } = useAuth();
    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(false);
    const [sending, setSending] = useState(false);
    const [sendData, setSnedData] = useState('');
    const lastMessageRef = useRef();
    const messagesContainerRef = useRef();

    const roomParam = selectedConversation?.isRoom ? '?isRoom=true' : '';

    useEffect(() => {
        if (!socket) return;

        const handleNewMessage = (newMessage) => {
            const convId = selectedConversation?._id?.toString();
            if (!convId) return;

            const senderIdStr = getSenderId(newMessage.senderId);
            const isRelevant = selectedConversation?.isRoom
                ? newMessage.roomId?.toString() === convId
                : senderIdStr === convId || newMessage.reciverId?.toString() === convId;

            if (!isRelevant) return;

            setMessage((prev) => {
                if (prev.some((m) => m._id === newMessage._id)) return prev;
                return [...prev, newMessage];
            });
        };

        socket.on('newMessage', handleNewMessage);
        return () => socket.off('newMessage', handleNewMessage);
    }, [socket, selectedConversation, setMessage]);

    useEffect(() => {
        if (selectedConversation?.isRoom && socket) {
            socket.emit('joinRoom', selectedConversation._id);
        }
    }, [selectedConversation, socket]);

    useEffect(() => {
        setTimeout(() => {
            lastMessageRef?.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    }, [messages]);

    useEffect(() => {
        const getMessages = async () => {
            setLoading(true);
            try {
                const get = await axios.get(`/api/message/${selectedConversation?._id}${roomParam}`);
                const data = get.data;
                if (data?.success === false) {
                    toast.error(data.message || 'Could not load messages');
                    setMessage([]);
                    setHasMore(false);
                } else if (Array.isArray(data)) {
                    setMessage(data);
                    setHasMore(false);
                } else {
                    setMessage(data.messages || []);
                    setHasMore(data.hasMore || false);
                }
            } catch (error) {
                toast.error(error.response?.data?.message || 'Could not load messages');
                setMessage([]);
                setHasMore(false);
            } finally {
                setLoading(false);
            }
        };

        if (selectedConversation?._id) getMessages();
    }, [selectedConversation?._id, selectedConversation?.isRoom, setMessage, roomParam]);

    const loadEarlierMessages = async () => {
        if (!hasMore || loadingMore || messages.length === 0) return;

        const container = messagesContainerRef.current;
        const previousScrollHeight = container?.scrollHeight || 0;

        setLoadingMore(true);
        try {
            const oldestMessage = messages[0];
            const separator = roomParam ? '&' : '?';
            const get = await axios.get(
                `/api/message/${selectedConversation._id}${roomParam}${separator}before=${oldestMessage._id}`
            );
            const data = get.data;
            const olderMessages = Array.isArray(data) ? data : data.messages || [];

            setMessage((prev) => [...olderMessages, ...prev]);
            setHasMore(Array.isArray(data) ? false : data.hasMore || false);

            requestAnimationFrame(() => {
                if (container) {
                    container.scrollTop = container.scrollHeight - previousScrollHeight;
                }
            });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Could not load earlier messages');
        } finally {
            setLoadingMore(false);
        }
    };

    const handelMessages = (e) => {
        setSnedData(e.target.value);
    };

    const handelSubmit = async (e) => {
        e.preventDefault();
        if (!sendData.trim()) return;
        setSending(true);
        try {
            const res = await axios.post(`/api/message/send/${selectedConversation?._id}${roomParam}`, {
                messages: sendData.trim(),
            });
            const data = res.data;
            if (data?.success === false) {
                toast.error(data.message || 'Failed to send message');
                return;
            }
            setSnedData('');
            setMessage((prev) => {
                if (prev.some((m) => m._id === data._id)) return prev;
                return [...prev, data];
            });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to send message');
        } finally {
            setSending(false);
        }
    };

    const isOwnMessage = (message) => getSenderId(message.senderId) === authUser._id?.toString();

    return (
        <div className="w-full h-full min-h-0 flex flex-col relative">
            {selectedConversation === null ? (
                <div className="flex items-center justify-center w-full h-full">
                    <div className="px-4 text-center text-xl font-semibold flex flex-col items-center gap-4">
                        <p className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyber-purple to-cyber-blue drop-shadow-[0_0_10px_rgba(176,38,255,0.3)]">
                            Welcome to NitWerse, {authUser.username}! 👋
                        </p>
                        <p className="text-lg text-neutral-400 font-mono tracking-wide">Select a chat or join a room to start messaging</p>
                        <TiMessages className="text-7xl text-cyber-purple mt-4 drop-shadow-[0_0_15px_rgba(176,38,255,0.5)]" />
                    </div>
                </div>
            ) : (
                <>
                    <div className="flex justify-between items-center bg-cyber-dark/80 backdrop-blur-md border-b border-cyber-purple/20 px-4 h-16 shadow-[0_5px_15px_rgba(0,0,0,0.3)] z-10">
                        <div className="flex gap-4 items-center">
                            <div className="md:hidden">
                                <button
                                    onClick={() => onBackUser(true)}
                                    className="text-neutral-400 hover:text-cyber-blue transition-colors"
                                >
                                    <IoArrowBackSharp size={24} />
                                </button>
                            </div>
                            <div className="flex items-center gap-3">
                                {!selectedConversation.isRoom && (
                                    <Avatar username={selectedConversation?.username || 'User'} size={40} />
                                )}
                                {selectedConversation.isRoom && (
                                    <div className="w-10 h-10 rounded-full bg-cyber-purple/20 border border-cyber-purple/50 flex items-center justify-center text-cyber-purple font-bold shadow-[0_0_10px_rgba(176,38,255,0.2)]">
                                        #
                                    </div>
                                )}
                                <div>
                                    <span className="text-cyber-blue text-base font-bold block drop-shadow-[0_0_5px_rgba(0,240,255,0.3)]">
                                        {selectedConversation?.username || selectedConversation?.name}
                                    </span>
                                    {selectedConversation.isRoom ? (
                                        <span className="text-xs text-cyber-pink font-mono tracking-widest">
                                            {selectedConversation.participants?.length || 0} member(s)
                                        </span>
                                    ) : (
                                        <span className="text-xs text-neutral-500 font-mono">Direct Message</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div ref={messagesContainerRef} className="flex-1 overflow-auto p-4 custom-scrollbar">
                        {loading && (
                            <div className="flex w-full h-full flex-col items-center justify-center">
                                <div className="loading loading-spinner text-cyber-purple drop-shadow-[0_0_10px_rgba(176,38,255,0.5)]"></div>
                            </div>
                        )}

                        {!loading && hasMore && (
                            <div className="flex justify-center mb-4">
                                <button
                                    onClick={loadEarlierMessages}
                                    disabled={loadingMore}
                                    className="text-sm text-cyber-blue hover:text-cyber-blue/70 transition-colors disabled:opacity-50 font-mono tracking-wide"
                                >
                                    {loadingMore ? 'Loading...' : 'Load earlier messages'}
                                </button>
                            </div>
                        )}

                        {!loading && messages?.length === 0 && (
                            <div className="flex items-center justify-center h-full">
                                <p className="text-center text-neutral-500 font-medium font-mono border border-neutral-800 bg-cyber-panel/50 px-4 py-2 rounded-lg">Be the first to say hello!</p>
                            </div>
                        )}

                        {!loading &&
                            messages?.length > 0 &&
                            messages.map((message, index) => (
                                <div
                                    className="text-white"
                                    key={message?._id}
                                    ref={index === messages.length - 1 ? lastMessageRef : null}
                                >
                                    <div className={`chat ${isOwnMessage(message) ? 'chat-end' : 'chat-start'}`}>
                                        {selectedConversation.isRoom && (
                                            <div className="chat-header text-xs text-cyber-pink font-semibold mb-1 px-1 font-mono tracking-wider">
                                                {getSenderName(message.senderId)}
                                            </div>
                                        )}
                                        <div
                                            className={`chat-bubble text-sm md:text-base ${
                                                isOwnMessage(message)
                                                    ? 'bg-cyber-purple text-white border border-cyber-purple/50 shadow-[0_0_15px_rgba(176,38,255,0.2)]'
                                                    : 'bg-cyber-panel text-neutral-200 border border-cyber-blue/30 shadow-[0_0_15px_rgba(0,240,255,0.1)]'
                                            }`}
                                        >
                                            {message?.message}
                                        </div>
                                        <div className="chat-footer text-xs text-neutral-600 mt-1 font-mono">
                                            {new Date(message?.createdAt).toLocaleTimeString('en-IN', {
                                                hour: 'numeric',
                                                minute: 'numeric',
                                            })}
                                        </div>
                                    </div>
                                </div>
                            ))}
                    </div>

                    <div className="p-4 bg-cyber-dark/90 backdrop-blur-sm border-t border-cyber-purple/20 z-10">
                        <form onSubmit={handelSubmit} className="flex gap-2 items-center">
                            <input
                                value={sendData}
                                onChange={handelMessages}
                                required
                                type="text"
                                placeholder="Type a message..."
                                className="flex-1 bg-cyber-panel border border-cyber-purple/30 text-neutral-200 focus:border-cyber-blue focus:shadow-[0_0_10px_rgba(0,240,255,0.2)] outline-none px-4 py-3 rounded-xl transition-all"
                            />
                            <button
                                type="submit"
                                className="bg-cyber-purple/20 hover:bg-cyber-purple/40 border border-cyber-purple text-white p-3 rounded-xl transition-all shadow-[0_0_10px_rgba(176,38,255,0.3)] hover:shadow-[0_0_20px_rgba(176,38,255,0.6)] flex items-center justify-center w-12 h-12"
                            >
                                {sending ? (
                                    <div className="loading loading-spinner w-5 h-5"></div>
                                ) : (
                                    <IoSend size={20} className="text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.5)]" />
                                )}
                            </button>
                        </form>
                    </div>
                </>
            )}
        </div>
    );
};

export default MessageContainer;
