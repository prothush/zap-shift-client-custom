import { useState } from "react";
import Swal from "sweetalert2";
import { useQuery } from "@tanstack/react-query";
import useAxiosSecure from "../../../hooks/useAxiosSecure";


const ActiveRiders = () => {
  const axiosSecure = useAxiosSecure();
  const [search, setSearch] = useState("");

  // ✅ Fetch active riders with search
  const {
    data: riders = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["activeRiders", search],
    queryFn: async () => {
      const res = await axiosSecure.get(
        `/active/riders?status=approved&search=${search}`
      );
      return res.data;
    },
  });

  const handleDeactivate = async (rider) => {
    const confirm = await Swal.fire({
      title: "Deactivate Rider?",
      text: "This rider will no longer receive delivery tasks.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Deactivate",
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await axiosSecure.patch(
        `/active/riders?id=${rider._id}`,
        { status: "deactivated" }
      );

      if (res.data.modifiedCount > 0) {
        console.log(res.data)
        Swal.fire({
          icon: "success",
          title: "Rider Deactivated",
          timer: 1500,
          showConfirmButton: false,
        });

        refetch();
      }
    } catch (error) {
      Swal.fire("Error!", "Failed to deactivate rider.", "error");
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-40">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">
          Active Riders ({riders.length})
        </h2>

        {/* 🔍 Search Input */}
        <input
          type="text"
          placeholder="Search by name..."
          className="input input-bordered w-64"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="overflow-x-auto">
        <table className="table table-zebra w-full">
          <thead className="bg-base-200">
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Region</th>
              <th>District</th>
              <th>Bike</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {riders.map((rider, index) => (
              <tr key={rider._id}>
                <td>{index + 1}</td>
                <td>{rider.name}</td>
                <td>{rider.email}</td>
                <td>{rider.phone}</td>
                <td>{rider.region}</td>
                <td>{rider.district}</td>
                <td>{rider.bikeBrand}</td>

                <td>
                  <button
                    className="btn btn-sm btn-error"
                    onClick={() => handleDeactivate(rider)}
                  >
                    Deactivate
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {riders.length === 0 && (
        <div className="text-center mt-10 text-gray-500">
          No Riders Found
        </div>
      )}
    </div>
  );
};

export default ActiveRiders;