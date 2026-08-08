import React, { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export const VerifyUser = () => {
    const { authUser, setAuthUser } = useAuth();
    const navigate = useNavigate();
    const [checking, setChecking] = useState(true);
    const [allowed, setAllowed] = useState(false);

    useEffect(() => {
        let cancelled = false;

        const verify = async () => {
            if (!authUser) {
                setChecking(false);
                setAllowed(false);
                return;
            }

            try {
                const res = await axios.get('/api/auth/me');
                if (cancelled) return;
                const user = res.data?.user;
                if (user?._id) {
                    localStorage.setItem('chatapp', JSON.stringify(user));
                    setAuthUser(user);
                    setAllowed(true);
                } else {
                    localStorage.removeItem('chatapp');
                    setAuthUser(null);
                    setAllowed(false);
                }
            } catch {
                if (cancelled) return;
                localStorage.removeItem('chatapp');
                setAuthUser(null);
                setAllowed(false);
            } finally {
                if (!cancelled) setChecking(false);
            }
        };

        verify();
        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        if (!checking && !allowed) {
            navigate('/login', { replace: true });
        }
    }, [checking, allowed, navigate]);

    if (checking) {
        return (
            <div className="min-h-screen w-full flex items-center justify-center bg-neutral-950">
                <div className="loading loading-spinner text-indigo-500 w-10 h-10" />
            </div>
        );
    }

    return allowed ? <Outlet /> : null;
};
