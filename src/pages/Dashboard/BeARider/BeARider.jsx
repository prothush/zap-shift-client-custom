import { useForm } from "react-hook-form";
import { useLoaderData } from "react-router";
import useAuth from "../../../hooks/useAuth";
import Swal from "sweetalert2";
import useAxiosSecure from "../../../hooks/useAxiosSecure";

const BeARider = () => {

    const serviceCenters = useLoaderData()

    const { user } = useAuth();
    const axiosSecure = useAxiosSecure()
    const { register, handleSubmit, watch } = useForm();



    const selectedRegion = watch("region");

    // Get unique regions
    const regions = [...new Set(serviceCenters.map((item) => item.region))];

    // Filter districts based on selected region
    const districts = serviceCenters.filter(
        (item) => item.region === selectedRegion
    );

    const onSubmit = (data) => {
        const riderApplication = {
            ...data,
            name: user?.name,
            email: user?.email,
            status: "pending", // default status
            createdAt: new Date(),
        };

        axiosSecure.post("/riders", riderApplication)
            .then(result => {
                if (result.data.insertedId) {
                    Swal.fire({
                        title: "Your application is pending approval",
                        icon: "success",
                        draggable: true
                    });
                }
            })
            .catch(error => {
                console.log(error)
            })





    };

    return (
        <div className="max-w-4xl mx-auto p-6">
            <h2 className="text-3xl font-bold mb-6 text-center">
                Apply to Be a Rider
            </h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

                {/* Name */}
                <input
                    type="text"
                    value={user?.name || ""}
                    readOnly
                    className="input input-bordered w-full"
                />

                {/* Email */}
                <input
                    type="email"
                    value={user?.email || ""}
                    readOnly
                    className="input input-bordered w-full"
                />

                {/* Age */}
                <input
                    type="number"
                    placeholder="Age"
                    className="input input-bordered w-full"
                    {...register("age", { required: true })}
                />

                {/* Phone */}
                <input
                    type="text"
                    placeholder="Phone Number"
                    className="input input-bordered w-full"
                    {...register("phone", { required: true })}
                />

                {/* Region */}
                <select
                    className="select select-bordered w-full"
                    {...register("region", { required: true })}
                >
                    <option value="">Select Region</option>
                    {regions.map((region) => (
                        <option key={region} value={region}>
                            {region}
                        </option>
                    ))}
                </select>

                {/* District */}
                <select
                    className="select select-bordered w-full"
                    {...register("district", { required: true })}
                >
                    <option value="">Select District</option>
                    {districts.map((item) => (
                        <option key={item.district} value={item.district}>
                            {item.district}
                        </option>
                    ))}
                </select>

                {/* Bike Brand */}
                <input
                    type="text"
                    placeholder="Bike Brand"
                    className="input input-bordered w-full"
                    {...register("bikeBrand", { required: true })}
                />

                {/* Bike Registration */}
                <input
                    type="text"
                    placeholder="Bike Registration Number"
                    className="input input-bordered w-full"
                    {...register("bikeRegistrationNumber", { required: true })}
                />

                {/* National ID */}
                <input
                    type="text"
                    placeholder="National ID Number"
                    className="input input-bordered w-full"
                    {...register("nationalId", { required: true })}
                />

                {/* Address */}
                <textarea
                    placeholder="Address"
                    className="textarea textarea-bordered w-full"
                    {...register("address", { required: true })}
                />

                <button type="submit" className="btn btn-primary text-black w-full">
                    Submit Application
                </button>
            </form>
        </div>
    );
};

export default BeARider;