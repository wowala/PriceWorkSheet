import React from 'react';
import { Card, Row } from 'react-bootstrap';
import { NavLink } from 'react-router-dom';

import logoDark from '../../../assets/images/logo-dark.png';
import Breadcrumb from '../../../layouts/AdminLayout/Breadcrumb';
import Stepper from '../signin/Stepper'
import './css/custom.css'
const SignUp1 = () => {
  return (
    <React.Fragment>
      <Breadcrumb />
      <div className="auth-wrapper">
        <div className="auth-content1 text-center">
          <Card className="borderless">
            <Row className="align-items-center text-center"> 
                <Card.Body className="card-body">
                  <img src={logoDark} alt="" className="img-fluid mb-4" />
                  <div className="mb-3">
                   <Stepper />
                  </div>
                  <p className="mb-2">
                    Already have an account?{' '}
                    <NavLink to="/auth/signin-1" className="f-w-400">
                      Signin
                    </NavLink>
                  </p>
                </Card.Body>
            
            </Row>
          </Card>
        </div>
      </div>
    </React.Fragment>
  );
};

export default SignUp1;
