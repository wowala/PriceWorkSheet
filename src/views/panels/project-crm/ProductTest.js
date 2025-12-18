import React, { useState, useEffect } from 'react';
import {Row, Col, Card, Pagination, Button, Modal } from 'react-bootstrap';
import BTable from 'react-bootstrap/Table';

import { GlobalFilter } from './GlobalFilter';

import { useTable, useSortBy, usePagination, useGlobalFilter } from 'react-table';
//import makeData from '../../../data/projectData';
import UserService from "../../../services/user-service";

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
          {/* <Button variant="success" className="btn-sm btn-round has-ripple ml-2" onClick={modalOpen}>
            <i className="feather icon-plus" /> Add Customer
          </Button> */}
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
        Header: 'Product',
        accessor: 'productName'
      },
      {
        Header: 'Description',
        accessor: 'description'
      },
    ],
    []
  );

  //const data = React.useMemo(() => Customers, []);

  const [isOpen, setIsOpen] = useState(false);
  const [cust, setCust] = useState([]);


  
  useEffect(() => {
    retrieveCust();
  }, []);

  const retrieveCust = () => {
    UserService.getProduct()
      .then((response) => {
        JSON.stringify(response);
        console.log(response.data);
        setCust(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };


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
              <Table columns={columns} data={cust} modalOpen={openHandler} />
            </Card.Body>
          </Card>
          <Modal size="xl" show={isOpen} onHide={() => setIsOpen(false)}>
            <Modal.Header closeButton>
              <Modal.Title as="h5">Add Customers</Modal.Title>
            </Modal.Header>
            <Modal.Body>
            
              <Row>
                <Col>
                  <div className="form-group fill" hidden>
                    <label className="lb-md" htmlFor="Company">
                      <small className="text-danger">* </small>Company
                    </label>
                    <input type="text" className="form-control" id="Company" placeholder="Company" defaultValue={1}/>
                  </div>
                  <div className="form-group fill">
                    <label className="lb-md" htmlFor="VAT">
                     First Name
                    </label>
                    <input type="text" className="form-control" id="firstName" name='firstName' placeholder="First Name" />
                  </div>
                  <div className="form-group fill">
                    <label className="lb-md" htmlFor="Phone">
                      Customer Class Code
                    </label>
                    <input type="text" className="form-control" id="custClassCode" name='custClassCode' placeholder="Code"  />
                  </div>
                  <div className="form-group fill">
                    <label className="lb-md" htmlFor="Website">
                      Customer Type code
                    </label>
                    <input type="text" className="form-control" id="custTypeCode" name='custTypeCode' placeholder="Type" />
                  </div>
                  <div className="form-group fill">
                    <label className="lb-md" htmlFor="Groups">
                      Premium Category
                    </label>
                    <select className="form-control" id="premiumCategory" name='premiumCategory' >
                      <option value="" />
                      <option value="A">Annually</option>
                      <option value="S">Semi-Annually</option>
                      <option value="M">Monthly</option>
                    </select>
                  </div>
                  <div className="form-group fill">
                    <label className="lb-md" htmlFor="Website">
                      Product Name
                    </label>
                    <input type="text" className="form-control" id="productName" name='productName' placeholder="name" />
                  </div>

                  <div className="form-group fill">
                    <label className="lb-md" htmlFor="Website">
                      Product Description
                    </label>
                    <input type="text" className="form-control" id="description" name='description' placeholder="description"/>
                  </div>
           
            
                </Col>
             
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="danger" onClick={() => setIsOpen(false)}>
                Clear
              </Button>
              <Button variant="primary">Save & Create Contact</Button>
              <Button variant="primary">Submit</Button>
            </Modal.Footer>
          </Modal>
        </Col>
      </Row>
    </React.Fragment>
  );
};

export default Customers;
