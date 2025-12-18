import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Row, Col, Card, Button, Form, Modal } from 'react-bootstrap';
import DataTable from 'react-data-table-component';
import moment from 'moment';
import Swal from 'sweetalert2';

import '../../views/custom.scss';
import { estilos } from '../../components/Widgets/estilos';
import UserService from '../../services/user-service';
import useAuth from '../../hooks/useAuth';
import { API_URLU } from '../../config/constant';

const UserProfile = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const [activeProfileTab, setActiveProfileTab] = useState('home');

  const profileTabClass = 'nav-link text-reset';
  const profileTabActiveClass = 'nav-link text-reset active';

  const profilePanClass = 'tab-pane fade';
  const profilePanActiveClass = 'tab-pane fade show active';

  const [customer, setCustomer] = useState([]);
  const [customerData, setCustomerData] = useState([]);
  const [branch, setBranch] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [openHist, setOpenHist] = useState(false);
  const [branchName, setBranchName] = useState('');
  const [totalRows, setTotalRows] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [guarantor, setGuanrantor] = useState([]);
  const [newHps, setHps] = useState([]);
  const [pAttachments, setPersonalAttchments] = useState([]);
  const [cnUrl, setCnUrl] = useState('');
  const [customerHist, setCustomerHist] = useState([]);

  const searchCustomerCol = [
    {
      name: 'National Id#',
      selector: (row) => row.id_NUMBER,
      sortable: true,
      width: '10rem'
    },
    {
      name: 'Full Names',
      selector: (row) =>
        (row.first_NAME ? row.first_NAME : '') +
        ' ' +
        (row.middle_NAME ? row.middle_NAME : '') +
        ' ' +
        (row.last_NAME ? row.last_NAME : ''),
      sortable: true,
      width: '24rem'
    },
    {
      name: 'Action',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className="text-capitalize text-small"
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => {
              attachGuarantor(row);
              setIsOpen(false);
            }}
          >
            Select
          </Button>
        </div>
      ),
      sortable: true
    }
  ];

  const newHpCol = [
    {
      name: 'HP No#',
      selector: (row) => row.hpNumber,
      sortable: true,
      width: '8rem'
    },
    {
      name: 'Shop Number',
      selector: (row) => row.branchCode,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Name',
      selector: (row) => row.branchName,
      sortable: true,
      width: '8rem'
    },

    {
      name: 'customer Number',
      selector: (row) => row.custCode,
      sortable: true,
      width: '8rem'
    },
    {
      name: 'National Id',
      selector: (row) => row.custNationalId,
      sortable: true,
      width: '8rem'
    },
    {
      name: 'Created By',
      selector: (row) => row.createdBy,
      sortable: true,
      width: '10rem'
    },
    {
      name: 'Created Date',
      selector: (row) => (row.createdDate ? moment(row?.createdDate).format('DD-MM-YYYY') : ''),
      sortable: true,
      width: '8rem'
    },
    {
      name: 'Status',
      selector: (row) => (
        <div className={`${row.approvalStatus === 'A' ? 'text-success' : 'text-warning'}`}>
          {row.approvalStatus === 'A' ? 'APPROVED' : 'PENDING'}
        </div>
      ),
      sortable: true
    }
    // {
    //   name: 'Action',
    //   selector: (row) => (
    //     <div>
    //       <Button
    //         variant={'outline-primary'}
    //         className={`text-capitalize text-small mx-1`}
    //         size="sm"
    //         style={{ fontSize: '10px', backgroundColor: '#2dce89', color: 'white' }}
    //         onClick={() => {
    //           // window.open(API_URLU + `downloadReceipt/${selectedApprovedBatch?.attachedDocument}`, '__blank');
    //         }}
    //       >
    //         <i className="feather icon-check-circle mr-1" />
    //         View Details
    //       </Button>

    //     </div>

    //   ),
    //   width: '8rem'
    // },
  ];

  const pAttachmentCol = [
    {
      name: 'Doc Id#',
      selector: (row) => row.docId,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Customer Number',
      selector: (row) => row.custCode,
      sortable: true,
      width: '8rem'
    },
    {
      name: 'Doc Name',
      selector: (row) => row.description,
      sortable: true,
      width: '12rem'
    },
    // {
    //   name: 'Doc Url',
    //   selector: (row) => row.fileUrl,
    //   sortable: true,
    //   width: '12rem'
    // },
    {
      name: 'Uploaded By',
      selector: (row) => row.uploadedBy,
      sortable: true,
      width: '10rem'
    },
    {
      name: 'Upload Date',
      selector: (row) => (row.dateUploaded ? moment(row?.dateUploaded).format('DD-MM-YYYY') : ''),
      sortable: true,
      width: '8rem'
    },
    {
      name: 'Action',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: '#2dce89', color: 'white' }}
            onClick={(e) => {
              window.open(API_URLU + `download/${row?.fileName}`, '__blank');
            }}
          >
            <i className="feather icon-check-circle mr-1" />
            View Document
          </Button>
          <div></div>
        </div>
      )
    }
  ];

  const customerCol = [
    {
      name: 'Cust No#',
      selector: (row) => row.custCode,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Id No#',
      selector: (row) => row.idNumber,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Name',
      selector: (row) =>
        (row.firstName ? row.firstName : '') + ' ' + (row.middleName ? row.middleName : '') + ' ' + (row.lastName ? row.lastName : ''),
      sortable: true,
      width: '15rem'
    },
    {
      name: 'Phone',
      selector: (row) => row.mobileNo,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Email',
      selector: (row) => row.email,
      sortable: true,
      width: '10rem'
    },
    {
      name: 'DOB',
      selector: (row) => (row.dob ? moment(row.dob).format('DD-MM-YYYY') : ''),
      sortable: true,
      width: '5rem'
    },
    {
      name: 'PIN',
      selector: (row) => row.pinNumber,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Present Residence',
      selector: (row) => row.presentAddress,
      sortable: true,
      width: '10rem'
    },
    {
      name: 'Created Date',
      selector: (row) => (row.createdDate ? moment(row?.createdDate).format('DD-MM-YYYY') : ''),
      sortable: true
    },
    // {
    //   name: 'Status',
    //   selector: (row) => <div className="text-success">{row.active}</div>,
    //   sortable: true
    // },
    {
      name: 'Action',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.approvStatus === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: '#2dce89', color: 'white' }}
            onClick={() => {
              setCustomer(row);
              setOpenHist(true);
            }}
          >
            <i className="feather icon-check-circle mr-1" />
            View Details
          </Button>
          <div></div>
        </div>
      )
      // width: '10rem'
    }
  ];

  const customAlert = (v, w) => {
    Swal.fire({
      text: v,
      icon: w
    });
  };

  useEffect(() => {
    fetchCustomers(cmpId, currentPage, perPage);
    fetchCustomerDetails(cmpId, id);
    fetchUserBranches(cmpId, user?.id);
    fetchHps(cmpId, id);
    fetchSales(cmpId, id);
    fetchHpAllAttachments();
    fetchCustomerAttachments(id);
    fetchCustomerHist(cmpId, id, 'NEW');
  }, [cmpId, currentPage, id, perPage, user?.id]);

  const fetchCustomerDetails = (id1, id2) => {
    var data = { cmpId: id1, custCode: id2 };
    UserService.getCustomerById(data)
      .then((response) => {
        setCustomer(response.data[0]);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchUserBranches = (id, id2) => {
    UserService.getUserBranches(id, id2)
      .then((response) => {
        setBranch(response.data);
        console.log(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const handleInputChange = (event) => {
    event.preventDefault();
    const { name, value } = event.target;
    setCustomer({ ...customer, [name]: value });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    updateCustomer();
  };

  const updateCustomer = () => {
    setLoading(true);
    UserService.putCustomer(customer)
      .then((response) => {
        setCustomer(response);
        fetchCustomerHist(cmpId, id, 'NEW');
        customAlert('success', 'success');
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchCustomers = async (id, id1, id2) => {
    setLoading(true);
    var data = { id: id, offset: id1, pageSize: id2 };
    await UserService.getCustomerByCmpId(data)
      .then((response) => {
        setCustomerData(response.data);
        setTotalRows(response.data.length);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const fillCustomers = async (id) => {
    setLoading(true);
    var data = { id: cmpId, nationalId: id.toUpperCase(), offset: 1, pageSize: 10 };
    if (!id) {
      fetchCustomers(cmpId, 1, 10);
    }
    await UserService.getCustomerByCmpIdAndId(data)
      .then((response) => {
        setCustomerData(response.data);
        setTotalRows(response.data.length);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const handlePageChange = (page) => {
    var data = { id: cmpId, offset: page, pageSize: perPage };
    fetchCustomers(data);
    setCurrentPage(page);
  };

  const handlePerRowsChange = async (newPerPage, page) => {
    var data = { id: cmpId, offset: page, pageSize: newPerPage };
    fetchCustomers(data);
    setPerPage(newPerPage);
  };

  const attachGuarantor = (row) => {
    Array.prototype.push.apply(guarantor, [row]);
    setGuanrantor(guarantor);
  };

  const fetchHps = async (id1, id2) => {
    setLoading(true);
    var data = { cmpId: id1, custCode: id2 };
    await UserService.getHpAccByCustCode(data)
      .then((response) => {
        console.log(response.data);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const fetchSales = async (id1, id2) => {
    setLoading(true);
    const data = { cmpId: id1, custCode: id2 };
    await UserService.getActiveHPAccounts(data)
      .then((response) => {
        setHps(response.data);
        console.log(response.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const fetchHpAllAttachments = async () => {
    setLoading(true);
    await UserService.getHpAllAttachments()
      .then((response) => {
        console.log(response.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const fetchCustomerAttachments = async (custCode) => {
    setLoading(true);
    await UserService.getCustomerAttachments(custCode)
      .then((response) => {
        setPersonalAttchments(response.data);
        console.log(response.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const uploadAttachment = (e, s) => {
    UserService.uploadFile(e.target.files[0])
      .then((response) => {
        s(response.data);
        console.log(response.data);
      })
      .catch((e) => {
        console.log(e);
        customAlert('could not upload the document', 'warning');
      });
  };

  const saveUploads = async (e) => {
    e.preventDefault();
    setLoading(true);
    var data = {
      custCode: id,
      cmpId: cmpId,
      fileName: cnUrl.fileName,
      fileUrl: cnUrl.fileDownloadUri,
      description: customer?.fileType,
      uploadedBy: user?.username
    };
    await UserService.postCustomerAttachments(data)
      .then((response) => {
        fetchCustomerAttachments(id);
        setOpen(false);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const fetchCustomerHist = async (cmpId, custCode, oldNew) => {
    setLoading(true);
    var data = { cmpId: cmpId, custCode: custCode, oldNew: oldNew };
    await UserService.getCustomerHist(data)
      .then((response) => {
        setCustomerHist(response.data);
        console.log(response.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  return (
    <React.Fragment>
      <Card className="user-profile user-card mb-4 p-0">
        <Card.Body className="py-0">
          <div className="user-about-block m-0">
            <Row>
              <Col md={4} className="text-center mt-5">
                {/* <div className="change-profile text-center">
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
                </div> */}
                <h5 className="mb-1">
                  {customer?.firstName} {customer?.middleName} {customer?.lastName}
                </h5>
              </Col>
              <Col md={8} className="mt-md-2">
                <Row>
                  {/* <div className="fieldset-frame-g2">
                    <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                      RUNNING HP'S
                    </div>
                    <DataTable
                      columns={customerCol}
                      data={''}
                      progressPending={loading}
                      dense
                      fixedHeader
                      pagination
                      striped
                      bordered
                      highlightOnHover
                      size="sm"
                      // paginationPerPage={5}
                      // paginationRowsPerPageOptions={[5, 10, 15]}
                      customStyles={estilos}
                    ></DataTable>
                  </div> */}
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
                      Home
                    </Link>
                  </li>
                  <li className="nav-item">
                    {/* <Link
                      to="#"
                      className={activeProfileTab === 'employer' ? profileTabActiveClass : profileTabClass}
                      onClick={() => {
                        setActiveProfileTab('employer');
                      }}
                      id="employer-tab"
                    >
                      <i className="feather icon-user mr-2 px-2" />
                      Employer
                    </Link> */}
                  </li>
                  <li className="nav-item">
                    <Link
                      to="#"
                      className={activeProfileTab === 'attachment' ? profileTabActiveClass : profileTabClass}
                      onClick={() => {
                        setActiveProfileTab('attachment');
                      }}
                      id="attachment-tab"
                    >
                      <i className="feather icon-file mr-2 px-2" />
                      Attachments
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      to="#"
                      className={activeProfileTab === 'hpaccount' ? profileTabActiveClass : profileTabClass}
                      onClick={() => {
                        setActiveProfileTab('hpaccount');
                      }}
                      id="hpaccount-tab"
                    >
                      <i className="feather icon-user mr-2 px-2" />
                      HP Accounts
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      to="#"
                      className={activeProfileTab === 'historical' ? profileTabActiveClass : profileTabClass}
                      onClick={() => {
                        setActiveProfileTab('historical');
                      }}
                      id="historical-tab"
                    >
                      <i className="feather icon-user mr-2 px-2" />
                      Historical Data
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
                {/* <Card.Header>
                  <p className="mb-0 text-muted">update customer</p>
                </Card.Header> */}
                <Card.Body className="pagelblue">
                  <Row>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">
                          <small className="text-danger">* </small>National Id Number
                        </label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="idNumber"
                          name="idNumber"
                          placeholder="id number"
                          value={customer?.idNumber}
                          onChange={handleInputChange}
                          required
                        />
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
                          value={customer?.firstName}
                          onChange={handleInputChange}
                          required
                        />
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
                          value={customer?.middleName}
                          onChange={handleInputChange}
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
                          value={customer?.lastName}
                          onChange={handleInputChange}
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
                          value={customer?.dob}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Gender</label>
                        <Form.Select className="form-ins-input-s" name="gender" onChange={handleInputChange}>
                          <option value={customer?.gender}>{customer?.gender}</option>
                          <option value="M">Male</option>
                          <option value="F">Female</option>
                        </Form.Select>
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Pin Number</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="pinNumber"
                          name="pinNumber"
                          placeholder="pin number"
                          value={customer?.pinNumber}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Employer's Number</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="employerNumber"
                          name="employerNumber"
                          placeholder="number"
                          value={customer?.employerNumber}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                  </Row>
                  <Row>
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
                          value={customer?.email}
                          onChange={handleInputChange}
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
                          id="mobileNo"
                          name="mobileNo"
                          placeholder="mobile number"
                          value={customer?.mobileNo}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Second Mobile Number</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="mobileNo2"
                          name="mobileNo2"
                          placeholder="mobile number"
                          value={customer?.mobileNo2}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>

                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Alternative Contact</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="alternativeNumber"
                          name="alternativeNumber"
                          placeholder="telephone number"
                          value={customer?.alternativeNumber}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                  </Row>
                  <Row>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Spouse Name</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="spouseName"
                          name="spouseName"
                          placeholder="spouse name"
                          value={customer?.spouseName}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Spouse Contact</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="spousePhone"
                          name="spousePhone"
                          placeholder="spouse contact"
                          value={customer?.spousePhone}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Father's Name In Full</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="fatherName"
                          name="fatherName"
                          placeholder="name of father"
                          value={customer?.fatherName}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Father's Contact</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="fatherNumber"
                          name="fatherNumber"
                          placeholder="mobile number"
                          value={customer?.fatherNumber}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                  </Row>
                  <Row>
                    <hr className="my-2" />
                  </Row>
                  <Row>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Employer Name</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="employerCode"
                          name="employerCode"
                          placeholder="employer name"
                          value={customer?.employerCode}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Occupation</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="occupDescription"
                          name="occupDescription"
                          placeholder="occupation"
                          value={customer?.occupDescription}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Work Station</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="work"
                          name="work"
                          placeholder="work"
                          value={customer?.work}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">
                          <small className="text-danger">* </small>Town
                        </label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="town"
                          name="town"
                          placeholder="town"
                          value={customer?.town}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                  </Row>
                  <Row>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Department</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="workDepartment"
                          name="workDepartment"
                          placeholder="department"
                          value={customer?.workDepartment}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">P.O Box</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="workAddress"
                          name="workAddress"
                          placeholder="work address"
                          value={customer?.workAddress}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Phone Number</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="workphone"
                          name="workphone"
                          placeholder="work contact"
                          value={customer?.workphone}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">
                          <small className="text-danger">* </small>Extension
                        </label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="workExt"
                          name="workExt"
                          placeholder="work extension"
                          value={customer?.workExt}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                  </Row>
                  <Row>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Department Superior</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="workSuperior"
                          name="workSuperior"
                          placeholder="superior"
                          value={customer?.workSuperior}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">How Long ?</label>
                        <Row>
                          <Col>
                            <input
                              type="text"
                              className="form-control form-ins-input-s"
                              id="workYrs"
                              name="workYrs"
                              placeholder="years"
                              value={customer?.workYrs}
                              onChange={handleInputChange}
                            />
                          </Col>
                          <Col>
                            <input
                              type="text"
                              className="form-control form-ins-input-s"
                              id="workMonths"
                              name="workMonths"
                              placeholder="months"
                              value={customer?.workMonths}
                              onChange={handleInputChange}
                            />
                          </Col>
                        </Row>
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Designation</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="workdesignation"
                          name="workdesignation"
                          placeholder="work designation"
                          value={customer?.workdesignation}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                  </Row>
                  <Row>
                    <hr className="my-2" />
                  </Row>
                  <Row>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Postal Address</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="postalAddress"
                          name="postalAddress"
                          placeholder="address"
                          value={customer?.postalAddress}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Postal Code</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="postalCode"
                          name="postalCode"
                          placeholder="code"
                          value={customer?.postalCode}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">
                          <small className="text-danger">* </small>Country
                        </label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="country"
                          name="country"
                          placeholder="country"
                          value={customer?.country}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">
                          <small className="text-danger">* </small>County
                        </label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="countyCode"
                          name="countyCode"
                          placeholder="county"
                          value={customer?.countyCode}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                  </Row>
                  <Row>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">
                          <small className="text-danger">* </small>Sub County
                        </label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="subCounty"
                          name="subCounty"
                          placeholder="sub county"
                          value={customer?.subCounty}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">
                          <small className="text-danger">* </small>Location/Ward
                        </label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="location"
                          name="location"
                          placeholder="location"
                          value={customer?.location}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Sub Location</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="subLocation"
                          name="subLocation"
                          placeholder="sub location"
                          value={customer?.subLocation}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                  </Row>
                  <Row>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Village</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="villageCode"
                          name="villageCode"
                          placeholder="village"
                          value={customer?.villageCode}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">
                          <small className="text-danger">* </small>Chief Name
                        </label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="chiefName"
                          name="chiefName"
                          placeholder="name"
                          value={customer?.chiefName}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">
                          <small className="text-danger">* </small>Sub Chief Name
                        </label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="subChiefName"
                          name="subChiefName"
                          placeholder="name"
                          value={customer?.subChiefName}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Nearest Church</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="nearestChurch"
                          name="nearestChurch"
                          placeholder="church"
                          value={customer?.nearestChurch}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                  </Row>
                  <Row>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Nearest School</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="nearestSchool"
                          name="nearestSchool"
                          placeholder="school"
                          value={customer?.nearestSchool}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Nearest Shopping Center</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="nearestShopping"
                          name="nearestShopping"
                          placeholder="shopping center"
                          value={customer?.nearestShopping}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Nearest Bus/Matatu Stage</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="nearestBusStation"
                          name="nearestBusStation"
                          placeholder="stage"
                          value={customer?.nearestBusStation}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Present Residence</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="presentAddress"
                          name="presentAddress"
                          placeholder="current address"
                          value={customer?.presentAddress}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                  </Row>
                  <Row>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Block/Plot Number</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="blockNo"
                          name="blockNo"
                          placeholder="block"
                          value={customer?.blockNo}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">House Number</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="houseNo"
                          name="houseNo"
                          placeholder="house number"
                          value={customer?.houseNo}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md-blue">Landlord</label>
                        <input
                          type="text"
                          className="form-control form-ins-input-s"
                          id="landlordName"
                          name="landlordName"
                          placeholder="landlord"
                          value={customer?.landlordName}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col md={3}>
                      <div className="form-group pb-2 fill">
                        <label className="lb-md" htmlFor="applicationDate">
                          How did you hear about us?
                        </label>
                        <Form.Select className="form-ins-input-s" name="hearus" onChange={handleInputChange} required>
                          <option value={customer?.hearus}>{customer?.hearus}</option>
                          <option value={'Social Media'}>Social Media</option>
                          <option value={'Online ads'}>Online ads</option>
                          <option value={'Blogs'}>Blogs or articles</option>
                          <option value={'TV or radio'}>TV or radio advertisements</option>
                          <option value={'Referral by friend'}>Referral by friend</option>
                          <option value={'Previously a customer'}>Previously a customer</option>
                        </Form.Select>
                      </div>
                    </Col>
                  </Row>
                  <Row>
                    <hr className="my-2" />
                  </Row>
                  <Row>
                    <Col sm={6}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md" htmlFor="contactPerson">
                          General Remarks
                        </label>
                        <textarea
                          className="form-control  "
                          id="remarks"
                          name="remarks"
                          rows="4"
                          placeholder="remarks"
                          value={customer?.remarks}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                  </Row>
                </Card.Body>
                <Card.Footer>
                  <Button
                    className="float-end"
                    variant="primary"
                    onClick={(event) => {
                      handleSubmit(event);
                    }}
                  >
                    Update
                  </Button>
                </Card.Footer>
              </Card>
            </div>

            <div className={activeProfileTab === 'attachment' ? profilePanActiveClass : profilePanClass} id="attachment">
              <div className="fieldset-frame-g2">
                <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                  Documents Uploads
                </div>
                <DataTable
                  columns={pAttachmentCol}
                  data={pAttachments}
                  progressPending={loading}
                  dense
                  fixedHeader
                  pagination
                  striped
                  bordered
                  highlightOnHover
                  size="sm"
                  paginationPerPage={5}
                  paginationRowsPerPageOptions={[5, 10, 15]}
                  subHeader
                  subHeaderComponent={
                    <Button variant="success" className="btn-sm b has-ripple mt-1" onClick={() => setOpen(true)}>
                      <i className="feather icon-plus" /> New Document
                    </Button>
                  }
                  customStyles={estilos}
                ></DataTable>
              </div>
            </div>

            <div className={activeProfileTab === 'hpaccount' ? profilePanActiveClass : profilePanClass} id="hpaccount">
              <div className="fieldset-frame-g2">
                <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                  HP ACCOUNTS
                </div>
                <DataTable
                  columns={newHpCol}
                  data={newHps}
                  progressPending={loading}
                  dense
                  fixedHeader
                  pagination
                  striped
                  bordered
                  highlightOnHover
                  size="sm"
                  // paginationPerPage={5}
                  // paginationRowsPerPageOptions={[5, 10, 15]}
                  // subHeader
                  // subHeaderComponent={
                  //   <Button variant="success" className="btn-sm b has-ripple mt-1" onClick={() => setOpen(true)}>
                  //     <i className="feather icon-plus" /> New Account
                  //   </Button>
                  // }
                  customStyles={estilos}
                ></DataTable>
              </div>
            </div>

            <div className={activeProfileTab === 'historical' ? profilePanActiveClass : profilePanClass} id="historical">
              <div className="fieldset-frame-g2">
                <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                  Historical Data
                </div>
                <DataTable
                  columns={customerCol}
                  data={customerHist}
                  progressPending={loading}
                  dense
                  fixedHeader
                  pagination
                  striped
                  bordered
                  highlightOnHover
                  size="sm"
                  // paginationPerPage={5}
                  // paginationRowsPerPageOptions={[5, 10, 15]}
                  // subHeader
                  // subHeaderComponent={
                  //   <Button variant="success" className="btn-sm b has-ripple mt-1" onClick={() => setOpen(true)}>
                  //     <i className="feather icon-plus" /> New Account
                  //   </Button>
                  // }
                  customStyles={estilos}
                ></DataTable>
              </div>
            </div>
          </div>
        </Col>
      </Row>

      <Modal
        size="md"
        show={open}
        backdrop="static"
        onHide={() => {
          setOpen(false);
          setGuanrantor([]);
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Upload Document</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <form onSubmit={(e) => saveUploads(e)}>
            <Row className="form-group pb-2 fill">
              <label className="lb-md">
                <small className="text-danger">* </small>Shop
              </label>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <Form.Select
                    className="form-ins-input-s"
                    id="branchCode"
                    name="branchCode"
                    required
                    onChange={(e) => {
                      handleInputChange(e);
                      setBranchName(branch.filter((b) => b.branch_CODE === e.target.value)[0]?.branch_NAME);
                    }}
                  >
                    <option value={branch[0]?.branch_CODE}>
                      {branch[0]?.branch_CODE}
                      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                      {branch[0]?.branch_NAME}
                    </option>
                    {branch.map((s) => (
                      <option value={s.branch_CODE}>
                        {s.branch_CODE}
                        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                        {s.branch_NAME}
                      </option>
                    ))}
                  </Form.Select>
                </div>
              </Col>
              <Col md={9}>
                <input
                  className="form-ins-input-s"
                  id="branchNAME"
                  name="branchNAME"
                  value={branchName ? branchName : branch[0]?.branch_NAME}
                  readOnly
                />
              </Col>
            </Row>

            <Row className="form-group pb-2 fill">
              <label className="lb-md">
                <small className="text-danger">* </small>Customer
              </label>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <input className="form-ins-input-s" id="custCode" name="custCode" value={customer?.custCode} readOnly />
                </div>
              </Col>
              <Col md={9}>
                <input
                  className="form-ins-input-s"
                  id="firstName"
                  name="firstName"
                  value={`${customer?.firstName ? customer?.firstName : ''}  ${customer?.middleName ? customer?.middleName : ''}  ${
                    customer?.lastName ? customer?.lastName : ''
                  }`}
                  readOnly
                />
              </Col>
            </Row>
            <Row>
              <Col>
                <div className="form-group pb-2 fill">
                  <Form.Select
                    className="form-ins-input-s"
                    id="fileType"
                    name="fileType"
                    required
                    onChange={(e) => {
                      handleInputChange(e);
                    }}
                  >
                    <option value={''}>{'Select file type'}</option>
                    <option value={'NATIONAL ID NUMBER'}>NATIONAL ID NUMBER</option>
                    <option value={'KRA PIN NUMBER'}>KRA PIN NUMBER</option>
                  </Form.Select>
                </div>
              </Col>
            </Row>
            <Row>
              <Col>
                <div className="form-group fill pb-2">
                  <label className="lb-md">Attach Documents here...</label>
                  <input
                    type="file"
                    className="form-ins-input-s"
                    id="consignmentNoteUrl"
                    name="consignmentNoteUrl"
                    onChange={(e) => uploadAttachment(e, setCnUrl)}
                  />
                </div>
              </Col>
            </Row>
            <hr className="my-2" />
            <Row className="mb-2"></Row>
            <Row>
              <Col md={4}></Col>
              <Col md={4}>
                <Button type="submit" className="ins-btn-main-blue-lt" disabled={loading}>
                  {loading ? 'uploading...' : 'Upload'}
                </Button>
              </Col>
              <Col md={3}></Col>
            </Row>
          </form>
        </Modal.Body>
      </Modal>

      {/* select customer */}
      <Modal
        size="lg"
        show={isOpen}
        onHide={() => {
          setIsOpen(false);
        }}
        backdrop="static"
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Select Guarantor</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <div className="fieldset-frame-g2">
            <DataTable
              columns={searchCustomerCol}
              data={customerData}
              progressPending={loading}
              dense
              fixedHeader
              pagination
              paginationServer
              paginationTotalRows={totalRows}
              paginationDefaultPage={currentPage}
              paginationPerPage={perPage}
              onChangeRowsPerPage={handlePerRowsChange}
              onChangePage={handlePageChange}
              striped
              bordered
              highlightOnHover
              size="sm"
              subHeader
              subHeaderComponent={
                <Row>
                  <Col>
                    <input
                      type="search"
                      className="form-control form-control-sm mt-1"
                      placeholder="Search..."
                      onChange={(e) => fillCustomers(e.target.value)}
                    />
                  </Col>
                </Row>
              }
              customStyles={estilos}
            ></DataTable>
          </div>
        </Modal.Body>
      </Modal>

      {/* --------------Customer Hist modal------------------- */}
      <Modal
        size="xl"
        show={openHist}
        onHide={() => {
          setOpenHist(false);
        }}
        backdrop="static"
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">New Customer</Modal.Title>
        </Modal.Header>
        <form>
          <Modal.Body className="pagelblue">
            <Row>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">
                    <small className="text-danger">* </small>National Id Number
                  </label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="idNumber"
                    name="idNumber"
                    placeholder="id number"
                    value={customer?.idNumber}
                    onChange={handleInputChange}
                    required
                  />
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
                    value={customer?.firstName}
                    onChange={handleInputChange}
                    required
                  />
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
                    value={customer?.middleName}
                    onChange={handleInputChange}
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
                    value={customer?.lastName}
                    onChange={handleInputChange}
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
                    value={customer?.dob}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Gender</label>
                  <Form.Select className="form-ins-input-s" name="gender" onChange={handleInputChange}>
                    <option value={customer?.gender}>{customer?.gender}</option>
                    <option value="M">Male</option>
                    <option value="F">Female</option>
                  </Form.Select>
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Pin Number</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="pinNumber"
                    name="pinNumber"
                    placeholder="pin number"
                    value={customer?.pinNumber}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Employer's Number</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="employerNumber"
                    name="employerNumber"
                    placeholder="number"
                    value={customer?.employerNumber}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>
            <Row>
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
                    value={customer?.email}
                    onChange={handleInputChange}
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
                    id="mobileNo"
                    name="mobileNo"
                    placeholder="mobile number"
                    value={customer?.mobileNo}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Second Mobile Number</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="mobileNo2"
                    name="mobileNo2"
                    placeholder="mobile number"
                    value={customer?.mobileNo2}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>

              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Alternative Contact</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="alternativeNumber"
                    name="alternativeNumber"
                    placeholder="telephone number"
                    value={customer?.alternativeNumber}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Spouse Name</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="spouseName"
                    name="spouseName"
                    placeholder="spouse name"
                    value={customer?.spouseName}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Spouse Contact</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="spousePhone"
                    name="spousePhone"
                    placeholder="spouse contact"
                    value={customer?.spousePhone}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Father's Name In Full</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="fatherName"
                    name="fatherName"
                    placeholder="name of father"
                    value={customer?.fatherName}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Father's Contact</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="fatherNumber"
                    name="fatherNumber"
                    placeholder="mobile number"
                    value={customer?.fatherNumber}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <hr className="my-2" />
            </Row>
            <Row>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Employer Name</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="employerCode"
                    name="employerCode"
                    placeholder="employer name"
                    value={customer?.employerCode}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Occupation</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="occupDescription"
                    name="occupDescription"
                    placeholder="occupation"
                    value={customer?.occupDescription}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Work Station</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="work"
                    name="work"
                    placeholder="work"
                    value={customer?.work}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">
                    <small className="text-danger">* </small>Town
                  </label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="town"
                    name="town"
                    placeholder="town"
                    value={customer?.town}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Department</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="workDepartment"
                    name="workDepartment"
                    placeholder="department"
                    value={customer?.workDepartment}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">P.O Box</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="workAddress"
                    name="workAddress"
                    placeholder="work address"
                    value={customer?.workAddress}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Phone Number</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="workphone"
                    name="workphone"
                    placeholder="work contact"
                    value={customer?.workphone}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">
                    <small className="text-danger">* </small>Extension
                  </label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="workExt"
                    name="workExt"
                    placeholder="work extension"
                    value={customer?.workExt}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Department Superior</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="workSuperior"
                    name="workSuperior"
                    placeholder="superior"
                    value={customer?.workSuperior}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">How Long ?</label>
                  <Row>
                    <Col>
                      <input
                        type="text"
                        className="form-control form-ins-input-s"
                        id="workYrs"
                        name="workYrs"
                        placeholder="years"
                        value={customer?.workYrs}
                        onChange={handleInputChange}
                      />
                    </Col>
                    <Col>
                      <input
                        type="text"
                        className="form-control form-ins-input-s"
                        id="workMonths"
                        name="workMonths"
                        placeholder="months"
                        value={customer?.workMonths}
                        onChange={handleInputChange}
                      />
                    </Col>
                  </Row>
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Designation</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="workdesignation"
                    name="workdesignation"
                    placeholder="work designation"
                    value={customer?.workdesignation}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <hr className="my-2" />
            </Row>
            <Row>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Postal Address</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="postalAddress"
                    name="postalAddress"
                    placeholder="address"
                    value={customer?.postalAddress}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Postal Code</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="postalCode"
                    name="postalCode"
                    placeholder="code"
                    value={customer?.postalCode}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">
                    <small className="text-danger">* </small>Country
                  </label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="country"
                    name="country"
                    placeholder="country"
                    value={customer?.country}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">
                    <small className="text-danger">* </small>County
                  </label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="countyCode"
                    name="countyCode"
                    placeholder="county"
                    value={customer?.countyCode}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">
                    <small className="text-danger">* </small>Sub County
                  </label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="subCounty"
                    name="subCounty"
                    placeholder="sub county"
                    value={customer?.subCounty}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">
                    <small className="text-danger">* </small>Location/Ward
                  </label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="location"
                    name="location"
                    placeholder="location"
                    value={customer?.location}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Sub Location</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="subLocation"
                    name="subLocation"
                    placeholder="sub location"
                    value={customer?.subLocation}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Village</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="villageCode"
                    name="villageCode"
                    placeholder="village"
                    value={customer?.villageCode}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">
                    <small className="text-danger">* </small>Chief Name
                  </label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="chiefName"
                    name="chiefName"
                    placeholder="name"
                    value={customer?.chiefName}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">
                    <small className="text-danger">* </small>Sub Chief Name
                  </label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="subChiefName"
                    name="subChiefName"
                    placeholder="name"
                    value={customer?.subChiefName}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Nearest Church</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="nearestChurch"
                    name="nearestChurch"
                    placeholder="church"
                    value={customer?.nearestChurch}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Nearest School</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="nearestSchool"
                    name="nearestSchool"
                    placeholder="school"
                    value={customer?.nearestSchool}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Nearest Shopping Center</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="nearestShopping"
                    name="nearestShopping"
                    placeholder="shopping center"
                    value={customer?.nearestShopping}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Nearest Bus/Matatu Stage</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="nearestBusStation"
                    name="nearestBusStation"
                    placeholder="stage"
                    value={customer?.nearestBusStation}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Present Residence</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="presentAddress"
                    name="presentAddress"
                    placeholder="current address"
                    value={customer?.presentAddress}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Block/Plot Number</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="blockNo"
                    name="blockNo"
                    placeholder="block"
                    value={customer?.blockNo}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">House Number</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="houseNo"
                    name="houseNo"
                    placeholder="house number"
                    value={customer?.houseNo}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Landlord</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="landlordName"
                    name="landlordName"
                    placeholder="landlord"
                    value={customer?.landlordName}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    How did you hear about us?
                  </label>
                  <Form.Select className="form-ins-input-s" name="hearus" onChange={handleInputChange} required>
                    <option value={customer?.hearus}>{customer?.hearus}</option>
                    <option value={'Social Media'}>Social Media</option>
                    <option value={'Online ads'}>Online ads</option>
                    <option value={'Blogs'}>Blogs or articles</option>
                    <option value={'TV or radio'}>TV or radio advertisements</option>
                    <option value={'Referral by friend'}>Referral by friend</option>
                    <option value={'Previously a customer'}>Previously a customer</option>
                  </Form.Select>
                </div>
              </Col>
            </Row>
            <Row>
              <hr className="my-2" />
            </Row>
            <Row>
              <Col sm={6}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="contactPerson">
                    General Remarks
                  </label>
                  <textarea
                    className="form-control  "
                    id="remarks"
                    name="remarks"
                    rows="4"
                    placeholder="remarks"
                    value={customer?.remarks}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>
          </Modal.Body>
        </form>
      </Modal>
    </React.Fragment>
  );
};

export default UserProfile;
