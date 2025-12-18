import React from 'react';
import {  Col, Container,  Row } from 'react-bootstrap';

const Error = () => {
  return (
    <React.Fragment>
      <div className="auth-wrapper maintenance">
        <Container>
          <Row className="justify-content-center">
            <Col md={8} className="text-center px-4">
              
              <h5 className="mt-4">Oops! You are not allowed to see this page!</h5>
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default Error;
