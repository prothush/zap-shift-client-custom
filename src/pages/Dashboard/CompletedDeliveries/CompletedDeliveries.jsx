import Swal from "sweetalert2";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import useAuth from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure";

const CompletedDeliveries = () => {

  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();

  const { data: parcels = [], isLoading } = useQuery({
    queryKey: ["completedDeliveries", user?.email],
    enabled: !!user?.email,
    queryFn: async () => {
      const res = await axiosSecure.get(`/riders/completed-deliveries/${user.email}`);
      return res.data;
    }
  });

  const cashoutMutation = useMutation({
    mutationFn: async (id) => {
      const res = await axiosSecure.patch(`/riders/cashout/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["completedDeliveries"]);
    }
  });

  if (isLoading) return <p>Loading...</p>;

  const deliveries = parcels.map(parcel => {

    const sameDistrict =
      parcel.sender.serviceCenter === parcel.receiver.serviceCenter;

    const earning = sameDistrict
      ? parcel.totalCost * 0.8
      : parcel.totalCost * 0.3;

    return { ...parcel, earning };
  });

  let totalEarned = 0;

  deliveries.forEach(d => {
    totalEarned += d.earning;
  });

  const handleCashout = (parcel) => {

    Swal.fire({
      title: "Cashout this delivery?",
      text: `You will receive ৳ ${parcel.earning}`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Cashout"
    }).then(result => {

      if (result.isConfirmed) {

        cashoutMutation.mutate(parcel._id);

        Swal.fire(
          "Success!",
          "Cashout request submitted.",
          "success"
        );
      }
    });
  };

  return (
    <div>

      <h2 className="text-2xl font-bold mb-4">
        Completed Deliveries
      </h2>

      <table className="table table-zebra">

        <thead>
          <tr>
            <th>#</th>
            <th>Tracking</th>
            <th>Parcel</th>
            <th>Fee</th>
            <th>Earning</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>

          {deliveries.map((parcel, index) => (

            <tr key={parcel._id}>
              <td>{index + 1}</td>
              <td>{parcel.trackingId}</td>
              <td>{parcel.parcelTitle}</td>
              <td>৳ {parcel.totalCost}</td>
              <td>৳ {parcel.earning}</td>

              <td>

                {parcel.cashoutStatus === "cashed_out" ? (

                  <span className="text-green-600 font-bold">
                    Cashed Out
                  </span>

                ) : (

                  <button
                    onClick={() => handleCashout(parcel)}
                    className="btn btn-sm btn-primary text-black"
                  >
                    Cashout
                  </button>

                )}

              </td>
            </tr>

          ))}

        </tbody>

      </table>

      <h3 className="mt-4 font-bold">
        Total Earned: ৳ {totalEarned}
      </h3>

    </div>
  );
};

export default CompletedDeliveries;