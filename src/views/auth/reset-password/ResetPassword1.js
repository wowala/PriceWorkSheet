import React, { useState } from 'react';
import { Card, Row, Col } from 'react-bootstrap';
import { NavLink } from 'react-router-dom';

import logoDark from '../../../assets/images/logo-dark.png';
import Breadcrumb from '../../../layouts/AdminLayout/Breadcrumb';
import { API_URL } from '../../../config/constant';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

const ResetPassword1 = () => {
  const [email, setEmail] = useState('');
  const navigate = useNavigate();

  const reset = async (e) => {
    e.preventDefault();
    const res = await axios.post(API_URL + 'forgot-password?email=' + email);
    if (res.data.message === 'OTP sent successfully') {
      customAlert('OTP sent successfully', 'success');
      navigate(`/view/otp/${email}`);
    } else {
      customAlert('Email not found', 'warning');
    }
  };

  const customAlert = (v, w) => {
    Swal.fire({
      text: v,
      icon: w
    });
  };

  return (
    <React.Fragment>
      <Breadcrumb />
      <div className="auth-wrapper">
        <div className="auth-content text-center">
          <Card className="borderless">
            <Row className="align-items-center text-center">
              <Col>
                <Card.Body className="card-body">
                  <form onSubmit={reset}>
                    <img src={logoDark} width={100} alt="" className="img-fluid mb-4" />
                    <h6 className="mb-3 f-w-400">Reset your password</h6>
                    <div className="input-group mb-4">
                      <input type="email" className="form-control" placeholder="Email address" onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <button type="submit" className="btn btn-block btn-primary mb-4">
                      Reset password
                    </button>
                    <p className="mb-0 text-muted">
                      Don’t have an account?{' '}
                      <NavLink to="/auth/signup-2" className="f-w-400">
                        Signup
                      </NavLink>
                    </p>
                  </form>
                </Card.Body>
              </Col>
            </Row>
          </Card>
        </div>
      </div>
    </React.Fragment>
  );
};

export default ResetPassword1;
