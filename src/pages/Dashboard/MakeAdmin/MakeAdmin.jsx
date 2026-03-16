import React from 'react';
import useAxiosSecure from '../../../hooks/useAxiosSecure';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import Swal from 'sweetalert2';

const MakeAdmin = () => {

    const axiosSecure = useAxiosSecure()
    const queryClient = useQueryClient()
    const [searchEmail, setSearchEmail] = useState("")

    const { data: users = [], isLoading } = useQuery({
        queryKey: ["searchUser", searchEmail],
        enabled: searchEmail.length > 2,
        queryFn: async () => {
            const res = await axiosSecure.get(`/users?search=${searchEmail}`)
            return res.data
        }
    })

    const roleMutation = useMutation({
        mutationFn: async ({ id, role }) => {
            const res = await axiosSecure.patch(`/users/role/${id}`, {
                role
            })
            return res.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries(["searchUser"])
        }
    })

    const handleRoleChange = (user) => {
        const newRole = user.role === "admin" ? "user" : "admin"

        Swal.fire({
            title: `Are you sure?`,
            text: `This user will be ${newRole}`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes",
        }).then((result) => {
            if (result.isConfirmed) {
                roleMutation.mutate({ id: user._id, role: newRole })
            }
        });
    }


    return (

        <div className='p-6'>
            <h2 className='text-2xl font-bold mb-6'>Admin Management</h2>
            <input type="text" placeholder='Search by email' className='input input-bordered w-96 mb-6' value={searchEmail} onChange={(e) => { setSearchEmail(e.target.value) }} />
            {isLoading && (
                <div className="flex justify-center">
                    <span className="loading loading-spinner loading-lg"></span>
                </div>
            )}

            {users.length > 0 && (
                <div className='overflow-x-auto'>
                    <table className='table table-zebra w-full'>
                        <thead className='bg-base-200'>
                            <tr>
                                <th>#</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user, index) => (
                                <tr key={user._id}>
                                    <td>{index + 1}</td>
                                    <td>{user.name}</td>
                                    <td>{user.email}</td>
                                    <td>{user.role}</td>
                                    <td><button onClick={() => handleRoleChange(user)} className={`btn btn-sm text-black ${user.role === "admin" ? "btn-error" : "btn-primary"}`}>{user.role === "admin" ? "Remove Admin" : "Make Admin"}</button></td>
                                </tr>
                            ))}

                        </tbody>
                    </table>
                </div>
            )}
            {searchEmail.length > 2 &&
                users.length === 0 &&
                !isLoading && (
                    <div className="text-gray-500 mt-4">No user found.</div>
                )}
        </div>
    );
};

export default MakeAdmin;