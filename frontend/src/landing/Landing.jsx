import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaComments, FaUsers, FaSearch } from 'react-icons/fa';

const Landing = () => {
    const { authUser } = useAuth();

    if (authUser) return <Navigate to="/chat" />;

    return (
        <div className="min-h-screen w-full bg-cyber-dark text-neutral-100 overflow-x-hidden relative">
            {/* Animated Cyber Background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="cyber-grid animate-grid-scroll"></div>
                <div className="cyber-grid-overlay"></div>
                {/* Glowing Orbs */}
                <div className="absolute -top-32 -left-32 w-96 h-96 bg-cyber-purple/20 rounded-full blur-[100px] animate-float" style={{ animationDelay: '0s' }} />
                <div className="absolute top-1/3 -right-24 w-80 h-80 bg-cyber-blue/15 rounded-full blur-[100px] animate-float" style={{ animationDelay: '2s' }} />
                <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-cyber-pink/10 rounded-full blur-[100px] animate-float" style={{ animationDelay: '4s' }} />
            </div>

            <div className="relative z-10 max-w-5xl mx-auto px-6 py-12 md:py-20 flex flex-col items-center text-center">
                {/* Animated Logo */}
                <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-cyber-panel border border-cyber-purple/50 flex items-center justify-center shadow-[0_0_15px_rgba(176,38,255,0.5)] animate-glow-pulse mb-6">
                    <span className="text-3xl md:text-4xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyber-purple to-cyber-blue drop-shadow-[0_0_10px_rgba(176,38,255,0.8)]">NW</span>
                </div>

                <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-3 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]">
                    Nit<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyber-purple to-cyber-blue drop-shadow-[0_0_12px_rgba(0,240,255,0.6)]">Werse</span>
                </h1>

                <p className="text-cyber-blue/70 text-sm md:text-base font-medium tracking-[0.3em] uppercase mb-8 drop-shadow-[0_0_5px_rgba(0,240,255,0.4)]">
                    NIT Warangal · Campus Connect
                </p>

                <p className="text-neutral-300 text-lg md:text-xl max-w-2xl leading-relaxed mb-10">
                    A campus communication platform built for NIT Warangal. Clubs and departments
                    can create dedicated chat rooms for events and discussions, while students can
                    message each other directly, search by username, and see who is online.
                </p>

                <div className="flex flex-col sm:flex-row gap-6 mb-16">
                    <Link
                        to="/register"
                        className="px-8 py-3.5 bg-cyber-purple/20 hover:bg-cyber-purple/40 border border-cyber-purple text-white font-bold rounded-xl transition-all duration-300 shadow-[0_0_15px_rgba(176,38,255,0.4)] hover:shadow-[0_0_25px_rgba(176,38,255,0.8)] hover:-translate-y-1"
                    >
                        Get Started
                    </Link>
                    <Link
                        to="/login"
                        className="px-8 py-3.5 bg-cyber-panel hover:bg-cyber-dark text-neutral-200 font-semibold rounded-xl border border-neutral-800 hover:border-cyber-blue/50 transition-all duration-300 hover:shadow-[0_0_15px_rgba(0,240,255,0.3)] hover:-translate-y-1"
                    >
                        Log In
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-3xl">
                    <div className="bg-cyber-panel/80 backdrop-blur-sm border border-neutral-800 hover:border-cyber-purple/50 rounded-2xl p-6 text-left transition-all duration-300 hover:shadow-[0_0_20px_rgba(176,38,255,0.15)] group relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-cyber-purple/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="w-10 h-10 rounded-lg bg-cyber-purple/20 border border-cyber-purple/30 flex items-center justify-center mb-4 group-hover:shadow-[0_0_10px_rgba(176,38,255,0.4)] transition-all">
                            <FaUsers className="text-cyber-purple" size={18} />
                        </div>
                        <h3 className="font-bold text-neutral-100 mb-2 group-hover:text-cyber-purple transition-colors">Club & Event Rooms</h3>
                        <p className="text-sm text-neutral-400 leading-relaxed">
                            Create rooms for club meetings, event coordination, or group discussions.
                            Open rooms for anyone to join, or protect sensitive ones with a password.
                        </p>
                    </div>

                    <div className="bg-cyber-panel/80 backdrop-blur-sm border border-neutral-800 hover:border-cyber-blue/50 rounded-2xl p-6 text-left transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,240,255,0.15)] group relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-cyber-blue/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="w-10 h-10 rounded-lg bg-cyber-blue/20 border border-cyber-blue/30 flex items-center justify-center mb-4 group-hover:shadow-[0_0_10px_rgba(0,240,255,0.4)] transition-all">
                            <FaComments className="text-cyber-blue" size={18} />
                        </div>
                        <h3 className="font-bold text-neutral-100 mb-2 group-hover:text-cyber-blue transition-colors">Direct Messages</h3>
                        <p className="text-sm text-neutral-400 leading-relaxed">
                            Private one-on-one conversations with real-time delivery.
                            Online status indicators show when someone is available to chat.
                        </p>
                    </div>

                    <div className="bg-cyber-panel/80 backdrop-blur-sm border border-neutral-800 hover:border-cyber-pink/50 rounded-2xl p-6 text-left transition-all duration-300 hover:shadow-[0_0_20px_rgba(255,0,85,0.15)] group relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-cyber-pink/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="w-10 h-10 rounded-lg bg-cyber-pink/20 border border-cyber-pink/30 flex items-center justify-center mb-4 group-hover:shadow-[0_0_10px_rgba(255,0,85,0.4)] transition-all">
                            <FaSearch className="text-cyber-pink" size={18} />
                        </div>
                        <h3 className="font-bold text-neutral-100 mb-2 group-hover:text-cyber-pink transition-colors">User Search</h3>
                        <p className="text-sm text-neutral-400 leading-relaxed">
                            Find and connect with any registered user by username.
                            No need to exchange phone numbers to start a conversation.
                        </p>
                    </div>
                </div>

                <p className="mt-16 text-xs text-neutral-600 font-mono">
                    Built for the NIT Warangal community · SYSTEM v1.0
                </p>
            </div>
        </div>
    );
};

export default Landing;
