import React from 'react';
import useAuth from '../hooks/useAuth';
import { Navigate, useLocation } from 'react-router';
import useUserRole from '../hooks/useUserRole';

const AdminRoute = ({children}) => {

    const {user, loading}= useAuth()
    const {role, roleLoading}=useUserRole()
    const location= useLocation()

    if(loading || roleLoading){
        return <span className="loading loading-spinner loading-xl"></span>
    }

    if(!user || role !== "admin"){
        return <Navigate state={{from: location.pathname}} to="/forbidden"></Navigate>
    }

    return children
};

export default AdminRoute;