import React, { useState } from 'react';
import { Card } from 'react-bootstrap';
import { NavLink } from 'react-router-dom';

import logoDark from '../../../assets/images/logo-dark.png';
import NavBar from '../../../layouts/AdminLayout/NavBar';

// import { CopyToClipboard } from 'react-copy-to-clipboard';

// import FirebaseLogin from './FirebaseLogin';
import JWTLogin from './JWTLogin';
//import Auth0Login from './Auth0Login';
import { Row, Col, Button, Modal } from 'react-bootstrap';
import initialState from '../../../data/customer/initialState';
import Validation from '../../../data/customer/Validation';
import authLogo from '../../../assets/images/auth/auth-logo.png';

const Signin1 = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [customer, setCustomer] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [frozenz, setFrozen] = useState('');
  const [staffz, setStaff] = useState('');

  const handleInputChange = (event) => {
    event.preventDefault();
    const { name, value } = event.target;
    setCustomer({ ...customer, [name]: value });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setErrors(Validation(customer));
  };

  const openHandler = () => {
    setIsOpen(true);
  };

  const saveCustomer = (message) => {};

  return (
    <React.Fragment>
      <NavBar />
      <div className='row'>
      <div className='col-sm-8'>
      <div className="h-100 d-md-flex align-items-center auth-side-img">
            <div className="col-sm-6 auth-content w-auto">
              <img src={authLogo} alt="" className="img-fluid" />
              <h1 className="text-block my-4">Welcome you!</h1>
              <h4 className="text-block font-weight-normal">
                Signup to your account and made member of the Gradient Able Dashboard Template.
                <br />
                Do not forget to play with live customizer
              </h4>
            </div>
          </div>
      </div>
      <div className='col-sm-4' style={{ justifyContent: "end" }}>
      <div className="auth-wrapper">
          <div className="auth-content text-center">
            <Card className="borderless">
              <Card.Body>
                {frozenz}{staffz}
                <img src={logoDark} alt="" className="img-fluid mb-4" />
                <JWTLogin />
                <p className="mb-2 text-muted">
                  Forgot password?{' '}
                  <NavLink to="/auth/reset-password-1" className="f-w-400">
                    Reset
                  </NavLink>
                </p>
                <p className="mb-0 text-muted">
                  Don’t have an account?{' '}
                  <NavLink to="/auth/signup-1" className="f-w-400">
                    Signup
                  </NavLink>
                  <Button variant="success" className="btn-sm btn-round has-ripple ms-2" onClick={openHandler}>
                    <i className="feather icon-plus" /> Add Employee
                  </Button>
                </p>
                {/* <Alert variant="primary" className="text-left mt-3">
                  Username:
                  <CopyToClipboard text="demo@gmail.com">
                    <Button variant="outline-primary mx-2 mb-2" as={Link} to="#" className="badge">
                      {' '}
                      <i className="fa fa-user mr-1" /> demo@gmail.com{' '}
                    </Button>
                  </CopyToClipboard>
                  <br />
                  Password:
                  <CopyToClipboard text="123456">
                    <Button variant="outline-primary mx-2" as={Link} to="#" className="badge">
                      {' '}
                      <i className="fa fa-lock mr-1" /> 123456{' '}
                    </Button>
                  </CopyToClipboard>
                </Alert> */}
              </Card.Body>
            </Card>
          </div>
      </div>
      </div>
      </div>
      {/* --------------new modal------------------- */}

      <Modal
        size="xl"
        show={isOpen}
        onHide={() => {
          setIsOpen(false);
          setCustomer(initialState);
        }}
        backdrop="static"
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Personal Info</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row>
            <Col sm={3}>
              <div className="form-group fill" hidden>
                <label className="lb-md" htmlFor="Company">
                  <small className="text-danger">* </small>Company
                </label>
                <input type="text" className="form-control" id="Company" name="Company" placeholder="Company" defaultValue={1} />
              </div>
              <div className="form-group fill pb-2">
                <label className="col-form-label col-form-label-sm" htmlFor="firstName">
                  First Name
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="firstName"
                  name="firstName"
                  placeholder="First Name"
                  onChange={handleInputChange}
                />
              </div>
            </Col>
            <Col sm={3}>
              <div className="form-group fill pb-2">
                <label className="col-form-label col-form-label-sm" htmlFor="middleName">
                  Middle Name
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="middleName"
                  name="middleName"
                  placeholder="Middle Name"
                  onChange={handleInputChange}
                  readOnly
                />
              </div>
            </Col>
            <Col sm={3}>
              <div className="form-group fill pb-2">
                <label className="col-form-label col-form-label-sm" htmlFor="lastName">
                  Last Name/Surname
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="lastName"
                  name="lastName"
                  placeholder="Last Name"
                  onChange={handleInputChange}
                  readOnly
                />
              </div>
            </Col>
            <Col sm={3}>
              <div className="form-group fill pb-2">
                <label className="col-form-label col-form-label-sm" htmlFor="jobStatus">
                  Job Status
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="jobStatus"
                  name="jobStatus"
                  placeholder="Job Status"
                  onChange={handleInputChange}
                  readOnly
                />
              </div>
            </Col>
          </Row>
          <Row>
            <Col sm={6}>
              <div className="form-group fill pb-2">
                <label className="col-form-label col-form-label-sm" htmlFor="fullNames">
                  Full Names
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="fullNames"
                  name="fullNames"
                  placeholder="Job Status"
                  onChange={handleInputChange}
                  readOnly
                />
              </div>
            </Col>
            <Col sm={2}>
              <div className="form-group fill pb-2">
                <label className="col-form-label col-form-label-sm" htmlFor="initials">
                  <small className="text-danger">* </small>Initials
                </label>
                <select className="form-control form-control-sm" id="initials" name="initials" onChange={handleInputChange}>
                  <option value="">Select</option>
                  <option value="Mr.">Mr.</option>
                  <option value="Mrs.">Mrs.</option>
                  <option value="Ms">Ms</option>
                  <option value="M/S">M/S</option>
                </select>
              </div>
            </Col>
            <Col sm={2}>
              <div className="form-group fill pb-2">
                <label className="col-form-label col-form-label-sm" htmlFor="employeeCode">
                  <small className="text-danger">* </small>Employee Code
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="employeeCode"
                  name="employeeCode"
                  placeholder="Employee Code"
                  onChange={handleInputChange}
                  onBlur={handleSubmit}
                  readOnly
                />
                {errors.shortName && <p style={{ color: 'red', fontSize: 10 }}>{errors.shortName}</p>}
              </div>
            </Col>
            <Col sm={2}>
              <div className="form-group fill pb-2">
                <label className="col-form-label col-form-label-sm" htmlFor="firstEmploymentDate">
                Employment Date
                </label>
                <input
                  type="date"
                  className="form-control form-control-sm"
                  id="firstEmploymentDate"
                  name="firstEmploymentDate"
                  placeholder="First Employment Date"
                  onChange={handleInputChange}
                />
              </div>
            </Col>
          </Row>
          <Row>
            <Col sm={4}>
              <div className="form-group fill pb-2">
                <label className="lb-md" htmlFor="idNumber">
                  <small className="text-danger">* </small>National Id Number
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="idNumber"
                  name="idNumber"
                  placeholder="Id Number"
                  onChange={handleInputChange}
                  onBlur={handleSubmit}
                />
                {errors.idNumber && <p style={{ color: 'red', fontSize: 10 }}>{errors.idNumber}</p>}
              </div>
            </Col>
            <Col sm={4}>
              <div className="form-group fill pb-2">
                <label className="lb-md" htmlFor="passportNo">
                  <small className="text-danger">* </small>Passport Number
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="passportNo"
                  name="passportNo"
                  placeholder="Passport Number"
                  onChange={handleInputChange}
                  onBlur={handleSubmit}
                />
                {errors.idNumber && <p style={{ color: 'red', fontSize: 10 }}>{errors.idNumber}</p>}
              </div>
            </Col>
            <Col sm={4}>
              <div className="form-group fill pb-2">
                <label className="lb-md" htmlFor="currentPostalAddress">
                  <small className="text-danger">* </small>Current Contract Start Date
                </label>
                <input
                  type="date"
                  className="form-control form-control-sm"
                  id="currentPostalAddress"
                  name="currentPostalAddress"
                  placeholder="Start Date"
                  onChange={handleInputChange}
                  onBlur={handleSubmit}
                />
                {errors.pinNumber && <p style={{ color: 'red', fontSize: 10 }}>{errors.pinNumber}</p>}
              </div>
            </Col>
          </Row>
          <Row>
            <Col sm={4}>
              <div className="form-group fill pb-2">
                <label className="lb-md" htmlFor="pinNo">
                  <small className="text-danger">* </small>Pin Number
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="pinNo"
                  name="pinNo"
                  placeholder="Pin Number"
                  onChange={handleInputChange}
                  onBlur={handleSubmit}
                />
                {errors.pinNumber && <p style={{ color: 'red', fontSize: 10 }}>{errors.pinNumber}</p>}
              </div>
            </Col>
            <Col sm={4}>
              <div className="form-group fill pb-2">
                <label className="lb-md" htmlFor="contractType">
                  Contract Type
                </label>
                <select className="form-control" id="contractType" name="contractType" onChange={handleInputChange}>
                  <option value={''} />
                  {/* {general.users
                    .filter((cs) => cs.code_TYPE === 'OCCUP_CODES')
                    .map((p, index) => (
                      <option key={index} value={p.code_ID}>
                        {p.code_ID} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; {p.code_DESCRIPTION}
                      </option>
                    ))} */}
                </select>
              </div>
            </Col>
            <Col sm={4}>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="contractToDate">
                  Contract Expiry Date
                </label>
                <input
                  type="date"
                  className="form-control form-control-sm"
                  id="contractToDate"
                  name="contractToDate"
                  placeholder="123"
                  onChange={handleInputChange}
                />
              </div>
            </Col>
          </Row>
          <Row>
            <Col sm={4}>
              <div className="form-group fill pb-2">
                <label className="lb-md" htmlFor="provinceCode">
                  Region/Province
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="provinceCode"
                  name="provinceCode"
                  placeholder="Region"
                  value={customer.provinceCode}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
            <Col sm={4}>
              <div className="form-group fill pb-2">
                <label className="lb-md" htmlFor="countyCode">
                  County
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="countyCode"
                  name="countyCode"
                  placeholder="County"
                  value={customer.countyCode}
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
                  value={customer.country}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
          </Row>
          <Row>
            <Col sm={4}>
              <div className="form-group fill pb-2">
                <label className="lb-md" htmlFor="postalAddress">
                  Postal Address
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="postalAddress"
                  name="postalAddress"
                  placeholder="Postal Address"
                  value={customer.postalAddress}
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
                  value={customer.postalCode}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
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
                  value={customer.town}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
          </Row>
          <Row>
            <Col sm={4}>
              <div className="form-group fill pb-2">
                <label className="lb-md" htmlFor="nationality">
                  Nationality
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="nationality"
                  name="nationality"
                  placeholder="Nationality"
                  value={customer.nationality}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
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
                  value={customer.website}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
            <Col sm={4}>
              <div className="form-group fill pb-2">
                <label className="lb-md" htmlFor="custBranchCode">
                  Default Branch
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="custBranchCode"
                  name="custBranchCode"
                  placeholder="Default Branch"
                  value={customer.custBranchCode}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
          </Row>
          <Row>
            <Col sm={4}>
              <div className="form-group fill pb-2">
                <label className="lb-md" htmlFor="email">
                  <small className="text-danger">* </small>Email
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="email"
                  name="email"
                  placeholder="Email"
                  value={customer.email}
                  onChange={handleInputChange}
                  onBlur={handleSubmit}
                />
              </div>
            </Col>
            <Col sm={4}>
              <div className="form-group fill pb-2">
                <label className="lb-md" htmlFor="telephoneNo">
                  Telephone Number
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="telephoneNo"
                  name="telephoneNo"
                  placeholder="Telephone Number"
                  value={customer.telephoneNo}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
            <Col sm={4}>
              <div className="form-group fill pb-2">
                <label className="lb-md" htmlFor="mobileNo">
                  Mobile Number
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="mobileNo"
                  name="mobileNo"
                  placeholder="Mobile Number"
                  value={customer.mobileNo}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
          </Row>

          <Row>
            <Col sm={6}>
              <div className="form-group fill pb-2">
                <label className="lb-md" htmlFor="physAddress">
                  Physical Address
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="physAddress"
                  name="physAddress"
                  placeholder="Physical Address"
                  value={customer.physAddress}
                  onChange={handleInputChange}
                />
              </div>
              <Row>
                <Col sm={6}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="contactInitials">
                      Contact Initials
                    </label>
                    <select
                      className="form-control form-control-sm"
                      id="contactInitials"
                      name="contactInitials"
                      value={customer.contactInitials}
                      onChange={handleInputChange}
                    >
                      <option value="" />
                      <option value="Mr.">Mr.</option>
                      <option value="Mrs.">Mrs.</option>
                      <option value="Ms">Ms</option>
                      <option value="Hon.">Hon.</option>
                      <option value="Dr.">Dr.</option>
                      <option value="Prof.">Prof.</option>
                      <option value="Rev.">Rev.</option>
                      <option value="Eng.">Eng.</option>
                    </select>
                  </div>
                </Col>
              </Row>
            </Col>

            <Col sm={6}>
              <div className="form-group fill pb-2">
                <label className="lb-md" htmlFor="contactPerson">
                  Contact Person & Position
                </label>
                <textarea
                  className="form-control form-control-sm"
                  id="contactPerson"
                  name="contactPerson"
                  rows="5"
                  placeholder="Contact Person & Position"
                  value={customer.contactPerson}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
          </Row>

          <Row>
            <Col sm={2}>
              <div className="custom-control custom-switch custom-control-inline">
                <input
                  type="checkbox"
                  className="custom-control-input"
                  id="frozen"
                  name="frozen"
                  value={customer.frozen}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFrozen('Y');
                    } else {
                      setFrozen('');
                    }
                  }}
                />
                <label className="custom-control-label mx-2" htmlFor="frozen">
                  Frozen ?
                </label>
              </div>
            </Col>
            <Col sm={2}>
              <div className="custom-control custom-switch custom-control-inline">
                <input
                  type="checkbox"
                  className="custom-control-input"
                  id="staffYn"
                  name="staffYn"
                  value={customer.staffYn}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setStaff('Y');
                    } else {
                      setStaff('');
                    }
                  }}
                />
                <label className="custom-control-label mx-2" htmlFor="staffYn">
                  Technical_YN ?
                </label>
              </div>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="danger"
            onClick={() => {
              setIsOpen(false);
              setErrors({});
              setCustomer(initialState);
            }}
          >
            Clear
          </Button>

          <Button
            variant="primary"
            onClick={(event) => {
              handleSubmit(event);
              if (
                Object.keys(errors).length === 0 &&
                customer.idType !== '' &&
                customer.shortName !== '' &&
                customer.premiumCategory !== '' &&
                customer.firstName !== '' &&
                customer.relatedPartyYn !== '' &&
                customer.custTypeCode !== '' &&
                customer.businessSource !== '' &&
                customer.custClassCode !== ''
              ) {
                saveCustomer();
              } else return;
            }}
          >
            Submit
          </Button>
        </Modal.Footer>
      </Modal>
    </React.Fragment>
  );
};

export default Signin1;
