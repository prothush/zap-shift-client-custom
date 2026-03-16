import React from 'react';
import { useLocation, useNavigate } from 'react-router';

const useLocate = () => {

    const location = useLocation()
    const navigate= useNavigate()
    const from= location.state?.from || "/"

    return {navigate, from}
};

export default useLocate;