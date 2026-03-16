import React from 'react';
import { Link, Outlet } from 'react-router';
import authImage from "../assets/authImage.png"
import Logo from '../components/Logo/Logo';

const AuthLayout = () => {
    return (
        <div className="bg-base-200 p-12">
            <Link to="/">
                <Logo></Logo>
            </Link>
            <div className="hero-content flex-col lg:flex-row-reverse">
                <div className='flex-1'>
                    <img
                        src={authImage}
                    />
                </div>
                <div className='flex-1'>
                    <Outlet></Outlet>
                </div>
            </div>
        </div>

    );
};

export default AuthLayout;