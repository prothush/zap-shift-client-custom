import { CardElement, useElements, useStripe } from '@stripe/react-stripe-js';
import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import useAxiosSecure from '../../../hooks/useAxiosSecure';
import { useQuery } from '@tanstack/react-query';
import useAuth from '../../../hooks/useAuth';
import Swal from 'sweetalert2';
import useAddTracking from '../../../hooks/useAddTracking';


const PaymentsForm = () => {

    const [error, setError] = useState("")

    const stripe = useStripe()
    const elements = useElements()
    const { parcelId } = useParams()
    const axiosSecure = useAxiosSecure()
    const addTracking = useAddTracking()

    const navigate = useNavigate()

    const { user } = useAuth()

    const { isPending, data: parcelInfo } = useQuery({
        queryKey: ["parcels", parcelId],
        queryFn: async () => {
            const res = await axiosSecure.get(`/parcels/${parcelId}`)
            return res.data
        }
    })
    if (isPending) {
        return "....loading"
    }

    const amount = parcelInfo.totalCost
    const amountInCents = amount * 100


    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!stripe || !elements) {
            return
        }
        const card = elements.getElement(CardElement)

        if (!card) {
            return
        }

        const { error, paymentMethod } = await stripe.createPaymentMethod({
            type: "card",
            card
        })

        if (error) {
            setError(error.message)

        } else {
            setError("")


            const res = await axiosSecure.post("/create-payment-intent", {
                amountInCents,
                parcelId
            })

            const clientSecret = res.data.clientSecret

            const result = await stripe.confirmCardPayment(clientSecret, {
                payment_method: {
                    card: elements.getElement(CardElement),
                    billing_details: {
                        name: user.name,
                        email: user.email
                    },
                }
            })

            if (result.error) {
                setError(result.error.message)
            } else {
                setError("")
                if (result.paymentIntent.status === "succeeded") {
                    console.log("Payment Succeeded")
                    console.log(result)

                    const paymentDoc = {
                        parcelId: parcelInfo._id,
                        email: user.email,
                        amount,
                        paymentMethod: result.paymentIntent.payment_method_types,
                        transactionId: result.paymentIntent.id
                    }

                    const res = await axiosSecure.post("/payments", paymentDoc)
                    if (res.data.insertedId) {
                        Swal.fire({
                            title: "Payment Successful 🎉",
                            html: `
      <div style="text-align:left">
        <p>Your payment has been completed successfully.</p>
        <hr/>
        <p><b>Transaction ID:</b> ${result.paymentIntent.id}</p>
      </div>
    `,
                            icon: "success",
                            confirmButtonText: "Go Back to My Parcels",
                        }).then(async (result) => {
                            if (result.isConfirmed) {

                                await addTracking({
                                    trackingId: parcelInfo.trackingId,
                                    status: "payment done",
                                    details: `Paid by ${user.name}`,
                                    updatedBy: user.email
                                })

                                navigate("/dashboard/myparcel");   // redirect to My Parcels page
                            }
                        });
                    }
                }
            }
        }



    }



    return (
        <div>
            <form className='space-y-4 bg-white p-6 rounded-xl shadow-md w-full max-w-md mx-auto' onSubmit={handleSubmit}>
                <CardElement className='p-2 border rounded'></CardElement>
                <button className='btn btn-primary text-black w-full' type='submit' disabled={!stripe}>Pay ${parcelInfo.totalCost}</button>
                {
                    error && <p className='text-red-500'>{error}</p>
                }
            </form>
        </div>
    );
};

export default PaymentsForm;