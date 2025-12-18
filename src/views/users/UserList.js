import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Pagination, Button, Modal } from 'react-bootstrap';
import BTable from 'react-bootstrap/Table';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUsers } from '../../data/user/UserSlice';
import image from '../../assets/images/user/user-3.png';

import styled from 'styled-components';
import './custom.scss';

import { GlobalFilter } from '../../components/Auth/GlobalFilter';

import { useTable, useSortBy, usePagination, useGlobalFilter } from 'react-table';
import StepOne from './StepOne';
import StepTwo from './StepTwo';
// import makeData from '../../data/userListData';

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
      initialState: { pageIndex: 0, pageSize: 10 }
    },
    useGlobalFilter,
    useSortBy,
    usePagination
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
            <i className="feather icon-plus" /> Add User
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

const UserList = () => {
  const user = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const [isOpen, setIsOpen] = useState(false);
  const [data1, setData1] = useState({
    firstName: '',
    lastName: '',
    gender: '',
    email: '',
    emailConfirm: '',
    city: '',
    state: ''
  });
  const [currentStep, setCurrentStep] = useState(0);

  const makeRequest = (formData) => {
    console.log('form submitted', formData);
  };

  const handleNextStep = (newData, final = false) => {
    setData1((prev) => ({ ...prev, ...newData }));

    if (final) {
      makeRequest(newData);
      return;
    }
    setCurrentStep((prev) => prev + 1);
  };

  const handlePrevStep = (newData) => {
    setData1((prev) => ({ ...prev, ...newData }));
    setCurrentStep((prev) => prev - 1);
  };

  const steps = [<StepOne next={handleNextStep} data1={data1} />, <StepTwo next={handleNextStep} prev={handlePrevStep} data1={data1} />];

  const openHandler = () => {
    setIsOpen(true);
  };

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  console.log(data1);

  const columns = React.useMemo(
    () => [
      {
        Header: 'Name',
        accessor: ({ longName, email, photoUrl }) => (
          <div className="d-inline-block align-middle">
            {photoUrl ? (
              <img src={photoUrl} alt="user" className="img-radius align-top m-r-15" style={{ width: '40px' }} />
            ) : (
              <img src={image} alt="user" className="img-radius align-top m-r-15" style={{ width: '40px' }} />
            )}
            <div className="d-inline-block">
              <h6 className="m-b-0 m_title">{longName}</h6>
              <span className="m-b-0 text-lowercase">{email}</span>
            </div>
          </div>
        )
      },
      {
        Header: 'Position',
        accessor: ({ title }) => <span className="m-b-0 text-lowercase">{title}</span>
      },
      {
        Header: 'Date',
        accessor: 'creationDate'
      },
      {
        Header: 'Status',
        accessor: ({ status }) => (
          <>
            {status === 'A' ? (
              <div>
                <span className="badge bg-success">Active</span>
                <div className="overlay-edit">
                  <Link
                    to={
                      {
                        pathname: `/pdfviewer/pdfviewer-list/${status}`
                        // state: { user: user?.users.find((cs) => cs.custId === custId)}
                      }
                    }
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
            ) : (
              <div>
                <span className="badge bg-danger">Inactive</span>
                <div className="overlay-edit">
                  <Link
                    to={
                      {
                        // pathname: `/customers/customer/${''}`
                        // state: { user: user?.users.find((cs) => cs.custId === custId)}
                      }
                    }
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
            )}
          </>
        )
      }
    ],
    []
  );

  // const data = React.useMemo(() => makeData(100), []);
  // console.log(data[1]);

  return (
    <React.Fragment>
      <Row>
        <Col sm={12}>
          <Card className="user-profile-list">
            <Card.Body className="p-0">
              <Styles>
                <Table columns={columns} data={user?.users} modalOpen={openHandler} />
              </Styles>
            </Card.Body>
          </Card>
          {/* --------------new modal------------------- */}

          <Modal
            size="xl"
            show={isOpen}
            onHide={() => {
              setIsOpen(false);
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6">Company Details</Modal.Title>
            </Modal.Header>
            <Modal.Body>{steps[currentStep]}</Modal.Body>
          </Modal>
        </Col>
      </Row>
    </React.Fragment>
  );
};

export default UserList;
