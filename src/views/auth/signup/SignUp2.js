import React, { useState } from 'react';
import axios from 'axios';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Card } from 'react-bootstrap';

import Breadcrumb from '../../../layouts/AdminLayout/Breadcrumb';
import logoDark from '../../../assets/images/logo-dark.png';
import Swal from 'sweetalert2';

import '../signin/css/custom.css';

import { API_URL } from '../../../config/constant';

const SignUp2 = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState({
    username: '',
    email: '',
    password: '',
    longName: ''
  });

  const customAlert = (v, w,e) => {
    Swal.fire({
      text: v,
      icon: w
    });
    setTimeout(function () {
      w === 'success' ? 
      navigate('/auth/signin-2') : e.preventDefault();
    }, 1000);
  };

  const handleInputChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setUserData({ ...userData, [name]: value });
  };

  const createUser = async (e) => {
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
        console.log(res.data.message);
        if (res.data.message.startsWith('Error')) {
          customAlert(res.data.message, 'error',e);
        } else {
          customAlert(res.data.message, 'success',e);
        }
      })
      .catch((e) => {
        console.log(e);
      });
  };

  return (
    <React.Fragment>
      <Breadcrumb />
      <div className="auth-wrapper">
        <div className="auth-content text-center">
          <Card className="borderless">
            <Card.Body>
              <img src={logoDark} alt="" width={140} className="img-fluid mb-4" />
              <h4 className="mb-3 f-w-400">Sign up</h4>
              <form>
                <div className="input-group mb-3">
                  <input type="text" name="longName" onChange={handleInputChange} className="form-control" placeholder="full name" />
                </div>
                <div className="input-group mb-3">
                  <input
                    type="text"
                    name="username"
                    onChange={handleInputChange}
                    className="form-control"
                    placeholder="username"
                    autoComplete="off"
                  />
                </div>
                <div className="input-group mb-3">
                  <input type="email" name="email" onChange={handleInputChange} className="form-control" placeholder="email address" />
                </div>
                <div className="input-group mb-4">
                  <input
                    type="password"
                    name="password"
                    onChange={handleInputChange}
                    className="form-control"
                    placeholder="Password"
                    autoComplete="off"
                  />
                </div>
                <div className="custom-control custom-checkbox  text-left mb-4 mt-2">
                  <input type="checkbox" className="custom-control-input" id="customCheck1" defaultChecked={false} />
                  <label className="custom-control-label mx-2" htmlFor="customCheck1">
                    Send me the <Link to="#"> Newsletter</Link> weekly.
                  </label>
                </div>
                <button type="button" onClick={(e) => createUser(e)} className="btn btn-primary btn-block mb-4">
                  Sign up
                </button>
              </form>
              <div className="text-center">
                <div className="saprator my-4">
                  <span>OR</span>
                </div>
                <p className="mt-4">
                  Already have an account?{' '}
                  <NavLink to={'/auth/signin-2'} className="f-w-400">
                    Signin
                  </NavLink>
                </p>
              </div>
            </Card.Body>
          </Card>
        </div>
      </div>
    </React.Fragment>
  );
};

export default SignUp2;
