import React from 'react';
import { Link } from 'react-router';
import SocialLogin from '../SocialLogin/SocialLogin';
import useAuth from '../../../hooks/useAuth';
import { useForm } from 'react-hook-form';
import useLocate from '../../../hooks/useLocate';
import useAxios from '../../../hooks/useAxios';


const Login = () => {

    const { register, handleSubmit, formState: { errors } } = useForm()

    const { notify, loadUser } = useAuth()
    const axiosInstance = useAxios()

    const { navigate, from } = useLocate()



    const onSubmit = async (data) => {

        try {
            const res = await axiosInstance.post("/auth/login",
            {
                email: data.email,
                password: data.password
            },
            {
                withCredentials: true
            }
        )
        if(res.data.success){
            await loadUser()
            notify("Logged In")
            navigate(from)
        }
        } catch(error) {
            notify(error.response.data.message)
    }
    } 


    return (
        <div className="hero bg-base-200 min-h-screen">
            <div className="card bg-base-100 w-full max-w-sm shrink-0 shadow-2xl">
                <div className="card-body">
                    <h1 className="text-5xl font-bold">Please Login!</h1>
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <fieldset className="fieldset">
                            <label className="label">Email</label>
                            <input type="email" className="input" placeholder="Email"
                                {...register("email", { required: true })}
                            />
                            <label className="label">Password</label>
                            <input type="password" className="input" placeholder="Password"
                                {...register("password", { required: true })}
                            />
                            <div><a className="link link-hover">Forgot password?</a></div>
                            <button className="btn btn-primary text-black mt-4">Login</button>
                        </fieldset>
                        <p><small>New to this website, Please <Link state={{ from }} className="btn btn-link text-black" to="/register">Register</Link></small></p>
                    </form>
                </div>
            </div>
        </div>

    );
};

export default Login;