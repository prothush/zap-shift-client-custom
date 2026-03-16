import React from 'react';
import { useForm } from 'react-hook-form';
import { useLoaderData, useNavigate } from 'react-router';
import Swal from 'sweetalert2';
import useAuth from '../../hooks/useAuth';
import useAxiosSecure from '../../hooks/useAxiosSecure';
import useAddTracking from '../../hooks/useAddTracking';

const SendParcel = () => {

    const { user } = useAuth()
    const axiosSecure = useAxiosSecure()
    const navigate = useNavigate()
    const addTracking = useAddTracking()



    const serviceCenters = useLoaderData()

    const regions = [...new Set(serviceCenters.map(item => item.region))]

    const getDistrictByRegion = (region) => {
        return serviceCenters
            .filter(item => item.region === region)
            .map(item => item.district)
    }

    const { register, handleSubmit, watch, formState: { errors } } = useForm()

    const parcelType = watch("parcelType")
    const senderRegion = watch("sender.region")
    const receiverRegion = watch("receiver.region")

    const generateTrackingId = () => {
        const now = new Date()

        const year = now.getFullYear()
        const month = String(now.getMonth() + 1).padStart(2, "0")
        const date = String(now.getDate()).padStart(2, "0")

        const random = Math.floor(100000 + Math.random() * 900000)

        return `TRK-${year}${month}${date}-${random}`
    }

    const getCurrentDateTime = () => {
        const now = new Date()

        const year = now.getFullYear()
        const month = String(now.getMonth() + 1).padStart(2, "0")
        const date = String(now.getDate()).padStart(2, "0")

        const hours = String(now.getHours()).padStart(2, "0")
        const minutes = String(now.getMinutes()).padStart(2, "0")
        const seconds = String(now.getSeconds()).padStart(2, "0")

        return `${year}-${month}-${date} ${hours}:${minutes}:${seconds}`
    }


    const onSubmit = (data) => {

        const sameDistrict = data.sender.serviceCenter === data.receiver.serviceCenter

        let baseCost = 0;
        let extraWeightCost = 0;
        let outsideExtra = 0;

        if (data.parcelType === "document") {
            baseCost = sameDistrict ? 60 : 80
        }

        if (data.parcelType === "non-document") {
            baseCost = sameDistrict ? 110 : 150

            if (data.weight > 3) {
                extraWeightCost = Math.ceil(data.weight - 3) * 40

                if (!sameDistrict) {
                    outsideExtra = 40
                }
            }
        }
        const total = baseCost + extraWeightCost + outsideExtra

        Swal.fire({
            title: "Parcel Cost Breakdown",
            html: `
      <div style="text-align:left; font-size:14px">
        <p><b>Parcel Type:</b> ${data.parcelType}</p>
        <p><b>Delivery:</b> ${sameDistrict ? "Within City" : "Outside City"}</p>

        <hr/>

        <p>Base Charge: <b>৳${baseCost}</b></p>
        ${extraWeightCost
                    ? `<p>Extra Weight Charge: <b>৳${extraWeightCost}</b></p>`
                    : ""
                }
        ${outsideExtra
                    ? `<p>Outside City Extra: <b>৳${outsideExtra}</b></p>`
                    : ""
                }

        <hr/>
        <p style="font-size:16px">
          <b>Total: ৳${total}</b>
        </p>
      </div>
    `,
            icon: "info",
            showCancelButton: true,
            confirmButtonText: "Proceed to Payment",
            cancelButtonText: "Edit Parcel",
        }).then((result) => {
            if (result.isConfirmed) {
                const parcelData = {
                    ...data,
                    createdBy: user.email,
                    createdAt: getCurrentDateTime(),
                    totalCost: total,
                    status: "pending",
                    paymentStatus: "unpaid",
                    deliveryStatus: "not-collected",
                    trackingId: generateTrackingId()
                }

                axiosSecure.post("/parcels", parcelData)
                    .then(async (res) => {
                        if (res.data.insertedId) {
                            Swal.fire({
                                title: "Parcel Created Successfully!",
                                text: "Redirecting to payment gateway...",
                                icon: "success",
                                timer: 2000,
                                showConfirmButton: false,
                            });

                            await addTracking({
                                trackingId: parcelData.trackingId,
                                status: "parcel created",
                                details: `created by ${user.name}`,
                                updatedBy: user.email
                            })


                            navigate("/dashboard/myParcel")
                        }
                    })

            }
        });
    }


    return (
        <div className='max-w-5xl mx-auto p-6'>
            <h2 className='text-center font-bold text-3xl mb-8'>Send a parcel</h2>
            <form onSubmit={handleSubmit(onSubmit)} className='space-y-8'>
                <div className='border rounded-xl p-6 space-y-4'>
                    <h3 className='text-xl font-semibold'>Parcel Information</h3>
                    <div className='grid md:grid-cols-3 gap-4'>
                        <div>
                            <label className='label'>Document Type</label>
                            <select
                                {...register('parcelType', { required: true })}
                                className='select select-bordered w-full'>
                                <option value="">Select Type</option>
                                <option value="document">Document</option>
                                <option value="non-document">Non Document</option>
                            </select>
                        </div>
                        <div>
                            <label className='label'>Parcel Title</label>
                            <input
                                {...register("parcelTitle", { required: true })}
                                type="text" className='input input-bordered w-full' />
                        </div>
                        <div>
                            <label className='label'>Weight</label>
                            <input
                                disabled={parcelType !== "non-document"}
                                {...register("weight",
                                    { required: parcelType === "non-document" ? true : false })
                                }
                                type="number" step="0.1" className='input input-bordered w-full' />
                        </div>
                    </div>
                </div>

                <div className='border rounded-xl p-6 space-y-4'>
                    <h3 className='text-xl font-semibold'>Sender Information</h3>
                    <div className='grid md:grid-cols-2 gap-4'>
                        <input
                            disabled
                            value={user.name}
                            {...register("sender.name", { required: true })}
                            placeholder="Sender Name" className='input input-bordered w-full' />

                        <input
                            {...register("sender.phone", { required: true })}
                            placeholder="Contact Number" className='input input-bordered w-full' />

                        <select
                            {...register("sender.region", { required: true })}
                            className='select select-bordered w-full'>
                            <option value="">Select Region</option>
                            {regions.map(region => (
                                <option key={region} value={region}>{region}</option>
                            ))}
                        </select>

                        <select
                            disabled={!senderRegion}
                            {...register("sender.serviceCenter", { required: true })}
                            className='select select-bordered w-full'>
                            <option value="">Select Service Center</option>
                            {
                                getDistrictByRegion(senderRegion).map((district => (
                                    <option key={district} value={district}>{district}</option>
                                )))
                            }
                        </select>

                        <input
                            {...register("sender.address", { required: true })}
                            className='input input-bordered w-full md:col-span-2' placeholder='Pickup Address' />

                        <textarea
                            {...register("sender.instructions")}
                            className='textarea textarea-bordered w-full md:col-span-2' placeholder='Pickup Instructions'></textarea>
                    </div>
                </div>

                <div className='border rounded-xl p-6 space-y-4'>
                    <h3 className='text-xl font-semibold'>Receiver Information</h3>
                    <div className='grid md:grid-cols-2 gap-4'>
                        <input
                            {...register("receiver.name", { required: true })}
                            placeholder="Receiver Name" className='input input-bordered w-full' />

                        <input
                            {...register("receiver.phone", { required: true })}
                            placeholder="Contact Number" className='input input-bordered w-full' />

                        <select
                            {...register("receiver.region", { required: true })}
                            className='select select-bordered w-full'>
                            <option value="">Select Region</option>
                            {regions.map(region => (
                                <option key={region} value={region}>{region}</option>
                            ))}
                        </select>

                        <select
                            disabled={!receiverRegion}
                            {...register("receiver.serviceCenter", { required: true })}
                            className='select select-bordered w-full'>
                            <option value="">Select Service Center</option>
                            {
                                getDistrictByRegion(receiverRegion).map((district => (
                                    <option key={district} value={district}>{district}</option>
                                )))
                            }
                        </select>

                        <input
                            {...register("receiver.address", { required: true })}
                            className='input input-bordered w-full md:col-span-2' placeholder='Pickup Address' />

                        <textarea
                            {...register("receiver.instructions", { required: true })}
                            className='textarea textarea-bordered w-full md:col-span-2' placeholder='Pickup Instructions'></textarea>
                    </div>
                </div>
                <div className='text-center'>
                    <button className='btn btn-primary text-black'>Submit Parcel</button>
                </div>
            </form>
        </div>
    );
};

export default SendParcel;