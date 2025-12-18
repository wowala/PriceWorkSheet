import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
// import { fetchCustomers } from '../../data/customer/CustomerSlice';
// import { fetchEmployees } from '../../data/customer/EmployeeSlice';
import { fetchGeneral } from '../../data/customer/GeneralSlice';
import initialState from '../../data/customer/initialState';
import Validation from '../../data/customer/Validation';
import { Row, Col, Card, Pagination, Button, Modal } from 'react-bootstrap';
import BTable from 'react-bootstrap/Table';
import './custom.scss';
import image from '../../assets/images/user/user-3.png';

import styled from 'styled-components';

import { GlobalFilter } from '../../components/Auth/GlobalFilter';

import { useTable, useSortBy, usePagination, useGlobalFilter } from 'react-table';

import UserService from '../../services/user-service';

const Styles = styled.div`
  padding: 0;

  table {
    border-spacing: 0;
    border: 1px solid black;

    tr {
      :last-child {
        td {
          border-bottom: 0;
        }
      }
    }

    th,
    td {
      margin: 0;
      padding: 0.5rem;
      border-bottom: 1px solid black;
      border-right: 1px solid black;

      :last-child {
        border-right: 0;
      }
    }
  }
`;

function Table({ columns, data, modalOpen }) {
  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    prepareRow,
    globalFilter,
    setGlobalFilter,
    page,
    canPreviousPage,
    canNextPage,
    pageOptions,
    pageCount,
    gotoPage,
    nextPage,
    previousPage,
    setPageSize,
    state: { pageIndex, pageSize }
  } = useTable(
    {
      columns,
      data,
      initialState: { pageIndex: 0, pageSize: 10}
    },
    useGlobalFilter,
    useSortBy,
    usePagination,
    
  );

  return (
    <>
      <Row className="mb-2">
        <Col className="d-flex align-items-center">
          Show
          <select
            className="form-control w-auto mx-2"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
            }}
          >
            {[5, 10, 20, 30, 40, 50].map((pageSize) => (
              <option key={pageSize} value={pageSize}>
                {pageSize}
              </option>
            ))}
          </select>
          entries
        </Col>
        <Col className="d-flex justify-content-end">
          <GlobalFilter filter={globalFilter} setFilter={setGlobalFilter} />
          <Button variant="success" className="btn-sm btn-round has-ripple ms-2" onClick={modalOpen}>
            <i className="feather icon-plus" /> Add Insured
          </Button>
        </Col>
      </Row>
      <BTable striped bordered hover responsive {...getTableProps()}>
        <thead>
          {headerGroups.map((headerGroup) => (
            <tr {...headerGroup.getHeaderGroupProps()}>
              {headerGroup.headers.map((column) => (
                // Add the sorting props to control sorting. For this example
                // we can add them into the header props
                <th {...column.getHeaderProps(column.getSortByToggleProps())}>
                  {column.render('Header')}
                  {/* Add a sort direction indicator */}
                  <span>
                    {column.isSorted ? (
                      column.isSortedDesc ? (
                        <span className="feather icon-arrow-down text-muted" />
                      ) : (
                        <span className="feather icon-arrow-up text-muted" />
                      )
                    ) : (
                      ''
                    )}
                  </span>
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody {...getTableBodyProps()}>
          {page.map((row, i) => {
            prepareRow(row);
            return (
              <tr {...row.getRowProps()}>
                {row.cells.map((cell) => {
                  return <td {...cell.getCellProps()}>{cell.render('Cell')}</td>;
                })}
              </tr>
            );
          })}
        </tbody>
      </BTable>
      <Row className="justify-content-between">
        <Col>
          <span className="d-flex align-items-center">
            Page{' '}
            <strong>
              {' '}
              {pageIndex + 1} of {pageOptions.length}{' '}
            </strong>{' '}
            | Go to page:{' '}
            <input
              type="number"
              min="0"
              className="form-control ml-2"
              defaultValue={pageIndex + 1}
              onChange={(e) => {
                const page = e.target.value ? Number(e.target.value) - 1 : 0;
                gotoPage(page);
              }}
              style={{ width: '100px' }}
            />
          </span>
        </Col>
        <Col>
          <Pagination className="justify-content-end">
            <Pagination.First onClick={() => gotoPage(0)} disabled={!canPreviousPage} />
            <Pagination.Prev onClick={() => previousPage()} disabled={!canPreviousPage} />
            <Pagination.Next onClick={() => nextPage()} disabled={!canNextPage} />
            <Pagination.Last onClick={() => gotoPage(pageCount - 1)} disabled={!canNextPage} />
          </Pagination>
        </Col>
      </Row>
    </>
  );
}

const InsuredList = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [customer, setCustomer] = useState(initialState);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [frozenz, setFrozen] = useState('');
  const [staffz, setStaff] = useState('');
  const [selectedFile, setSelectedFile] = useState('');
  const [emp, setEmp] = useState([]);
  const [loading, setLoading] = useState(false);

  // const employee = useSelector((state) => state.employee);
  const general = useSelector((state) => state.general);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchGeneral());
    branchz();
  }, [dispatch]);

  const branchz = () => {
    setLoading(true)
    UserService.getPagedEmployees(0, 10)
      .then((response) => {
        setEmp(response.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setEmp(e);
      });
  };

  console.log(emp)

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

  const selectFile = (event) => {
    setSelectedFile(event.target.files);
  };

  const upload = () => {
    UserService.uploadFile(selectedFile[0])
      .then((response) => {
        setMessage(response.data.fileDownloadUri);
        console.log(message);

        saveCustomer(response.data.fileDownloadUri);
      })
      .catch((e) => {
        console.log(e);
        setMessage(e);
      });
    setSelectedFile('');
  };

  const saveCustomer = (message) => {
    var data = {
      cmpId: customer.cmpId,
      firstName: customer.firstName,
      middleName: customer.middleName,
      lastName: customer.lastName,
      shortName: customer.shortName,
      custClassCode: customer.custClassCode,
      custTypeCode: customer.custTypeCode,
      premiumCategory: customer.premiumCategory,
      initials: customer.initials,
      relatedPartyYn: customer.relatedPartyYn,
      provinceCode: customer.provinceCode,
      countyCode: customer.countyCode,
      country: customer.country,
      postalAddress: customer.postalAddress,
      postalCode: customer.postalCode,
      town: customer.town,
      nationality: customer.nationality,
      website: customer.website,
      custBranchCode: customer.custBranchCode,
      email: customer.email,
      telephoneNo: customer.telephoneNo,
      mobileNo: customer.mobileNo,
      physAddress: customer.physAddress,
      occupCode: customer.occupCode,
      contactInitials: customer.contactInitials,
      contactPerson: customer.contactPerson,
      idType: customer.idType,
      idNumber: customer.idNumber.trim(),
      pinNumber: customer.pinNumber,
      effectFromDate: customer.effectFromDate,
      effectToDate: customer.effectToDate,
      businessSource: customer.businessSource,
      parentOrganization: customer.parentOrganization,
      profilePhotoUrl: message,
      frozen: frozenz,
      staffYn: staffz
    };

    UserService.postCustomer(data)
      .then((response) => {
        setCustomer(response);
        setMessage(response);
        console.log(message);
        setIsOpen(false);
      })
      .catch((e) => {
        console.log(e);
        setMessage(e);
      });
  };

  // var res = JSON.parse(
  //   JSON.stringify(user?.users, function (a, b) {
  //     return typeof b === 'string' ? b.toLowerCase() : b;
  //   })
  // );

  const columns = React.useMemo(
    () => [
      {
        Header: 'Name',
        accessor: ({ firstName, email, profilePhotoUrl }) => (
          <div className="d-inline-block align-middle">
            {profilePhotoUrl ? (
              <img src={profilePhotoUrl} alt="user" className="img-radius align-top m-r-15" style={{ width: '40px' }} />
            ) : (
              <img src={image} alt="user" className="img-radius align-top m-r-15" style={{ width: '40px' }} />
            )}
            <div className="d-inline-block">
              <h6 className="m-b-0 m_title">{firstName}</h6>
              <p className="m-b-0 text-lowercase">{email}</p>
            </div>
          </div>
        )
      },
      {
        Header: 'Service Number',
        accessor: 'custCode'
      },
      {
        Header: 'Mobile Number',
        accessor: 'mobileNo'
      },
      {
        Header: 'Creation Date',
        accessor: 'effectFromDate'
      },
      {
        Header: 'Town',
        accessor: ({ town }) => <span className="m-b-0 text-lowercase">{town}</span>
      },
      {
        Header: 'Status',
        accessor: ({ custId }) => (
          <div>
            <span className="badge bg-success">Active</span>
            <div className="overlay-edit">
              <Link
                to={{
                  pathname: `/customers/customer/${custId}`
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
            </div>
          </div>
        )
      }
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  return (
    <React.Fragment>
      <Row>
        <Col sm={12}>
          <Card>
            <Card.Header>
              <h5>Insured Summary</h5>
            </Card.Header>
            <Card.Body>
              <Row>
              <Col md={1} xs={6} className="border-right"></Col>
                <Col md={4} xs={6} className="border-right">
                  <h3>{emp.totalElements}</h3>
                  <span className="">Total Insured</span>
                </Col>
                <Col md={4} xs={6} className="border-right">
                  <h3>{emp.totalElements}</h3>
                  <span className="text-success">Active Insured</span>
                </Col>
                <Col md={2} xs={6} className="border-right">
                  <h3>0</h3>
                  <span className="text-danger">Inactive Insured</span>
                </Col>
                {/* <Col md={2} xs={6} className="border-right">
                  <h3>12</h3>
                  <span className="text-info">Active Contacts</span>
                </Col>
                <Col md={2} xs={6} className="border-right">
                  <h3>0</h3>
                  <span className="text-danger">Inactive Contacts</span>
                </Col>
                <Col md={2} xs={6}>
                  <h3>1</h3>
                  <span className="text-primary">Contacts Logged In Today</span>
                </Col> */}
              </Row>
            </Card.Body>
          </Card>
          <Card className="user-profile-list">
            <Card.Body className="p-0">
              <Styles>
                {loading && <div>Loading...</div>}
                {!loading && emp.size ? <Table columns={columns} data={emp.content} modalOpen={openHandler} /> : null}
              </Styles>
            </Card.Body>
          </Card>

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
              <Modal.Title as="h6">New Insured</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col sm={4}>
                  <div className="form-group fill" hidden>
                    <label className="lb-md" htmlFor="Company">
                      <small className="text-danger">* </small>Company
                    </label>
                    <input type="text" className="form-control" id="Company" name="Company" placeholder="Company" defaultValue={1} />
                  </div>
                  <div className="form-group fill pb-2" hidden>
                    <label className="lb-md" htmlFor="custClassCode">
                      <small className="text-danger">* </small>Classification
                    </label>
                    <select
                      className="form-control"
                      id="custClassCode"
                      name="custClassCode"
                      value={customer.custClassCode}
                      onChange={handleInputChange}
                      onBlur={handleSubmit}
                    >
                      <option value="" />
                      {general.users
                        .filter((cs) => cs.code_TYPE === 'CUSTOMER_CLASSIFICATION')
                        .map((p, index) => (
                          <option key={index} value={p.code_ID}>
                            {p.code_ID} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; {p.code_DESCRIPTION}
                          </option>
                        ))}
                    </select>
                    {errors.custClassCode && <p style={{ color: 'red', fontSize: 10 }}>{errors.custClassCode}</p>}
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2" hidden>
                    <label className="lb-md" htmlFor="custTypeCode">
                      <small className="text-danger">* </small>Customer Type
                    </label>
                    <select
                      className="form-control"
                      id="custTypeCode"
                      name="custTypeCode"
                      value={customer.custTypeCode}
                      onChange={handleInputChange}
                      onBlur={handleSubmit}
                    >
                      <option value="" />
                      {general.users
                        .filter((cs) => cs.code_TYPE === 'CUST_TYPE')
                        .map((p, index) => (
                          <option key={index} value={p.code_ID}>{p.code_DESCRIPTION}</option>
                        ))}
                    </select>
                    {errors.custTypeCode && <p style={{ color: 'red', fontSize: 10 }}>{errors.custTypeCode}</p>}
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2" hidden>
                    <label className="lb-md" htmlFor="custCode">
                      Insured Code
                    </label>
                    <input
                      type="text"
                      className="form-control  "
                      id="custCode"
                      name="custCode"
                      placeholder="Customer Code"
                      value={customer.custCode}
                      onChange={handleInputChange}
                      readOnly
                    />
                  </div>
                </Col>
              </Row>
              <Row>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="initials">
                      Initials
                    </label>
                    <select className="form-control" id="initials" name="initials" value={customer.initials} onChange={handleInputChange}>
                      <option value="" />
                      <option value="Mr.">Mr.</option>
                      <option value="Mrs.">Mrs.</option>
                      <option value="Ms">Ms</option>
                      <option value="M/S">M/S</option>
                    </select>
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="shortName">
                      <small className="text-danger">* </small>Short Name
                    </label>
                    <input
                      type="text"
                      className="form-control  "
                      id="shortName"
                      name="shortName"
                      placeholder="Short Name"
                      value={customer.shortName}
                      onChange={handleInputChange}
                      onBlur={handleSubmit}
                    />
                    {errors.shortName && <p style={{ color: 'red', fontSize: 10 }}>{errors.shortName}</p>}
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="premiumCategory">
                      <small className="text-danger">* </small>Ministry
                    </label>
                    <select
                      className="form-control"
                      id="premiumCategory"
                      name="premiumCategory"
                      value={customer.premiumCategory}
                      onChange={handleInputChange}
                      onBlur={handleSubmit}
                    >
                      <option value="" />
                      {general.users
                        .filter((cs) => cs.code_TYPE === 'EMPLOYER_CODES')
                        .map((p, index) => (
                          <option key={index} value={p.code_ID}>
                            {p.code_DESCRIPTION}
                          </option>
                        ))}
                    </select>
                    {errors.premiumCategory && <p style={{ color: 'red', fontSize: 10 }}>{errors.premiumCategory}</p>}
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="relatedPartyYn">
                      <small className="text-danger">* </small>Related Party ?
                    </label>
                    <select
                      className="form-control"
                      id="relatedPartyYn"
                      name="relatedPartyYn"
                      value={customer.relatedPartyYn}
                      onChange={handleInputChange}
                      onBlur={handleSubmit}
                    >
                      <option value="" />
                      <option value="Y">YES</option>
                      <option value="N">NO</option>
                    </select>
                    {errors.relatedPartyYn && <p style={{ color: 'red', fontSize: 10 }}>{errors.relatedPartyYn}</p>}
                  </div>
                </Col>
              </Row>
              <Row>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="firstName">
                      <small className="text-danger">* </small>First Name
                    </label>
                    <input
                      type="text"
                      className="form-control  "
                      id="firstName"
                      name="firstName"
                      placeholder="First Name"
                      value={customer.firstName}
                      onChange={handleInputChange}
                      onBlur={handleSubmit}
                    />
                    {errors.firstName && <p style={{ color: 'red', fontSize: 10 }}>{errors.firstName}</p>}
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="middleName">
                      Middle Name
                    </label>
                    <input
                      type="text"
                      className="form-control  "
                      id="middleName"
                      name="middleName"
                      placeholder="Middle Name"
                      value={customer.middleName}
                      onChange={handleInputChange}
                    />
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="lastName">
                      Last Name
                    </label>
                    <input
                      type="text"
                      className="form-control  "
                      id="lastName"
                      name="lastName"
                      placeholder="Last Name"
                      value={customer.lastName}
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
                      className="form-control  "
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
                      className="form-control  "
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
                      className="form-control  "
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
                      className="form-control  "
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
                      className="form-control  "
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
                      className="form-control  "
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
                      className="form-control  "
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
                      className="form-control  "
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
                      className="form-control  "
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
                      className="form-control  "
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
                      className="form-control  "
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
                      className="form-control  "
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
                      className="form-control  "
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
                        <label className="lb-md" htmlFor="occupCode">
                          Occupation
                        </label>
                        <select
                          className="form-control"
                          id="occupCode"
                          name="occupCode"
                          value={customer.occupCode}
                          onChange={handleInputChange}
                        >
                          <option value={''} />
                          {general.users
                            .filter((cs) => cs.code_TYPE === 'OCCUP_CODES')
                            .map((p, index) => (
                              <option key={index} value={p.code_ID}>
                                {p.code_ID} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; {p.code_DESCRIPTION}
                              </option>
                            ))}
                        </select>
                      </div>
                    </Col>
                    <Col sm={6}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md" htmlFor="contactInitials">
                          Contact Initials
                        </label>
                        <select
                          className="form-control"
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
                      className="form-control  "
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
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="idType">
                      <small className="text-danger">* </small>ID Type
                    </label>
                    <select
                      className="form-control"
                      id="idType"
                      name="idType"
                      value={customer.idType}
                      onChange={handleInputChange}
                      onBlur={handleSubmit}
                    >
                      <option value="" />
                      {general.users
                        .filter((cs) => cs.code_TYPE === 'CUSTOMER_ID_TYPES')
                        .map((p, index) => (
                          <option key={index} value={p.code_ID}>{p.code_DESCRIPTION}</option>
                        ))}
                    </select>
                    {errors.idType && <p style={{ color: 'red', fontSize: 10 }}>{errors.idType}</p>}
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="idNumber">
                      <small className="text-danger">* </small>ID Number
                    </label>
                    <input
                      type="text"
                      className="form-control  "
                      id="idNumber"
                      name="idNumber"
                      placeholder="Id Number"
                      value={customer.idNumber}
                      onChange={handleInputChange}
                      onBlur={handleSubmit}
                    />
                    {errors.idNumber && <p style={{ color: 'red', fontSize: 10 }}>{errors.idNumber}</p>}
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="pinNumber">
                      <small className="text-danger">* </small>Pin Number
                    </label>
                    <input
                      type="text"
                      className="form-control  "
                      id="pinNumber"
                      name="pinNumber"
                      placeholder="Pin Number"
                      value={customer.pinNumber}
                      onChange={handleInputChange}
                      onBlur={handleSubmit}
                    />
                    {errors.pinNumber && <p style={{ color: 'red', fontSize: 10 }}>{errors.pinNumber}</p>}
                  </div>
                </Col>
              </Row>
              <Row>
                <Col sm={4}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="effectFromDate">
                      Effective From Date
                    </label>
                    <input
                      type="date"
                      className="form-control  "
                      id="effectFromDate"
                      name="effectFromDate"
                      value={customer.effectFromDate ? customer.effectFromDate.slice(0, 10) : ''}
                      placeholder="123"
                      onChange={handleInputChange}
                    />
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="effectToDate">
                      Effective To Date
                    </label>
                    <input
                      type="date"
                      className="form-control  "
                      id="effectToDate"
                      name="effectToDate"
                      value={customer.effectToDate ? customer.effectToDate.slice(0, 10) : ''}
                      placeholder="123"
                      onChange={handleInputChange}
                    />
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="businessSource">
                      <small className="text-danger">* </small>Business Source
                    </label>
                    <select
                      className="form-control"
                      id="businessSource"
                      name="businessSource"
                      value={customer.businessSource}
                      onChange={handleInputChange}
                      onBlur={handleSubmit}
                    >
                      <option value="" />
                      {general.users
                        .filter((cs) => cs.code_TYPE === 'BUSINESS_SOURCE')
                        .map((p, index) => (
                          <option key={index} value={p.code_ID}>
                            {p.code_ID} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; {p.code_DESCRIPTION}
                          </option>
                        ))}
                    </select>
                    {errors.businessSource && <p style={{ color: 'red', fontSize: 10 }}>{errors.businessSource}</p>}
                  </div>
                </Col>
              </Row>
              <Row>
                <Col sm={6}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="parentOrganization">
                      Parent Organization
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      id="parentOrganization"
                      name="parentOrganization"
                      placeholder="Parent Organization"
                      value={customer.parentOrganization}
                      onChange={handleInputChange}
                    />
                  </div>
                </Col>
                <Col sm={6}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="profilePhotoUrl">
                      Profile Image
                    </label>
                    <input
                      type="file"
                      className="form-control"
                      id="profilePhotoUrl"
                      name="profilePhotoUrl"
                      placeholder="sdf"
                      onChange={selectFile}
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
                      Staff Member ?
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
                    upload();
                  } else return;
                }}
              >
                Submit
              </Button>
            </Modal.Footer>
          </Modal>
        </Col>
      </Row>
    </React.Fragment>
  );
};

export default InsuredList;
