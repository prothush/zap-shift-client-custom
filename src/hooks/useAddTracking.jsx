import React from 'react';
import useAxiosSecure from './useAxiosSecure';

const useAddTracking = () => {

    const axiosSecure= useAxiosSecure()

    const addTracking = async(trackingData)=>{
        console.log("from tracking custom hook", trackingData)
        try{
            const res= await axiosSecure.post("/tracking", trackingData)
            return res.data

        }
        catch(error){
            console.log(error)
        }
    }


    return addTracking
};

export default useAddTracking;