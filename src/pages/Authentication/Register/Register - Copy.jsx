import React from 'react';
import { useForm } from 'react-hook-form';
import useAuth from '../../../hooks/useAuth';
import { Link } from 'react-router';
import SocialLogin from '../SocialLogin/SocialLogin';
import axios from 'axios';
import { useState } from 'react';
import useAxios from '../../../hooks/useAxios';
import useLocate from '../../../hooks/useLocate';

const Register = () => {

    const { register, formState: { errors }, handleSubmit } = useForm()
    const {createUser, updateUserProfile}= useAuth()
    const axiosInstance= useAxios()
    const {navigate, from}= useLocate()

    const [profilePic, setProfilePic]= useState("")

    const onSubmit = data => {

        createUser(data.email, data.password)
        .then(async(result)=>{
            console.log(result)

            const userInfo= {
                email: data.email,
                role: "user",
                created_at: new Date().toISOString(),
                last_log_in: new Date().toISOString()
            }

            const res= await axiosInstance.post("/users", userInfo)
            console.log(res)


            const userProfile= {
                displayName: data.name,
                photoURL: profilePic
            }
            updateUserProfile(userProfile)
            .then(()=>{
                console.log("Profile updated")
                navigate(from)
                
            })
            .catch(error=>{
                console.log(error)
            })
        })
        .catch(error=>{
            console.log(error)
        })
    }

    const handleProfilePic= async(e)=>{
        const image= e.target.files[0]
        const formData= new FormData()
        formData.append("image", image)

        const imageUrl= `https://api.imgbb.com/1/upload?key=${import.meta.env.VITE_Image_Key}`
        
        const res= await axios.post(imageUrl, formData)
        setProfilePic(res.data.data.url)      
        console.log(res.data.data.url)      

        


    }

    




    return (
        <div className="hero bg-base-200 min-h-screen">
            <div className="card bg-base-100 w-full max-w-sm shrink-0 shadow-2xl">
                <div className="card-body">
                    <h1 className="text-5xl font-bold">Create An Account!</h1>
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <fieldset className="fieldset">
                            <label className="label">Name</label>
                            <input type="text" {...register("name", { required: true })} className="input" placeholder="Your Name" />
                            {
                                errors.name?.type === "required" && <p className='text-red-500'>Name field required</p>
                            }

                            <label className="label">Upload your profile photo</label>
                            <input onChange={handleProfilePic} type="file" className="input" placeholder="Your upload" />

                            <label className="label">Email</label>
                            <input type="email" {...register("email", { required: true })} className="input" placeholder="Email" />
                            {
                                errors.email?.type === "required" && <p className='text-red-500'>Email field required</p>
                            }
                            <label className="label">Password</label>
                            <input type="password" {...register("password", { required: true, minLength: 6 })} className="input" placeholder="Password" />
                            {
                                errors.password?.type === "required" && <p className='text-red-500'>Email field required</p>
                            }
                            {
                                errors.password?.type === "minLength" && <p className='text-red-500'>Password must be 6 character or longer.</p>
                            }

                            <div><a className="link link-hover">Forgot password?</a></div>
                            <button className="btn btn-primary text-black mt-4">Register</button>
                        </fieldset>
                        <p><small>Already have an account Please <Link className="btn btn-link text-black" to="/login">Login</Link></small></p>
                    </form>
                    <SocialLogin></SocialLogin>
                </div>
            </div>
        </div>
    );
};

export default Register;