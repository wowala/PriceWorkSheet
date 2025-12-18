import React, { useState } from 'react';
import { Card, Row, Col } from 'react-bootstrap';

import logoDark from '../../../assets/images/logo-dark.png';
import Breadcrumb from '../../../layouts/AdminLayout/Breadcrumb';
import { API_URL } from '../../../config/constant';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

const VerifyOTp = () => {
  const { email } = useParams();
  const [otp, setOtp] = useState('');
  const navigate = useNavigate();

  const reset = async (e) => {
    e.preventDefault();
    const res = await axios.post(API_URL + 'verify-otp?email=' + email + '&otp=' + otp);
    if (res.data.isValid) {
      customAlert('OTP verified', 'success')
      navigate(`/view/verifypass/${res.data.token}`);
    } else {
      customAlert('invalid OTP', 'error')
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
                    <h6 className="mb-3 f-w-400">Enter OTP sent to your mail</h6>
                    <div className="input-group mb-4">
                      <input type="otp" className="form-control" placeholder="Enter OTP" onChange={(e) => setOtp(e.target.value)} />
                    </div>
                    <button type="submit" className="btn btn-block btn-primary mb-4">
                      Verify OTP
                    </button>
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

export default VerifyOTp;
