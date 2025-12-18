import React, { useState, useEffect } from 'react';
import { Row, Col, Modal, Button } from 'react-bootstrap';
import DataTable from 'react-data-table-component';
import { NavLink, useNavigate } from 'react-router-dom';
// import PerfectScrollbar from 'react-perfect-scrollbar';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCompanies } from '../../data/customer/CompanySlice';

// import logoDark from '../../assets/images/logo-dark.png';
import Breadcrumb from '../../layouts/AdminLayout/Breadcrumb';
import useAuth from '../../hooks/useAuth';
import UserService from '../../services/user-service';

import './authtab.css';

const TabsAuth = () => {
  const initialState = {
    cmpId: 0,
    companyName: '',
    shortName: '',
    defaultYn: '',
    postalAddress: '',
    postalCode: '',
    telephone: '',
    cellphone1: '',
    cellphone2: '',
    email: '',
    town: '',
    country: '',
    pin: '',
    phyLocation: '',
    street: ''
  };
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [newcompany, setNewcompany] = useState(initialState);
  const company = useSelector((state) => state.company);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [currentRow, setCurrentRow] = useState(null);

  const column = [
    {
      name: 'ID',
      selector: (row) => row.cmpId,
      sortable: true,
      maxWidth: '5px',
    },
    {
      name: 'Company Name',
      selector: (row) => row.companyName,
      sortable: true,
      maxWidth: '250px'
    },
    // {
    //   name: 'Default',
    //   selector: (row) => <div></div>
    // },
    {
      name: 'Systems',
      selector: (row) => (
        <div className="row">
          <div className="col-md-6 text-start text-muted">Human Resources & Payroll</div>
          <div className="col-md-6 my-1">
            <button className="btn btn-sm btn-outline-success" onClick={(e) => handleRedirect(e, row.id)}>
              Select
            </button>
          </div>
          <hr className='my-0 bg-success border-warning'/>
          <div className="col-md-6 text-start text-muted">Accounts</div>
          <div className="col-md-6 my-1">
            <button className="btn btn-sm btn-outline-success" onClick={(e) => handleRedirect(e, row.id)}>
              Select
            </button>
          </div>
          <hr className='my-0 bg-success border-warning'/>
          <div className="col-md-6 text-start text-muted">Inventory</div>
          <div className="col-md-6 my-1">
            <button className="btn btn-sm btn-outline-success" onClick={(e) => handleRedirect(e, row.id)}>
              Select
            </button>
          </div>
        </div>
      )
    }
  ];

  useEffect(() => {
    dispatch(fetchCompanies());
  }, [dispatch]);

  const handleInputChange = (event) => {
    event.preventDefault();
    const { name, value } = event.target;
    setNewcompany({ ...newcompany, [name]: value });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    saveCompany();
  };

  const openHandler = () => {
    setIsOpen(true);
  };

  const handleRedirect = (id) => {
    navigate('/app/dashboard/analytics');
  };

  // const onRowClicked = (row, event) => {
  //   handleRedirect(event, row.id);
  // };

  const saveCompany = () => {
    var data = {
      companyName: newcompany.companyName,
      shortName: newcompany.shortName,
      defaultYn: newcompany.defaultYn,
      postalAddress: newcompany.postalAddress,
      postalCode: newcompany.postalCode,
      telephone: newcompany.telephone,
      cellphone1: newcompany.cellphone1,
      cellphone2: newcompany.cellphone2,
      email: newcompany.email,
      town: newcompany.town,
      country: newcompany.country,
      pin: newcompany.pin,
      phyLocation: newcompany.phyLocation,
      street: newcompany.street
    };

    UserService.postComp(data)
      .then((response) => {
        setNewcompany(response);
        console.log(newcompany);
        setIsOpen(false);
      })
      .catch((e) => {
        console.log(e);
      });
  };

 

  return (
    <React.Fragment>
      {user ? (
        <>
          <Breadcrumb />
          <div className="blur-bg-images" />
          <div className="auth-wrapper">
            <div className="auth-content text-center">
              <div className="card border-info">
                {/* <div className="card-header">Featured</div> */}

                <div className="card-body">
                  <DataTable
                    title={<h6 className="text-info text-start">Select Company to proceed</h6>}
                    columns={column}
                    data={company.companies}
                    fixedHeader
                    pagination
                    highlightOnHover
                    noHeader={false}
                    striped={true}
                    responsive
                    expandableRows
                    expandableRowExpanded={(row) => (row === currentRow)}
                    expandOnRowClicked
                    onRowClicked={(row) => setCurrentRow(row)}
                    // expandableRowsComponent={<ExpandableTable />}
                    onRowExpandToggled={(bool, row) => setCurrentRow(row)}
                  ></DataTable>
                </div>
                <div className="card-footer text-muted">
                  <button className="btn  btn-outline-primary" onClick={openHandler}>
                    + Create New Company
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          <NavLink to="/auth/reset-password-1" className="f-w-400">
            Reset
          </NavLink>
        </>
      )}

      <Modal
        size="xl"
        show={isOpen}
        onHide={() => {
          setIsOpen(false);
          // setCustomer(initialState);
        }}
        backdrop="static"
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Company Info</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row>
            <Col sm={6}>
              <div className="form-group fill pb-2">
                <label className="lb-md" htmlFor="companyName">
                  Company Name
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="companyName"
                  name="companyName"
                  value={newcompany.companyName}
                  placeholder="campany name"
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
                  value={newcompany.shortName}
                  placeholder="short name"
                  onChange={handleInputChange}
                />
              </div>
            </Col>
            <Col sm={3}>
              <div className="form-check mt-4">
                <label className="form-check-label mx-2" htmlFor="defaultYn">
                  default company ?
                </label>
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="defaultYn"
                  name="defaultYn"
                  value={newcompany.defaultYn}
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
                <label className="lb-md" htmlFor="postalAddress">
                  Postal Address
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="postalAddress"
                  name="postalAddress"
                  value={newcompany.postalAddress}
                  placeholder="postal address"
                  onChange={handleInputChange}
                />
              </div>
            </Col>
            <Col sm={4}>
              <div className="form-group fill pb-2">
                <label className="lb-md" htmlFor="postalCode">
                  Postal/ZIP Code
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="postalCode"
                  name="postalCode"
                  value={newcompany.postalCode}
                  placeholder="postal code"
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
                  value={newcompany.telephone}
                  placeholder="telephone"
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
                  value={newcompany.cellphone1}
                  placeholder="cellphone 1"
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
                  value={newcompany.cellphone2}
                  placeholder="cellphone 2"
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
                  value={newcompany.email}
                  placeholder="Email"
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
                  value={newcompany.town}
                  placeholder="town"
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
                  value={newcompany.country}
                  placeholder="country"
                  onChange={handleInputChange}
                />
              </div>
            </Col>
            <Col sm={4}>
              <div className="form-group fill pb-2">
                <label className="lb-md" htmlFor="pin">
                  PIN/TIN (Tax Identification No.)
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="pin"
                  name="pin"
                  value={newcompany.pin}
                  placeholder="pin no."
                  onChange={handleInputChange}
                />
              </div>
            </Col>
          </Row>
          <Row>
            <Col sm={8}>
              <div className="form-group fill pb-2">
                <label className="lb-md" htmlFor="phyLocation">
                  Physical Address
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="phyLocation"
                  name="phyLocation"
                  value={newcompany.phyLocation}
                  placeholder="physical address"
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
                  value={newcompany.street}
                  placeholder="street"
                  onChange={handleInputChange}
                />
              </div>
            </Col>
          </Row>
          <div className="border border-success">
            <Row>
              <h6 className="form-check mt-2">
                <small className="text-muted">SYSTEMS SUBSCRIPTION</small>
              </h6>
            </Row>
            <Row>
              <div className="form-check mt-1">
                <label className="form-check-label mx-2" htmlFor="defaultYn">
                  Human Resources & Payroll
                </label>
                <input
                  type="checkbox"
                  className="form-check-input ms-1"
                  id="defaultYn"
                  name="defaultYn"
                  value={newcompany.defaultYn}
                  onChange={(e) => {
                    if (e.target.checked) {
                    } else {
                    }
                  }}
                />
              </div>
            </Row>
            <Row>
              <div className="form-check mt-1">
                <label className="form-check-label mx-2" htmlFor="defaultYn">
                  Accounts
                </label>
                <input
                  type="checkbox"
                  className="form-check-input ms-1"
                  id="defaultYn"
                  name="defaultYn"
                  value={newcompany.defaultYn}
                  onChange={(e) => {
                    if (e.target.checked) {
                    } else {
                    }
                  }}
                />
              </div>
            </Row>
            <Row>
              <div className="form-check mt-1">
                <label className="form-check-label mx-2" htmlFor="defaultYn">
                  Inventory
                </label>
                <input
                  type="checkbox"
                  className="form-check-input ms-1"
                  id="defaultYn"
                  name="defaultYn"
                  value={newcompany.defaultYn}
                  onChange={(e) => {
                    if (e.target.checked) {
                    } else {
                    }
                  }}
                />
              </div>
            </Row>
          </div>
        </Modal.Body>
        <Modal.Footer>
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
          >
            Submit
          </Button>
        </Modal.Footer>
      </Modal>
    </React.Fragment>
  );
};

export default TabsAuth;
