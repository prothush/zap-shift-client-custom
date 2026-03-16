import React from "react";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import useAuth from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure";

const MyEarnings = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();

  const { data: parcels = [], isLoading } = useQuery({
    queryKey: ["completedDeliveries", user?.email],
    enabled: !!user?.email,
    queryFn: async () => {
      const res = await axiosSecure.get(`/riders/completed-deliveries/${user.email}`);
      return res.data;
    },
  });

  if (isLoading) return <p>Loading...</p>;

  // calculate earnings
  const completedParcels = parcels.map(parcel => {
    const sameDistrict = parcel.sender.serviceCenter === parcel.receiver.serviceCenter;
    const earning = sameDistrict ? parcel.totalCost * 0.8 : parcel.totalCost * 0.3;
    return { ...parcel, earning };
  });

  const totalEarnings = completedParcels.reduce((sum, p) => sum + p.earning, 0);
  const totalCashedOut = completedParcels
    .filter(p => p.cashoutStatus === "cashed_out")
    .reduce((sum, p) => sum + p.earning, 0);
  const totalPending = totalEarnings - totalCashedOut;

  // Time-based analytics
  const today = dayjs();
  const earningsToday = completedParcels
    .filter(p => dayjs(p.deliveredAt).isSame(today, "day"))
    .reduce((sum, p) => sum + p.earning, 0);

  const earningsThisWeek = completedParcels
    .filter(p => dayjs(p.deliveredAt).isSame(today, "week"))
    .reduce((sum, p) => sum + p.earning, 0);

  const earningsThisMonth = completedParcels
    .filter(p => dayjs(p.deliveredAt).isSame(today, "month"))
    .reduce((sum, p) => sum + p.earning, 0);

  const earningsThisYear = completedParcels
    .filter(p => dayjs(p.deliveredAt).isSame(today, "year"))
    .reduce((sum, p) => sum + p.earning, 0);

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">My Earnings</h2>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="p-4 bg-green-100 rounded">
          <h3 className="font-bold">Total Earnings</h3>
          <p className="text-xl">৳ {totalEarnings}</p>
        </div>
        <div className="p-4 bg-blue-100 rounded">
          <h3 className="font-bold">Total Cashed Out</h3>
          <p className="text-xl">৳ {totalCashedOut}</p>
        </div>
        <div className="p-4 bg-yellow-100 rounded">
          <h3 className="font-bold">Total Pending</h3>
          <p className="text-xl">৳ {totalPending}</p>
        </div>
      </div>

      <h3 className="text-xl font-bold mb-2">Earnings Analytics</h3>
      <div className="grid grid-cols-5 gap-4">
        <div className="p-3 bg-gray-100 rounded">
          <h4 className="font-bold text-sm">Today</h4>
          <p>৳ {earningsToday}</p>
        </div>
        <div className="p-3 bg-gray-100 rounded">
          <h4 className="font-bold text-sm">This Week</h4>
          <p>৳ {earningsThisWeek}</p>
        </div>
        <div className="p-3 bg-gray-100 rounded">
          <h4 className="font-bold text-sm">This Month</h4>
          <p>৳ {earningsThisMonth}</p>
        </div>
        <div className="p-3 bg-gray-100 rounded">
          <h4 className="font-bold text-sm">This Year</h4>
          <p>৳ {earningsThisYear}</p>
        </div>
        <div className="p-3 bg-gray-100 rounded">
          <h4 className="font-bold text-sm">Overall</h4>
          <p>৳ {totalEarnings}</p>
        </div>
      </div>
    </div>
  );
};

export default MyEarnings;