/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import { Row, Col, Card, Button, Modal } from 'react-bootstrap';
import DataTable from 'react-data-table-component';
import { NavLink } from 'react-router-dom';
import moment from 'moment';
import useAuth from '../../hooks/useAuth';
import '../custom.scss';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import 'react-datepicker/dist/react-datepicker.css';

import UserService from '../../services/user-service';

const SelectShop = () => {
  const initialState = {
    cashSales: '',
    hpSales: '',
    csSales: '',
    cashDeposit: '',
    installment: '',
    cashCollection: ''
  };

  const { user, logout } = useAuth();
  const [saleModal, setSaleModal] = useState(false);
  const [shopData, setShopData] = useState([]);
  const [userShops, setUserShops] = useState([]);
  const [fillRecords, setFillRecords] = useState([]);
  const [daySales, setDaySales] = useState([]);
  const [shopSales, setShopSales] = useState(initialState);
  const [totalSale, setTotalSale] = useState(0);
  const [hideLine, setHideLine] = useState('hidden');
  const [hideRequired, setHideRequired] = useState('hidden');
  const [hideTotal, setHideTotal] = useState('hidden');
  const [totalCollection, setTotalCollection] = useState(0);
  const [success, setSuccess] = useState('hidden');
  const [fail, setFail] = useState('hiddlen');
  const [failerror, setFailerror] = useState('');
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const [search, setSearch] = useState('');
  const [maxDate, setMaxDate] = useState(new Date());
  const [minDate, setMinDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [approvalStatus, setApprovalStatus] = useState('');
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

  const getUserShops = () => {
    UserService.getUserShops(user?.id)
      .then((response) => {
        setUserShops(response.data);
        setFillRecords(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };


  const isWeekday = (date) => {
    const day = date.getDay();
    return day !== 0;
  };



  // const getMaximumDate = (branchcode) => {
  //   UserService.getMaxDate(cmpId, branchcode)
  //     .then((response) => {
  //       setNextDate(new Date(response.data));
  //     })
  //     .catch((e) => {
  //       console.log(e);
  //     });
  // };

  const getSaleApprpovalStatus = (branchcode) => {
    UserService.getSaleStatus(cmpId, branchcode)
      .then((response) => {
        setApprovalStatus(response.data);
        // let collection_date = nextDate;
      })
      .catch((e) => {
        console.log(e);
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

  const getDaySales = async (branch, collectiondate, cmp_id) => {
    let DateOfSale = moment(collectiondate).format('MM-DD-YYYY');
    await UserService.getDaySales(branch, DateOfSale, cmp_id)
      .then((response) => {
        setDaySales(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const handleSubmit = (event, branch_code, collection_date, cmp_id) => {
    event.preventDefault();

    if (approvalStatus === 'ALL APPROVED') {
      getDaySales(branch_code, collection_date, cmp_id);
      setHideLine('hidden');
      setHideRequired('hidden');
      setHideTotal('hidden');
      setFail('hidden');
      setSuccess('hidden');
      if (
        shopSales.cashSales === '' ||
        shopSales.hpSales === '' ||
        shopSales.csSales === '' ||
        shopSales.cashDeposit === '' ||
        shopSales.installment === '' ||
        shopSales.cashCollection === ''
      ) {
        setHideRequired('');
      } else if (daySales.length !== 0) {
        setHideLine('');
      } else {
        saveCustomer();
      }
    } else {
      setSaleModal(false);
      sweetAlertHandler({
        title: 'Confirmation!!',
        type: 'danger',
        text: 'There are pending sales for this shop that have not been approved. Approve them or delete before capturing new sales'
      });
    }
  };

  const saveCustomer = (messages) => {
    var data = {
      branchCode: shopData[1],
      collectionDate: new Date(selectedDate),
      cashSale: shopSales.cashSales,
      hpSale: shopSales.hpSales,
      csSale: shopSales.csSales,
      totalSale: totalSale,
      deposit: shopSales.cashDeposit,
      installment: shopSales.installment,
      cashCollection: shopSales.cashCollection,
      totalCollection: totalCollection,
      createdBy: user?.id,
      status: 'PENDING',
      cmpId: cmpId,
      shopName: shopData[2]
    };

    UserService.postSale(data)
      .then((response) => {
        setSaleModal(false);
        setSuccess('');
      })
      .catch((e) => {
        setSaleModal(false);
        setFail('');
        setFailerror(e);
      });
  };

  useEffect(() => {
    getUserShops();
    var y = new Date();

    y.setDate(y.getDate() - 1);

    const day = y.getDay();
    if (day === 0) {
      y.setDate(y.getDate() - 1);
    }

    setMaxDate(y);
    setSelectedDate(y);
    var d = new Date();
    d.setDate(d.getDate() - 6);
    setMinDate(d);
  }, []);

  useEffect(() => {
    const result = userShops.filter((item) => {
      if (!search.includes('\\')) {
        return (
          item?.branch_CODE.toString().toLowerCase().match(search.toLowerCase()) ||
          item?.branch_NAME.toLowerCase().match(search.toLowerCase())
        );
      } else return '';
    });
    setFillRecords(result);
  }, [search, userShops]);

  const getData = (row) => {
    console.log(row);
    if (row.can_SELL_YN === 'N') {
      sweetAlertHandler({
        title: 'Refused!!',
        type: 'danger',
        text: 'You are not allowed to capture sales from this shop'
      });
    }
    else {
      let shopData = [row.branch_CODE, row.branch_NAME];
      setShopData((item) => [1, ...shopData]);
      // maxDate();
      getDaySales(row.branch_CODE, selectedDate, cmpId);
      setSaleModal(true);
      setShopSales(initialState);
      setTotalSale(0);
      setTotalCollection(0);
      setHideLine('hidden');
      setHideRequired('hidden');
      setHideTotal('hidden');
    }
  };
  const handleInputChange = (e) => {
    e.preventDefault();
    setDaySales([]);
    const { name, value } = e.target;
    setShopSales({ ...shopSales, [name]: value });
    getDaySales(shopData[1], selectedDate, cmpId);
  };
  const updateSaleData = (e) => {
    e.preventDefault();
    setDaySales([]);
    getDaySales(shopData[1], selectedDate, cmpId);
  };

  const calculateTotals = (e, val) => {
    const { name } = e.target;

    if (name === 'cashSales') {
      let totSales = Number(val) + Number(shopSales.hpSales) + Number(shopSales.csSales);
      setTotalSale(totSales);
    }
    if (name === 'hpSales') {
      let totSales = Number(val) + Number(shopSales.cashSales) + Number(shopSales.csSales);
      setTotalSale(totSales);
    }
    if (name === 'csSales') {
      let totSales = Number(val) + Number(shopSales.cashSales) + Number(shopSales.hpSales);
      setTotalSale(totSales);
    }

    if (name === 'cashDeposit') {
      let totCollection = Number(val) + Number(shopSales.cashCollection) + Number(shopSales.installment);
      setTotalCollection(totCollection);
    }

    if (name === 'installment') {
      let totCollection = Number(val) + Number(shopSales.cashCollection) + Number(shopSales.cashDeposit);
      setTotalCollection(totCollection);
    }

    if (name === 'cashCollection') {
      let totCollection = Number(val) + Number(shopSales.installment) + Number(shopSales.cashDeposit);
      setTotalCollection(totCollection);
    }
  };
  const PQColumns = [
    {
      name: 'Shop No',
      selector: (row) => row.branch_CODE,
      sortable: true,
      width: '5rem',
      style: { justifyContent: 'left', marginLeft: '5px' }
    },
    {
      name: 'Branch Name',
      selector: (row) => row.branch_NAME,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left', marginLeft: '5px' }
    },
    {
      name: 'Capture',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => {
              getSaleApprpovalStatus(row.branch_CODE);
              getData(row);
            }}
          >
            Capture Sales
          </Button>
        </div>
      )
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
            <Card className="user-profile-list" style={{ marginBottom: '0px' }}>
              <Card.Body className="p-0">
                <Row>
                  <Col sm={12}>
                    <p style={{ color: 'green', fontSize: 10 }} hidden={success}>
                      Sale data submitted successfully
                    </p>
                  </Col>
                </Row>

                <Row>
                  <Col sm={12}>
                    <p style={{ color: 'red', fontSize: 10 }} hidden={fail}>
                      Failed to submit because of: {failerror}
                    </p>
                  </Col>
                </Row>
                <Row>
                  <Col sm={6}>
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
                      subHeaderComponent={
                        <input
                          type="text"
                          className="form-control w-25"
                          placeholder="Search..."
                          autoFocus
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                      }
                      customStyles={estilos}
                    ></DataTable>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Row>
          {saleModal === true ? (
            <Modal
              size="lg"
              show={saleModal}
              onHide={() => {
                setSaleModal(false);
                // setCustomer(initialState);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">NEW CASH SALE</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <div>
                  <div className=" card p-3">
                    <Card className="user-profile-list">
                      <Card.Body className="p-2">
                        <div className="fieldset">
                          <div className="legend text-dark" style={{ fontSize: '13px' }}>
                            INFO
                          </div>
                          <Row>
                            <Col sm={4}>
                              <div className="form-group fill pb-2">
                                <Row>
                                  <Col sm={4}>
                                    <label className="lb-md" htmlFor="collectDate">
                                      DATE
                                    </label>
                                  </Col>
                                </Row>
                                <Row>
                                  <Col sm={12}>
                                    <DatePicker
                                      type="text"
                                      className="form-control form-control-sm"
                                      name="collectDate"
                                      id="collectDate"
                                      showIcon
                                      dateFormat="dd/MM/yyyy"
                                      maxDate={maxDate}
                                      minDate={minDate}
                                      selected={selectedDate}
                                      filterDate={isWeekday}
                                      onChange={(date, e) => {
                                        setSelectedDate(date);
                                        updateSaleData(e);
                                      }}
                                    />
                                  </Col>
                                </Row>
                              </div>
                            </Col>
                            <Col sm={4}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md" htmlFor="shopNo">
                                  SHOP NO
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-control-sm"
                                  id="shopNo"
                                  name="shopNo"
                                  value={shopData[1]}
                                  placeholder="Shop No"
                                  readOnly="true"
                                />
                              </div>
                            </Col>
                            <Col sm={4}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md" htmlFor="shopName">
                                  SHOP NAME
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-control-sm"
                                  id="shopName"
                                  name="shopName"
                                  value={shopData[2]}
                                  placeholder="Shop name"
                                  readOnly="true"
                                />
                              </div>
                            </Col>
                          </Row>
                        </div>
                        <div className="fieldset mt-3">
                          <div className="legend text-dark" style={{ fontSize: '13px' }}>
                            SALES
                          </div>
                          <Row>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md" htmlFor="cashSales">
                                  CASH
                                </label>
                                <input
                                  type="number"
                                  className="form-control form-control-sm"
                                  id="cashSales"
                                  name="cashSales"
                                  value={shopSales.cashSales}
                                  onChange={(e) => {
                                    handleInputChange(e);
                                    calculateTotals(e, e.target.value);
                                  }}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md" htmlFor="hpSales">
                                  HIRE PURCHASE
                                </label>
                                <input
                                  type="number"
                                  className="form-control form-control-sm"
                                  id="hpSales"
                                  name="hpSales"
                                  value={shopSales.hpSales}
                                  onChange={(e) => {
                                    handleInputChange(e);
                                    calculateTotals(e, e.target.value);
                                  }}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md" htmlFor="csSales">
                                  C.S
                                </label>
                                <input
                                  type="number"
                                  className="form-control form-control-sm"
                                  id="csSales"
                                  name="csSales"
                                  value={shopSales.csSales}
                                  onChange={(e) => {
                                    handleInputChange(e);
                                    calculateTotals(e, e.target.value);
                                  }}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md" htmlFor="totalSales">
                                  TOTAL SALES
                                </label>
                                <input
                                  type="number"
                                  className="form-control form-control-sm"
                                  id="totalSales"
                                  name="totalSales"
                                  value={totalSale}
                                  readOnly
                                />
                              </div>
                            </Col>
                          </Row>
                        </div>
                        <div className="fieldset mt-3">
                          <div className="legend text-dark" style={{ fontSize: '13px' }}>
                            CASH COLLECTION
                          </div>
                          <Row>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md" htmlFor="cashDeposit">
                                  DEPOSIT
                                </label>
                                <input
                                  type="number"
                                  className="form-control form-control-sm"
                                  id="cashDeposit"
                                  name="cashDeposit"
                                  value={shopSales.cashDeposit}
                                  onChange={(e) => {
                                    handleInputChange(e);
                                    calculateTotals(e, e.target.value);
                                  }}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md" htmlFor="installment">
                                  INSTALLMENT
                                </label>
                                <input
                                  type="number"
                                  className="form-control form-control-sm"
                                  id="installment"
                                  name="installment"
                                  value={shopSales.installment}
                                  onChange={(e) => {
                                    handleInputChange(e);
                                    calculateTotals(e, e.target.value);
                                  }}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md" htmlFor="cashCollection">
                                  COLLECTED CASH
                                </label>
                                <input
                                  type="number"
                                  className="form-control form-control-sm"
                                  id="cashCollection"
                                  name="cashCollection"
                                  value={shopSales.cashCollection}
                                  onChange={(e) => {
                                    handleInputChange(e);
                                    calculateTotals(e, e.target.value);
                                  }}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md" htmlFor="totalCollections">
                                  TOTAL COLLECTION
                                </label>
                                <input
                                  type="number"
                                  className="form-control form-control-sm"
                                  id="totalCollections"
                                  name="totalCollections"
                                  value={totalCollection}
                                  readOnly
                                />
                              </div>
                            </Col>
                          </Row>
                        </div>
                        <Row>
                          <Col sm={12}>
                            <p style={{ color: 'red', fontSize: 10 }} hidden={hideLine}>
                              Sales for this shop for the day have been captured
                            </p>
                          </Col>
                        </Row>
                        <Row>
                          <Col sm={12}>
                            <p style={{ color: 'red', fontSize: 10 }} hidden={hideRequired}>
                              You cannot submit empty values. Enter 0 if there is no ammount
                            </p>
                          </Col>
                        </Row>
                        <Row>
                          <Col sm={12}>
                            <p style={{ color: 'red', fontSize: 10 }} hidden={hideTotal}>
                              You cannot submit with 0 totals for sales and collections
                            </p>
                          </Col>
                        </Row>
                        <Row className="mt-2 text-end">
                          <Col sm={10}></Col>
                          <Col sm={2}>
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
                                handleSubmit(event, shopData[1], selectedDate, cmpId);
                                updateSaleData(event);
                              }}
                            >
                              SUBMIT
                            </Button>
                          </Col>
                        </Row>
                      </Card.Body>
                    </Card>
                  </div>
                </div>
                <div></div>
              </Modal.Body>
            </Modal>
          ) : (
            ''
          )}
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

export default SelectShop;
