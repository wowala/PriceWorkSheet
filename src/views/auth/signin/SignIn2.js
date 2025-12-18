import React, { useState } from "react";
import { Card, Row, Col, Button, Modal } from "react-bootstrap";
import { NavLink, Link } from "react-router-dom";

import logoDark from "../../../assets/images/logo-dark.png";
import Breadcrumb from "../../../layouts/AdminLayout/Breadcrumb";

// import FirebaseLogin from './FirebaseLogin';
import JWTLogin from "./JWTLogin";
//import Auth0Login from './Auth0Login';

import initialState from "../../../data/customer/initialState";
import Validation from "../../../data/customer/Validation";

import "../../auth/signin/css/custom.css";
import "../../../views/custom.scss";

const Signin2 = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [customer, setCustomer] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [frozenz, setFrozen] = useState("");
  const [staffz, setStaff] = useState("");

  console.log(frozenz, staffz);

  const handleInputChange = (event) => {
    event.preventDefault();
    const { name, value } = event.target;
    setCustomer({ ...customer, [name]: value });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setErrors(Validation(customer));
  };

  // const openHandler = () => {
  //   setIsOpen(true);
  // };

  const saveCustomer = (message) => {};
  return (
    <React.Fragment>
      <Breadcrumb />
      <div className="auth-wrapper">
        <div className="auth-content text-center">
          <Card className="borderless">
            <Card.Header>
              <Row>
                <Col md={6}></Col>
                <Col md={6} className="text-end">
                  <Link
                    to="#"
                    className="dud-logout"
                    title="go to home page"
                    onClick={() => {
                      window.open("https://theonlineapps.com", "_self");
                    }}
                  >
                    <i
                      className="feather icon-x text-dark"
                      style={{ fontSize: "20px" }}
                    />
                  </Link>
                </Col>
              </Row>
            </Card.Header>
            <Card.Body>
              <img
                src={logoDark}
                alt=""
                width={160}
                className="img-fluid mb-4 mt-0"
              />
              <JWTLogin />
            </Card.Body>
          </Card>
          <Card className="borderless mt-3">
            <Card.Body>
              <p className="mb-2 text-muted">Don't have an account</p>
              <Row>
                <Col mt={2} sm={12}>
                  <NavLink to="/auth/signup-2" className="f-w-400">
                    <Button
                      variant="outline-secondary"
                      className="btn btn-outline-secondary rounded-3 text-dark"
                      size="large"
                      type="submit"
                      // variant="dark"
                      style={{ width: "250px", height: "40px" }}
                    >
                      Create Account
                    </Button>
                  </NavLink>
                </Col>
              </Row>
              <br />
              <p className="mb-0 text-muted">
                <NavLink
                  to="#"
                  className="f-w-400"
                  style={{ color: "#87ceeb" }}
                >
                  Terms of Use | Privacy Policy
                </NavLink>
              </p>
              <p className="mb-0 text-muted">
                &copy; Synchrony Technologies Ltd
              </p>
            </Card.Body>
          </Card>
        </div>
      </div>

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
              <div className="form-group fill pb-2">
                <label className="floating-label small" htmlFor="firstName">
                  First Name
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="firstName"
                  name="firstName"
                  placeholder="first name"
                  onChange={handleInputChange}
                />
              </div>
            </Col>
            <Col sm={3}>
              <div className="form-group fill pb-2">
                <label className="floating-label small" htmlFor="middleName">
                  Middle Name
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="middleName"
                  name="middleName"
                  placeholder="middle name"
                  onChange={handleInputChange}
                  readOnly
                />
              </div>
            </Col>
            <Col sm={3}>
              <div className="form-group fill pb-2">
                <label className="floating-label small" htmlFor="lastName">
                  Last Name/Surname
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="lastName"
                  name="lastName"
                  placeholder="last name"
                  onChange={handleInputChange}
                  readOnly
                />
              </div>
            </Col>
            <Col sm={3}>
              <div className="form-group fill pb-2">
                <label className="floating-label small" htmlFor="jobStatus">
                  Job Status
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="jobStatus"
                  name="jobStatus"
                  placeholder="job status"
                  onChange={handleInputChange}
                  readOnly
                />
              </div>
            </Col>
          </Row>
          <Row>
            <Col sm={6}>
              <div className="form-group fill pb-2">
                <label className="floating-label small" htmlFor="fullNames">
                  Full Names
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="fullNames"
                  name="fullNames"
                  placeholder="full names"
                  onChange={handleInputChange}
                  readOnly
                />
              </div>
            </Col>
            <Col sm={2}>
              <div className="form-group fill pb-2">
                <label className="floating-label small" htmlFor="initials">
                  <small className="text-danger">* </small>Initials
                </label>
                <select
                  className="form-control form-control-sm"
                  id="initials"
                  name="initials"
                  onChange={handleInputChange}
                >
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
                <label className="floating-label small" htmlFor="employeeCode">
                  <small className="text-danger">* </small>Employee Code
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="employeeCode"
                  name="employeeCode"
                  placeholder="employee code"
                  onChange={handleInputChange}
                  onBlur={handleSubmit}
                  readOnly
                />
                {errors.shortName && (
                  <p style={{ color: "red", fontSize: 10 }}>
                    {errors.shortName}
                  </p>
                )}
              </div>
            </Col>
            <Col sm={2}>
              <div className="form-group fill pb-2">
                <label
                  className="floating-label small"
                  htmlFor="firstEmploymentDate"
                >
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
                <label className="floating-label small" htmlFor="idNumber">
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
                {errors.idNumber && (
                  <p style={{ color: "red", fontSize: 10 }}>
                    {errors.idNumber}
                  </p>
                )}
              </div>
            </Col>
            <Col sm={4}>
              <div className="form-group fill pb-2">
                <label className="floating-label small" htmlFor="passportNo">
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
                {errors.idNumber && (
                  <p style={{ color: "red", fontSize: 10 }}>
                    {errors.idNumber}
                  </p>
                )}
              </div>
            </Col>
            <Col sm={4}>
              <div className="form-group fill pb-2">
                <label
                  className="floating-label small"
                  htmlFor="currentPostalAddress"
                >
                  <small className="text-danger">* </small>Current Contract
                  Start Date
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
                {errors.pinNumber && (
                  <p style={{ color: "red", fontSize: 10 }}>
                    {errors.pinNumber}
                  </p>
                )}
              </div>
            </Col>
          </Row>
          <Row>
            <Col sm={4}>
              <div className="form-group fill pb-2">
                <label className="floating-label small" htmlFor="pinNo">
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
                {errors.pinNumber && (
                  <p style={{ color: "red", fontSize: 10 }}>
                    {errors.pinNumber}
                  </p>
                )}
              </div>
            </Col>
            <Col sm={4}>
              <div className="form-group fill pb-2">
                <label className="floating-label small" htmlFor="contractType">
                  Contract Type
                </label>
                <select
                  className="form-control"
                  id="contractType"
                  name="contractType"
                  onChange={handleInputChange}
                >
                  <option value={""} />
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
                <label
                  className="floating-label small"
                  htmlFor="contractToDate"
                >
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
                <label className="floating-label small" htmlFor="provinceCode">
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
                <label className="floating-label small" htmlFor="countyCode">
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
                <label className="floating-label small" htmlFor="country">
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
                <label className="floating-label small" htmlFor="postalAddress">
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
                <label className="floating-label small" htmlFor="postalCode">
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
                <label className="floating-label small" htmlFor="town">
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
                <label className="floating-label small" htmlFor="nationality">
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
                <label className="floating-label small" htmlFor="website">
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
                <label
                  className="floating-label small"
                  htmlFor="custBranchCode"
                >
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
                <label className="floating-label small" htmlFor="email">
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
                <label className="floating-label small" htmlFor="telephoneNo">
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
                <label className="floating-label small" htmlFor="mobileNo">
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
                <label className="floating-label small" htmlFor="physAddress">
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
                    <label
                      className="floating-label small"
                      htmlFor="contactInitials"
                    >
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
                <label className="floating-label small" htmlFor="contactPerson">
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
                      setFrozen("Y");
                    } else {
                      setFrozen("");
                    }
                  }}
                />
                <label
                  className="custom-control-label mx-2 small"
                  htmlFor="frozen"
                >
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
                      setStaff("Y");
                    } else {
                      setStaff("");
                    }
                  }}
                />
                <label
                  className="custom-control-label mx-2 small"
                  htmlFor="staffYn"
                >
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
                customer.idType !== "" &&
                customer.shortName !== "" &&
                customer.premiumCategory !== "" &&
                customer.firstName !== "" &&
                customer.relatedPartyYn !== "" &&
                customer.custTypeCode !== "" &&
                customer.businessSource !== "" &&
                customer.custClassCode !== ""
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

export default Signin2;
