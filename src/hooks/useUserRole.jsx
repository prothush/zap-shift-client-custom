import React from 'react';
import useAuth from './useAuth';
import { useQuery } from '@tanstack/react-query';
import useAxiosSecure from './useAxiosSecure';

const useUserRole = () => {

    const { user, loading: authLoading } = useAuth()
    const axiosSecure= useAxiosSecure()

    const { data: role="user", isLoading: isRoleLoading, isError, refetch }= useQuery({
            queryKey: ["userRole", user?.email],
            enabled: !authLoading && !!user?.email,
            queryFn: async()=>{
                const res= await axiosSecure.get(`users/role/${user.email}`)
                return res.data.role
            }
        })

        const roleLoading=  authLoading || isRoleLoading

    return { role, roleLoading, isError, refetch}
};

export default useUserRole;