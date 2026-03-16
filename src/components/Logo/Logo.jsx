import React from 'react';
import logo from '../../assets/logo.png'
import { Link } from 'react-router';
const Logo = () => {
    return (
        <div className='flex items-end'>
            <img src={logo} alt="" />
            <h3 className='font-extrabold text-3xl -ml-3'>ProFast</h3>
        </div>
    );
};

export default Logo;