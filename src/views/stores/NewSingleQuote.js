/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Row, Col, Card, Button, Modal } from 'react-bootstrap';
import useAuth from '../../hooks/useAuth';
import axios from 'axios';
import filesaver from 'file-saver';
import 'react-datepicker/dist/react-datepicker.css';
import '../custom.scss';
import userService from '../../services/user-service';
import DataTable from 'react-data-table-component';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import moment from 'moment';
import DatePicker from 'react-datepicker';
import QuoteInitialState from './QuoteInfo';
import { API_URLU } from '../../config/constant';
import { estilos } from '../../components/Widgets/estilos';

const NewSingleQuote = () => {
  const inistialStockInfo = {
    stockcode: '',
    stockname: ''
  };

  const sweetAlertHandler = (alert) => {
    const MySwal = withReactContent(Swal);
    MySwal.fire({
      title: alert.title,
      text: alert.text,
      type: alert.type,
      width: 600,
      heightAuto: true,
      color: 'red',
      size: '10px',
      icon: 'error'
    });
  };

  const successHandler = (alert) => {
    const MySwal = withReactContent(Swal);
    MySwal.fire({
      title: alert.title,
      text: alert.text,
      type: alert.type,
      width: 600,
      heightAuto: true,
      color: 'green',
      icon: 'success'
    });
  };
  const { user, logout } = useAuth();
  const [startDate, setStartDate] = useState(new Date());
  const [stockInfo, setStockInfo] = useState([inistialStockInfo]);
  const [fillStockInfo, setFillStockInfo] = useState([inistialStockInfo]);
  const [searchStockInfo, setSearchStockInfo] = useState('');
  const [code, setCode] = useState('');
  const [sname, setSname] = useState('');
  const [stockCodeModal, setStockCodeModal] = useState(false);
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const companyName = JSON.parse(localStorage.getItem('companyName'));
  const [clientAddress, setClientAddress] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientName, setClientName] = useState('');
  const [hideRow, setHideRow] = useState(true);
  const [quoteId, setQuoteId] = useState('');
  const [quoteDetails, setQuoteDetails] = useState([QuoteInitialState]);
  const [hiddenButton, setHideButton] = useState(false);
  const [deleteQuoteModal, setDeleteQuoteModal] = useState(false);
  const navigate = useNavigate();
  const [itemQuantity, setItemQuantity] = useState('');
  const [company, setCompany] = useState([]);
  const [jointStockCodes, setJointStockCodes] = useState([]);
  const [jointStockCodesModal, setJointStockCodesModal] = useState(false);
  const [minDate, setMinDate] = useState(new Date());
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
      userService.getUserById(user?.id)
        .then((response) => {
          setCurrUser(response.data);
        })
        .catch((e) => {
          console.log(e);
        });
    } else return;
  }, [user]);

  let maximumDate = new Date();

  const showStockCodes = () => {
    let stockDate = moment(startDate).format('DD-MMM-YYYY')
    userService
      .getActiveStocks(cmpId, stockDate)
      .then((response) => {
        setStockInfo(response.data);
        setFillStockInfo(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchMinDate = () => {
    userService
      .getMinDate(cmpId)
      .then((response) => {
        setMinDate(new Date(response.data));
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const getActiveEndDate = () => {
    userService
      .getActiveEndDate(cmpId)
      .then((response) => {
        setStartDate(new Date(response.data));
      })
      .catch((e) => {
        console.log(e);
      });
  };



  const getNewStodateCodes = (d) => {
    if (currUser && currUser?.id) {
      let stockDate = moment(d).format('DD-MMM-YYYY')
      userService
        .getActiveStocks(cmpId, stockDate)
        .then((response) => {
          setStockInfo(response.data);
          setFillStockInfo(response.data);
        })
        .catch((e) => {
          console.log(e);
        });
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }

  };

  const showStockCodeModal = () => {
    if (currUser && currUser?.id) {
      setSearchStockInfo('');
      setStockCodeModal(true);
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }

  };

  const getStockCodeDetails = (code, desc) => {
    if (currUser && currUser?.id) {
      setCode(code);
      setSname(desc);
      setStockCodeModal(false);
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }

  };

  const getQuoteDetails = () => {
    if (currUser && currUser?.id) {
      if (code === '') {
        sweetAlertHandler({ title: 'No Stock Selected!!', type: 'danger', text: 'You must select a stock' });
      } else if (clientName === '' || clientPhone === '' || clientAddress === '' || itemQuantity === '') {
        sweetAlertHandler({ title: 'Full Information Needed!!', type: 'danger', text: 'You must provide full client information' });
      } else {
        let quotedate = moment(startDate).format('DD-MMM-YYYY');
        let qtdId = Number(null);
        setHideButton(true);
        userService
          .getQuoteId(code, quotedate, cmpId, user?.username, clientName, clientPhone, clientAddress, qtdId, itemQuantity)
          .then((response) => {
            let d = response.data;
            if (d !== null) {
              setQuoteId(response.data);
              showQuoteDetails(response.data);
            }
            else {
              sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'Quote generation failed. Please check dates' });
              setHideRow(true);
              setHideButton(false);
            }
          })
          .catch((e) => {
            sweetAlertHandler({ title: 'Error!!', type: 'danger', text: e });
            setHideRow(true);
            setHideButton(false);
          });
      }
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }

  };

  const showQuoteDetails = (id) => {

    if (currUser && currUser?.id) {
      userService
        .getQuoteInfo(id)
        .then((response) => {
          setQuoteDetails(response.data);
          successHandler({ title: 'Quote Generated!!', type: 'success', text: 'Your quotation has been generated successfully' });
          setHideRow(false);
          setHideButton(true);
        })
        .catch((e) => {
          console.log(e);
        });
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const downloadQuotation = async (e, repname) => {

    if (currUser && currUser?.id) {
      let repFormat = 'pdf';
      //let repname = 'pricequote_new';
      let dateOfQuote = moment(startDate).format('DD-MM-YYYY');
      await userService
        .getQuoteReport(
          quoteId,
          repFormat,
          companyName,
          clientName,
          clientPhone,
          clientAddress,
          code,
          sname,
          dateOfQuote,
          repname,
          itemQuantity,
          quoteDetails.totalCashSalePrice,
          company.phyLocation,
          company.postalAddress,
          company.town,
          company.telephone
        )
        .then(async (response) => {
          if (response.data) {
            e.preventDefault();
            repFormat === 'xlsx'
              ? await axios.get(API_URLU + `downloadpdf/${repname}.xlsx`, { responseType: 'arraybuffer' }).then((response) => {
                var blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
                filesaver.saveAs(blob, `${repname}.xlsx`);
                successHandler({ title: 'Report Generated!!', type: 'success', text: 'Your report has been generated successfully' });
              })
              : window.open(API_URLU + `downloadpdf/${repname}.pdf`, '__blank');
          } else navigate(0);
          // navigate('/app/dashboard/analytics', { replace: true });
        })
        .catch((e) => {
          sweetAlertHandler({ title: 'Report Generation Failed!!', type: 'danger', text: 'Failed to download the repquired report' });
        });
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }

  };

  const getDeleteQuoteModal = () => {
    if (currUser && currUser?.id) {
      setDeleteQuoteModal(true);
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }

  };

  const deleteQuotation = (event) => {
    event.preventDefault();

    if (currUser && currUser?.id) {
      userService
        .delQuote(user?.username, quoteId)
        .then((response) => {
          setDeleteQuoteModal(false);
          successHandler({ title: 'Quote Archived!!', type: 'success', text: 'Your quotation has been archived successfully' });
          getNewQuotation();
        })
        .catch((e) => {
          setDeleteQuoteModal(false);
          sweetAlertHandler({ title: 'Archival Error!!', type: 'danger', text: 'Failed to archive quotation' });
        });
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const getNewQuotation = () => {
    if (currUser && currUser?.id) {
      setHideRow(true);
      //setQuoteDetails(QuoteInitialState);
      setHideButton(false);
      setClientAddress('');
      setClientPhone('');
      setCode('');
      setSname('');
      setStartDate(new Date());
      setClientName('');
      setItemQuantity('');
      setQuoteId('');
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  useEffect(() => {
    const result = stockInfo.filter((item) => {
      if (!searchStockInfo.includes('\\')) {
        return (
          (item.stockcode && item.stockcode.toLowerCase().match(searchStockInfo.toLowerCase())) ||
          (item.stockname && item.stockname.toLowerCase().match(searchStockInfo.toLowerCase()))
        );
      } else return '';
    });
    setFillStockInfo(result);
  }, [searchStockInfo, stockInfo]);

  useEffect(() => {
    showStockCodes();
    fetchCompany();
    fetchMinDate();
    getActiveEndDate();
  }, []);

  const fetchCompany = () => {
    userService
      .getCompById(cmpId)
      .then((response) => {
        setCompany(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };
  const viewStocks = () => {
    if (currUser && currUser?.id) {
      userService
        .getJointStockCodes(code, cmpId)
        .then((response) => {
          setJointStockCodes(response.data);
        })
        .catch((e) => {
          console.log(e);
        });

    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }

  };

  const showJointStockCodes = () => {

    if (currUser && currUser?.id) {
      userService
        .getJointYn(code, cmpId)
        .then((response) => {
          let res = Number(response.data);

          if (res === 0) {
            sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'This is not a joint stock code. There are no stock codes to list' });
          }
          else {
            setJointStockCodesModal(true);
          }
        })
        .catch((e) => {
          console.log(e);
        });
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const StockCodeColumns = [
    {
      name: 'Stock Code',
      selector: (row) => row.stockcode,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Stock Name',
      selector: (row) => row.stockname,
      sortable: true,
      width: '18rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Select',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => getStockCodeDetails(row.stockcode, row.stockname)}
          >
            Select Stock
          </Button>
        </div>
      )
    }
  ];


  const jointStockCodeColumns = [
    {
      name: 'Stock Code',
      selector: (row) => row.stockcode,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Stock Name',
      selector: (row) => row.stockname,
      sortable: true,
      width: '18rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Supplier Cost',
      selector: (row) => row.suppliercost,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'VAT Rate',
      selector: (row) => row.vatrate,
      sortable: true,
      width: '6rem',
      style: { justifyContent: 'left' }
    },

    {
      name: 'Vatable?',
      selector: (row) => row.vatableyn,
      sortable: true,
      width: '6rem',
      style: { justifyContent: 'left' }
    },


  ];

  return (
    <React.Fragment>
      {currUser && currUser?.id ? (
        <>
          <Row>
            <Card className="user-profile-list">
              <Card.Body className="p-0">
                <Row>
                  <Col sm={1}></Col>
                  <Col sm={10}>
                    <div className="fieldset">
                      <div className="legend text-dark" style={{ fontSize: '13px' }}>
                        Single Stock Quotation
                      </div>
                      <Row>
                        <Col sm={3}>
                          <Row>
                            <Col sm={12}>
                              <div className="form-group fill pb-2">
                                <Row>
                                  <Col sm={12}>
                                    <label className="lb-md" htmlFor="quoteDate">
                                      Quotation Date
                                    </label>
                                  </Col>
                                </Row>
                                <Row>
                                  <Col sm={12}>
                                    <DatePicker
                                      type="text"
                                      className="form-control form-control-sm"
                                      name="quoteDate"
                                      id="quoteDate"
                                      showIcon
                                      dateFormat="dd/MM/yyyy"
                                      minDate={minDate}
                                      maxDate={maximumDate}
                                      selected={startDate}
                                      disabled={hiddenButton}
                                      onChange={(date, e) => {
                                        setStartDate(date); getNewStodateCodes(date)
                                      }}
                                    />
                                  </Col>
                                </Row>
                              </div>
                            </Col>
                          </Row>
                        </Col>
                        <Col sm={2}>
                          <div className="form-group fill pb-2">
                            <label className="lb-md" htmlFor="stockCode">
                              Stock Code
                            </label>
                            <input
                              type="text"
                              className="form form-control form-control-sm"
                              id="stockCode"
                              name="stockCode"
                              readOnly="true"
                              value={code}
                              disabled={hiddenButton}
                              onClick={() => showStockCodeModal()}
                            />
                          </div>
                        </Col>
                        <Col sm={4}>
                          <div className="form-group fill pb-2">
                            <label className="lb-md" htmlFor="stockName"></label>
                            <input
                              type="text"
                              className="form form-control form-control-sm"
                              id="stockName"
                              name="stockName"
                              readOnly="true"
                              value={sname}
                            />
                          </div>
                        </Col>
                        <Col sm={3}>
                          <div className="form-group fill pb-2">
                            <label className="lb-md" htmlFor="itemQuantity">
                              Quantity
                            </label>
                            <input
                              type="number"
                              className="form form-control form-control-sm"
                              id="itemQuantity"
                              name="stockName"
                              value={itemQuantity}
                              onChange={(e) => {
                                setItemQuantity(e.target.value);
                              }}
                            />
                          </div>
                        </Col>

                      </Row>

                      <Row>
                        <Col sm={4}>
                          <div className="form-group fill pb-2">
                            <label className="lb-md" htmlFor="clientName">
                              Client Name
                            </label>
                            <input
                              type="text"
                              className="form form-control form-control-sm"
                              id="clientName"
                              name="clientName"
                              value={clientName}
                              disabled={hiddenButton}
                              onChange={(e) => setClientName(e.target.value)}
                            />
                          </div>
                        </Col>
                        <Col sm={4}>
                          <div className="form-group fill pb-2">
                            <label className="lb-md" htmlFor="phoneNumber">
                              Phone Number
                            </label>
                            <input
                              type="text"
                              className="form form-control form-control-sm"
                              id="phoneNumber"
                              name="phoneNumber"
                              value={clientPhone}
                              disabled={hiddenButton}
                              onChange={(e) => setClientPhone(e.target.value)}
                            />
                          </div>
                        </Col>
                        <Col sm={4}>
                          <div className="form-group fill pb-2">
                            <label className="lb-md" htmlFor="clientAddress">
                              Address
                            </label>
                            <input
                              type="text"
                              className="form form-control form-control-sm"
                              id="clientAddress"
                              name="clientAddress"
                              value={clientAddress}
                              disabled={hiddenButton}
                              onChange={(e) => setClientAddress(e.target.value)}
                            />
                          </div>
                        </Col>
                      </Row>
                      <Row>
                        <Col sm={9}></Col>
                        <Col sm={3}>
                          <div className="form-group fill pb-2">
                            <label className="lb-md" htmlFor="generateButton"></label>
                            <input
                              style={{ backgroundColor: '#454bad', color: 'white', fontSize: '20px' }}
                              type="button"
                              disabled={hiddenButton}
                              className="form form-control form-control-sm btn-sm btn-round"
                              id="genQuote"
                              name="genQuote"
                              value="GENERATE QUOTE"
                              onClick={() => getQuoteDetails()}
                            />
                          </div>
                        </Col>
                      </Row>
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Row>
          <div hidden={hideRow}>
            <Row>
              <Card className="user-profile-list">
                <Card.Body className="p-0">
                  <Row>
                    <Col sm={12}>
                      <div className="fieldset">
                        <div className="legend text-dark" style={{ fontSize: '13px' }}>
                          Quotation Details
                        </div>
                        <Row style={{ fontWeight: 'bolder' }}>
                          <Col sm={2}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="quoteID">
                                Quote ID
                              </label>
                              <input
                                type="text"
                                className="form form-control form-control-sm"
                                id="quoteID"
                                name="quoteID"
                                readOnly="true"
                                value={quoteId}
                              />
                            </div>
                          </Col>
                          <Col sm={2}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="priceQuoteDate">
                                Quote Date
                              </label>
                              <input
                                type="text"
                                className="form form-control form-control-sm"
                                id="priceQuoteDate"
                                name="priceQuoteDate"
                                readOnly="true"
                                value={moment(quoteDetails.quoteDate).format('DD-MM-YYYY')}
                              />
                            </div>
                          </Col>

                          <Col sm={4}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="stockName">
                                Stock Name
                              </label>
                              <input
                                type="text"
                                className="form form-control form-control-sm"
                                id="stockName"
                                name="stockName"
                                readOnly="true"
                                value={quoteDetails.stockName}
                              />
                            </div>
                          </Col>
                          <Col sm={4}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="stockName">
                                Category
                              </label>
                              <input
                                type="text"
                                className="form form-control form-control-sm"
                                id="stockName"
                                name="stockName"
                                readOnly="true"
                                value={quoteDetails.productName}
                              />
                            </div>
                          </Col>
                        </Row>

                        <Row style={{ fontWeight: 'bolder' }}>
                          <Col sm={3}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="clientName">
                                Supplier Name
                              </label>
                              <input
                                type="text"
                                className="form form-control form-control-sm"
                                id="clientName"
                                name="clientName"
                                value={quoteDetails.supplierName}
                              />
                            </div>
                          </Col>
                          <Col sm={2}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="phoneNumber">
                                Supplier Price
                              </label>
                              <input
                                type="text"
                                className="form form-control form-control-sm"
                                id="phoneNumber"
                                name="phoneNumber"
                                value={quoteDetails.supplierPrice}
                              />
                            </div>
                          </Col>
                          <Col sm={2}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="clientAddress">
                                Undiscounted Price
                              </label>
                              <input
                                type="text"
                                className="form form-control form-control-sm"
                                id="clientAddress"
                                name="clientAddress"
                                value={quoteDetails.undiscountedAmount}
                              />
                            </div>
                          </Col>
                          <Col sm={2}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="clientAddress">
                                Discount Amount
                              </label>
                              <input
                                type="text"
                                className="form form-control form-control-sm"
                                id="clientAddress"
                                name="clientAddress"
                                value={quoteDetails.discountAmount}
                              />
                            </div>
                          </Col>
                          <Col sm={2}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="clientAddress">
                                Cash Sale Price
                              </label>
                              <input
                                type="text"
                                className="form form-control form-control-sm"
                                id="clientAddress"
                                name="clientAddress"
                                value={quoteDetails.cashSalePrice}
                              />
                            </div>
                          </Col>

                        </Row>
                        <Row style={{ fontWeight: 'bolder' }}>
                          <Col sm={2}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="clientAddress">
                                Sale VAT Amount
                              </label>
                              <input
                                type="text"
                                className="form form-control form-control-sm"
                                id="clientAddress"
                                name="clientAddress"
                                value={quoteDetails.saleVatAmount}
                              />
                            </div>
                          </Col>
                          <Col sm={3}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="clientAddress">
                                Total Cash Sale Price
                              </label>
                              <input
                                type="text"
                                className="form form-control form-control-sm"
                                id="clientAddress"
                                name="clientAddress"
                                value={quoteDetails.totalCashSalePrice}
                              />
                            </div>
                          </Col>
                          <Col sm={2}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="clientAddress">
                                HP Deposit Amount
                              </label>
                              <input
                                type="text"
                                className="form form-control form-control-sm"
                                id="clientAddress"
                                name="clientAddress"
                                value={quoteDetails.hpDepositAmount}
                              />
                            </div>
                          </Col>
                          <Col sm={3}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="clientAddress">
                                HP Instalment Months
                              </label>
                              <input
                                type="text"
                                className="form form-control form-control-sm"
                                id="clientAddress"
                                name="clientAddress"
                                value={quoteDetails.hpInstalmentMonths}
                              />
                            </div>
                          </Col>

                        </Row>
                        <Row style={{ fontWeight: 'bolder' }}>
                          <Col sm={3}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="clientAddress">
                                HP Monthly Instalment Amount
                              </label>
                              <input
                                type="text"
                                className="form form-control form-control-sm"
                                id="clientAddress"
                                name="clientAddress"
                                value={quoteDetails.hpMonthlyInstalmentAmount}
                              />
                            </div>
                          </Col>
                          <Col sm={3}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="clientAddress">
                                HP Total Instalment Amount
                              </label>
                              <input
                                type="text"
                                className="form form-control form-control-sm"
                                id="clientAddress"
                                name="clientAddress"
                                value={quoteDetails.hpTotalInstalmentAmount}
                              />
                            </div>
                          </Col>
                          <Col sm={3}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="clientAddress">
                                HP Admin Fee
                              </label>
                              <input
                                type="text"
                                className="form form-control form-control-sm"
                                id="clientAddress"
                                name="clientAddress"
                                value={quoteDetails.hpAdminFee}
                              />
                            </div>
                          </Col>
                          <Col sm={2}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="clientAddress">
                                Total HP Price
                              </label>
                              <input
                                type="text"
                                className="form form-control form-control-sm"
                                id="clientAddress"
                                name="clientAddress"
                                value={quoteDetails.totalHpPrice}
                              />
                            </div>
                          </Col>
                        </Row>
                        <Row>
                          <Col sm={2}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="generateButton"></label>
                              <input
                                style={{ backgroundColor: '#48b559', color: 'white', fontSize: '20px' }}
                                type="button"
                                className="form form-control form-control-sm btn-sm btn-round"
                                id="genQuote"
                                name="genQuote"
                                value="DOWNLOAD PDF"
                                onClick={(e) => downloadQuotation(e, 'pricequote_new')}
                              />
                            </div>
                          </Col>
                          <Col sm={2}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="generateButton"></label>
                              <input
                                style={{ backgroundColor: '#48b559', color: 'white', fontSize: '20px' }}
                                type="button"
                                className="form form-control form-control-sm btn-sm btn-round"
                                id="genQuote"
                                name="genQuote"
                                value="CHECKOFF REPORT"
                                onClick={(e) => downloadQuotation(e, 'pricequote_checkoff')}


                              />
                            </div>
                          </Col>
                          <Col sm={2}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="generateButton"></label>
                              <input
                                style={{ backgroundColor: '#48b559', color: 'white', fontSize: '20px' }}
                                type="button"
                                className="form form-control form-control-sm btn-sm btn-round"
                                id="genQuote"
                                name="genQuote"
                                value=" MOBILE REPORT"
                                onClick={(e) => downloadQuotation(e, 'pricequote_mobile')}


                              />
                            </div>
                          </Col>
                          <Col sm={2}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="generateButton"></label>
                              <input
                                style={{ backgroundColor: '#48b559', color: 'white', fontSize: '20px' }}
                                type="button"
                                className="form form-control form-control-sm btn-sm btn-round"
                                id="genQuote"
                                name="genQuote"
                                value="VIEW STOCKS"
                                onClick={() => { viewStocks(); showJointStockCodes() }}
                              />
                            </div>
                          </Col>
                          <Col sm={2}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="generateButton"></label>
                              <input
                                style={{ backgroundColor: '#9c383f', color: 'white', fontSize: '20px' }}
                                type="button"
                                className="form form-control form-control-sm btn-sm btn-round"
                                id="genQuote"
                                name="genQuote"
                                value="ARCHIVE QUOTE"
                                onClick={() => getDeleteQuoteModal()}
                              />
                            </div>
                          </Col>

                          <Col sm={2}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="generateButton"></label>
                              <input
                                style={{ backgroundColor: '#1d15bd', color: 'white', fontSize: '20px' }}
                                type="button"
                                className="form form-control form-control-sm btn-sm btn-round"
                                id="newQuote"
                                name="newQuote"
                                value="NEW QUOTE"
                                onClick={() => getNewQuotation()}
                              />
                            </div>
                          </Col>
                        </Row>
                      </div>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Row>
          </div>

          {stockCodeModal === true ? (
            <Modal
              size="lg"
              show={stockCodeModal}
              onHide={() => {
                setStockCodeModal(false);
                // setCustomer(initialState);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">Stock Codes</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <div>
                  <div className=" card p-3">
                    <Card className="user-profile-list">
                      <Card.Body className="p-2">
                        <Row>
                          <Col sm={12}>
                            <DataTable
                              columns={StockCodeColumns}
                              data={fillStockInfo}
                              dense
                              fixedHeader
                              pagination
                              paginationPerPage={5}
                              paginationRowsPerPageOptions={[5, 10, 15]}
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
                                  value={searchStockInfo}
                                  onChange={(e) => setSearchStockInfo(e.target.value)}
                                />
                              }
                            ></DataTable>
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
          {deleteQuoteModal === true ? (
            <Modal
              size="md"
              show={deleteQuoteModal}
              onHide={() => {
                setDeleteQuoteModal(false);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">ARCHIVE QUOTE</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Row>
                  <Col sm={12}>
                    <div className="form-group fill pb-2">
                      <p>Click the archive quotation button to archive this quotation</p>
                    </div>
                  </Col>
                </Row>
              </Modal.Body>
              <Modal.Footer>
                <Button
                  className="btn-danger"
                  onClick={(event) => {
                    deleteQuotation(event);
                  }}
                >
                  Archive Quotation
                </Button>
              </Modal.Footer>
            </Modal>
          ) : (
            ''
          )}

          {jointStockCodesModal === true ? (
            <Modal
              size="xl"
              show={jointStockCodesModal}
              onHide={() => {
                setJointStockCodesModal(false);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">Stocks</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Row>
                  <Col md={10} className="mt-md-4">
                    <DataTable
                      columns={jointStockCodeColumns}
                      data={jointStockCodes}
                      dense
                      fixedHeader
                      pagination
                      paginationPerPage={5}
                      paginationRowsPerPageOptions={[5, 10, 15]}
                      striped
                      highlightOnHover
                      bordered
                      size="sm"
                      customStyles={estilos}
                    ></DataTable>
                  </Col>
                </Row>
              </Modal.Body>
              <Modal.Footer></Modal.Footer>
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

export default NewSingleQuote;
