import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import { useState } from "react";
import Swal from "sweetalert2";
import useAddTracking from "../../../hooks/useAddTracking";
import useAuth from "../../../hooks/useAuth";


const AssignRider = () => {

    const axiosSecure = useAxiosSecure();
    const {user}= useAuth()
    const addTracking = useAddTracking()

    const queryClient = useQueryClient()

    const [setRider, setSelectedRider] =useState(null)
    const [selectedParcel, setSelectedParcel] = useState()

    const { data: parcels = [], isLoading } = useQuery({
        queryKey: ["assignParcels"],
        queryFn: async () => {
            const res = await axiosSecure.get(
                "/parcels?paymentStatus=paid&deliveryStatus=not-collected"
            );
            return res.data;
        },
    });

    const { data: riders = [] } = useQuery({
        queryKey: ["riders", selectedParcel?.receiver?.serviceCenter],
        enabled: !!setSelectedParcel,
        queryFn: async () => {
            const district = selectedParcel.receiver.serviceCenter
            const res = await axiosSecure.get(`/riders?district=${district}`)
            return res.data
        }
    })

    const assignMutation = useMutation({
        mutationFn: async ({ rider }) => {
            setSelectedRider(rider)
            const res = await axiosSecure.patch("/assign-rider", {
                parcelId: selectedParcel._id,
                riderId: rider._id,
                riderName: rider.name,
                riderEmail: rider.email
            })

            return res.data
        },
        onSuccess: async () => {
            Swal.fire({
                icon: "success",
                title: "Rider Assigned Successfully",
                timer: 1500,
                showConfirmButton: false,
            });
            queryClient.invalidateQueries(["assignParcels"])
            document.getElementById("rider_modal").close();
            await addTracking ({
                trackingId: selectedParcel.trackingId,
                status: "assigned rider",
                details: `Assigned to ${setRider.name}`,
                updatedBy: user.email

            })


        },
        onError: () => {
            Swal.fire({
                icon: "error",
                title: "Assignment Failed",
            });
        },
    })



    if (isLoading) {
        return (
            <div className="flex justify-center mt-10">
                <span className="loading loading-spinner loading-lg"></span>
            </div>
        );
    }

    const openModal = (parcel) => {
        setSelectedParcel(parcel)
        document.getElementById("rider_modal").showModal();
    }







    const handleAssign = (rider) => {
        assignMutation.mutate({ rider })
    };

    return (
        <div className="p-6">

            <h2 className="text-2xl font-bold mb-6">
                Assign Rider
            </h2>

            <div className="overflow-x-auto">

                <table className="table table-zebra">

                    <thead className="bg-base-200">
                        <tr>
                            <th>#</th>
                            <th>Tracking ID</th>
                            <th>Parcel</th>
                            <th>Sender</th>
                            <th>Receiver</th>
                            <th>Cost</th>
                            <th>Created At</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>

                        {parcels.map((parcel, index) => (
                            <tr key={parcel._id}>

                                <td>{index + 1}</td>

                                <td>{parcel.trackingId}</td>

                                <td>{parcel.parcelTitle}</td>

                                <td>{parcel.sender?.name}</td>

                                <td>{parcel.receiver?.name}</td>

                                <td>৳{parcel.totalCost} {parcel.paymentStatus}</td>

                                <td>{parcel.createdAt}</td>

                                <td>
                                    <button
                                        onClick={() => openModal(parcel)}
                                        className="btn btn-sm btn-primary text-black"
                                    >
                                        Assign Rider
                                    </button>
                                </td>

                            </tr>
                        ))}

                    </tbody>

                </table>
            </div>
            {/* Modal */}
            <dialog id="rider_modal" className="modal">
                <div className="modal-box max-w-2xl">

                    <h3 className="font-bold text-lg mb-4">
                        Available Riders in {selectedParcel?.receiver?.serviceCenter}
                    </h3>

                    <table className="table table-sm">

                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Bike</th>
                                <th>Phone</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {riders.map((rider) => (
                                <tr key={rider._id}>
                                    <td>{rider.name}</td>
                                    <td>{rider.bikeBrand}</td>
                                    <td>{rider.phone}</td>

                                    <td>
                                        <button
                                            className="btn btn-xs btn-success"
                                            onClick={() => handleAssign(rider)}
                                        >
                                            Select
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>

                    </table>

                    <div className="modal-action">
                        <form method="dialog">
                            <button className="btn">Close</button>
                        </form>
                    </div>

                </div>
            </dialog>

        </div>
    );
};

export default AssignRider;