import { useQuery } from '@tanstack/react-query';
import React from 'react';
import useAuth from '../../../hooks/useAuth';
import useAxiosSecure from '../../../hooks/useAxiosSecure';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router';

const MyParcel = () => {

    const { user } = useAuth()
    const axiosSecure = useAxiosSecure()
    const navigate= useNavigate()

    const { data: parcels, refetch } = useQuery({
        queryKey: ["my-parcels", user.email],
        queryFn: async () => {
            const res = await axiosSecure.get(`/parcels?email=${user.email}`)
            return res.data
        }
    })

    const handlePay = (id)=>{      
        navigate(`/dashboard/payment/${id}`)
    }

    const handleDelete = (id) => {

        Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!"
        }).then((result) => {
            if (result.isConfirmed) {
                axiosSecure.delete(`/parcels/${id}`)
                    .then(res => {
                        if (res.data.deletedCount) {
                            Swal.fire({
                                title: "Deleted!",
                                text: "Your file has been deleted.",
                                icon: "success"
                            });
                            refetch()
                        }

                    })
            }

        });
    }





    return (
        <div className="p-6">
            <h2 className="text-2xl font-bold mb-6">My Parcels</h2>

            <div className="overflow-x-auto">
                <table className="table table-zebra w-full">
                    <thead className="bg-base-200">
                        <tr>
                            <th>#</th>
                            <th>Tracking ID</th>
                            <th>Title</th>
                            <th>Type</th>
                            <th>Sender</th>
                            <th>Receiver</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Payment</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {parcels?.map((parcel, index) => (
                            <tr key={parcel._id}>
                                <td>{index + 1}</td>

                                <td>{parcel.trackingId}</td>

                                <td>{parcel.parcelTitle}</td>

                                <td className="capitalize">{parcel.parcelType}</td>

                                <td>
                                    {parcel.sender?.serviceCenter}
                                </td>

                                <td>
                                    {parcel.receiver?.serviceCenter}
                                </td>

                                <td>৳{parcel.totalCost}</td>

                                <td>
                                    <span className="badge badge-warning capitalize">
                                        {parcel.status}
                                    </span>
                                </td>

                                <td>
                                    <span
                                        className={`badge ${parcel.paymentStatus === "paid"
                                            ? "badge-success"
                                            : "badge-error"
                                            } capitalize`}
                                    >
                                        {parcel.paymentStatus}
                                    </span>
                                </td>

                                <td className="space-x-2">
                                    <button className="btn btn-sm btn-info">
                                        View
                                    </button>

                                    {parcel.paymentStatus === "unpaid" && (
                                        <button onClick={()=>handlePay(parcel._id)} className="btn btn-sm btn-primary text-black">
                                            Pay
                                        </button>
                                    )}

                                    {parcel.status === "pending" && (
                                        <button onClick={() => handleDelete(parcel._id)} className="btn btn-sm btn-error">
                                            Delete
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default MyParcel;