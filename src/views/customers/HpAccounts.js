import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Row, Col, Card, Button, Table, Form, Modal } from 'react-bootstrap';
import * as XLSX from 'xlsx';
import DataTable from 'react-data-table-component';
import moment from 'moment';
import Swal from 'sweetalert2';
import axios from 'axios';
import filesaver from 'file-saver';

import '../../views/custom.scss';
import { estilos } from '../../components/Widgets/estilos';
import UserService from '../../services/user-service';
import useAuth from '../../hooks/useAuth';
import { API_URLU } from '../../config/constant';
import HpSale from '../sales/HpSale';
import HPAllSales from '../sales/HPAllSales';

const HpAccounts = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const [activeProfileTab, setActiveProfileTab] = useState('home');
  const [activeProfileTab2, setActiveProfileTab2] = useState('identity');
  const [isPersonalEdit, setIsPersonalEdit] = useState(false);

  const profileTabClass = 'nav-link text-reset';
  const profileTabActiveClass = 'nav-link text-reset active';

  const profilePanClass = 'tab-pane fade';
  const profilePanActiveClass = 'tab-pane fade show active';

  const [customer, setCustomer] = useState([]);
  const [customerData, setCustomerData] = useState([]);
  const [branch, setBranch] = useState([]);
  const [loading, setLoading] = useState(false);
  const [excelData, setExcelData] = useState(null);
  const [excelFile, setExcelFile] = useState(null);
  const [excelFileError, setExcelFileError] = useState(null);
  const [open, setOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [openx, setOpenx] = useState(false);
  const [branchName, setBranchName] = useState('');
  const [totalRows, setTotalRows] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [guarantor, setGuanrantor] = useState([]);
  const [newHps, setHps] = useState([]);
  const [currHpDetails, setCurrHpDetails] = useState({});
  const [currCustmer, setCurrCustomer] = useState([]);
  const [allAttchments, setAllAttchments] = useState();

  const customerCol = [
    {
      name: 'Cust No#',
      selector: (row) => row.cust_CODE,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Id No#',
      selector: (row) => row.id_NUMBER,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Name',
      selector: (row) =>
        (row.first_NAME ? row.first_NAME : '') +
        ' ' +
        (row.middle_NAME ? row.middle_NAME : '') +
        ' ' +
        (row.last_NAME ? row.last_NAME : ''),
      sortable: true,
      width: '15rem'
    },
    {
      name: 'Phone',
      selector: (row) => row.mobile_NO,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Email',
      selector: (row) => row.email,
      sortable: true,
      width: '12rem'
    },
    {
      name: 'DOB',
      selector: (row) => (row.dob ? moment(row.dob).format('DD-MM-YYYY') : ''),
      sortable: true,
      width: '5rem'
    },
    {
      name: 'PIN',
      selector: (row) => row.pin_NUMBER,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Present Residence',
      selector: (row) => row.present_ADDRESS,
      sortable: true,
      width: '10rem'
    },
    {
      name: 'Created Date',
      selector: (row) => (row.created_DATE ? moment(row?.created_DATE).format('DD-MM-YYYY') : ''),
      sortable: true
    },
    {
      name: 'Status',
      selector: (row) => <div className="text-success">{row.active}</div>,
      sortable: true
    },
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
              // navigate(`/customers/customer/${row.cust_CODE}`);
            }}
          >
            <i className="feather icon-check-circle mr-1" />
            View Details
          </Button>
          <div></div>
        </div>
      )
    }
  ];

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
      width: '5rem'
    },
    {
      name: 'Shop No#',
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
      name: 'customer No#',
      selector: (row) => row.custCode,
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
      name: 'Action',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: '#2dce89', color: 'white' }}
            onClick={(e) => {
              viewCert(e, row);
            }}
          >
            <i className="feather icon-check-circle mr-1" />
            View Details
          </Button>
          <div></div>
        </div>
      ),
      width: '8rem'
    }
  ];

  const HpAttCol = [
    {
      name: 'Doc No#',
      selector: (row) => row.docId,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Doc Name',
      selector: (row) => row.narration,
      sortable: true,
      width: '15rem'
    },
    {
      name: 'Status',
      selector: (row) => <div className="text-success">{`PENDING`}</div>,
      sortable: true,
      width: '5rem'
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
            // onClick={(e) => {
            //   viewCert(e, row);
            // }}
          >
            <i className="feather icon-check-circle mr-1" />
            Upload
          </Button>
          <div></div>
        </div>
      ),
      width: '5rem'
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
    // fetchHpsByCustCode(cmpId, id);
    fetchHpAllAttachments();
    fetchHps(cmpId);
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
        customAlert('success', 'success');
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fileType = ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
  const handleFile = (event) => {
    let selectedFile = event.target.files[0];
    if (selectedFile) {
      if (selectedFile && fileType.includes(selectedFile.type)) {
        let reader = new FileReader();
        reader.readAsArrayBuffer(selectedFile);
        reader.onload = (e) => {
          setExcelFileError(null);
          setExcelFile(e.target.result);
        };
      } else {
        setExcelFileError('Please select only excel files');
        setExcelFile(null);
        console.log(excelFileError);
      }
    } else {
      console.log('Please select your file');
    }
  };

  const handleView = (event) => {
    event.preventDefault();
    if (excelFile !== null) {
      const workbook = XLSX.read(excelFile, { type: 'buffer' });
      const workSheetName = workbook.SheetNames[0];
      const workSheet = workbook.Sheets[workSheetName];
      const dataUpl = XLSX.utils.sheet_to_json(workSheet);
      setExcelData(dataUpl);
    } else {
      setExcelData(null);
    }
  };

  const fetchCustomers = async (id, id1, id2) => {
    setLoading(true);
    var data = { id: id, offset: id1, pageSize: id2 };
    await UserService.getCustomerByCmpId(data)
      .then((response) => {
        setCustomerData(response.data);
        setTotalRows(response.data[0]?.total);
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
        setTotalRows(response.data[0]?.total);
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

  const fetchPolNo = (e) => {
    e.preventDefault();
    if (customer?.branchCode) {
      var data = {
        cmpId: cmpId,
        transType: 'HPNO',
        branchCode: customer?.branchCode,
        transDate: moment(new Date()).format('YYYY-MM-DD')
      };
      UserService.getPolNo(data)
        .then((res) => {
          createHP(res.data, data.branchCode.trim(), branchName.trim());
        })
        .catch((e) => {
          console.log(e);
        });
    } else {
      var data2 = {
        cmpId: cmpId,
        transType: 'HPNO',
        branchCode: branch[0]?.branch_CODE,
        transDate: moment(new Date()).format('YYYY-MM-DD')
      };
      UserService.getPolNo(data2)
        .then((res) => {
          createHP(res.data, data2.branchCode.trim(), branch[0]?.branch_NAME.trim());
        })
        .catch((e) => {
          console.log(e);
        });
    }
  };

  const createHP = (id, brnCode, brn) => {
    var data = {
      hpNumber: id,
      cmpId: cmpId,
      branchCode: brnCode,
      branchName: brn,
      custCode: customer?.custCode,
      createdBy: user?.username
    };
    UserService.postHpAccount(data)
      .then((res) => {
        genHpAccountHist(id);
      })
      .catch((e) => {
        console.log(e);
        customAlert('HP Account could not be posted', 'error');
      });
  };

  const genHpAccountHist = (id) => {
    var data = { custCode: customer?.custCode, hpNumber: id, cmpId: cmpId };
    UserService.getHpAccountHist(data)
      .then((res) => {
        createHPGuarantors(id);
      })
      .catch((e) => {
        console.log(e);
        customAlert('HP Account Hist could not be posted', 'error');
      });
  };

  const createHPGuarantors = (id) => {
    let brnCode = customer?.branchCode ? customer?.branchCode : branch[0]?.branch_CODE;
    let brn = branchName ? branchName : branch[0]?.branch_NAME;
    guarantor.map(async (g, index, row) => {
      var data = {
        hpNumber: id,
        cmpId: cmpId,
        branchCode: brnCode,
        branchName: brn,
        custCode: g.cust_CODE,
        createdBy: user?.username
      };
      await UserService.postHpAccountGuarantor(data)
        .then((res) => {
          if (index + 1 === row.length) {
            genHpAccountGuarantorHist(id);
          }
        })
        .catch((e) => {
          console.log(e);
          customAlert('HP Account guarantors could not be posted', 'error');
        });
    });
  };

  const genHpAccountGuarantorHist = (id) => {
    guarantor.map(async (g, index, row) => {
      var data = { custCode: g.cust_CODE, hpNumber: id, cmpId: cmpId };
      UserService.getHpAccountGuarantorHist(data)
        .then((res) => {
          if (index + 1 === row.length) {
            setOpen(false);
            customAlert('Posted successfully', 'success');
          }
        })
        .catch((e) => {
          console.log(e);
          customAlert('HP Account Guarantor Hist could not be posted', 'error');
        });
    });
  };

  const attachGuarantor = (row) => {
    Array.prototype.push.apply(guarantor, [row]);
    setGuanrantor(guarantor);
  };

  const fetchHps = async (id) => {
    setLoading(true);
    await UserService.getHpAccByCmpId(id)
      .then((response) => {
        setHps(response.data);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const fetchHpsByCustCode = async (id1, id2) => {
    setLoading(true);
    var data = { cmpId: id1, custCode: id2 };
    await UserService.getHpAccByCustCode(data)
      .then((response) => {
        setHps(response.data);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const viewCertv2 = async (e) => {
    e.preventDefault();
    var data = {
      reportFormat: 'pdf',
      repName: 'Identity_Cert',
      cmpId: cmpId,
      custCode: currHpDetails.custCode,
      hpNumber: currHpDetails.hpNumber
    };
    await UserService.getCertReport(data)
      .then(async (response) => {
        if (response.data) {
          e.preventDefault();
          data.reportFormat === 'xlsx'
            ? await axios.get(API_URLU + `downloadpdf/${data.repName}.xlsx`, { responseType: 'arraybuffer' }).then((response) => {
                var blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
                filesaver.saveAs(blob, `${data.repName}.xlsx`);
                customAlert('Your report has been generated successfully', 'success');
                setLoading(false);
              })
            : window.open(API_URLU + `downloadpdf/${data.repName}.pdf`, '__blank');
          setLoading(false);
        } else return;
      })
      .catch((e) => {
        customAlert('Failed to download the required report', 'error');
      });
  };

  const viewCert = async (e, row) => {
    e.preventDefault();
    setCurrHpDetails(row);
    fetchHpCustDetails(row.custCode, row.hpNumber);
    fetchHpGuarantorDetails(row.hpNumber);
    setOpenx(true);
  };

  const fetchHpCustDetails = async (id1, id2) => {
    setLoading(true);
    var data = { custCode: id1, hpNumber: id2 };
    await UserService.getHpAccByHpNo(data)
      .then((response) => {
        setCurrCustomer(response.data[0]);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const fetchHpGuarantorDetails = async (hpNo) => {
    setLoading(true);
    var data = { hpNumber: hpNo };
    await UserService.getHpGuarantorsByHpNo(data)
      .then((response) => {
        setGuanrantor(response.data);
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
        setAllAttchments(response.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  return (
    <React.Fragment>
      <Row>
        <Col md={12} className="order-md-2">
          <div className="tab-content">
            <div className={activeProfileTab === 'home' ? profilePanActiveClass : profilePanClass} id="home">
              {/* <div className="fieldset-frame-g2">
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
                  subHeader
                  subHeaderComponent={
                    <Button variant="success" className="btn-sm b has-ripple mt-1" onClick={() => setOpen(true)}>
                      <i className="feather icon-plus" /> New Account
                    </Button>
                  }
                  customStyles={estilos}
                ></DataTable>
              </div> */}
              <HPAllSales />
            </div>

            <div className={activeProfileTab === 'employer' ? profilePanActiveClass : profilePanClass} id="employer">
              <Card>
                <Card.Body className="d-flex align-items-center justify-content-between">
                  <h5 className="mb-0">Customer Branches</h5>
                  <Button
                    variant="primary"
                    size="sm"
                    className="rounded m-0 float-right"
                    onClick={() => setIsPersonalEdit(!isPersonalEdit)}
                  >
                    <i className={isPersonalEdit ? 'feather icon-x' : 'feather icon-edit'} />
                  </Button>
                </Card.Body>
                <Card.Body className={isPersonalEdit ? 'border-top pro-det-edit collapse' : 'border-top pro-det-edit collapse show'}>
                  <Table responsive hover>
                    <thead>
                      <tr>
                        <th>BRANCH ID</th>
                        <th>BRANCH NAME</th>
                        <th>ADDRESS</th>
                        <th>MANAGER NAME</th>
                        <th>MANAGER CONTACT</th>
                      </tr>
                    </thead>
                    <tbody>
                      {!loading && branch !== null ? (
                        branch.map((b) => (
                          <tr>
                            <td>{b.brnId}</td>
                            <td>{b.brnName}</td>
                            <td>{b.address}</td>
                            <td className="text-c-green">{b.managerName}</td>
                            <td>{b.managerContact}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td></td>
                          <td></td>
                          <td></td>
                          <td className="text-c-green"></td>
                          <td></td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                  <Row>
                    <Col sm={6}>
                      <div className="form-group fill">
                        <div className="file btn waves-effect waves-light btn-outline-primary mt-3 file-btn">
                          <i className="feather icon-paperclip" />
                          Select Doc
                          <input type="file" name="file" onChange={handleFile} />
                        </div>
                      </div>
                    </Col>
                    <Col>
                      <Button onClick={handleView}>View</Button>
                    </Col>
                  </Row>
                </Card.Body>
                <Card.Body className={isPersonalEdit ? 'border-top pro-det-edit collapse show' : 'border-top pro-det-edit collapse'}>
                  <Row className="form-group pb-2">
                    <label className="col-sm-3 col-form-label font-weight-bolder">Full Name</label>
                    <Col sm={9}>
                      <input type="text" className="form-control" placeholder="Full Name" defaultValue="Lary Doe" />
                    </Col>
                  </Row>
                  <Row className="form-group pb-2">
                    <label className="col-sm-3 col-form-label font-weight-bolder">Gender</label>
                    <Col sm={9}>
                      <div className="custom-control custom-radio custom-control-inline">
                        <input
                          type="radio"
                          id="customRadioInline1"
                          name="customRadioInline1"
                          className="custom-control-input"
                          defaultValue="male"
                          defaultChecked
                        />
                        <label className="custom-control-label" htmlFor="customRadioInline1">
                          Male
                        </label>
                      </div>
                      <div className="custom-control custom-radio custom-control-inline">
                        <input
                          type="radio"
                          id="customRadioInline2"
                          name="customRadioInline1"
                          className="custom-control-input"
                          defaultValue="female"
                        />
                        <label className="custom-control-label" htmlFor="customRadioInline2">
                          Female
                        </label>
                      </div>
                    </Col>
                  </Row>
                  <Row className="form-group pb-2">
                    <label className="col-sm-3 col-form-label font-weight-bolder">Birth Date</label>
                    <Col sm={9}>
                      <input type="date" className="form-control" defaultValue="1994-12-16" />
                    </Col>
                  </Row>
                  <Row className="form-group pb-2">
                    <label className="col-sm-3 col-form-label font-weight-bolder">Martial Status</label>
                    <Col sm={9}>
                      <select className="form-control" id="exampleFormControlSelect1">
                        <option defaultValue="">Select Marital Status</option>
                        <option defaultValue="married">Married</option>
                        <option defaultValue="unmarried" defaultChecked>
                          Unmarried
                        </option>
                      </select>
                    </Col>
                  </Row>
                  <Row className="form-group pb-2">
                    <label className="col-sm-3 col-form-label font-weight-bolder">Location</label>
                    <Col sm={9}>
                      <textarea
                        className="form-control"
                        defaultValue="4289 Calvin Street,  Baltimore, near MD Tower Maryland, Maryland (21201)"
                      />
                    </Col>
                  </Row>
                  <Row className="form-group pb-2">
                    <label className="col-sm-3 col-form-label" />
                    <Col sm={9}>
                      <Button type="submit" variant="primary" onClick={() => setIsPersonalEdit(!isPersonalEdit)}>
                        Save
                      </Button>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </div>

            <div className={activeProfileTab === 'attachment' ? profilePanActiveClass : profilePanClass} id="attachment">
              <Card>
                <Card.Body className="d-flex align-items-center justify-content-between">
                  <h5 className="mb-0">Customer Attachments</h5>
                  <Button
                    variant="primary"
                    size="sm"
                    className="rounded m-0 float-right"
                    onClick={() => setIsPersonalEdit(!isPersonalEdit)}
                  >
                    <i className={isPersonalEdit ? 'feather icon-x' : 'feather icon-edit'} />
                  </Button>
                </Card.Body>
                <Card.Body className={isPersonalEdit ? 'border-top pro-det-edit collapse' : 'border-top pro-det-edit collapse show'}>
                  <Table responsive hover>
                    <thead>
                      <tr>
                        <th>DOC NUMBER</th>
                        <th>DOC NAME</th>
                        <th>UPLOADED BY</th>
                        <th>UPLOADED DATE</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>326,134</td>
                        <td>
                          <p className="m-0">
                            Assigned to <span className="text-c-green">Tristan Madsen</span>
                          </p>
                        </td>
                        <td>326,134</td>
                        <td>October 26, 2017</td>
                      </tr>
                    </tbody>
                  </Table>
                </Card.Body>
                <Card.Body className={isPersonalEdit ? 'border-top pro-det-edit collapse show' : 'border-top pro-det-edit collapse'}>
                  <Row className="form-group pb-2">
                    <label className="col-sm-3 col-form-label font-weight-bolder">Full Name</label>
                    <Col sm={9}>
                      <input type="text" className="form-control" placeholder="Full Name" defaultValue="Lary Doe" />
                    </Col>
                  </Row>
                  <Row className="form-group pb-2">
                    <label className="col-sm-3 col-form-label font-weight-bolder">Gender</label>
                    <Col sm={9}>
                      <div className="custom-control custom-radio custom-control-inline">
                        <input
                          type="radio"
                          id="customRadioInline1"
                          name="customRadioInline1"
                          className="custom-control-input"
                          defaultValue="male"
                          defaultChecked
                        />
                        <label className="custom-control-label" htmlFor="customRadioInline1">
                          Male
                        </label>
                      </div>
                      <div className="custom-control custom-radio custom-control-inline">
                        <input
                          type="radio"
                          id="customRadioInline2"
                          name="customRadioInline1"
                          className="custom-control-input"
                          defaultValue="female"
                        />
                        <label className="custom-control-label" htmlFor="customRadioInline2">
                          Female
                        </label>
                      </div>
                    </Col>
                  </Row>
                  <Row className="form-group pb-2">
                    <label className="col-sm-3 col-form-label font-weight-bolder">Birth Date</label>
                    <Col sm={9}>
                      <input type="date" className="form-control" defaultValue="1994-12-16" />
                    </Col>
                  </Row>
                  <Row className="form-group pb-2">
                    <label className="col-sm-3 col-form-label font-weight-bolder">Martial Status</label>
                    <Col sm={9}>
                      <select className="form-control" id="exampleFormControlSelect1">
                        <option defaultValue="">Select Marital Status</option>
                        <option defaultValue="married">Married</option>
                        <option defaultValue="unmarried" defaultChecked>
                          Unmarried
                        </option>
                      </select>
                    </Col>
                  </Row>
                  <Row className="form-group pb-2">
                    <label className="col-sm-3 col-form-label font-weight-bolder">Location</label>
                    <Col sm={9}>
                      <textarea
                        className="form-control"
                        defaultValue="4289 Calvin Street,  Baltimore, near MD Tower Maryland, Maryland (21201)"
                      />
                    </Col>
                  </Row>
                  <Row className="form-group pb-2">
                    <label className="col-sm-3 col-form-label" />
                    <Col sm={9}>
                      <Button type="submit" variant="primary" onClick={() => setIsPersonalEdit(!isPersonalEdit)}>
                        Save
                      </Button>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </div>

            <div className={activeProfileTab === 'hpaccount' ? profilePanActiveClass : profilePanClass} id="hpaccount"></div>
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
          <Modal.Title as="h6">Create New HP Account</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <form onSubmit={(e) => fetchPolNo(e)}>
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
            {guarantor[0]?.cust_CODE ? (
              guarantor.map((g, index) => (
                <Row className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>
                    {`Guarantor ${index + 1}`}
                  </label>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <input className="form-ins-input-s" id="custCode" name="custCode" value={g.cust_CODE} readOnly />
                    </div>
                  </Col>
                  <Col md={9}>
                    <input
                      className="form-ins-input-s"
                      id="names"
                      name="names"
                      value={`${g.first_NAME ? g.first_NAME : ''}  ${g.middle_NAME ? g.middle_NAME : ''}  ${
                        g.last_NAME ? g.last_NAME : ''
                      }`}
                      readOnly
                    />
                  </Col>
                </Row>
              ))
            ) : (
              <></>
            )}
            <Row>
              <div className="sticky-top py-md-2 pt-xl-4 text-primary">
                <i
                  className="feather icon-plus"
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    setIsOpen(true);
                  }}
                >
                  {' '}
                  <span className="txt">Add Guarantor</span>
                </i>
              </div>
            </Row>
            <hr className="my-2" />
            <Row className="mb-2"></Row>
            <Row>
              <Col md={4}></Col>
              <Col md={4}>
                <Button type="submit" className="ins-btn-main-blue-lt" disabled={loading}>
                  {loading ? 'Creating HP Account...' : 'Create HP Account'}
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

      {/*hp details*/}
      <Modal
        size="xl"
        show={openx}
        backdrop="static"
        onHide={() => {
          setOpenx(false);
          setGuanrantor([]);
        }}
      >
        <Modal.Header closeButton></Modal.Header>
        <Modal.Body className="pagelblue">
          <div className="user-profile">
            <ul className="nav nav-tabs profile-tabs nav-fill mt-0" id="myTab" role="tablist">
              <li className="nav-item">
                <Link
                  to="#"
                  className={activeProfileTab2 === 'identity' ? profileTabActiveClass : profileTabClass}
                  onClick={() => {
                    setActiveProfileTab2('identity');
                  }}
                  id="identity-tab"
                >
                  <i className="feather icon-user mr-2 px-2" />
                  Customer Details
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  to="#"
                  className={activeProfileTab2 === 'Guarantoridentity' ? profileTabActiveClass : profileTabClass}
                  onClick={() => {
                    setActiveProfileTab2('Guarantoridentity');
                  }}
                  id="Guarantoridentity-tab"
                >
                  <i className="feather icon-user mr-2 px-2" />
                  Guarantor Details
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  to="#"
                  className={activeProfileTab2 === 'agreement' ? profileTabActiveClass : profileTabClass}
                  onClick={() => {
                    setActiveProfileTab2('agreement');
                  }}
                  id="agreement-tab"
                >
                  <i className="feather icon-file mr-2 px-2" />
                  HP Agreement
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  to="#"
                  className={activeProfileTab2 === 'hpAttachments' ? profileTabActiveClass : profileTabClass}
                  onClick={() => {
                    setActiveProfileTab2('hpAttachments');
                  }}
                  id="hpAttachments-tab"
                >
                  <i className="feather icon-file mr-2 px-2" />
                  HP Attachments
                </Link>
              </li>
            </ul>
          </div>
          <Row>
            <Col md={12} className="order-md-2">
              <div className="tab-content">
                <div className={activeProfileTab2 === 'identity' ? profilePanActiveClass : profilePanClass} id="identity">
                  <div className="fieldset-frame-g2 mt-2">
                    <h6 className="mt-2">Customer</h6>
                    <hr className="my-2" />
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
                            value={currCustmer.idNumber}
                            onChange={handleInputChange}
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
                            value={currCustmer.firstName}
                            onChange={handleInputChange}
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
                            value={currCustmer.middleName}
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
                            value={currCustmer.lastName}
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
                            type="text"
                            className="form-control form-ins-input-s"
                            id="dob"
                            name="dob"
                            value={currCustmer.dob ? moment(currCustmer.dob).format('DD-MM-YYYY') : ''}
                            onChange={handleInputChange}
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">Gender</label>
                          <Form.Select className="form-ins-input-s" name="gender" onChange={handleInputChange}>
                            <option value={currCustmer.gender}>{currCustmer.gender}</option>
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
                            value={currCustmer.pinNumber}
                            onChange={handleInputChange}
                          />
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
                            value={currCustmer.email}
                            onChange={handleInputChange}
                          />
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
                            value={currCustmer.telephoneNo}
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
                            value={currCustmer.mobileNo}
                            onChange={handleInputChange}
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
                            value={currCustmer.mobileNo2}
                            onChange={handleInputChange}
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
                            value={currCustmer.alternateNo}
                            onChange={handleInputChange}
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
                            value={currCustmer.nationality}
                            onChange={handleInputChange}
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
                            value={currCustmer.website}
                            onChange={handleInputChange}
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">Employer</label>
                          <Form.Select className="form-ins-input-s" name="employerCode" onChange={handleInputChange}>
                            <option value={currCustmer.employerCode}>{currCustmer.employerCode}</option>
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
                            value={currCustmer.jobStatus}
                            onChange={handleInputChange}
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
                            value={currCustmer.homeAddress}
                            onChange={handleInputChange}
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
                            value={currCustmer.fatherName}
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
                            value={currCustmer.postalAddress}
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
                            value={currCustmer.postalCode}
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
                            value={currCustmer.country}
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
                            id="county"
                            name="county"
                            value={currCustmer.county}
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
                            value={currCustmer.subCounty}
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
                            value={currCustmer.town}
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
                            value={currCustmer.location}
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
                            value={currCustmer.chiefName}
                            onChange={handleInputChange}
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">Sub Location</label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="subLocation"
                            name="subLocation"
                            value={currCustmer.subLocation}
                            onChange={handleInputChange}
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">Village</label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="village"
                            name="village"
                            value={currCustmer.village}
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
                            value={currCustmer.presentAddress}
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
                            value={currCustmer.nearestChurch}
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
                            value={currCustmer.nearestSchool}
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
                            value={currCustmer.nearestShopping}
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
                            <option value={currCustmer.hearus}>{currCustmer.hearus}</option>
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
                      <Col md={8}></Col>
                      <Col className="text-end">
                        <div className="sticky-top text-primary">
                          <i
                            className="feather icon-arrow"
                            style={{ cursor: 'pointer' }}
                            onClick={(e) => {
                              viewCertv2(e);
                            }}
                          >
                            {' '}
                            <span className="txt">View & Download Identity Certificate...</span>
                          </i>
                        </div>
                      </Col>
                    </Row>
                  </div>
                </div>
                <div className={activeProfileTab2 === 'Guarantoridentity' ? profilePanActiveClass : profilePanClass} id="Guarantoridentity">
                  <div className="fieldset-frame-g2 mt-2">
                    {guarantor.map((g, index) => (
                      <>
                        <h6 className="mt-2">{`Guarantor ${index + 1}`}</h6>
                        <hr className="my-2" />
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
                                value={g.idNumber}
                                onChange={handleInputChange}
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
                                value={g.firstName}
                                onChange={handleInputChange}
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
                                value={g.middleName}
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
                                value={g.lastName}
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
                                type="text"
                                className="form-control form-ins-input-s"
                                id="dob"
                                name="dob"
                                value={g.dob ? moment(customer?.dob).format('DD-MM-YYYY') : ''}
                                onChange={handleInputChange}
                              />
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
                                value={g.pinNumber}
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
                                value={g.mobileNo}
                                onChange={handleInputChange}
                              />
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
                                value={g.email}
                                onChange={handleInputChange}
                              />
                            </div>
                          </Col>
                        </Row>
                      </>
                    ))}
                    <Row>
                      <Col md={8}></Col>
                      <Col className="text-end">
                        <div className="sticky-top text-primary">
                          <i
                            className="feather icon-arrow"
                            style={{ cursor: 'pointer' }}
                            onClick={(e) => {
                              viewCertv2(e);
                            }}
                          >
                            {' '}
                            <span className="txt">View & Download Identity Certificate...</span>
                          </i>
                        </div>
                      </Col>
                    </Row>
                  </div>
                </div>
                <div className={activeProfileTab2 === 'hpAttachments' ? profilePanActiveClass : profilePanClass} id="hpAttachments">
                  <Row className="mt-2">
                    <div className="fieldset-frame-g2">
                      <DataTable
                        columns={HpAttCol}
                        data={allAttchments}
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
                    </div>
                  </Row>
                </div>

                <div className={activeProfileTab2 === 'agreement' ? profilePanActiveClass : profilePanClass} id="agreement">
                  <Row className="mt-2">
                    <div className="fieldset-frame-g2">
                      <HpSale hpNumber={currHpDetails.hpNumber} custDetails={currHpDetails}/>
                    </div>
                  </Row>
                </div>
              </div>
            </Col>
          </Row>
        </Modal.Body>
      </Modal>
    </React.Fragment>
  );
};

export default HpAccounts;
