import React, { useEffect, useState } from 'react';
import { AuthContexts } from './AuthContexts';

import { toast } from 'react-toastify';
import useAxios from '../../hooks/useAxios';

const AuthProvider = ({ children }) => {

    const axiosInstance = useAxios()

    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    const notify = (msg) => toast(msg);

    const loadUser = async () => {
        try {
            const res = await axiosInstance.get("/auth/me")
            setUser(res.data)
        } catch (error) {
           console.log(error)
            setUser(null)

        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadUser()
    }, [])

    const userInfo = {
        user,
        loading,
        notify,
        loadUser
    }

    return (
        <AuthContexts.Provider value={userInfo}>
            {children}
        </AuthContexts.Provider>
    );
};

export default AuthProvider;