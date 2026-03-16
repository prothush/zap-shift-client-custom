import { useQuery } from "@tanstack/react-query";
import React from "react";
import useAuth from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure";

const PaymentHistory = () => {

    const {user}= useAuth()
    const axiosSecure= useAxiosSecure()
    

    const {data: payments, isPending}= useQuery({
        queryKey: ["payments", user.email],
        queryFn: async ()=>{
            const res= await axiosSecure.get(`/payments?email=${user.email}`)
            return res.data
        }
    })

    if(isPending){
        return "...Loading"
    }


  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">Payment History</h2>

      <div className="overflow-x-auto">
        <table className="table table-zebra w-full">
          <thead className="bg-base-200">
            <tr>
              <th>#</th>
              <th>Parcel ID</th>
              <th>Email</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Transaction ID</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>

          <tbody>
            {payments?.map((payment, index) => (
              <tr key={payment.transactionId}>
                <td>{index + 1}</td>

                <td>{payment.parcelId}</td>

                <td>{payment.email}</td>

                <td>৳{payment.amount}</td>

                <td className="capitalize">
                  {payment.paymentMethod}
                </td>

                <td>{payment.transactionId}</td>

                <td>
                  <span className="badge badge-success capitalize">
                    {payment.payment_status}
                  </span>
                </td>

                <td>
                  {new Date(payment.created_at).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PaymentHistory;