import { useState } from "react";
import Swal from "sweetalert2";

import { useQuery } from "@tanstack/react-query";
import useAxiosSecure from "../../../hooks/useAxiosSecure";


const PendingRiders = () => {

  const [selectedRider, setSelectedRider] = useState(null);
  const axiosSecure = useAxiosSecure();

  const {data: riders=[], refetch}= useQuery({
    queryKey: ["pending-riders"],
    queryFn: async()=>{
        const res= await axiosSecure.get("/pending/riders")
        return res.data
    }
  })

  const handleDecision = async (rider, decision) => {
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: `You want to ${decision} this rider application?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: `Yes, ${decision}`,
    });

    if (!confirm.isConfirmed) return;

    try {
      // ✅ PATCH using axiosSecure
      const res = await axiosSecure.patch(
        `/riders/status/${rider._id}`,
        { status: decision,
          email: rider.email
        }
      );

      if (res.data.modifiedCount > 0) {
        Swal.fire({
          icon: "success",
          title: `Application ${decision}`,
          showConfirmButton: false,
          timer: 1500,
        });

        refetch()
      }
    } catch (error) {
      console.log(error)
      Swal.fire("Error!", "Failed to update status.", "error");
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">
        Pending Rider Applications
      </h2>

      <div className="overflow-x-auto">
        <table className="table table-zebra w-full">
          <thead className="bg-base-200">
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Email</th>
              <th>Region</th>
              <th>District</th>
              <th>Bike</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {riders?.map((rider, index) => (
              <tr key={rider._id}>
                <td>{index + 1}</td>
                <td>{rider.name}</td>
                <td>{rider.email}</td>
                <td>{rider.region}</td>
                <td>{rider.district}</td>
                <td>{rider.bikeBrand}</td>

                <td>
                  <span className="badge badge-warning capitalize">
                    {rider.status}
                  </span>
                </td>

                <td className="space-x-2">
                  <button
                    className="btn btn-sm btn-info"
                    onClick={() => setSelectedRider(rider)}
                  >
                    View
                  </button>

                  <button
                    className="btn btn-sm btn-success"
                    onClick={() =>
                      handleDecision(rider, "approved")
                    }
                  >
                    Approve
                  </button>

                  <button
                    className="btn btn-sm btn-error"
                    onClick={() =>
                      handleDecision(rider, "cancelled")
                    }
                  >
                    Cancel
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {selectedRider && (
  <dialog id="rider_modal" className="modal modal-open">
    <div className="modal-box">
      <h3 className="font-bold text-lg mb-4">
        Rider Details
      </h3>

      <div className="space-y-2 text-sm">
        <p><b>Name:</b> {selectedRider.name}</p>
        <p><b>Email:</b> {selectedRider.email}</p>
        <p><b>Age:</b> {selectedRider.age}</p>
        <p><b>Phone:</b> {selectedRider.phone}</p>
        <p><b>Region:</b> {selectedRider.region}</p>
        <p><b>District:</b> {selectedRider.district}</p>
        <p><b>Bike Brand:</b> {selectedRider.bikeBrand}</p>
        <p><b>Bike Reg No:</b> {selectedRider.bikeRegistrationNumber}</p>
        <p><b>NID:</b> {selectedRider.nationalId}</p>
        <p><b>Status:</b> {selectedRider.status}</p>
      </div>

      <div className="modal-action">
        <button
          className="btn"
          onClick={() => setSelectedRider(null)}
        >
          Close
        </button>

        <button
          className="btn btn-error"
          onClick={() =>
            handleDecision(selectedRider, "cancelled")
          }
        >
          Cancel
        </button>

        <button
          className="btn btn-success"
          onClick={() =>
            handleDecision(selectedRider, "approved")
          }
        >
          Approve
        </button>
      </div>
    </div>
  </dialog>
)}
    </div>
  );
};

export default PendingRiders;