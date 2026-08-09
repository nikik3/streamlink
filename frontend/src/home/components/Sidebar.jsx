import React, { useEffect, useState } from 'react';
import { FaSearch, FaLock, FaPlus, FaTrash } from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { BiLogOut } from 'react-icons/bi';
import userConversation from '../../Zustans/useConversation';
import { useSocketContext } from '../../context/SocketContext';
import Avatar from './Avatar';

const Sidebar = ({ onSelectUser }) => {
    const navigate = useNavigate();
    const { authUser, setAuthUser } = useAuth();
    const [activeTab, setActiveTab] = useState('dm');

    const [searchInput, setSearchInput] = useState('');
    const [searchUser, setSearchuser] = useState([]);
    const [chatUser, setChatUser] = useState([]);

    const [rooms, setRooms] = useState([]);
    const [showCreateRoom, setShowCreateRoom] = useState(false);
    const [newRoomName, setNewRoomName] = useState('');
    const [newRoomPassword, setNewRoomPassword] = useState('');
    const [showJoinModal, setShowJoinModal] = useState(false);
    const [selectedRoomToJoin, setSelectedRoomToJoin] = useState(null);
    const [joinPassword, setJoinPassword] = useState('');

    const [loading, setLoading] = useState(false);
    const [selectedUserId, setSetSelectedUserId] = useState(null);
    const { selectedConversation, setSelectedConversation } = userConversation();
    const { onlineUser } = useSocketContext();

    const isOnline = chatUser.map((user) => onlineUser.includes(user._id?.toString()));

    const isRoomCreator = (room) => room.creator?.toString() === authUser._id?.toString();

    useEffect(() => {
        if (activeTab === 'dm') {
            const fetchChatters = async () => {
                setLoading(true);
                try {
                    const res = await axios.get('/api/user/currentchatters');
                    setChatUser(res.data);
                } catch (error) {
                    console.log(error);
                }
                setLoading(false);
            };
            fetchChatters();
        }
    }, [activeTab]);

    useEffect(() => {
        if (activeTab === 'rooms') {
            fetchRooms();
        }
    }, [activeTab]);

    const fetchRooms = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/room/all');
            setRooms(res.data);
        } catch (error) {
            console.log(error);
        }
        setLoading(false);
    };

    const handelSearchSubmit = async (e) => {
        e.preventDefault();
        if (!searchInput) return;
        setLoading(true);
        try {
            const search = await axios.get(`/api/user/search?search=${searchInput}`);
            const data = search.data;
            if (data.length === 0) {
                toast.info('User Not Found');
            } else {
                setSearchuser(data);
            }
        } catch (error) {
            console.log(error);
        }
        setLoading(false);
    };

    const handelUserClick = (user) => {
        if (!selectedConversation?.isRoom && selectedConversation?._id?.toString() === user._id?.toString()) {
            return;
        }
        onSelectUser(user);
        setSelectedConversation(user);
        setSetSelectedUserId(user._id);
    };

    const handleRoomClick = async (room) => {
        if (room.participants.some((p) => p.toString() === authUser._id.toString())) {
            if (selectedConversation?.isRoom && selectedConversation._id?.toString() === room._id?.toString()) {
                return;
            }
            const roomObj = { ...room, isRoom: true };
            onSelectUser(roomObj);
            setSelectedConversation(roomObj);
            setSetSelectedUserId(room._id);
            return;
        }

        if (room.isPasswordProtected) {
            setSelectedRoomToJoin(room);
            setShowJoinModal(true);
        } else {
            joinRoomReq(room._id, '');
        }
    };

    const joinRoomReq = async (roomId, password) => {
        try {
            const res = await axios.post(`/api/room/${roomId}/join`, { password });
            if (res.data.success) {
                toast.success('Joined room successfully!');
                setShowJoinModal(false);
                setJoinPassword('');
                fetchRooms();
                const roomObj = { ...res.data.room, isRoom: true };
                onSelectUser(roomObj);
                setSelectedConversation(roomObj);
                setSetSelectedUserId(roomObj._id);
            } else {
                toast.error(res.data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to join room');
        }
    };

    const createRoomReq = async (e) => {
        e.preventDefault();
        if (!newRoomName.trim()) {
            toast.error('Room name is required');
            return;
        }
        try {
            const res = await axios.post('/api/room/create', { name: newRoomName, password: newRoomPassword });
            if (res.status === 201) {
                toast.success('Room created!');
                setShowCreateRoom(false);
                setNewRoomName('');
                setNewRoomPassword('');
                fetchRooms();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create room');
        }
    };

    const handleDeleteRoom = async (e, room) => {
        e.stopPropagation();
        if (!window.confirm(`Delete room "${room.name}"? This cannot be undone.`)) return;

        try {
            await axios.delete(`/api/room/${room._id}`);
            toast.success('Room deleted');
            if (selectedConversation?.isRoom && selectedConversation._id === room._id) {
                setSelectedConversation(null);
                setSetSelectedUserId(null);
            }
            fetchRooms();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete room');
        }
    };

    const handelLogOut = async () => {
        const confirmlogout = window.prompt('Type your username to logout');
        if (confirmlogout === authUser.username) {
            try {
                await axios.post('/api/auth/logout');
                toast.info('Logged out successfully');
                localStorage.removeItem('chatapp');
                setAuthUser(null);
                navigate('/');
            } catch (error) {
                console.log(error);
            }
        } else {
            toast.info('Logout Cancelled');
        }
    };

    return (
        <div className="w-full h-full min-h-0 flex flex-col text-neutral-200">
            <div className="px-4 pt-4 pb-3 border-b border-cyber-purple/20 mb-1">
                <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-cyber-purple/20 border border-cyber-purple/50 flex items-center justify-center text-cyber-purple font-black text-xs shadow-[0_0_10px_rgba(176,38,255,0.3)]">
                        N
                    </div>
                    <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyber-purple to-cyber-blue tracking-tight text-lg drop-shadow-[0_0_5px_rgba(176,38,255,0.5)]">NitWerse</span>
                    <span className="text-xs text-cyber-blue/70 font-mono font-medium ml-auto tracking-widest">NITW</span>
                </div>
            </div>

            <div className="px-4 pt-3 pb-2">
                <div className="flex gap-2 justify-center mb-4 bg-cyber-dark p-1 rounded-lg border border-cyber-purple/10">
                    <button
                        onClick={() => setActiveTab('dm')}
                        className={`flex-1 py-1 text-sm font-semibold rounded-md transition-all duration-300 ${activeTab === 'dm' ? 'bg-cyber-purple/20 border border-cyber-purple/30 text-cyber-purple shadow-[0_0_10px_rgba(176,38,255,0.2)]' : 'text-neutral-500 hover:text-cyber-blue'}`}
                    >
                        Direct
                    </button>
                    <button
                        onClick={() => setActiveTab('rooms')}
                        className={`flex-1 py-1 text-sm font-semibold rounded-md transition-all duration-300 ${activeTab === 'rooms' ? 'bg-cyber-purple/20 border border-cyber-purple/30 text-cyber-purple shadow-[0_0_10px_rgba(176,38,255,0.2)]' : 'text-neutral-500 hover:text-cyber-blue'}`}
                    >
                        Rooms
                    </button>
                </div>

                {activeTab === 'dm' ? (
                    <form
                        onSubmit={handelSearchSubmit}
                        className="flex items-center bg-cyber-dark border border-cyber-purple/30 rounded-full px-3 py-1 focus-within:border-cyber-blue focus-within:shadow-[0_0_10px_rgba(0,240,255,0.2)] transition-all duration-300"
                    >
                        <input
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            type="text"
                            className="flex-1 bg-transparent outline-none text-sm text-neutral-200 placeholder:text-neutral-600"
                            placeholder="Search users..."
                        />
                        <button type="submit" className="text-neutral-500 hover:text-cyber-blue transition-colors">
                            <FaSearch size={14} />
                        </button>
                    </form>
                ) : (
                    <button
                        onClick={() => setShowCreateRoom(true)}
                        className="w-full flex justify-center items-center gap-2 bg-cyber-purple/20 hover:bg-cyber-purple/40 border border-cyber-purple text-white text-sm font-semibold py-2 rounded-full transition-all duration-300 shadow-[0_0_10px_rgba(176,38,255,0.3)] hover:shadow-[0_0_20px_rgba(176,38,255,0.6)] hover:-translate-y-0.5"
                    >
                        <FaPlus size={12} /> Create Room
                    </button>
                )}
            </div>

            <div className="divider bg-cyber-purple/20 h-[1px] my-2 mx-4"></div>

            <div className="flex-1 overflow-y-auto custom-scrollbar px-2 space-y-1">
                {loading && (
                    <div className="text-center mt-4 text-cyber-purple drop-shadow-[0_0_5px_rgba(176,38,255,0.5)]">
                        <div className="loading loading-spinner"></div>
                    </div>
                )}

                {activeTab === 'dm' && !loading && (
                    <>
                        {searchUser.length > 0
                            ? searchUser.map((user) => (
                                  <div
                                      key={user._id}
                                      onClick={() => handelUserClick(user)}
                                      className={`flex gap-3 items-center rounded-xl p-2 cursor-pointer transition-all duration-300 border ${selectedUserId === user?._id ? 'bg-cyber-panel border-cyber-purple/50 shadow-[0_0_10px_rgba(176,38,255,0.15)]' : 'border-transparent hover:bg-cyber-panel/50 hover:border-cyber-blue/30'}`}
                                  >
                                      <Avatar username={user.username} size={40} />
                                      <p className={`font-semibold transition-colors ${selectedUserId === user?._id ? 'text-cyber-blue' : 'text-neutral-300'}`}>{user.username}</p>
                                  </div>
                              ))
                            : chatUser.length > 0
                              ? chatUser.map((user, index) => (
                                    <div
                                        key={user._id}
                                        onClick={() => handelUserClick(user)}
                                        className={`flex gap-3 items-center rounded-xl p-2 cursor-pointer transition-all duration-300 border ${selectedUserId === user?._id ? 'bg-cyber-panel border-cyber-purple/50 shadow-[0_0_10px_rgba(176,38,255,0.15)]' : 'border-transparent hover:bg-cyber-panel/50 hover:border-cyber-blue/30'}`}
                                    >
                                        <Avatar username={user.username} size={40} showOnlineDot={isOnline[index]} />
                                        <p className={`font-semibold transition-colors ${selectedUserId === user?._id ? 'text-cyber-blue' : 'text-neutral-300'}`}>{user.username}</p>
                                    </div>
                                ))
                              : (
                                    <p className="text-center text-neutral-600 text-sm mt-4 font-mono">
                                        Search a user to start chatting
                                    </p>
                                )}
                    </>
                )}

                {activeTab === 'rooms' && !loading && (
                    <>
                        {rooms.length > 0 ? (
                            rooms.map((room) => (
                                <div
                                    key={room._id}
                                    onClick={() => handleRoomClick(room)}
                                    className={`flex gap-3 items-center justify-between rounded-xl p-2 cursor-pointer transition-all duration-300 border ${selectedUserId === room?._id ? 'bg-cyber-panel border-cyber-purple/50 shadow-[0_0_10px_rgba(176,38,255,0.15)]' : 'border-transparent hover:bg-cyber-panel/50 hover:border-cyber-blue/30'}`}
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-10 h-10 rounded-full bg-cyber-purple/10 text-cyber-purple border border-cyber-purple/30 flex items-center justify-center font-bold shadow-[0_0_10px_rgba(176,38,255,0.1)]">
                                            #
                                        </div>
                                        <div className="min-w-0">
                                            <p className={`font-semibold truncate transition-colors ${selectedUserId === room?._id ? 'text-cyber-blue' : 'text-neutral-300'}`}>{room.name}</p>
                                            <p className="text-xs text-neutral-500 font-mono">{room.participants.length} member(s)</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 flex-shrink-0">
                                        {room.isPasswordProtected &&
                                            !room.participants.some((p) => p.toString() === authUser._id.toString()) && (
                                                <FaLock className="text-cyber-pink/70" size={12} />
                                            )}
                                        {isRoomCreator(room) && (
                                            <button
                                                type="button"
                                                onClick={(e) => handleDeleteRoom(e, room)}
                                                className="text-neutral-600 hover:text-cyber-pink p-1.5 rounded-lg hover:bg-cyber-dark hover:shadow-[0_0_10px_rgba(255,0,85,0.2)] transition-all"
                                                title="Delete room"
                                            >
                                                <FaTrash size={12} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-center text-neutral-600 text-sm mt-4 font-mono">No rooms available. Create one!</p>
                        )}
                    </>
                )}
            </div>

            <div className="mt-auto p-4 border-t border-cyber-purple/20 bg-cyber-dark/50 backdrop-blur-sm">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Avatar username={authUser?.username || 'User'} size={32} />
                        <span className="text-sm font-semibold text-neutral-300 tracking-wide">{authUser?.username}</span>
                    </div>
                    <button
                        onClick={handelLogOut}
                        className="text-neutral-500 hover:text-cyber-pink transition-all duration-300 p-2 bg-cyber-dark border border-transparent hover:border-cyber-pink/30 hover:shadow-[0_0_10px_rgba(255,0,85,0.2)] rounded-lg"
                    >
                        <BiLogOut size={20} />
                    </button>
                </div>
            </div>

            {showCreateRoom && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-cyber-panel p-6 rounded-xl border border-cyber-purple/40 shadow-[0_0_30px_rgba(176,38,255,0.2)] w-80">
                        <h3 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyber-purple to-cyber-blue mb-4">Create Room</h3>
                        <form onSubmit={createRoomReq} className="flex flex-col gap-3">
                            <input
                                required
                                value={newRoomName}
                                onChange={(e) => setNewRoomName(e.target.value)}
                                type="text"
                                placeholder="Room Name"
                                className="w-full bg-cyber-dark border border-cyber-purple/30 text-white placeholder:text-neutral-600 outline-none focus:border-cyber-blue focus:shadow-[0_0_10px_rgba(0,240,255,0.2)] transition-all h-10 px-3 rounded-lg text-sm"
                            />
                            <input
                                value={newRoomPassword}
                                onChange={(e) => setNewRoomPassword(e.target.value)}
                                type="password"
                                placeholder="Password (Optional)"
                                className="w-full bg-cyber-dark border border-cyber-purple/30 text-white placeholder:text-neutral-600 outline-none focus:border-cyber-blue focus:shadow-[0_0_10px_rgba(0,240,255,0.2)] transition-all h-10 px-3 rounded-lg text-sm"
                            />
                            <div className="flex justify-end gap-2 mt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateRoom(false)}
                                    className="px-4 py-2 text-sm text-neutral-500 hover:text-cyber-pink transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 text-sm bg-cyber-purple/20 hover:bg-cyber-purple/40 border border-cyber-purple text-white rounded-lg shadow-[0_0_10px_rgba(176,38,255,0.3)] hover:shadow-[0_0_20px_rgba(176,38,255,0.5)] transition-all"
                                >
                                    Create
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showJoinModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-cyber-panel p-6 rounded-xl border border-cyber-blue/40 shadow-[0_0_30px_rgba(0,240,255,0.15)] w-80">
                        <h3 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyber-blue to-cyber-purple mb-4">Join {selectedRoomToJoin?.name}</h3>
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                joinRoomReq(selectedRoomToJoin._id, joinPassword);
                            }}
                            className="flex flex-col gap-3"
                        >
                            <p className="text-sm text-neutral-400 mb-2 font-mono">This room is secured.</p>
                            <input
                                required
                                value={joinPassword}
                                onChange={(e) => setJoinPassword(e.target.value)}
                                type="password"
                                placeholder="Password"
                                className="w-full bg-cyber-dark border border-cyber-blue/30 text-white placeholder:text-neutral-600 outline-none focus:border-cyber-blue focus:shadow-[0_0_10px_rgba(0,240,255,0.2)] transition-all h-10 px-3 rounded-lg text-sm"
                            />
                            <div className="flex justify-end gap-2 mt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowJoinModal(false);
                                        setJoinPassword('');
                                    }}
                                    className="px-4 py-2 text-sm text-neutral-500 hover:text-cyber-pink transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 text-sm bg-cyber-blue/20 hover:bg-cyber-blue/40 border border-cyber-blue text-white rounded-lg shadow-[0_0_10px_rgba(0,240,255,0.3)] hover:shadow-[0_0_20px_rgba(0,240,255,0.5)] transition-all"
                                >
                                    Join
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Sidebar;
