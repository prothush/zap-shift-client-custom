
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import useAuth from '../../../hooks/useAuth';
import { Link } from 'react-router';
import SocialLogin from '../SocialLogin/SocialLogin';
import axios from 'axios';
import useAxios from '../../../hooks/useAxios';
import useLocate from '../../../hooks/useLocate';

const Register = () => {

    const { register, formState: { errors }, handleSubmit } = useForm()
    const {notify} = useAuth()
    const axiosInstance = useAxios()
    const { navigate, from } = useLocate()

    const [imageFile, setImageFile] = useState(null)
    const [preview, setPreview] = useState(null)
    const [loading, setLoading] = useState(false)

    const handleProfilePic = (e) => {
        const file = e.target.files[0]
        setImageFile(file)
        setPreview(URL.createObjectURL(file))
    }

    const onSubmit = async (data) => {

        try {

            setLoading(true)

            let photoURL = ""

            // upload image only after form submit
            if (imageFile) {
                const formData = new FormData()
                formData.append("image", imageFile)

                const imageUrl = `https://api.imgbb.com/1/upload?key=${import.meta.env.VITE_Image_Key}`

                const res = await axios.post(imageUrl, formData)
                photoURL = res.data.data.url
            }
            // save user in database
            const result= await axiosInstance.post("/auth/register", {
                name: data.name,
                email: data.email,
                password: data.password,       
            })
            console.log(result)
            if(result.data.insertedId){
                notify("Registration Successful...") 
                navigate("/login")
            }
            
        } catch (error) {
            notify(error.response.data.message)
        } finally {
            setLoading(false)
        }

    }

    return (
        <div className="hero bg-base-200 min-h-screen">
            <div className="card bg-base-100 w-full max-w-sm shrink-0 shadow-2xl">
                <div className="card-body">

                    <h1 className="text-4xl font-bold text-center">Create An Account</h1>

                    <form onSubmit={handleSubmit(onSubmit)}>
                        <fieldset className="fieldset">

                            <label className="label">Name</label>
                            <input
                                type="text"
                                {...register("name", { required: true })}
                                className="input"
                                placeholder="Your Name"
                            />

                            {
                                errors.name?.type === "required" &&
                                <p className='text-red-500'>Name field required</p>
                            }

                            <label className="label">Upload your profile photo</label>
                            <input
                                onChange={handleProfilePic}
                                type="file"
                                className="input"
                            />

                            <label className="label">Email</label>
                            <input
                                type="email"
                                {...register("email", { required: true })}
                                className="input"
                                placeholder="Email"
                            />

                            {
                                errors.email?.type === "required" &&
                                <p className='text-red-500'>Email field required</p>
                            }

                            <label className="label">Password</label>
                            <input
                                type="password"
                                {...register("password", { required: true, minLength: 6 })}
                                className="input"
                                placeholder="Password"
                            />

                            {
                                errors.password?.type === "required" &&
                                <p className='text-red-500'>Password field required</p>
                            }

                            {
                                errors.password?.type === "minLength" &&
                                <p className='text-red-500'>Password must be 6 characters or longer</p>
                            }

                            <button
                                disabled={loading}
                                className="btn btn-primary text-black mt-4"
                            >
                                {loading ? "Registering..." : "Register"}
                            </button>

                        </fieldset>

                        <p className='mt-2'>
                            <small>
                                Already have an account?
                                <Link className="btn btn-link text-black" to="/login">
                                    Login
                                </Link>
                            </small>
                        </p>

                    </form>
                    {preview && <img src={preview} className="w-20 rounded-full" />}
                </div>
            </div>
        </div>
    );
};

export default Register;

