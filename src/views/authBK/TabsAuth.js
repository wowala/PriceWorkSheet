/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { Row, Col, Modal, Button, Card } from 'react-bootstrap';
// import { FaAnglesRight } from 'react-icons/fa6';
import DataTable from 'react-data-table-component';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import Spinner from 'react-bootstrap/Spinner';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSystems } from '../../data/customer/SystemSlice';
import { fetchAllSystems } from '../../data/customer/AllSystemsSlice';
import { update } from '../../store/compdetailSlice';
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
    street: '',
    hrSubscrYN: '',
    accountsSubscrYN: '',
    fixedAssetsSubscrYN: ''
  };
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [newcompany, setNewcompany] = useState(initialState);
  const system = useSelector((state) => state.system);
  // const allsystems = useSelector((state) => state.allsystems);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [mycomp, setMycomp] = useState('');
  const [currentRow, setCurrentRow] = useState(null);
  const [defaultYN, setDefaultYN] = useState('');
  const [hr, setHr] = useState('');
  const [accounts, setAccounts] = useState('');
  const [inventory, setInventory] = useState('');
  const [pending, setPending] = useState(true);
  const [employee, setEmployee] = useState([]);
  const [currUser, setCurrUser] = useState([]);
  const column = [
    {
      name: 'ID',
      selector: (row) => row.cmp_ID,
      sortable: true,
      maxWidth: '150px'
    },
    {
      name: 'Company Name',
      selector: (row) => row.company_NAME,
      sortable: true
    }
  ];
  useEffect(() => {
    dispatch(fetchSystems());
    dispatch(fetchAllSystems());
    getUserCompanies();
    fetchEmployee();
  }, [dispatch]);

  const getUserCompanies = () => {
    if (user) {
      UserService.getUserComp(user?.id)
        .then((response) => {
          const timeout = setTimeout(() => {
            setMycomp(response.data);
            setPending(false);
          }, 2000);
          return () => clearTimeout(timeout);
        })
        .catch((e) => {
          console.log(e);
        });
    } else return;
  };

  const fetchEmployee = () => {
    if (user) {
      UserService.getEmployeeByUsername(user?.username)
        .then((response) => {
          setEmployee(response.data);
        })
        .catch((e) => {
          console.log(e);
        });
    } else return;
  };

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

  const handleRedirect = ({ e, data }) => {
    e.preventDefault();
    let cmpId = data.cmp_ID;
    let companyName = data.company_NAME;
    dispatch(update({ cmpId, companyName }));

    localStorage.setItem('cmpId', JSON.stringify(cmpId));
    localStorage.setItem('companyName', JSON.stringify(companyName));
    localStorage.setItem('employee', JSON.stringify(employee));
    navigate('/app/dashboard/analytics');
  };

  // const onRowClicked = (row, event) => {
  //   handleRedirect(event, row.id);
  // };

  const saveCompany = () => {
    var data = {
      companyName: newcompany.companyName,
      shortName: newcompany.shortName,
      defaultYn: defaultYN,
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
      street: newcompany.street,
      hrSubscrYN: hr,
      accountsSubscrYN: accounts,
      fixedAssetsSubscrYN: inventory,
      createdBy: user?.longName,
      usrId: user?.id
    };

    UserService.postComp(data)
      .then((response) => {
        setNewcompany(response.data);
        console.log(response.data.cmpId);
        saveUserCompany(response.data.cmpId);
        setIsOpen(false);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const saveUserCompany = (returnedId) => {
    var data = { cmpId: returnedId, usrId: user?.id, createdBy: user?.longName, adminYN: 'Y' };
    UserService.postUserComp(data)
      .then((response) => {
        console.log(response.data.cmpId);
        setIsOpen(false);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const handleLogout = () => {
    try {
      //handleClose();
      logout();
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user) {
      UserService.getUserById(user?.id)
        .then((response) => {
          setCurrUser(response.data);
          if (response.data.length === 0) {
            handleLogout();
          }
        })
        .catch((e) => {
          console.log(e);
        });
    } else return;
  }, [user]);

  const ExpandedComponent = ({ data }) =>
    system.systems.map(
      (c, index) =>
        data.cmp_ID === c.cmp_ID &&
        c.user_NAME === user?.username &&
        c.system_ID === '102' && (
          <Card key={index}
            className="text-center mx-auto mt-2 border"
            style={{ width: '25rem', backgroundColor: '#f3ede5', borderBlockColor: '#b4ada4' }}
          >
            <Card.Body>
              {data.cmp_ID === c.cmp_ID && c.user_NAME === user?.username && c.system_ID === '102' ? (
                <>
                  <h6 style={{ color: '#364d75' }}>{c.system_NAME}</h6>
                  {/* <Button variant="success" className=" rounded text-light" style={{ width: '12rem', backgroundColor: '#6a9d67' }} onClick={(e) => handleRedirect({ e, data })}>
                Access
              </Button> */}
                  <Button
                    className="btn-block rounded-3 text-light"
                    size="large"
                    style={{ width: '250px', backgroundColor: '#6a9d67', borderColor: 'transparent' }}
                    onClick={(e) => handleRedirect({ e, data })}
                  >
                    Access
                  </Button>
                </>
              ) : (
                <h6>No System Subscribed in this Company</h6>
              )}
            </Card.Body>
          </Card>
        )
    );

  const tableHStyle = {
    headCells: {
      style: {
        fontWeight: 'bold',
        fontSize: '14px',
        background: 'light'
      }
    }
  };

  return (
    <React.Fragment>
      {currUser&&currUser?.id ? (
        <>
          <Breadcrumb />
          <div className="blur-bg-images" />
          <div className="row d-flex align-items-center justify-content-center mt-5">
            <div className="col-sm-6">
              <div className="card border border-dark mt-5">
                <div className="card-header bg-gradient" style={{ backgroundColor: '#3a3632' }}>
                  <div className="text-light  text-start">
                    <Row>
                      <Col className="col-md-6">Select Company to proceed</Col>
                      <Col className="col-md-6 text-end">
                        <Link to="#" className="dropdown-item" onClick={()=>handleLogout()}>
                          <i className="feather icon-log-out" /> Logout
                        </Link>
                      </Col>
                    </Row>
                  </div>
                </div>
                <div className="card-body">
                  <DataTable
                    customStyles={tableHStyle}
                    columns={column}
                    data={mycomp}
                    progressPending={pending}
                    progressComponent={<Spinner animation="grow" variant="secondary" />}
                    fixedHeader
                    pagination
                    highlightOnHover
                    responsive
                    expandableRows
                    expandIconColumnIndex={4}
                    expandableRowExpanded={(row) => row === currentRow}
                    expandOnRowClicked
                    onRowClicked={(row) => setCurrentRow(row)}
                    expandableRowsComponent={ExpandedComponent}
                    onRowExpandToggled={(bool, row) => setCurrentRow(row)}
                  ></DataTable>
                </div>
                <div className="card-footer text-center bg-light">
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
          <div className="form-group pb-2 fill">

            <input
              style={{ backgroundColor: '#48b559', color: 'white', fontSize: '12px' }}
              type="button"
              className="form form-control form-control-sm btn-sm btn-round"
              id="searchToShopButton"
              name="searchToShopButton"
              value="Your session has expired. Click the button to logout and login afresh"
              onClick={() => handleLogout()}

            />
          </div>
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
                      setDefaultYN('Y');
                    } else {
                      setDefaultYN('');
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
                <label className="form-check-label mx-2" htmlFor="hrSubscrYN">
                  Human Resources & Payroll
                </label>
                <input
                  type="checkbox"
                  className="form-check-input ms-1"
                  id="hrSubscrYN"
                  name="hrSubscrYN"
                  value={newcompany.hrSubscrYN}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setHr('Y');
                    } else {
                      setHr('');
                    }
                  }}
                />
              </div>
            </Row>
            <Row>
              <div className="form-check mt-1">
                <label className="form-check-label mx-2" htmlFor="accountsSubscrYN">
                  Accounts
                </label>
                <input
                  type="checkbox"
                  className="form-check-input ms-1"
                  id="accountsSubscrYN"
                  name="accountsSubscrYN"
                  value={newcompany.accountsSubscrYN}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setAccounts('Y');
                    } else {
                      setAccounts('');
                    }
                  }}
                />
              </div>
            </Row>
            <Row>
              <div className="form-check mt-1">
                <label className="form-check-label mx-2" htmlFor="fixedAssetsSubscrYN">
                  Inventory
                </label>
                <input
                  type="checkbox"
                  className="form-check-input ms-1"
                  id="fixedAssetsSubscrYN"
                  name="fixedAssetsSubscrYN"
                  value={newcompany.fixedAssetsSubscrYN}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setInventory('Y');
                    } else {
                      setInventory('');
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
