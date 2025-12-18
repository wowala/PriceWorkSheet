import React, { useState } from 'react'
import { Row, Col, Form } from 'react-bootstrap';
import initialState from '../../data/customer/initialState';


const CustBio = ({handleInputChange3}) => {
    // const [customer, setCustomer] = useState(initialState);
    // const handleInputChange3 = (e) => {
    //     e.preventDefault();
    //     const { name, value } = e.target;
    //     setCustomer({ ...customer, [name]: value });
    //     // setErrors(Validation(customer));
    //   };
  return (
    <div className="pagelblue">
    <Row>
      <Col sm={3}>
        <div className="form-group fill pb-2">
          <label className="lb-md-blue">
            <small className="text-danger">* </small>National Id Number
          </label>
          <input
            type="text"
            className="form-control form-ins-input-s"
            name="idNumber"
            placeholder="id number"
            // value={customer.idNumber}
            onChange={handleInputChange3}
          />
          {/* {errors.idNumber && <p style={{ color: 'red', fontSize: 10 }}>{errors.idNumber}</p>} */}
        </div>
      </Col>
      <Col sm={3}>
        <div className="form-group fill pb-2">
          <label className="lb-md-blue">
            <small className="text-danger">* </small>First Name
          </label>
          <input
            type="text"
            className="form-control form-ins-input-s"
            id="firstName"
            name="firstName"
            placeholder="first Name"
            onChange={handleInputChange3}
          />
          {/* {errors.firstName ? <p style={{ color: 'red', fontSize: 10 }}>{errors.firstName}</p> : ''} */}
        </div>
      </Col>
      <Col sm={3}>
        <div className="form-group fill pb-2">
          <label className="lb-md-blue">Middle Name</label>
          <input
            type="text"
            className="form-control form-ins-input-s"
            id="middleName"
            name="middleName"
            placeholder="middle Name"
            onChange={handleInputChange3}
          />
        </div>
      </Col>
      <Col sm={3}>
        <div className="form-group fill pb-2">
          <label className="lb-md-blue">Last Name/Surname</label>
          <input
            type="text"
            className="form-control form-ins-input-s"
            id="lastName"
            name="lastName"
            placeholder="last Name"
            onChange={handleInputChange3}
          />
        </div>
      </Col>
    </Row>
    <Row>
      <Col sm={3}>
        <div className="form-group fill pb-2">
          <label className="lb-md-blue">
            <small className="text-danger">* </small>D.O.B
          </label>
          <input
            type="date"
            className="form-control form-ins-input-s"
            id="dob"
            name="dob"
            placeholder="date of birth"
            onChange={handleInputChange3}
          />
          {/* {errors.dob && <p style={{ color: 'red', fontSize: 10 }}>{errors.dob}</p>} */}
        </div>
      </Col>
      <Col sm={3}>
        <div className="form-group fill pb-2">
          <label className="lb-md-blue">Gender</label>
          <Form.Select className="form-ins-input-s" name="gender" onChange={handleInputChange3}>
            <option value="">Select</option>
            <option value="M">Male</option>
            <option value="F">Female</option>
          </Form.Select>
        </div>
      </Col>
      <Col sm={3}>
        <div className="form-group fill pb-2">
          <label className="lb-md-blue">
            <small className="text-danger">* </small>Pin Number
          </label>
          <input
            type="text"
            className="form-control form-ins-input-s"
            id="pinNumber"
            name="pinNumber"
            placeholder="pin number"
            onChange={handleInputChange3}
          />
          {/* {errors.pinNumber && <p style={{ color: 'red', fontSize: 10 }}>{errors.pinNumber}</p>} */}
        </div>
      </Col>
      <Col sm={3}>
        <div className="form-group fill pb-2">
          <label className="lb-md-blue">
            <small className="text-danger">* </small>Email
          </label>
          <input
            type="text"
            className="form-control form-ins-input-s"
            id="email"
            name="email"
            placeholder="email"
            onChange={handleInputChange3}
          />
          {/* {errors.email && <p style={{ color: 'red', fontSize: 10 }}>{errors.email}</p>} */}
        </div>
      </Col>
    </Row>
    <Row>
      <Col sm={3}>
        <div className="form-group fill pb-2">
          <label className="lb-md-blue">Telephone Number</label>
          <input
            type="text"
            className="form-control form-ins-input-s"
            id="telephoneNo"
            name="telephoneNo"
            placeholder="telephone number"
            onChange={handleInputChange3}
          />
        </div>
      </Col>
      <Col sm={3}>
        <div className="form-group fill pb-2">
          <label className="lb-md-blue">
            <small className="text-danger">* </small>Mobile Number
          </label>
          <input
            type="text"
            className="form-control form-ins-input-s"
            id="mobileNumber"
            name="mobileNumber"
            placeholder="mobile number"
            onChange={handleInputChange3}
          />
          {/* {errors.mobileNumber && <p style={{ color: 'red', fontSize: 10 }}>{errors.mobileNumber}</p>} */}
        </div>
      </Col>
      <Col sm={3}>
        <div className="form-group fill pb-2">
          <label className="lb-md-blue">Second Mobile Number</label>
          <input
            type="text"
            className="form-control form-ins-input-s"
            id="mobileNumber2"
            name="mobileNumber2"
            placeholder="mobile number"
            onChange={handleInputChange3}
          />
        </div>
      </Col>
      <Col sm={3}>
        <div className="form-group fill pb-2">
          <label className="lb-md-blue">Alternate Contact Number</label>
          <input
            type="text"
            className="form-control form-ins-input-s"
            id="alternateNo"
            name="alternateNo"
            placeholder="mobile number"
            onChange={handleInputChange3}
          />
        </div>
      </Col>
    </Row>
    <Row>
      <Col sm={3}>
        <div className="form-group fill pb-2">
          <label className="lb-md-blue">Nationality</label>
          <input
            type="text"
            className="form-control form-ins-input-s"
            id="nationality"
            name="nationality"
            placeholder="Nationality"
            onChange={handleInputChange3}
          />
        </div>
      </Col>
      <Col sm={3}>
        <div className="form-group fill pb-2">
          <label className="lb-md-blue">Website</label>
          <input
            type="text"
            className="form-control form-ins-input-s"
            id="website"
            name="website"
            placeholder="Website"
            onChange={handleInputChange3}
          />
        </div>
      </Col>
      <Col sm={3}>
        <div className="form-group fill pb-2">
          <label className="lb-md-blue">Employer</label>
          <Form.Select className="form-ins-input-s" name="employerCode" onChange={handleInputChange3}>
            <option value="">Select</option>
            <option value="emp1">Employer 1</option>
            <option value="emp2">Employer 2</option>
          </Form.Select>
        </div>
      </Col>
      <Col sm={3}>
        <div className="form-group fill pb-2">
          <label className="lb-md-blue">Job Status</label>
          <input
            type="text"
            className="form-control form-ins-input-s"
            id="jobStatus"
            name="jobStatus"
            placeholder="job Status"
            onChange={handleInputChange3}
          />
        </div>
      </Col>
    </Row>
    <Row>
      <Col sm={3}>
        <div className="form-group fill pb-2">
          <label className="lb-md-blue">Home Address</label>
          <input
            type="text"
            className="form-control form-ins-input-s"
            id="homeAddress"
            name="homeAddress"
            placeholder="address"
            onChange={handleInputChange3}
          />
        </div>
      </Col>
      <Col sm={3}>
        <div className="form-group fill pb-2">
          <label className="lb-md-blue">Father's Name</label>
          <input
            type="text"
            className="form-control form-ins-input-s"
            id="fatherName"
            name="fatherName"
            placeholder="name of father"
            onChange={handleInputChange3}
          />
        </div>
      </Col>
    </Row>
  </div>
  )
}

export default CustBio