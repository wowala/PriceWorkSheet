import React, { useState } from 'react';
import { Card, Row, Col } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import logoDark from '../../../assets/images/logo-dark.png';
import Breadcrumb from '../../../layouts/AdminLayout/Breadcrumb';
import axios from 'axios';
import { API_URL } from '../../../config/constant';
import Swal from 'sweetalert2';

const VerifyPass = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [pass, SetPass] = useState({ newPassword: '', confirmationPassword: '' });

  const handleInputChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    SetPass({ ...pass, [name]: value });
  };

  const submitData = (e) => {
    e.preventDefault();
    if (pass.newPassword === pass.confirmationPassword) {
      changepwd(e);
    } else {
      customAlert('passwords do not match', 'error');
    }
  };

  const changepwd = async (e) => {
    e.preventDefault();
    await axios
      .post(API_URL + 'reset-password?token=' + token + '&newPassword=' + pass.newPassword)
      .then((response) => {
        console.log(response.data);
        customAlert('password updated successfully, please proceed to login', 'success');
        navigate('/auth/signin-2');
      })
      .catch((e) => {
        console.log(e);
        customAlert('could not update the password', 'error');
      });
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
                  <form onSubmit={submitData}>
                    <img src={logoDark} width={100} alt="" className="img-fluid mb-4" />
                    <h4 className="mb-4 f-w-400">reset your password</h4>
                    <div className="input-group mb-2">
                      <input
                        type="password"
                        className="form-control"
                        placeholder="New Password"
                        name="newPassword"
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="input-group mb-4">
                      <input
                        type="password"
                        className="form-control"
                        placeholder="Re-Type New Password"
                        name="confirmationPassword"
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <button type="submit" className="btn btn-block btn-primary mb-4">
                      Change password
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

export default VerifyPass;
