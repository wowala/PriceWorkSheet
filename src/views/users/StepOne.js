import React, { useState } from 'react';
import { Row, Col, Button } from 'react-bootstrap';

const StepOne = (props) => {
  const initialValues = props.data;
  const [userDetails, setUserDetails] = useState(initialValues);

  const handleSubmit = (event) => {
    event.preventDefault();
    props.next(userDetails);
    console.log('user', userDetails);
  };

  const handleInputChange = (event) => {
    event.preventDefault();
    const { name, value } = event.target;
    setUserDetails({ ...userDetails, [name]: value });
    console.log(userDetails);
  };

  return (
    <React.Fragment>
      <Row>
        <Col sm={6}>
          <div className="form-group fill pb-2">
            <label className="lb-md" htmlFor="name">
              Name
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              id="name"
              name="name"
              placeholder="Customer Code"
              value={userDetails.name}
              onChange={handleInputChange}
              autoFocus
            />
          </div>
        </Col>
        <Col sm={3}>
          <div className="form-group fill pb-2">
            <label className="lb-md" htmlFor="shortName">
              Short Name
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              id="shortName"
              name="shortName"
              placeholder="Short Name"
              onChange={handleInputChange}
            />
          </div>
        </Col>
        <Col sm={3}>
          <div className="form-check mt-4">
            <label className="form-check-label mx-2" htmlFor="staffYn">
              default company ?
            </label>
            <input
              type="checkbox"
              className="form-check-input"
              id="staffYn"
              name="staffYn"
              value="{userDetails.staffYn}"
              onChange={(e) => {
                if (e.target.checked) {
                } else {
                }
              }}
            />
          </div>
        </Col>
      </Row>
      <Row>
        <Col sm={4}>
          <div className="form-group fill pb-2">
            <label className="lb-md" htmlFor="address">
              Postal Address
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              id="address"
              name="address"
              placeholder="Postal Address"
              onChange={handleInputChange}
            />
          </div>
        </Col>
        <Col sm={4}>
          <div className="form-group fill pb-2">
            <label className="lb-md" htmlFor="postalCode">
              Postal Code
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              id="postalCode"
              name="postalCode"
              placeholder="Postal Code"
              onChange={handleInputChange}
            />
          </div>
        </Col>
        <Col sm={4}>
          <div className="form-group fill pb-2">
            <label className="lb-md" htmlFor="telephone">
              Telephone
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              id="telephone"
              name="telephone"
              placeholder="Telephone"
              onChange={handleInputChange}
            />
          </div>
        </Col>
      </Row>
      <Row>
        <Col sm={4}>
          <div className="form-group fill pb-2">
            <label className="lb-md" htmlFor="cellphone1">
              Cellphone 1
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              id="cellphone1"
              name="cellphone1"
              placeholder="Cellphone 1"
              onChange={handleInputChange}
            />
          </div>
        </Col>
        <Col sm={4}>
          <div className="form-group fill pb-2">
            <label className="lb-md" htmlFor="cellphone2">
              Cellphone 2
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              id="cellphone2"
              name="cellphone2"
              placeholder="Cellphone 2"
              onChange={handleInputChange}
            />
          </div>
        </Col>
        <Col sm={4}>
          <div className="form-group fill pb-2">
            <label className="lb-md" htmlFor="street">
              Street
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              id="street"
              name="street"
              placeholder="Street"
              onChange={handleInputChange}
            />
          </div>
        </Col>
      </Row>
      <Row>
        <Col sm={4}>
          <div className="form-group fill pb-2">
            <label className="lb-md" htmlFor="town">
              Town
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              id="town"
              name="town"
              placeholder="Town"
              onChange={handleInputChange}
            />
          </div>
        </Col>
        <Col sm={4}>
          <div className="form-group fill pb-2">
            <label className="lb-md" htmlFor="country">
              Country
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              id="country"
              name="country"
              placeholder="Country"
              onChange={handleInputChange}
            />
          </div>
        </Col>
        <Col sm={4}>
          <div className="form-group fill pb-2">
            <label className="lb-md" htmlFor="email">
              Email
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              id="email"
              name="email"
              placeholder="Email"
              onChange={handleInputChange}
            />
          </div>
        </Col>
      </Row>
      <Row>
        <Col sm={4}>
          <div className="form-group fill pb-2">
            <label className="lb-md" htmlFor="website">
              Website
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              id="website"
              name="website"
              placeholder="Website"
              onChange={handleInputChange}
            />
          </div>
        </Col>
        <Col sm={4}>
          <div className="form-group fill pb-2">
            <label className="lb-md" htmlFor="fax">
              Fax
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              id="fax"
              name="fax"
              placeholder="Fax"
              onChange={handleInputChange}
            />
          </div>
        </Col>
        <Col sm={4}>
          <div className="form-group fill pb-2">
            <label className="lb-md" htmlFor="pin">
              PIN No
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              id="pin"
              name="pin"
              placeholder="PIN No"
              onChange={handleInputChange}
            />
          </div>
        </Col>
      </Row>
      <Row>
        <Col sm={8}>
          <div className="form-group fill pb-2">
            <label className="lb-md" htmlFor="physicalAddress">
              Physical Address
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              id="physicalAddress"
              name="physicalAddress"
              placeholder="Physical Address"
              onChange={handleInputChange}
            />
          </div>
        </Col>
        <Col sm={4}>
          <div className="form-group fill pb-2">
            <label className="lb-md" htmlFor="nssf">
              NSSF No
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              id="nssf"
              name="nssf"
              placeholder="NSSF No"
              onChange={handleInputChange}
            />
          </div>
        </Col>
      </Row>
      <Row>
        <Col sm={8}>
          <div className="form-group fill pb-2">
            <label className="lb-md" htmlFor="motto">
              Motto
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              id="motto"
              name="motto"
              placeholder="Motto"
              onChange={handleInputChange}
            />
          </div>
        </Col>
        <Col sm={4}>
          <div className="form-group fill pb-2">
            <label className="lb-md" htmlFor="nhif">
              NHIF No
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              id="nhif"
              name="nhif"
              placeholder="NHIF No"
              onChange={handleInputChange}
            />
          </div>
        </Col>
      </Row>
      <Row>
        <Col sm={4}>
          <div className="form-group fill pb-2">
            <label className="lb-md" htmlFor="mission">
              Mission
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              id="mission"
              name="mission"
              placeholder="Mission"
              onChange={handleInputChange}
            />
          </div>
        </Col>
        <Col sm={4}>
          <div className="form-group fill pb-2">
            <label className="lb-md" htmlFor="vision">
              Vision
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              id="vision"
              name="vision"
              placeholder="Vision"
              onChange={handleInputChange}
            />
          </div>
        </Col>
        <Col sm={4}>
          <div className="form-group fill pb-2">
            <label className="lb-md" htmlFor="values">
              Values
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              id="values"
              name="values"
              placeholder="Values"
              onChange={handleInputChange}
            />
          </div>
        </Col>
      </Row>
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
        className=""
        type="submit"
        onClick={(event) => {
          handleSubmit(event);
        }}
        hidden
      >
        Next
      </Button>
    </React.Fragment>
  );
};

export default StepOne;
