import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import MessageContainer from './components/MessageContainer';

import userConversation from '../Zustans/useConversation';

const Home = () => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const { setSelectedConversation } = userConversation();

  const handelUserSelect = (user) => {
    setSelectedUser(user);
    setIsSidebarVisible(false);
  }

  const handelShowSidebar = () => {
    setIsSidebarVisible(true);
    setSelectedUser(null);
    setSelectedConversation(null);
  }

  return (
    <div className='flex w-full h-screen bg-cyber-panel overflow-hidden text-neutral-100 relative'>
      {/* Subtle Background Grid Overlay for the whole chat */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="cyber-grid"></div>
        <div className="cyber-grid-overlay"></div>
      </div>
      
      <div className={`relative z-10 w-full md:w-80 flex-shrink-0 flex flex-col h-full border-r border-cyber-purple/20 bg-cyber-panel/90 backdrop-blur-md shadow-[5px_0_15px_rgba(0,0,0,0.5)] ${isSidebarVisible ? '' : 'hidden'} md:flex`}>
        <Sidebar onSelectUser={handelUserSelect} />
      </div>
      <div className={`relative z-10 flex-1 flex flex-col min-h-0 h-full bg-cyber-dark/90 backdrop-blur-sm ${selectedUser ? 'flex' : 'hidden md:flex'}`}>
        <MessageContainer onBackUser={handelShowSidebar} />
      </div>
    </div>
  );
};

export default Home;
