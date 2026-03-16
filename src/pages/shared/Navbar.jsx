import React from 'react';
import Logo from '../../components/Logo/Logo';
import { Link, NavLink, useNavigate } from 'react-router';
import useAuth from '../../hooks/useAuth';
import useUserRole from '../../hooks/useUserRole';
import useAxiosSecure from '../../hooks/useAxiosSecure';

const Navbar = () => {
    

    const {user, loading, loadUser, setUser}= useAuth()
    const axiosSecure= useAxiosSecure()
    const {role}= useUserRole()
    console.log(user, loading)
    const navigate= useNavigate()

    const handleLogout = async () => {
  try {

    await axiosSecure.post("/auth/logout");

    // optional: clear user state
    await loadUser()
    navigate("/login");

  } catch (error) {
    console.error(error);
  }
};

    const links = <>
        <li><NavLink to="/">Home</NavLink></li>
        {
            user && <li><NavLink to="/dashboard">Dashboard</NavLink></li>
        }
        <li><NavLink to="/sendParcel">Send Parcel</NavLink></li>
        <li><NavLink to="/beARider">Be A Rider</NavLink></li>
        <li><NavLink to="/coverage">Coverage</NavLink></li>
        <li><NavLink>About Us</NavLink></li>
        <li><NavLink>Pricing</NavLink></li>
    </>

    return (
        <div className="navbar bg-base-100 shadow-sm">
            <div className="navbar-start">
                <div className="dropdown">
                    <div tabIndex={0} role="button" className="btn btn-ghost lg:hidden">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"> <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h8m-8 6h16" /> </svg>
                    </div>
                    <ul
                        tabIndex="-1"
                        className="menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow">
                        {links}
                    </ul>
                </div>
                <div>
                    <Link to="/"><Logo></Logo></Link>
                </div>
            </div>
            <div className="navbar-center hidden lg:flex">
                <ul className="menu menu-horizontal px-1">
                    {links}
                </ul>
            </div>
            <div className="navbar-end gap-3">
                {
                    loading ? <span className="loading loading-spinner loading-xl"></span>
                    : user ?
                    <button className='btn btn-secondary' onClick={handleLogout}>Logout</button>
                    :
                    <Link to="/login" className='btn btn-outline btn-primary text-black'>Sign In</Link>
                }
                <Link className='btn btn-primary text-black'>Be A Rider</Link>
            </div>
        </div>
    );
};

export default Navbar;