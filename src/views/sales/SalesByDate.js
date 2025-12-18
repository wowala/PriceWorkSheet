import React, { useState, useEffect } from 'react';
import DatePicker from "react-datepicker";
import { Row, Col, Card, Button } from 'react-bootstrap';
import { NavLink } from 'react-router-dom';
import moment from 'moment';
import DataTable from 'react-data-table-component';
import useAuth from '../../hooks/useAuth';
import '../custom.scss';
import "react-datepicker/dist/react-datepicker.css";
import CsvDownloader from 'react-csv-downloader';

import UserService from '../../services/user-service';



const SalesByDate = () => {

  const { user, logout } = useAuth();
  const [userSales, setUserSales] = useState([]);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const [search, setSearch] = useState('');
  const [fillRecords, setFillRecoreds] = useState([]);
  const [currUser, setCurrUser] = useState([]);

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


  let maximumDate = new Date();

  const getDateSales = () => {
    UserService.getSalesByDate(cmpId, user?.id, moment(startDate).format('DD-MM-YYYY'))
      .then((response) => {
        setUserSales(response.data);
        setFillRecoreds(response.data);
      })
      .catch((e) => {
        console.log(e);
      });

  };

  const handleSubmit = (e, sdate, edate) => {

    let s_date = new Date(sdate);
    let e_date = new Date(edate);
    UserService.getSalesByDate(cmpId, user?.id, moment(s_date).format('DD-MM-YYYY'), moment(e_date).format('DD-MM-YYYY'))
      .then((response) => {
        setUserSales(response.data);
        setFillRecoreds(response.data);
      })
      .catch((e) => {
        console.log(e);
      });

  };


  useEffect(() => {
    getDateSales();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const result = userSales.filter((item) => {
      if (!search.includes('\\')) {
        return (
          item.branchname && item.branchname.toLowerCase().match(search.toLowerCase())

        );
      } else return '';
    });
    setFillRecoreds(result);
  }, [search, userSales]);

  const columns = [
    {
      id: 'branchcode',
      displayName: 'Branch Code'
    },
    {
      id: 'branchname',
      displayName: 'Branch Name'
    },
    {
      id: 'collectiondate',
      displayName: 'Collection Date'
    },
    {
      id: 'approveddate',
      displayName: 'Submission Date'
    },
    {
      id: 'cashsale',
      displayName: 'Cash Sale'
    },
    {
      id: 'hpsale',
      displayName: 'HP Sale'
    },
    {
      id: 'cssale',
      displayName: 'CS Sale'
    }
    ,
    {
      id: 'totalsale',
      displayName: 'Total Sale'
    }
    ,
    {
      id: 'deposit',
      displayName: 'Deposit'
    }
    ,
    {
      id: 'installment',
      displayName: 'Installment'
    }
    ,
    {
      id: 'cashcollection',
      displayName: 'Cash Collection'
    }
    ,
    {
      id: 'totalcollection',
      displayName: 'Total Collection'
    }

  ]


  const PQColumns = [
    {
      name: 'Branch Code',
      selector: (row) => row.branchcode,
      sortable: true,
      style: { justifyContent: 'left' }
    },
    {
      name: 'Branch Name',
      selector: (row) => row.branchname,
      sortable: true,
      style: { justifyContent: 'left' }
    },
    {
      name: 'Collection Date',
      selector: (row) => row.collectiondate,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Submission Date',
      selector: (row) => row.approveddate,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'center' }
    },
    {
      name: 'Cash Sale',
      selector: (row) => row.cashsale,
      sortable: true,
      style: { justifyContent: 'center' }
    },
    {
      name: 'Hire Purchase Sale',
      selector: (row) => row.hpsale,
      sortable: true,
      width: '9rem',
      style: { justifyContent: 'center' }
    },
    {
      name: 'CS Sale',
      selector: (row) => row.cssale,
      sortable: true,
      style: { justifyContent: 'center' }
    },
    {
      name: 'Total Sale',
      selector: (row) => row.totalsale,
      sortable: true,
      style: { justifyContent: 'center' }
    },
    {
      name: 'Deposit',
      selector: (row) => row.deposit,
      sortable: true,
      style: { justifyContent: 'center' }
    },
    {
      name: 'Installment',
      selector: (row) => row.installment,
      sortable: true,
      style: { justifyContent: 'center' }
    },
    {
      name: 'Cash Collection',
      selector: (row) => row.cashcollection,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'center' }
    },
    {
      name: 'Total Collection',
      selector: (row) => row.totalcollection,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'center' }
    }

  ];

  const estilos = {
    headCells: {
      style: {
        paddingLeft: '5px',
        paddingRight: '0px',
        fontWeight: 'bold',
        justifyContent: 'left',
        fontSize: '22'
      },
      draggingStyle: {
        cursor: 'move'
      }
    },
    cells: {
      style: {
        fontSize: '10px',
        paddingLeft: '5px',
        paddingRight: '0px',
        wordBreak: 'break-word'
      },
      draggingStyle: {}
    },
    rows: {
      style: {
        fontFamily: 'arial',
        fontSize: '14px',
        fontWeight: 0,
        minHeight: '35px',
        '&:not(:last-of-type)': {
          borderBottomStyle: 'solid',
          borderBottomWidth: '1px'
        }
      },
      denseStyle: {
        minHeight: '32px'
      },
      selectedHighlightStyle: {
        // use nth-of-type(n) to override other nth selectors
        '&:nth-of-type(n)': {}
      },
      highlightOnHoverStyle: {
        transitionDuration: '0.15s',
        transitionProperty: 'background-color',
        outlineStyle: 'solid',
        outlineWidth: '1px'
      },
      stripedStyle: {}
    }
  };


  return (
    <React.Fragment>
      {currUser&&currUser?.id ? (
        <>
          <Row>
            <Card className="user-profile-list">
              <Card.Body className="p-0">
                <Row>
                  <Col sm={2}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="collectDate">
                        START DATE:
                      </label>
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <DatePicker
                        type="text"
                        className="form-control form-control-sm"
                        name="collectDate"
                        id="collectDate"
                        showIcon
                        dateFormat="dd/MM/yyyy"
                        maxDate={maximumDate}
                        selected={startDate} onChange={(date, e) => { setStartDate(date); }} />
                    </div>
                  </Col>
                  <Col sm={2}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="collectDate">
                        END DATE:
                      </label>
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <DatePicker
                        type="text"
                        className="form-control form-control-sm"
                        name="collectDate"
                        id="collectDate"
                        showIcon
                        dateFormat="dd/MM/yyyy"
                        maxDate={maximumDate}
                        selected={endDate} onChange={(date, e) => { setEndDate(date); }} />
                    </div>
                  </Col>

                </Row>
                <Row className="mt-2 text-end">
                  <Col sm={6}></Col>
                  <Col sm={4}>
                    <Button
                      style={{
                        border: '2px solid #4099ff',
                        float: 'right',
                        padding: '0.375rem 0.95rem',
                        fontWeight: 400,
                        textAlign: 'center',
                        fontSize: '0.875rem',
                        borderRadius: '5px'
                      }}
                      onClick={(event) => {
                        handleSubmit(event, startDate, endDate);
                      }}
                    >
                      VIEW SALES
                    </Button>
                  </Col>
                </Row>
                <Row>
                  <Col sm={1}></Col>
                  <Col sm={3}>
                  </Col>
                </Row>
                <Row>
                  <Col sm={12}>
                    <DataTable
                      columns={PQColumns}
                      data={fillRecords}
                      dense
                      fixedHeader
                      pagination
                      striped
                      highlightOnHover
                      bordered
                      size="sm"
                      subHeader
                      subHeaderAlign='left'
                      subHeaderComponent={
                        <div className='row w-100'>
                          <div className='col-md-6 text-start'>
                            <CsvDownloader
                              style={{ fontSize: '15px', backgroundColor: 'grey', color: 'white', marginLeft: '0px' }}
                              filename={"SalesByDate" + moment(new Date()).format('DDMMYYYYHHmm')}
                              extension=".csv"
                              separator=","
                              columns={columns}
                              datas={fillRecords}
                              text="Export csv"
                            />
                          </div>
                          <div className='col-md-6 text-end'>
                            <input
                              type="text"
                              className="form-control text-end"
                              placeholder="Search..."
                              style={{}}
                              autoFocus
                              value={search}
                              onChange={(e) => setSearch(e.target.value)}
                            />
                          </div>
                        </div>
                      }
                      customStyles={estilos}
                    ></DataTable>
                  </Col>
                </Row>

              </Card.Body>
            </Card>
          </Row>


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
    </React.Fragment>
  );
};

export default SalesByDate;
