import React, { useState } from 'react';
import { Row, Col, Button } from 'react-bootstrap';

const StepTwo = (props) => {
  const initialValues = props.data;
  const [userDetails, setUserDetails] = useState(initialValues);

  const handleSubmit = (event) => {
    event.preventDefault();
    props.next(userDetails, true);
    console.log('user', userDetails);
  };

  const handleInputChange = (event) => {
    event.preventDefault();
    const { name, value } = event.target;
    setUserDetails({ ...userDetails, [name]: value });
  };

  return (
    <React.Fragment>
      <Row>
        <Col sm={3}>
          <label>Your email</label>
        </Col>
        <Col sm={9}>
          <input
            className="u-full-width required form-control"
            placeholder="test@mailbox.com"
            type="email"
            name="email"
            onChange={handleInputChange}
            value={userDetails.email}
            autoFocus
          />
        </Col>
      </Row>
      <Row className="my-3">
        <Col sm={3}>
          <label>Confirm email</label>
        </Col>
        <Col sm={9}>
          <input
            className="u-full-width form-control"
            placeholder="Confirm email"
            type="emailConfirm"
            name="emailConfirm"
            onChange={handleInputChange}
            value={userDetails.emailConfirm}
          />
        </Col>
      </Row>
      <Button
        style={{
          border: '2px solid #4099ff',
          float: 'left',
          padding: '0.375rem 0.95rem',
          fontWeight: 400,
          textAlign: 'center',
          fontSize: '0.875rem',
          borderRadius: '5px',
          background: 'transparent'
        }}
        type="button"
        onClick={() => props.prev(userDetails)}
      >
        Back
      </Button>
      <Button
        style={{
          border: '2px solid #4099ff',
          float: 'right',
          padding: '0.375rem 0.95rem',
          fontWeight: 400,
          textAlign: 'center',
          fontSize: '0.875rem',
          borderRadius: '5px',
          background: 'transparent'
        }}
        type="submit"
        onClick={(event) => {
          handleSubmit(event);
        }}
      >
        Submit
      </Button>
    </React.Fragment>
  );
};

export default StepTwo;
