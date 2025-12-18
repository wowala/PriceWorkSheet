import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import initialState from '../../data/customer/initialState';
import { Row, Col, Button, Modal, Form } from 'react-bootstrap';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import moment from 'moment';
import '../../views/custom.scss';
import DataTable from 'react-data-table-component';
import { estilos } from '../../components/Widgets/estilos';

import UserService from '../../services/user-service';
import useAuth from '../../hooks/useAuth';

const CustmerList = () => {
  const { user } = useAuth();
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const [isOpen, setIsOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [customer, setCustomer] = useState(initialState);
  const [customerData, setCustomerData] = useState([]);
  const [errors, setErrors] = useState({});
  const [tFile, setTFile] = useState(null);
  const [excelFile, setExcelFile] = useState(null);
  const [typeError, setTypeError] = useState(null);
  const [excelData, setExcelData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [totalRows, setTotalRows] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const navigate = useNavigate();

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
              console.log(row);
              navigate(`/customers/customer/${row.cust_CODE}`);
            }}
          >
            <i className="feather icon-check-circle mr-1" />
            View Details
          </Button>
          <div>
            {/* <div className="overlay-edit">
              <Link
                to={{
                  pathname: `/customers/customer/${row.cust_CODE}`
                  // state: { user: user?.users.find((cs) => cs.custId === custId)}
                }}
              >
                <button type="button" className="btn btn-icon btn-success">
                  <i className="feather icon-check-circle">
                    {' '}
                    <span className="sr-only" />{' '}
                  </i>
                </button>
              </Link>
              <button type="button" className="btn btn-icon btn-danger">
                <i className="feather icon-trash-2">
                  <span className="sr-only" />
                </i>
              </button>
            </div> */}
          </div>
        </div>
      )
      // width: '10rem'
    }
  ];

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
    var data = { id: cmpId, nationalId: id.trim().toUpperCase(), offset: 1, pageSize: perPage };
    if (!id) {
      fetchCustomers(cmpId, 1, perPage);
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

  useEffect(() => {
    fetchCustomers(cmpId, currentPage, perPage);
  }, [cmpId, currentPage, perPage]);


  const handleInputChange = async (event) => {
    const { name, value } = event.target;
    if (name === 'idNumber' && value !== '') {
      await UserService.getCustomerByCmpIdAndNid(cmpId, value.replaceAll(' ', '')).then((res) => {
        if (res.data.length) {
          setErrors(res.data);
        } else setErrors([]);
      });
    } else if (name === 'idNumber' && value === '') {
      setErrors([]);
    } else setErrors([]);

    setCustomer({ ...customer, [name]: value });
  };

  const handleFile = (e) => {
    let fileType = ['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/csv'];
    let selectedFile = e.target.files[0];
    setTFile(selectedFile);
    if (selectedFile) {
      if (selectedFile && fileType.includes(selectedFile.type)) {
        setTypeError(null);
        let reader = new FileReader();
        reader.readAsArrayBuffer(selectedFile);
        reader.onload = (e) => {
          setExcelFile(e.target.result);
        };
      } else {
        setTypeError('Please select only excel file types');
        setExcelFile(null);
      }
    } else {
      console.log('Please select your file');
    }
  };

  // submit event
  const handleFileSubmit = (e) => {
    e.preventDefault();
    if (excelFile !== null) {
      const workbook = XLSX.read(excelFile, { type: 'buffer' });
      const worksheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[worksheetName];
      const data = XLSX.utils.sheet_to_json(worksheet);
      setExcelData(data.slice(0, 10));
      console.log(data.slice(0, 10));
    }
  };

  const upload = () => {
    UserService.uploadExcel(tFile)
      .then((response) => {
        console.log(response.data.Message);
        setOpen(false);
        sweetAlertHandler({ title: 'Confirmation!!', type: 'success', text: response.data.Message });

        // saveCustomer(response.data.fileDownloadUri);
      })
      .catch((e) => {
        console.log(e);
        setOpen(false);
        sweetAlertHandler({ title: 'Confirmation!!', type: 'danger', text: e });
      });
    setTFile('');
  };

  const fetchPolNo = (event) => {
    event.preventDefault();
    var data = {
      cmpId: cmpId,
      transType: 'CO',
      branchCode: '',
      transDate: moment(new Date().toLocaleString() + '').format('YYYY-MM-DD')
    };
    UserService.getPolNo(data)
      .then((res) => {
        saveCustomer(res.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const saveCustomer = (id) => {
    var data = {
      custCode: id,
      cmpId: cmpId,
      idNumber: customer.idNumber.trim(),
      firstName: customer.firstName,
      middleName: customer.middleName,
      lastName: customer.lastName,
      countyCode: customer.county,
      country: customer.country,
      postalAddress: customer.postalAddress,
      postalCode: customer.postalCode,
      town: customer.town,
      spouseName: customer.spouseName,
      spousePhone: customer.spousePhone,
      email: customer.email,
      telephoneNo: customer.telephoneNo,
      mobileNo: customer.mobileNo,
      mobileNo2: customer.mobileNo2,
      alternateNo: customer.alternativeNumber,
      physAddress: customer.physAddress,
      pinNumber: customer.pinNumber,
      dob: customer.dob,
      occupDescription: customer.occupDescription,
      gender: customer.gender,
      employerCode: customer.employerCode,
      villageCode: customer.village,
      location: customer.location,
      presentAddress: customer.presentAddress,
      nearestChurch: customer.nearestChurch,
      nearestSchool: customer.nearestSchool,
      nearestShopping: customer.nearestShopping,
      nearestBusStation: customer.nearestBusStation,
      homeAddress: customer.homeAddress,
      fatherName: customer.fatherName,
      fatherNumber: customer.fatherNumber,
      subCounty: customer.subCounty,
      chiefName: customer.chiefName,
      subChiefName: customer.subChiefName,
      subLocation: customer.subLocation,
      blockNo: customer.blockNo,
      houseNo: customer.houseNo,
      landlordName: customer.landlordName,
      work: customer.work,
      employerNumber: customer.employerNumber,
      employerName: customer.employerCode,
      hearus: customer.hearus,
      remarks: customer.remarks,
      workDepartment: customer.workDepartment,
      workAddress: customer.workAddress,
      workphone: customer.workphone,
      workExt: customer.workExt,
      workSuperior: customer.workSuperior,
      workYrs: customer.workYrs,
      workMonths: customer.workMonths,
      workdesignation: customer.workdesignation,
      createdBy: user.username
    };

    UserService.postCustomer(data)
      .then((response) => {
        setCustomer(response.data);
        setIsOpen(false);
        customAlert('Contact added Successfully', 'success');
        fetchCustomers(cmpId, 1, perPage);
      })
      .catch((e) => {
        console.log(e);
        customAlert('Contact could not be added', 'error');
      });
  };

  const sweetAlertHandler = (alert) => {
    const MySwal = withReactContent(Swal);
    MySwal.fire({
      title: alert.title,
      text: alert.text,
      type: alert.type
    });
  };

  const customAlert = (v, w) => {
    Swal.fire({
      text: v,
      icon: w
    });
  };

  const moveToNextInputFieldOnEnter = (e) => {
    if (e.code === 'Enter') {
      const currentInput = e.target;
      if (currentInput.nodeName !== 'INPUT') return;

      const form = currentInput.form;
      if (!form) return;

      const formInputs = Array.from(form).filter((element) => element.nodeName === 'INPUT');

      const nextInputIndex = formInputs.indexOf(currentInput) + 1;
      if (nextInputIndex >= formInputs.length) return;

      const nextInput = formInputs[nextInputIndex];

      nextInput.focus();
      e.preventDefault();
    }
  };

  useEffect(() => {
    document.addEventListener('keydown', moveToNextInputFieldOnEnter);

    return () => {
      document.removeEventListener('keydown', moveToNextInputFieldOnEnter);
    };
  }, []);

  return (
    <React.Fragment>
      <div className="fieldset-frame-g2">
        <DataTable
          columns={customerCol}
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
          // selectableRows
          // selectableRowsSingle
          // selectableRowsHighlight
          // selectableRowSelected={defaultSelectedRows}
          // onSelectedRowsChange={(row) => queryPoInfo(row)}
          // onRowClicked={(row) => {setCurrId(row.hdeskId); setCurrPending(row)}}
          highlightOnHover
          size="sm"
          subHeader
          subHeaderComponent={
            <Row>
              <Col>
                <Button variant="success" className="btn-sm b has-ripple mt-1" onClick={() => setIsOpen(true)}>
                  <i className="feather icon-plus" /> New Customer
                </Button>
              </Col>
              <Col>
                <input
                  type="text"
                  className="form-control form-control-sm mt-1"
                  placeholder="Search by id number..."
                  onChange={(e) => fillCustomers(e.target.value)}
                />
              </Col>
            </Row>
          }
          customStyles={estilos}
        ></DataTable>
      </div>
      {/* --------------new Customer modal------------------- */}
      <Modal
        size="xl"
        show={isOpen}
        onHide={() => {
          setIsOpen(false);
          setErrors([]);
        }}
        backdrop="static"
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">New Customer</Modal.Title>
        </Modal.Header>
        <form onSubmit={(e) => fetchPolNo(e)}>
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
                    onChange={handleInputChange}
                    required
                  />
                  {errors.length ? <p style={{ color: 'red', fontSize: 10 }}>{`user with id ${errors[0]?.idNumber} already exist`}</p> : ''}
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
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Gender</label>
                  <Form.Select className="form-ins-input-s" name="gender" onChange={handleInputChange}>
                    <option value="">Select</option>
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
                    placeholder="county"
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
                    id="village"
                    name="village"
                    placeholder="village"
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
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="danger"
              className="mx-2"
              onClick={() => {
                setCustomer(initialState);
              }}
            >
              Clear
            </Button>

            <Button variant="primary" type="submit" className={`${errors.length ? 'disabled' : ''}`}>
              Submit
            </Button>
          </Modal.Footer>
        </form>
      </Modal>

      {/* Customers upload */}

      <Modal
        size="xl"
        show={open}
        onHide={() => {
          setOpen(false);
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Customers upload</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="wrapper">
            <h3>Upload & view excel sheet</h3>
            <form className="form-group custom-form" onSubmit={handleFileSubmit}>
              <input type="file" className="form-control" required onChange={handleFile} />
              <button type="submit" className="btn btn-success btn-md my-3">
                UPLOAD/VIEW
              </button>
              {excelData && (
                <button type="button" className="btn btn-primary btn-md my-3 mx-3" onClick={upload}>
                  SAVE
                </button>
              )}
              {typeError && (
                <div className="alert alert-danger" role="alert">
                  {typeError}
                </div>
              )}
            </form>

            <div className="viewer">
              {excelData ? (
                <div className="table-responsive">
                  <table className="table">
                    <thead>
                      <tr>
                        {Object.keys(excelData[0]).map((key) => (
                          <th key={key}>{key}</th>
                        ))}
                      </tr>
                    </thead>

                    <tbody>
                      {excelData.map((individualExcelData, index) => (
                        <tr key={index}>
                          {Object.keys(individualExcelData).map((key) => (
                            <td key={key}>{individualExcelData[key]}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div>No file is uploaded yet!</div>
              )}
            </div>
          </div>
        </Modal.Body>
      </Modal>
    </React.Fragment>
  );
};

export default CustmerList;
