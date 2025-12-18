import React, { useState } from 'react';
import { Card, Row, Col } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import logoDark from '../../assets/images/logo-dark.png';
import Breadcrumb from '../../layouts/AdminLayout/Breadcrumb';

import UserService from '../../services/user-service';
import Swal from 'sweetalert2';

const ChangePassword = () => {
  const navigate = useNavigate();
  const [pass, SetPass] = useState({ currentPassword: '', newPassword: '', confirmationPassword: '' });

  const handleInputChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    SetPass({ ...pass, [name]: value });
  };

  const changepwd = async (e) => {
    e.preventDefault();
    var data = { currentPassword: pass.currentPassword, newPassword: pass.newPassword, confirmationPassword: pass.confirmationPassword };
    UserService.updatePass(data)
      .then((response) => {
        console.log(response.data);
        customAlert('password updated successfully', 'success');
        navigate('/app/dashboard/analytics');
      })
      .catch((e) => {
        console.log(e);
        customAlert(e, 'error');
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
                  <form onSubmit={changepwd}>
                    <img src={logoDark} width={100} alt="" className="img-fluid mb-4" />
                    <h4 className="mb-4 f-w-400">Change your password</h4>
                    <div className="input-group mb-2">
                      <input
                        type="password"
                        className="form-control"
                        placeholder="Current Password"
                        name="currentPassword"
                        onChange={handleInputChange}
                        required
                      />
                    </div>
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

export default ChangePassword;
