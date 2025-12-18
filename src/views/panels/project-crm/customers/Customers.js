import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCustomers } from './CustomerSlice';
import { Form, Row, Col, Card, Pagination, Button, Modal } from 'react-bootstrap';
import BTable from 'react-bootstrap/Table';
import Select from 'react-select';
import './custom.scss';

import { GlobalFilter } from '../GlobalFilter';
import { useTable, useSortBy, usePagination, useGlobalFilter } from 'react-table';
//import UserService from '../../../../services/user-service';

export const colourOptions = [
  { value: 'ocean', label: '... choose ...', color: '#00B8D9' },
  { value: 'blue', label: 'Blue', color: '#0052CC', isDisabled: true },
  { value: 'purple', label: 'Purple', color: '#5243AA' },
  { value: 'red', label: 'Red', color: '#FF5630', isFixed: true },
  { value: 'orange', label: 'Orange', color: '#FF8B00' },
  { value: 'yellow', label: 'Yellow', color: '#FFC400' },
  { value: 'green', label: 'Green', color: '#36B37E', isFixed: true },
  { value: 'forest', label: 'Forest', color: '#00875A' },
  { value: 'slate', label: 'Slate', color: '#253858' },
  { value: 'silver', label: 'Silver', color: '#666666' }
];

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
      initialState: { pageIndex: 0, pageSize: 10 }
    },
    useGlobalFilter,
    useSortBy,
    usePagination
  );

  return (
    <>
      <Row className="mb-3">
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
          <Button variant="success" className="btn-sm btn-round has-ripple ml-2" onClick={modalOpen}>
            <i className="feather icon-plus" /> Add Customer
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
                        <span className="feather icon-arrow-down text-muted float-right" />
                      ) : (
                        <span className="feather icon-arrow-up text-muted float-right" />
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

const Customers = () => {
  const columns = React.useMemo(
    () => [
      {
        Header: '#',
        accessor: 'custCode'
      },
      {
        Header: 'Company',
        accessor: 'cmpId'
      },
      {
        Header: 'Contact',
        accessor: 'contactPerson'
      },
      {
        Header: 'Email',
        accessor: 'email'
      },
      {
        Header: 'Phone',
        accessor: 'mobileNo'
      },
      {
        Header: 'Active',
        accessor: 'active'
      },
      {
        Header: 'Group',
        accessor: 'group'
      },
      {
        Header: 'Date',
        accessor: 'effectFrom'
      },
      {
        Header: 'Options',
        accessor: 'action'
      }
    ],
    []
  );

  //const data = React.useMemo(() => Customers, []);

  const initialState = {
    cmpId: 1,
    firstName: '',
    custClassCode: '',
    custTypeCode: '',
    premiumCategory: ''
  };

  const [isOpen, setIsOpen] = useState(false);
  const [customer, setCustomer] = useState(initialState);
  //const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});

  const user = useSelector((state) => state.user);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchCustomers());
  }, [dispatch]);

  console.log(user?.users)

  const handleInputChange = (event) => {
    event.preventDefault();
    const { name, value } = event.target;
    setCustomer({ ...customer, [name]: value });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setErrors(Validation())
    
    
  };

  const Validation = () => {
    let errors = {}

    if(customer.firstName && user?.users.find((p) => p.firstName === customer.firstName)) {
        errors.firstName = "name exist"
    } 

    return errors

}

 
    
    // console.log('testing = ', customer.firstName, user?.users.filter((p) => p.firstName === customer.firstName))
    // if (user?.users.filter((p) => p.firstName === customer.firstName)) {
    //   // error.firstName = 'First Name exist';
    // } else {
    //   // error.firstName = 'First Name not exist';
    // }


  // const saveCustomer = () => {
  //   var data = {
  //     cmpId: customer.cmpId,
  //     firstName: customer.firstName,
  //     custClassCode: customer.custClassCode,
  //     custTypeCode: customer.custTypeCode,
  //     premiumCategory: customer.premiumCategory
  //   };

  //   UserService.postCustomer(data)
  //     .then((response) => {
  //       setCustomer({
  //         cmpId: response.data.cmpId,
  //         firstName: response.data.firstName,
  //         custClassCode: response.data.custClassCode,
  //         custTypeCode: response.data.custTypeCode,
  //         premiumCategory: response.data.premiumCategory
  //       });
  //       setMessage(true);
  //       console.log(response.data);
  //       setIsOpen(false);
  //     })
  //     .catch((e) => {
  //       console.log(e);
  //       setMessage(e);
  //     });
  // };

  const openHandler = () => {
    setIsOpen(true);
  };

  return (
    <React.Fragment>
      <Row>
        <Col sm={12}>
          <Card>
            <Card.Header>
              <h5>Customers Summary</h5>
            </Card.Header>
            <Card.Body>
              
              <Row>
                <Col md={2} xs={6} className="border-right">
                  <h3>12</h3>
                  <span className="">Total Customers</span>
                </Col>
                <Col md={2} xs={6} className="border-right">
                  <h3>12</h3>
                  <span className="text-success">Active Customers</span>
                </Col>
                <Col md={2} xs={6} className="border-right">
                  <h3>0</h3>
                  <span className="text-danger">Inactive Customers</span>
                </Col>
                <Col md={2} xs={6} className="border-right">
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
                </Col>
              </Row>
            </Card.Body>
          </Card>
          <Card>
            <Card.Header>
              <Card.Title as="h5">Customer List</Card.Title>
            </Card.Header>
            <Card.Body>
              {user?.loading && <div>Loading...</div>}
              {!user?.loading && user?.error ? <div>Error: {user?.error}</div> : null}
              {!user?.loading && user?.users.length ? <Table columns={columns} data={user?.users} modalOpen={openHandler} /> : null}
            </Card.Body>
          </Card>

          {/* modal starts*/}

          {/* --------------new modal------------------- */}

          <Modal size="xl" show={isOpen} onHide={() => setIsOpen(false)}>
            <Form>
              <Modal.Header closeButton>
                <Modal.Title as="h5">New Customer</Modal.Title>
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
                    <div className="form-group fill pb-2" required>
                      <label className="lb-md" htmlFor="classification">
                        <small className="text-danger">* </small>Classification
                      </label>
                      <Select
                        className="basic-single service"
                        classNamePrefix="select"
                        defaultValue={colourOptions[0]}
                        name="classification"
                        options={colourOptions}
                      />
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="custType">
                        <small className="text-danger">* </small>Customer Type
                      </label>
                      <Select
                        className="basic-single service"
                        classNamePrefix="select"
                        defaultValue={colourOptions[0]}
                        name="custType"
                        options={colourOptions}
                      />
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="custCode">
                        Customer Code
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-lg"
                        id="custCode"
                        name="custCode"
                        placeholder="Customer Code"
                        value={'0000'}
                        readOnly
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={2}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="initials">
                        <small className="text-danger">* </small>Initials
                      </label>
                      <Select
                        className="basic-single service"
                        classNamePrefix="select"
                        defaultValue={colourOptions[0]}
                        name="initials"
                        options={colourOptions}
                      />
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="Sname">
                        <small className="text-danger">* </small>Short Name
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-lg"
                        id="Sname"
                        name="Sname"
                        placeholder="Short Name"
                        value={customer.middleName}
                      />
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="custCategory">
                        <small className="text-danger">* </small>Customer Category
                      </label>
                      <Select
                        className="basic-single service"
                        classNamePrefix="select"
                        defaultValue={colourOptions[0]}
                        name="custCategory"
                        options={colourOptions}
                      />
                    </div>
                  </Col>
                  <Col sm={2}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="relatedParty">
                        Related Party ?
                      </label>
                      <Select
                        className="basic-single service"
                        classNamePrefix="select"
                        defaultValue={colourOptions[0]}
                        name="relatedParty"
                        options={colourOptions}
                      />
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
                        className="form-control form-control-lg"
                        id="firstName"
                        name="firstName"
                        placeholder="First Name"
                        value={customer.firstName}
                        onChange={handleInputChange}
                        onBlur={handleSubmit}
                      />
                      {errors.firstName && <p style={{ color: 'red', fontSize: 10}}>{errors.firstName}</p>}
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="mname">
                        Middle Name
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-lg"
                        id="mname"
                        name="mname"
                        placeholder="Middle Name"
                        value={customer.middleName}
                      />
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="lname">
                        Last Name
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-lg"
                        id="lname"
                        name="lname"
                        placeholder="Last Name"
                        value={customer.lastName}
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="region">
                        Region
                      </label>
                      <Select
                        className="basic-single service"
                        classNamePrefix="select"
                        defaultValue={colourOptions[0]}
                        name="region"
                        options={colourOptions}
                      />
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="county">
                        County
                      </label>
                      <Select
                        className="basic-single service"
                        classNamePrefix="select"
                        defaultValue={colourOptions[0]}
                        name="county"
                        options={colourOptions}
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
                        className="form-control form-control-lg"
                        id="country"
                        name="country"
                        placeholder="Country"
                        value={customer.lastName}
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
                        className="form-control form-control-lg"
                        id="postalAddress"
                        name="postalAddress"
                        placeholder="Postal Address"
                        value={customer.lastName}
                      />
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="postalCode">
                        Postal Code
                      </label>
                      <Select
                        className="basic-single service"
                        classNamePrefix="select"
                        defaultValue={colourOptions[0]}
                        name="postalCode"
                        options={colourOptions}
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
                        className="form-control form-control-lg"
                        id="town"
                        name="town"
                        placeholder="Town"
                        value={customer.lastName}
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
                        className="form-control form-control-lg"
                        id="nationality"
                        name="nationality"
                        placeholder="Nationality"
                        value={customer.lastName}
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
                        className="form-control form-control-lg"
                        id="website"
                        name="website"
                        placeholder="Website"
                        value={customer.lastName}
                      />
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="defaultBranch">
                        Default Branch
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-lg"
                        id="defaultBranch"
                        name="defaultBranch"
                        placeholder="Default Branch"
                        value={customer.lastName}
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="email">
                        Email
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-lg"
                        id="email"
                        name="email"
                        placeholder="Email"
                        value={customer.lastName}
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
                        className="form-control form-control-lg"
                        id="telephoneNo"
                        name="telephoneNo"
                        placeholder="Telephone Number"
                        value={customer.lastName}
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
                        className="form-control form-control-lg"
                        id="mobileNo"
                        name="mobileNo"
                        placeholder="Mobile Number"
                        value={customer.lastName}
                      />
                    </div>
                  </Col>
                </Row>

                <Row>
                  <Col sm={6}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="physicalAddress">
                        <small className="text-danger">* </small>Physical Address
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-lg"
                        id="PhysicalAddress"
                        name="PhysicalAddress"
                        placeholder="Physical Address"
                      />
                    </div>
                    <Row>
                      <Col sm={6}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md" htmlFor="occupation">
                            Occupation
                          </label>
                          <Select
                            className="basic-single service"
                            classNamePrefix="select"
                            defaultValue={colourOptions[0]}
                            name="occupation"
                            options={colourOptions}
                          />
                        </div>
                      </Col>
                      <Col sm={6}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md" htmlFor="contactInitials">
                            Contact Initials
                          </label>
                          <Select
                            className="basic-single service"
                            classNamePrefix="select"
                            defaultValue={colourOptions[0]}
                            name="contactInitials"
                            options={colourOptions}
                          />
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
                        className="form-control form-control-lg"
                        id="contactPerson"
                        name="contactPerson"
                        rows="5"
                        placeholder="Contact Person & Position"
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="idType">
                        <small className="text-danger">* </small>Id Type
                      </label>
                      <Select
                        className="basic-single service"
                        classNamePrefix="select"
                        defaultValue={colourOptions[0]}
                        name="idType"
                        options={colourOptions}
                      />
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="idNumber">
                        <small className="text-danger">* </small>ID Number
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-lg"
                        id="idNumber"
                        name="idNumber"
                        placeholder="Id Number"
                        value={customer.custClassCode}
                        onChange={handleInputChange}
                      />
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="pinNumber">
                        <small className="text-danger">* </small>Pin Number
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-lg"
                        id="pinNumber"
                        name="pinNumber"
                        placeholder="Pin Number"
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={4}>
                    {/* <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="fromDate">
                      Effective From Date
                    </label>
                    <Datetime
                      ClassName="datePicker"
                      timeFormat={false}
                      inputProps={{ placeholder: 'mm-dd-yyyy' }}
                      name="fromDate"
                      id="fromDate"
                    />
                  </div> */}
                    <div className="form-group pb-2 fill">
                      <label className="lb-md" htmlFor="fdate">
                        Effective From Date
                      </label>
                      <input type="date" className="form-control form-control-lg" id="fdate" name="fdate" placeholder="123" />
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md" htmlFor="tdate">
                        Effective To Date
                      </label>
                      <input type="date" className="form-control form-control-lg" id="tdate" name="tdate" placeholder="123" />
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="businessSource">
                        <small className="text-danger">* </small>Business Source
                      </label>
                      <Select
                        className="basic-single service"
                        classNamePrefix="select"
                        defaultValue={colourOptions[0]}
                        name="businessSource"
                        options={colourOptions}
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={6}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="Period">
                        Parent Organization
                      </label>
                      <input type="text" className="form-control form-control-lg" id="Period" placeholder="Membership Period" />
                    </div>
                  </Col>
                  <Col sm={6}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="Icon">
                        Profile Image
                      </label>
                      <input type="file" className="form-control" id="Icon" placeholder="sdf" />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={2}>
                    <div className="custom-control custom-switch custom-control-inline">
                      <input type="checkbox" className="custom-control-input" id="customswitch1" />
                      <label className="custom-control-label mx-2" htmlFor="customswitch1">
                        Frozen ?
                      </label>
                    </div>
                  </Col>
                  <Col sm={2}>
                    <div className="custom-control custom-switch custom-control-inline">
                      <input type="checkbox" className="custom-control-input" id="customswitch2" />
                      <label className="custom-control-label mx-2" htmlFor="customswitch2">
                        Staff Member ?
                      </label>
                    </div>
                  </Col>
                </Row>
              </Modal.Body>
              <Modal.Footer>
                <Button variant="danger" onClick={() => { 
                  setIsOpen(false);
                  setErrors({});
                  }}>
                  Clear
                </Button>
                <Button variant="primary">
                  Submit
                </Button>
              </Modal.Footer>
            </Form>
          </Modal>
        </Col>
      </Row>
    </React.Fragment>
  );
};

export default Customers;
