import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Dropdown, Table, Button, OverlayTrigger, Tooltip, Modal } from 'react-bootstrap';
import moment from 'moment';
import avatar5 from '../../assets/images/user/avatar-5.jpg';
import UserService from '../../services/user-service';
import useAuth from '../../hooks/useAuth';
import '../customers/custom.scss';

const LeaveDashboard = () => {
  const { user } = useAuth();
  const [activeProfileTab, setActiveProfileTab] = useState('home');
  //   const [isPersonalEdit, setIsPersonalEdit] = useState(false);

  const profileTabClass = 'nav-link text-reset';
  const profileTabActiveClass = 'nav-link text-reset active';

  const profilePanClass = 'tab-pane fade';
  const profilePanActiveClass = 'tab-pane fade show active';
  const initialState = {
    applicationDate: moment(new Date().toLocaleString() + '').format('MM/DD/YYYY'),
    leaveCode: '',
    wasScheduled: '',
    scheduledId: '',
    appliedDays: 0,
    fromDate: '',
    returnDate: '',
    reasonApplied: '',
    hospitalName: '',
    hospitalAddress: ''
  };
  const [isOpen, setIsOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [employee, setEmployee] = useState([]);
  const [scheduled, setScheduled] = useState([]);
  const [accrued, setAccrued] = useState([]);
  const [applied, setApplied] = useState([]);
  const [trans, SetTrans] = useState([]);
  const [rejects, setRejects] = useState([]);
  const [LeaveTypes, setLeaveTypes] = useState([]);
  const [leaveData, setLeaveData] = useState(initialState);
  const [message, setMessage] = useState({});
  const [funcDate, setFuncDate] = useState('');
  const [scheduledFields, setScheduledFields] = useState([]);

  useEffect(() => {
    getEmployee();
    getScheduled();
    getAccrued();
    getApplied();
    getTrans();
    getRejects();
    getLeaveTypes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getEmployee = () => {
    UserService.getEmployeeByUsername(user?.username)
      .then((response) => {
        setEmployee(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const getScheduled = () => {
    UserService.getScheduledLeaves()
      .then((response) => {
        setScheduled(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const getAccrued = () => {
    UserService.getLeaveAccruals()
      .then((response) => {
        setAccrued(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const getApplied = () => {
    UserService.getLeaveApplications()
      .then((response) => {
        setApplied(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const getTrans = () => {
    UserService.getLeaveTransactions()
      .then((response) => {
        SetTrans(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const getRejects = () => {
    UserService.getLeaveRejections()
      .then((response) => {
        setRejects(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const getLeaveTypes = () => {
    UserService.getLeaveTypes()
      .then((response) => {
        setLeaveTypes(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const empscheduled = scheduled.filter((m) => m.employeeCode === employee.employeeCode);
  const empaccruals = accrued.filter((n) => n.employeeCode === employee.employeeCode);
  const empapplied = applied.filter((p) => p.employeeCode === employee.employeeCode);
  const empapproved = trans.filter((p) => p.employeeCode === employee.employeeCode);
  const emprejected = rejects.filter((p) => p.employeeCode === employee.employeeCode);

  const newLeave = () => {
    setIsOpen(true);
  };

  const newSchedule = () => {
    setOpen(true);
  };

  const handleInputChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setLeaveData({ ...leaveData, [name]: value });
  };

  const createLeave = () => {
    var data = {
      applicationDate: moment(new Date().toLocaleString() + '').format('YYYY-MM-DD'),
      leaveCode: leaveData.leaveCode,
      wasScheduled: leaveData.wasScheduled,
      appliedDays: leaveData.appliedDays,
      fromDate: leaveData.fromDate,
      returnDate: moment(funcDate).format('YYYY-MM-DD'),
      reasonApplied: leaveData.reasonApplied,
      hospitalName: leaveData.hospitalName,
      hospitalAddress: leaveData.hospitalAddress,
      transType: 'A',
      departmentCode: employee.departmentCode,
      cmpId: employee.cmpId,
      employeeCode: employee.employeeCode,
      createdBy: user?.longName
    };
    UserService.postLeaveApplications(data)
      .then((response) => {
        setMessage(response);
        console.log(message);
      })
      .catch((e) => {
        console.log(e);
        setMessage(e);
      });
  };

  const scheduleLeave = () => {
    var data = {
      schedulingDate: moment(new Date().toLocaleString() + '').format('YYYY-MM-DD'),
      leaveCode: leaveData.leaveCode,
      appliedDays: leaveData.appliedDays,
      expectedStartDate: leaveData.fromDate,
      expectedReturnDate: moment(funcDate).format('YYYY-MM-DD'),
      reason: leaveData.reasonApplied,
      departmentCode: employee.departmentCode,
      cmpId: employee.cmpId,
      employeeCode: employee.employeeCode,
      createdBy: user?.longName
    };
    UserService.postLeaveSchedule(data)
      .then((response) => {
        setMessage(response);
        console.log(message);
      })
      .catch((e) => {
        console.log(e);
        setMessage(e);
      });
  };

  const calReturnDate = (e) => {
    // e.preventDefault();
    var data = {
      startDate: e,
      appliedDays: leaveData.appliedDays,
      leaveCode: leaveData.leaveCode,
      cmpId: employee.cmpId
    };
    UserService.getReturnDate(data)
      .then((response) => {
        setFuncDate(response.data);
        console.log(response.data);
      })
      .catch((e) => {
        console.log(e);
        setFuncDate(e);
      });
  };

  return (
    <React.Fragment>
      <Card className="user-profile user-card mb-4 p-0">
        <Card.Body className="py-0">
          <div className="user-about-block m-0">
            <div className='card border border-primary mx-5 mt-1'>
              <Row>
                <Col md={4} className="text-center mt-n5">
                  <div className="change-profile text-center">
                    <Dropdown className="w-auto d-inline-block">
                      <Dropdown.Toggle as="a" variant="link" id="dropdown-basic">
                        <div className="profile-dp">
                          <div className="position-relative d-inline-block">
                            <img className="img-radius img-fluid wid-100" src={avatar5} alt="User" />
                          </div>
                          <div className="overlay">
                            <span>change</span>
                          </div>
                        </div>
                        <div className="certificated-badge">
                          <i className="fas fa-certificate text-c-blue bg-icon" />
                          <i className="fas fa-check front-icon text-white" />
                        </div>
                      </Dropdown.Toggle>
                      <Dropdown.Menu>
                        <Dropdown.Item as={Link} to="#">
                          <i className="feather icon-upload-cloud mr-2" />
                          update Photo
                        </Dropdown.Item>
                        <Dropdown.Item as={Link} to="#">
                          <i className="feather icon-trash-2 mr-2" />
                          remove photo
                        </Dropdown.Item>
                      </Dropdown.Menu>
                    </Dropdown>
                  </div>
                  <h5 className="mb-1">
                    {employee.firstName} {employee.lastName}
                  </h5>
                  <p className="text-muted">Employee Role</p>
                </Col>
                <Col md={4} className="mt-md-4">
                  <Link to="#" className="mb-1 text-muted d-flex align-items-end text-h-primary">
                    <i className="feather icon-globe mr-2 f-18 px-2" />
                    www.theonlineapps.com
                  </Link>
                  <div className="clearfix" />
                  <a href="mailto:demo@domain.com" className="mb-1 text-muted d-flex align-items-end text-h-primary">
                    <i className="feather icon-mail mr-2 f-18 px-2" />
                    {employee.personalEmail}
                  </a>
                  <div className="clearfix" />
                  <Link to="#" className="mb-1 text-muted d-flex align-items-end text-h-primary">
                    <i className="feather icon-phone mr-2 f-18 px-2" />
                    {employee.personalPhone}
                  </Link>
                </Col>
                <Col md={4} className="mt-md-4">
                  <div className="text-start">
                    <OverlayTrigger overlay={<Tooltip>{'leave schedule'}</Tooltip>}>
                      <Button
                        variant={'outline-primary'}
                        className="text-capitalize"
                        size="sm"
                        style={{ width: '142px' }}
                        onClick={() => newSchedule()}
                      >
                        Leave schedule
                      </Button>
                    </OverlayTrigger>
                  </div>
                  <div className="mt-2 text-start">
                    <OverlayTrigger overlay={<Tooltip>{'apply for leave'}</Tooltip>}>
                      <Button variant={'outline-primary'} className="text-capitalize" size="sm" onClick={() => newLeave()}>
                        Leave Application
                      </Button>
                    </OverlayTrigger>
                  </div>
                </Col>
              </Row>
            </div>
            <Col md={12} className="mt-md-0">
              <ul className="nav nav-tabs profile-tabs nav-fill" id="myTab" role="tablist">
                <li className="nav-item">
                  <Link
                    to="#"
                    className={activeProfileTab === 'home' ? profileTabActiveClass : profileTabClass}
                    onClick={() => {
                      setActiveProfileTab('home');
                    }}
                    id="home-tab"
                  >
                    <i className="feather icon-home mr-2 px-2" />
                    Leave Summary
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    to="#"
                    className={activeProfileTab === 'pending' ? profileTabActiveClass : profileTabClass}
                    onClick={() => {
                      setActiveProfileTab('pending');
                    }}
                    id="profile-tab"
                  >
                    <i className="feather icon-file mr-2 px-2" />
                    Pending Applications
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    to="#"
                    className={activeProfileTab === 'approved' ? profileTabActiveClass : profileTabClass}
                    onClick={() => {
                      setActiveProfileTab('approved');
                    }}
                    id="contact-tab"
                  >
                    <i className="feather icon-file mr-2 px-2" />
                    Approved Applications
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    to="#"
                    className={activeProfileTab === 'rejected' ? profileTabActiveClass : profileTabClass}
                    onClick={() => {
                      setActiveProfileTab('rejected');
                    }}
                    id="gallery-tab"
                  >
                    <i className="feather icon-file mr-2 px-2" />
                    Rejected Applications
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    to="#"
                    className={activeProfileTab === 'schedule' ? profileTabActiveClass : profileTabClass}
                    onClick={() => {
                      setActiveProfileTab('schedule');
                    }}
                    id="schedule-tab"
                  >
                    <i className="feather icon-file mr-2 px-2" />
                    Scheduled Leave
                  </Link>
                </li>
              </ul>
            </Col>
          </div>
        </Card.Body>
      </Card>
      <Row>
        <Col md={12} className="order-md-2">
          <div className="tab-content">
            <div className={activeProfileTab === 'home' ? profilePanActiveClass : profilePanClass} id="home">
              <Card style={{ width: '60%' }}>
                <Card.Header className="bg-primary">
                  <span className="d-block m-t-5 text-light">employee leave summary</span>
                </Card.Header>
                <Card.Body>
                  <Table responsive striped bordered hover size="sm">
                    <thead>
                      <tr>
                        <th>Year</th>
                        <th>Balance</th>
                        <th>Accrued</th>
                        <th>Taken</th>
                        <th>Balance C/F</th>
                      </tr>
                    </thead>
                    <tbody>
                      {empaccruals.length
                        ? empaccruals.map((i) => (
                            <tr>
                              <th scope="row">{i.leaveYear}</th>
                              <td>{i.balanceBf}</td>
                              <td>{i.daysAccrued}</td>
                              <td>{i.daysTaken}</td>
                              <td>{i.balanceBf + i.daysAccrued - i.daysTaken}</td>
                            </tr>
                          ))
                        : null}
                    </tbody>
                  </Table>
                </Card.Body>
                <Card.Footer className="bg-primary"></Card.Footer>
              </Card>
            </div>
            <div className={activeProfileTab === 'schedule' ? profilePanActiveClass : profilePanClass} id="schedule">
              <Card style={{ width: '85%' }}>
                <Card.Header className="bg-primary">
                  <span className="d-block m-t-5 text-light">employee leave scheduled</span>
                </Card.Header>
                <Card.Body>
                  <Table responsive striped bordered hover size="sm">
                    <thead>
                      <tr>
                        <th>Entry Date</th>
                        <th>Leave Code</th>
                        <th>Leave Description</th>
                        <th>Days</th>
                        <th>Expected Start Date</th>
                        <th>Expected Return Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {empscheduled.length
                        ? empscheduled.map((i) => (
                            <tr>
                              <th scope="row">{moment(i.schedulingDate).format('DD-MM-YYYY')}</th>
                              <td>{i.leaveCode}</td>
                              <td>{i.reason}</td>
                              <td>{i.appliedDays}</td>
                              <td>{moment(i.expectedStartDate).format('DD-MM-YYYY')}</td>
                              <td>{moment(i.expectedReturnDate).format('DD-MM-YYYY')}</td>
                            </tr>
                          ))
                        : null}
                    </tbody>
                  </Table>
                </Card.Body>
                <Card.Footer className="bg-primary"></Card.Footer>
              </Card>
            </div>
            <div className={activeProfileTab === 'pending' ? profilePanActiveClass : profilePanClass} id="pending">
              <Card style={{ width: '80%' }}>
                <Card.Header className="bg-primary">
                  <span className="d-block m-t-5 text-light">employee pending leaves</span>
                </Card.Header>
                <Card.Body>
                  <Table responsive striped bordered hover size="sm">
                    <thead>
                      <tr>
                        <th>Date of Application</th>
                        <th>Record Type</th>
                        <th>Leave Type</th>
                        <th>Days Applied</th>
                        <th>From Date</th>
                        <th>Return Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {empapplied.length
                        ? empapplied.map((i) => (
                            <tr>
                              <th scope="row">{moment(i.applicationDate).format('DD-MM-YYYY')}</th>
                              <td>{i.transType}</td>
                              <td>{i.leaveCode}</td>
                              <td>{i.appliedDays}</td>
                              <td>{moment(i.fromDate).format('DD-MM-YYYY')}</td>
                              <td>{moment(i.returnDate).format('DD-MM-YYYY')}</td>
                            </tr>
                          ))
                        : null}
                    </tbody>
                  </Table>
                </Card.Body>
                <Card.Footer className="bg-primary"></Card.Footer>
              </Card>
            </div>
            <div className={activeProfileTab === 'approved' ? profilePanActiveClass : profilePanClass} id="approved">
              <Card style={{ width: '90%' }}>
                <Card.Header className="bg-primary">
                  <span className="d-block m-t-5 text-light">employee approved leaves</span>
                </Card.Header>
                <Card.Body>
                  <Table responsive striped bordered hover size="sm">
                    <thead>
                      <tr>
                        <th>Leave ID</th>
                        <th>Application Date</th>
                        <th>Leave Code</th>
                        <th>Leave Description</th>
                        <th>Days</th>
                        <th>From Date</th>
                        <th>Return Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {empapproved.length
                        ? empapproved.map((i) => (
                            <tr>
                              <th scope="row">{i.ltrId}</th>
                              <td>{moment(i.applicationDate).format('DD-MM-YYYY')}</td>
                              <td>{i.leaveCode}</td>
                              <td>{i.reasonApplied}</td>
                              <td>{i.appliedDays}</td>
                              <td>{moment(i.fromDate).format('DD-MM-YYYY')}</td>
                              <td>{moment(i.returnDate).format('DD-MM-YYYY')}</td>
                            </tr>
                          ))
                        : null}
                    </tbody>
                  </Table>
                </Card.Body>
                <Card.Footer className="bg-primary"></Card.Footer>
              </Card>
            </div>
            <div className={activeProfileTab === 'rejected' ? profilePanActiveClass : profilePanClass} id="rejected">
              <Card style={{ width: '80%' }}>
                <Card.Header className="bg-primary">
                  <span className="d-block m-t-5 text-light">employee rejected leaves</span>
                </Card.Header>
                <Card.Body>
                  <Table responsive striped bordered hover size="sm">
                    <thead>
                      <tr>
                        <th>Application Date</th>
                        <th>Leave Code</th>
                        <th>Leave Description</th>
                        <th>Days</th>
                        <th>From Date</th>
                        <th>Return Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {emprejected.length
                        ? emprejected.map((i) => (
                            <tr>
                              <th scope="row">{moment(i.applicationDate).format('DD-MM-YYYY')}</th>
                              <td>{i.leaveCode}</td>
                              <td>{i.reasonApplied}</td>
                              <td>{i.appliedDays}</td>
                              <td>{moment(i.fromDate).format('DD-MM-YYYY')}</td>
                              <td>{moment(i.returnDate).format('DD-MM-YYYY')}</td>
                            </tr>
                          ))
                        : null}
                    </tbody>
                  </Table>
                </Card.Body>
                <Card.Footer className="bg-primary"></Card.Footer>
              </Card>
            </div>
          </div>
        </Col>

        {/* schedule leave */}

        <Modal
          size="lg"
          show={open}
          backdrop="static"
          onHide={() => {
            setOpen(false);
            setLeaveData(initialState);
          }}
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">New Schedule</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <form onSubmit={scheduleLeave}>
              <Row>
                <Col md={6}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="applicationDate">
                      <small className="text-danger">* </small>Schedule Date
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      id="applicationDate"
                      name="applicationDate"
                      value={moment(new Date().toLocaleString() + '').format('MM/DD/YYYY')}
                      placeholder="123"
                      onChange={handleInputChange}
                      readOnly
                    />
                  </div>
                </Col>
                <Col md={6}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="contractType">
                      <small className="text-danger">* </small>Leave Type
                    </label>
                    <select className="form-control" id="leaveCode" name="leaveCode" onChange={handleInputChange} required>
                      <option value={''}>select</option>
                      {LeaveTypes.map((p, index) => (
                        <option key={index} value={p.leave_CODE}>
                          {p.leave_CODE} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; {p.leave_DESCRIPTION}
                        </option>
                      ))}
                    </select>
                  </div>
                </Col>
              </Row>
              <Row>
                <Col md={2}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="appliedDays">
                      <small className="text-danger">* </small>Applied Days
                    </label>
                    <input
                      type="Number"
                      className="form-control"
                      id="appliedDays"
                      name="appliedDays"
                      placeholder="123"
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </Col>
                <Col md={5}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="fromDate">
                      <small className="text-danger">* </small>From Date
                    </label>
                    <input
                      type="date"
                      className="form-control"
                      id="fromDate"
                      name="fromDate"
                      placeholder=""
                      onChange={(e) => {
                        handleInputChange(e);
                        setTimeout(function () {
                          calReturnDate(e.target.value);
                        }, 500);
                      }}
                      // onBlur={(e) => {
                      //   calReturnDate(e);
                      // }}
                      required
                    />
                  </div>
                </Col>
                <Col md={5}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="returnDate">
                      To Date
                    </label>
                    <input
                      type="date"
                      className="form-control"
                      id="returnDate"
                      name="returnDate"
                      placeholder=""
                      value={funcDate && moment(funcDate).format('YYYY-MM-DD')}
                    />
                  </div>
                </Col>
              </Row>
              <Row>
                <Col md={7}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="reasonApplied">
                      Narration
                    </label>
                    <textarea
                      className="form-control  "
                      id="reasonApplied"
                      name="reasonApplied"
                      rows="4"
                      placeholder="reason applied"
                      onChange={handleInputChange}
                    />
                  </div>
                </Col>
              </Row>
              <Row>
                <button type="submit" className="btn btn-primary btn-sm">
                  save
                </button>
              </Row>
            </form>
          </Modal.Body>
        </Modal>

        {/* create leave */}

        <Modal
          size="lg"
          show={isOpen}
          backdrop="static"
          onHide={() => {
            setIsOpen(false);
            setLeaveData(initialState);
          }}
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">New Leave</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <form onSubmit={createLeave}>
              <Row>
                <Col md={6}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="contractToDate">
                      <small className="text-danger">* </small>Application Date
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      id="applicationDate"
                      name="applicationDate"
                      value={moment(new Date().toLocaleString() + '').format('MM/DD/YYYY')}
                      placeholder="123"
                      onChange={handleInputChange}
                      readOnly
                    />
                  </div>
                </Col>
                <Col md={6}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="contractType">
                      <small className="text-danger">* </small>Leave Type
                    </label>
                    <select className="form-control" id="leaveCode" name="leaveCode" onChange={handleInputChange} required>
                      <option value={''}>select</option>
                      {LeaveTypes.map((p, index) => (
                        <option key={index} value={p.leave_CODE}>
                          {p.leave_CODE} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; {p.leave_DESCRIPTION}
                        </option>
                      ))}
                    </select>
                  </div>
                </Col>
              </Row>
              <Row>
                <Col md={6}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="wasScheduled">
                      Scheduled
                    </label>
                    <select className="form-control" id="wasScheduled" name="wasScheduled" onChange={handleInputChange}>
                      <option value="">Select</option>
                      <option value="Y">Y</option>
                      <option value="N">N</option>
                    </select>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="scheduledId">
                      Leave Scheduled ID
                    </label>
                    <select
                      className="form-control"
                      id="scheduledId"
                      name="scheduledId"
                      onChange={(e) => {
                        handleInputChange(e);
                        setScheduledFields(empscheduled.filter((m) => m.leaveCode === e.target.value));
                        // setTimeout(function () {
                        //   populateFields(e.target.value);
                        // }, 500);
                      }}
                    >
                      <option value={''}>select</option>
                      {leaveData.wasScheduled === 'Y' &&
                        empscheduled.map((p, index) => (
                          <option key={index} value={p.leaveCode}>
                            {p.leaveCode} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; {p.reason}
                          </option>
                        ))}
                    </select>
                  </div>
                </Col>
              </Row>
              <Row>
                <Col md={2}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="appliedDays">
                      <small className="text-danger">* </small>Applied Days
                    </label>
                    <input
                      type="Number"
                      className="form-control"
                      id="appliedDays"
                      name="appliedDays"
                      placeholder="123"
                      value={scheduledFields[0] && scheduledFields[0].appliedDays}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </Col>
                <Col md={5}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="fromDate">
                      <small className="text-danger">* </small>From Date
                    </label>
                    <input
                      type="date"
                      className="form-control"
                      id="fromDate"
                      name="fromDate"
                      placeholder=""
                      value={scheduledFields[0] && moment(scheduledFields[0].expectedStartDate).format('YYYY-MM-DD')}
                      onChange={(e) => {
                        handleInputChange(e);
                        setTimeout(function () {
                          calReturnDate(e.target.value);
                        }, 500);
                      }}
                      // onBlur={(e) => {
                      //   calReturnDate(e);
                      // }}
                      required
                    />
                  </div>
                </Col>
                <Col md={5}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="returnDate">
                      To Date
                    </label>
                    <input
                      type="date"
                      className="form-control"
                      id="returnDate"
                      name="returnDate"
                      placeholder=""
                      // value={funcDate && moment(funcDate).format('YYYY-MM-DD')}
                      value={
                        funcDate
                          ? moment(funcDate).format('YYYY-MM-DD')
                          : scheduledFields[0]
                          ? moment(scheduledFields[0].expectedReturnDate).format('YYYY-MM-DD')
                          : null
                      }
                    />
                  </div>
                </Col>
              </Row>
              <Row>
                <Col md={7}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="reasonApplied">
                      Narration
                    </label>
                    <textarea
                      className="form-control  "
                      id="reasonApplied"
                      name="reasonApplied"
                      rows="4"
                      placeholder="reason applied"
                      value={scheduledFields[0] && scheduledFields[0].reason}
                      onChange={handleInputChange}
                    />
                  </div>
                </Col>
                <Col md={5}>
                  {leaveData && leaveData.leaveCode === '00400' ? (
                    <>
                      <div className="form-group pb-2 fill">
                        <label className="lb-md" htmlFor="hospitalName">
                          Doctor/Hospital Name
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          id="hospitalName"
                          name="hospitalName"
                          placeholder="name"
                          onChange={handleInputChange}
                        />
                      </div>
                      <div className="form-group pb-2 fill">
                        <label className="lb-md" htmlFor="hospitalAddress">
                          Doctor/Hospital Address
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          id="hospitalAddress"
                          name="hospitalAddress"
                          placeholder="address"
                          onChange={handleInputChange}
                        />
                      </div>
                    </>
                  ) : null}
                </Col>
              </Row>
              <Row>
                <button type="submit" className="btn btn-primary btn-sm">
                  save
                </button>
              </Row>
            </form>
          </Modal.Body>
        </Modal>
      </Row>
    </React.Fragment>
  );
};

export default LeaveDashboard;
