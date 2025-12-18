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
import combQuoteInitialState from './QuoteInfo';
import { API_URLU } from '../../config/constant';

const ViewCombQuotes = () => {
  const combinedQuotesInitialState = [
    {
      qhdid: 0,
      quotedate: new Date(),
      clientname: ''
    }
  ];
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
  const [fillStockInfo, setFillStockInfo] = useState([combinedQuotesInitialState]);
  const [searchStockInfo, setSearchStockInfo] = useState('');
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const companyName = JSON.parse(localStorage.getItem('companyName'));
  const [quoteDetails, setQuoteDetails] = useState([combQuoteInitialState]);
  const navigate = useNavigate();
  const [combQuotes, setCombQuotes] = useState([combinedQuotesInitialState]);
  const [quoteDetailsModal, setQuoteDetailsModal] = useState(false);
  const [quoteInfoModal, setQuoteInfoModal] = useState(false);
  const [startDate, setStartDate] = useState();
  const [lastDate, setLastDate] = useState(new Date());
  const [viewModal, setViewModal] = useState(false);
  const [quoteInfo, setQuoteInfo] = useState([QuoteInitialState]);
  const [company, setCompany] = useState([]);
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

  const showSingleQuotes = () => {
    userService
      .listCombinedQuoutes(cmpId)
      .then((response) => {
        setCombQuotes(response.data);

        setFillStockInfo(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const showViewModal = () => {
    if (currUser && currUser?.id) {
      let d = new Date();
      d.setDate(d.getDate() - 7);
      setStartDate(d);
      setLastDate(new Date());
      setViewModal(true);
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

  const showQouteInfo = (id) => {
    if (currUser && currUser?.id) {
      setQuoteInfo(quoteDetails.filter((a) => a.qtnId === id));
      setQuoteInfoModal(true);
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
    const result = combQuotes.filter((item) => {
      if (!searchStockInfo.includes('\\')) {
        return (
          (item.qhdid && item.qhdid.toString().toLowerCase().match(searchStockInfo.toLowerCase())) ||
          (item.clientname && item.clientname.toLowerCase().match(searchStockInfo.toLowerCase()))
        );
      } else return '';
    });
    setFillStockInfo(result);
  }, [searchStockInfo, combQuotes]);

  const searchCombQuotes = () => {
    if (currUser && currUser?.id) {
      const fDate = new Date(startDate);
      const lDate = new Date(lastDate);
      const result = combQuotes.filter((item) => {
        return new Date(item.quotedate).getDate() >= fDate.getDate() && new Date(item.quotedate).getDate() <= lDate.getDate();
      });

      setFillStockInfo(result);
      setViewModal(false);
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
    showSingleQuotes();
    fetchCompany();
    
  }, []);

  const downloadQuotation = async (e, repname) => {
    if (currUser && currUser?.id) {
      let repFormat = 'pdf';
      //let repname = 'pricequote_comb';
      let dateOfQuote = moment(quoteDetails[0].quoteDate).format('DD-MM-YYYY');
      await userService
        .getQuoteReport(
          quoteDetails[0].qhdId,
          repFormat,
          companyName,
          quoteDetails[0].clientName,
          quoteDetails[0].clientPhone,
          quoteDetails[0].clientAddress,
          quoteDetails[0].stockCode,
          quoteDetails[0].stockName,
          dateOfQuote,
          repname,
          quoteDetails[0].itemQuantity,
          0,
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
          setQuoteDetailsModal(false);
          sweetAlertHandler({ title: 'Report Generation Failed!!', type: 'danger', text: 'Failed to download the repquired report' });
          // navigate('/app/dashboard/analytics', { replace: true });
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

  const showQuoteDetails = (id) => {
    if (currUser && currUser?.id) {
      userService
        .getCombinedQuotes(id)
        .then((response) => {
          setQuoteDetails(response.data);
        })
        .catch((e) => { });
      setQuoteDetailsModal(true);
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


  const combinedStockColumns = [
    {
      name: 'Combibed Quote Id',
      selector: (row) => row.qhdid,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Quotation Date',
      selector: (row) => moment(row.quotedate).format('DD-MM-YYYY'),
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Client Name',
      selector: (row) => row.clientname,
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
            // disabled={disableFields}
            onClick={() => showQuoteDetails(row.qhdid)}
          >
            More Details
          </Button>
        </div>
      )
    }
  ];

  const rowQuotationsColumn = [
    {
      name: 'Quote Id',
      selector: (row) => row.qtnId,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Stock Code',
      selector: (row) => row.stockCode,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Stock Name',
      selector: (row) => row.stockName,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Quotation Date',
      selector: (row) => moment(row.quoteDate).format('DD/MM/YYYY'),
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Total Cash Sale Price',
      selector: (row) => row.totalCashSalePrice,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'HP Deposit Amount',
      selector: (row) => row.hpDepositAmount,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Installment Months',
      selector: (row) => row.hpMonthlyInstalmentAmount,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Installment Amount',
      selector: (row) => row.hpMonthlyInstalmentAmount,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Total HP Amount',
      selector: (row) => row.totalHpPrice,
      sortable: true,
      width: '10rem',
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
            // disabled={disableFields}
            onClick={() => showQouteInfo(row.qtnId)}
          >
            More Details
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
      {currUser && currUser?.id ? (
        <>
          {' '}
          <div>
            <Row>
              <Card className="user-profile-list">
                <Card.Body className="p-0">
                  <Row>
                    <Col sm={12}>
                      <div className="fieldset">
                        <div className="legend text-dark" style={{ fontSize: '13px' }}>
                          Combined Quotes
                        </div>
                        <Row>
                          <Col sm={4}>
                            <Button className="btn btn-sm btn-primary mt-4" style={{ fontSize: '15px' }} onClick={() => showViewModal()}>
                              Search Quotations By Date
                            </Button>
                          </Col>
                        </Row>
                        <Row>
                          <Col sm={12}>
                            <DataTable
                              columns={combinedStockColumns}
                              data={fillStockInfo}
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
                                  value={searchStockInfo}
                                  onChange={(e) => setSearchStockInfo(e.target.value)}
                                />
                              }
                              customStyles={estilos}
                            ></DataTable>
                          </Col>
                        </Row>
                      </div>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Row>
          </div>
          {quoteDetailsModal === true ? (
            <Modal
              size="xl"
              show={quoteDetailsModal}
              onHide={() => {
                setQuoteDetailsModal(false);
                // setCustomer(initialState);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6"></Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <div>
                  <div className=" card p-3">
                    <Card className="user-profile-list">
                      <Card.Body className="p-2">
                        <Row>
                          <Col sm={10}>
                            <DataTable
                              columns={rowQuotationsColumn}
                              data={quoteDetails}
                              dense
                              fixedHeader
                              pagination
                              striped
                              highlightOnHover
                              bordered
                              size="sm"
                              customStyles={estilos}
                            ></DataTable>
                          </Col>
                          <Col sm={2}>
                            <Row>
                              <Col sm={12}>
                                <div className="form-group fill pb-2">
                                  <label className="lb-md" htmlFor="generateButton"></label>
                                  <input
                                    style={{ backgroundColor: '#48b559', color: 'white', fontSize: '20px' }}
                                    type="button"
                                    className="form form-control form-control-sm btn-sm btn-round"
                                    id="genQuote"
                                    name="genQuote"
                                    value="DOWNLOAD PDF"
                                    onClick={(e) => downloadQuotation(e, 'pricequote_comb')}
                                  />
                                </div>
                              </Col>
                            </Row>
                            <Row>
                              <Col sm={12}>
                                <div className="form-group fill pb-2">
                                  <label className="lb-md" htmlFor="generateButton"></label>
                                  <input
                                    style={{ backgroundColor: '#48b559', color: 'white', fontSize: '20px' }}
                                    type="button"
                                    className="form form-control form-control-sm btn-sm btn-round"
                                    id="genQuote"
                                    name="genQuote"
                                    value="CHECK-OFF REPORT"
                                    onClick={(e) => downloadQuotation(e, 'pricequote_checkoff_comb')}
                                  />
                                </div>
                              </Col>
                            </Row>
                            <Row>
                              <Col sm={12}>
                                <div className="form-group fill pb-2">
                                  <label className="lb-md" htmlFor="generateButton"></label>
                                  <input
                                    style={{ backgroundColor: '#48b559', color: 'white', fontSize: '20px' }}
                                    type="button"
                                    className="form form-control form-control-sm btn-sm btn-round"
                                    id="genQuote"
                                    name="genQuote"
                                    value="MOBILE REPORT"
                                    onClick={(e) => downloadQuotation(e, 'pricequote_mobile_comb')}
                                  />
                                </div>
                              </Col>
                            </Row>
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
          {viewModal === true ? (
            <Modal
              size="lg"
              show={viewModal}
              onHide={() => {
                setViewModal(false);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6"></Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Row>
                  <Col sm={2}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="collectDate">
                        First Date:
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
                        selected={startDate}
                        onChange={(date, e) => {
                          setStartDate(date);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={2}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="lastDate">
                        Last Date:
                      </label>
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <DatePicker
                        type="text"
                        className="form-control form-control-sm"
                        name="lastDate"
                        id="lastDate"
                        showIcon
                        dateFormat="dd/MM/yyyy"
                        maxDate={maximumDate}
                        selected={lastDate}
                        onChange={(date, e) => {
                          setLastDate(date);
                        }}
                      />
                    </div>
                  </Col>
                </Row>
              </Modal.Body>
              <Modal.Footer>
                <Button className="btn btn-primary" onClick={() => searchCombQuotes()}>
                  Search Quotations
                </Button>
              </Modal.Footer>
            </Modal>
          ) : (
            ''
          )}
          {quoteInfoModal === true ? (
            <Modal
              size="xl"
              show={quoteDetailsModal}
              onHide={() => {
                setQuoteInfoModal(false);
                // setCustomer(initialState);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6"></Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <div>
                  <div className=" card p-3">
                    <Card className="user-profile-list">
                      <Card.Body className="p-2">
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
                                      Combined Quote ID
                                    </label>
                                    <input
                                      type="text"
                                      className="form form-control form-control-sm"
                                      id="quoteID"
                                      name="quoteID"
                                      readOnly="true"
                                      value={quoteInfo[0].qhdId}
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
                                      value={moment(quoteInfo[0].quoteDate).format('DD-MM-YYYY')}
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
                                      value={quoteInfo[0].stockName}
                                    />
                                  </div>
                                </Col>
                                <Col sm={4}>
                                  <div className="form-group fill pb-2">
                                    <label className="lb-md" htmlFor="stockName">
                                      Product Name
                                    </label>
                                    <input
                                      type="text"
                                      className="form form-control form-control-sm"
                                      id="stockName"
                                      name="stockName"
                                      readOnly="true"
                                      value={quoteInfo[0].productName}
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
                                      value={quoteInfo[0].supplierName}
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
                                      value={quoteInfo[0].supplierPrice}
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
                                      value={quoteInfo[0].cashSalePrice}
                                    />
                                  </div>
                                </Col>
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
                                      value={quoteInfo[0].saleVatAmount}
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
                                      value={quoteInfo[0].totalCashSalePrice}
                                    />
                                  </div>
                                </Col>
                              </Row>
                              <Row style={{ fontWeight: 'bolder' }}>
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
                                      value={quoteInfo[0].hpDepositAmount}
                                    />
                                  </div>
                                </Col>
                                <Col sm={2}>
                                  <div className="form-group fill pb-2">
                                    <label className="lb-md" htmlFor="clientAddress">
                                      HP Instalment Months
                                    </label>
                                    <input
                                      type="text"
                                      className="form form-control form-control-sm"
                                      id="clientAddress"
                                      name="clientAddress"
                                      value={quoteInfo[0].hpInstalmentMonths}
                                    />
                                  </div>
                                </Col>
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
                                      value={quoteInfo[0].hpMonthlyInstalmentAmount}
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
                                      value={quoteInfo[0].hpTotalInstalmentAmount}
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
                                      value={quoteInfo[0].totalHpPrice}
                                    />
                                  </div>
                                </Col>
                              </Row>
                            </div>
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

export default ViewCombQuotes;
