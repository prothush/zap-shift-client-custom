import React from 'react';
import useAxiosSecure from '../../../hooks/useAxiosSecure';
import useAuth from '../../../hooks/useAuth';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Swal from 'sweetalert2';
import useAddTracking from '../../../hooks/useAddTracking';

const PendingDelivery = () => {
    const axiosSecure = useAxiosSecure()
    const addTracking = useAddTracking()
    const { user } = useAuth()

    const queryClient = useQueryClient()

    const { data: parcels = [], isLoading } = useQuery({
        queryKey: ["pendingDeliveries", user?.email],
        enabled: !!user.email,
        queryFn: async () => {
            const res = await axiosSecure.get(`/rider/pending-deliveries/${user.email}`)
            return res.data
        }
    })

    const updateStatusMutation = useMutation({
        mutationFn: async ({ parcel, status }) => {
            const res = await axiosSecure.patch(`/parcel-delivery-status/${parcel._id}`, {
                deliveryStatus: status
            })

            let trackDetails= ""
            if(status === "in_transit"){
                trackDetails= `pick up by ${user.name}`
            }

            if(status === "delivered"){
                trackDetails= `Delivered by ${user.name}`
            }

            await addTracking({
                trackingId: parcel.trackingId,
                status: trackDetails,
                details: `created by ${user.name}`,
                updatedBy: user.email
            })
            return res.data
        },
        onSuccess: async () => {
            Swal.fire({
                icon: "success",
                title: "Status Updated",
                timer: 1500,
                showConfirmButton: false,
            });

            queryClient.invalidateQueries(["pendingDeliveries"])
        }
    })



    const handleAction = (parcel) => {
        let nextStatus = ""

        if (parcel.deliveryStatus === "rider_assigned") {
            nextStatus = "in_transit"
        }

        if (parcel.deliveryStatus === "in_transit") {
            nextStatus = "delivered"
        }

        Swal.fire({
            title: "Are you sure?",
            text: `Mark parcel as ${nextStatus}?`,
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Yes",
        }).then((result) => {
            if (result.isConfirmed) {
                updateStatusMutation.mutate({
                    parcel,
                    status: nextStatus,
                });
            }
        });

    }

    if (isLoading) {
        return <p className="text-center mt-10">Loading...</p>;
    }





    return (
        <div className="p-6">

            <h2 className="text-2xl font-bold mb-6">
                Pending Deliveries
            </h2>

            <div className="overflow-x-auto">

                <table className="table table-zebra">

                    <thead className="bg-base-200">
                        <tr>
                            <th>#</th>
                            <th>Tracking ID</th>
                            <th>Parcel</th>
                            <th>Receiver</th>
                            <th>Receiver Phone</th>
                            <th>Address</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>

                        {parcels.map((parcel, index) => (
                            <tr key={parcel._id}>

                                <td>{index + 1}</td>

                                <td>{parcel.trackingId}</td>

                                <td>{parcel.parcelTitle}</td>

                                <td>{parcel.receiver?.name}</td>

                                <td>{parcel.receiver?.phone}</td>

                                <td>{parcel.receiver?.address}</td>

                                <td>
                                    <span className="badge badge-info">
                                        {parcel.deliveryStatus}
                                    </span>
                                </td>

                                <td>

                                    {parcel.deliveryStatus === "rider_assigned" && (
                                        <button
                                            className="btn btn-xs btn-primary text-black"
                                            onClick={() => handleAction(parcel)}
                                        >
                                            Pick Up
                                        </button>
                                    )}

                                    {parcel.deliveryStatus === "in_transit" && (
                                        <button
                                            className="btn btn-xs btn-success"
                                            onClick={() => handleAction(parcel)}
                                        >
                                            Mark Delivered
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

export default PendingDelivery;