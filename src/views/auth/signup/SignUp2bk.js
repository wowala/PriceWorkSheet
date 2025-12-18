import React, { useState } from 'react';
import axios from 'axios';
import { NavLink, Link } from 'react-router-dom';

import Breadcrumb from '../../../layouts/AdminLayout/Breadcrumb';

import authLogo from '../../../assets/images/auth/auth-logo.png';
import authLogoDark from '../../../assets/images/auth/auth-logo.png';
import NavBar from '../../../layouts/AdminLayout/NavBar';

import '../signin/css/custom.css';

import { API_URL } from '../../../config/constant'

const SignUp2 = () => {
  const qz = JSON.parse(localStorage.getItem('q'));
  const [userData, setUserData] = useState({ username: '', email: '', password: '', longName: '' });

  const handleInputChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setUserData({ ...userData, [name]: value });
  };

  const createUser = async () => {
    var data = {
      username: userData.username,
      email: userData.email,
      password: userData.password,
      longName: userData.longName,
      role: ['user'],
      status: 'A'
    };
    await axios
      .post(API_URL + 'signup', data)
      .then((res) => {
        console.log(res.data);
        alert(res.data.message);
      })
      .catch((e) => {
        console.log(e);
        alert(e);
      });
  };

  return (
    <React.Fragment>
      <NavBar />
      <Breadcrumb />
      <div className="auth-wrapper align-items-stretch aut-bg-img">
        <div className="flex-grow-1">
          <div className="h-100 d-md-flex align-items-center auth-side-img">
            <div className="col-sm-10 auth-content w-auto">
              <img src={authLogo} width={250} alt="" className="img-fluid" />
              <h1 className="text-white my-4">Welcome you!</h1>
              <h4 className="text-white font-weight-normal">
                Signup to your account and be a member of the Platlform.
                <br />
                Do not forget to attach the systems to your company
              </h4>
            </div>
          </div>
          <div className="auth-side-form">
            <div className=" auth-content">
              <img src={authLogoDark} width={250} alt="" className="img-fluid mb-4 d-block d-xl-none d-lg-none" />
              <h4 className="mb-3 f-w-400">Sign up</h4>
              <form>
                <div className="input-group mb-3">
                  <input type="text" name="longName" onChange={handleInputChange} className="form-control" placeholder="full name" />
                </div>
                <div className="input-group mb-3">
                  <input type="text" name="username" onChange={handleInputChange} className="form-control" placeholder="username" autoComplete="off" />
                </div>
                <div className="input-group mb-3">
                  <input type="email" name="email" onChange={handleInputChange} className="form-control" placeholder="email address" />
                </div>
                <div className="input-group mb-4">
                  <input type="password" name="password" onChange={handleInputChange} className="form-control" placeholder="Password" autoComplete='off' />
                </div>
                <div className="custom-control custom-checkbox  text-left mb-4 mt-2">
                  <input type="checkbox" className="custom-control-input" id="customCheck1" defaultChecked={false} />
                  <label className="custom-control-label mx-2" htmlFor="customCheck1">
                    Send me the <Link to="#"> Newsletter</Link> weekly.
                  </label>
                </div>
                <button type="button" onClick={createUser} className="btn btn-primary btn-block mb-4">
                  Sign up
                </button>
              </form>
              <div className="text-center">
                <div className="saprator my-4">
                  <span>OR</span>
                </div>
                {/* <button className="btn text-white bg-facebook mb-2 mr-2  wid-40 px-0 hei-40 rounded-circle">
                  <i className="fab fa-facebook-f" />
                </button>
                <button className="btn text-white bg-googleplus mb-2 mx-2 wid-40 px-0 hei-40 rounded-circle">
                  <i className="fab fa-google-plus-g" />
                </button>
                <button className="btn text-white bg-twitter mb-2  wid-40 px-0 hei-40 rounded-circle">
                  <i className="fab fa-twitter" />
                </button> */}
                <p className="mt-4">
                  Already have an account?{' '}
                  <NavLink to={`/auth/signin-2?q=${qz}`} className="f-w-400">
                    Signin
                  </NavLink>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </React.Fragment>
  );
};

export default SignUp2;
