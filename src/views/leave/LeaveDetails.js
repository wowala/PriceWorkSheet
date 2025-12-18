import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Row, Col, Card, Dropdown, Table } from 'react-bootstrap';
import moment from 'moment';
import avatar5 from '../../assets/images/user/avatar-5.jpg';
import UserService from '../../services/user-service';

const LeaveDetails = () => {
  const { id } = useParams();
  const [activeProfileTab, setActiveProfileTab] = useState('home');
  //   const [isPersonalEdit, setIsPersonalEdit] = useState(false);

  const profileTabClass = 'nav-link text-reset';
  const profileTabActiveClass = 'nav-link text-reset active';

  const profilePanClass = 'tab-pane fade';
  const profilePanActiveClass = 'tab-pane fade show active';

  const [employee, setEmployee] = useState([]);
  const [scheduled, setScheduled] = useState([]);

  useEffect(() => {
    UserService.getEmployeeById(id)
      .then((response) => {
        setEmployee(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
    getScheduled();
  }, [id]);

  const getScheduled = () => {
    UserService.getScheduledLeaves()
      .then((response) => {
        setScheduled(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };
  const empscheduled = scheduled.filter((m) => m.employeeCode === employee.employeeCode);

  return (
    <React.Fragment>
      <Card className="user-profile user-card mb-4 p-0">
        <Card.Body className="py-0">
          <div className="user-about-block m-0">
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
                <p className="mb-2 text-muted">Employee Role</p>
              </Col>
              <Col md={8} className="mt-md-4">
                <Row>
                  <Col>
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
                  <Col>
                    <div className="media">
                      <i className="feather icon-map-pin mr-2 mt-1 f-18" />
                      <div className="media-body text-left">
                        <p className="mb-0 text-muted">{employee.townResideRoad}</p>
                        <p className="mb-0 text-muted">{employee.townResideEstate},</p>
                        <p className="mb-0 text-muted">{employee.townResidence}</p>
                      </div>
                    </div>
                  </Col>
                </Row>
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
                      Scheduled Leave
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
                      <i className="feather icon-user mr-2 px-2" />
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
                      <i className="feather icon-user mr-2 px-2" />
                      Rejected Applications
                    </Link>
                  </li>
                </ul>
              </Col>
            </Row>
          </div>
        </Card.Body>
      </Card>
      <Row>
        <Col md={12} className="order-md-2">
          <div className="tab-content">
            <div className={activeProfileTab === 'home' ? profilePanActiveClass : profilePanClass} id="home">
            <Card>
        <Card.Header>
          <span className="d-block m-t-5">
            employee <code>leave</code> scheduled 
          </span>
        </Card.Header>
        <Card.Body>
          <Table responsive hover>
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
            {empscheduled.length ? (
                empscheduled.map((i) => (
              <tr>
                <th scope="row">{moment(i.schedulingDate).format('DD-MM-YYYY')}</th>
                <td>{i.leaveCode}</td>
                <td>{i.reason}</td>
                <td>{i.appliedDays}</td>
                <td>{moment(i.expectedStartDate).format('DD-MM-YYYY')}</td>
                <td>{moment(i.expectedReturnDate).format('DD-MM-YYYY')}</td>

              </tr>
              ))
               ) : null}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
            </div>
            <div className={activeProfileTab === 'pending' ? profilePanActiveClass : profilePanClass} id="pending">
              Pending leaves
            </div>
            <div className={activeProfileTab === 'approved' ? profilePanActiveClass : profilePanClass} id="approved">
              Approved leaves
            </div>
            <div className={activeProfileTab === 'rejected' ? profilePanActiveClass : profilePanClass} id="rejected">
              Rejected leaves
            </div>
          </div>
        </Col>
      </Row>
    </React.Fragment>
  );
};

export default LeaveDetails;
