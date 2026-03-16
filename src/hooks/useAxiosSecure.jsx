import axios from 'axios';
import useAuth from './useAuth';
import { useNavigate } from 'react-router';
import { useEffect } from 'react';

const axiosSecure = axios.create({
    baseURL: "http://localhost:3000",
    withCredentials: true
})

const useAxiosSecure = () => {

    const navigate = useNavigate()

    useEffect(() => {
       const intercept= axiosSecure.interceptors.response.use(
            res => res,
            error => {
                if (error.response.status === 401) {
                    console.log(error.response.status)
                    navigate("/forbidden")
                    return Promise.reject(error);
                }

                if (error.response.status === 403) {
                    console.log(error.response.status)
                }

                return Promise.reject(error);
            }
        )
        return ()=>{
            axiosSecure.interceptors.response.eject(intercept)
        }
    }, [navigate])



    return axiosSecure;
};

export default useAxiosSecure;