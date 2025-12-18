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
import headerInitialState from './QuoteInfo';
import detailsInitialState from './QuoteInfo';
import combQuoteInitialState from './QuoteInfo';
import { API_URLU } from '../../config/constant';

const CombinedQuote = () => {
  const inistialStockInfo = {
    stockcode: '',
    stockname: ''
  };

  const initialStocks = [
    {
      addedcode: '',
      addedname: ''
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
  const [headerInfo, setHeaderInfo] = useState([headerInitialState]);
  const [detailsInfo, setDetailsInfo] = useState([detailsInitialState]);
  const [hiddenButton, setHideButton] = useState(false);
  const [deleteQuoteModal, setDeleteQuoteModal] = useState(false);
  const [selectedStocks, setSelectedStocks] = useState([]);
  const navigate = useNavigate();
  const [itemId, setItemId] = useState(0);
  const [combQuotes, setCombQuotes] = useState([combQuoteInitialState]);
  const [disableFields, setDisableFields] = useState(false);
  const [quoteDetailsModal, setQuoteDetailsModal] = useState(false);
  const [company, setCompany] = useState([]);
  const [minDate, setMinDate] = useState(new Date);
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

  const showStockCodeModal = () => {
    setSearchStockInfo('');
    setStockCodeModal(true);
  };

  const getStockCodeDetails = (code, desc) => {
    setSelectedStocks([{ addedId: itemId, addedcode: code, addedname: desc }, ...selectedStocks]);

    setItemId(itemId + 1);
    setStockCodeModal(false);
  };

  const removeStock = (addedId) => {
    setSelectedStocks(selectedStocks.filter((a) => a.addedId !== addedId));
  };

  const getQuoteDetails = () => {
    if (clientName === '' || clientPhone === '' || clientAddress === '') {
      sweetAlertHandler({ title: 'Full Information Needed!!', type: 'danger', text: 'You must provide full client information' });
    } else {
      let arrLen = selectedStocks.length;
      if (arrLen == 0) {
        sweetAlertHandler({ title: 'No Item Selected!!', type: 'danger', text: 'You must select an item' });
      } else if (arrLen == 1) {
        sweetAlertHandler({ title: 'More than 1 Item needed!!', type: 'danger', text: 'You must select more than 1 item' });
      } else {
        saveHeader();
      }
    }
  };

  const saveHeader = () => {
    var data = {
      cmpId: cmpId,
      quoteDate: startDate,
      clientNames: clientName,
      clientPhoneNumber: clientPhone,
      clientAddress: clientAddress,
      createdBy: user?.username
    };

    userService
      .postQuoteHeader(data)
      .then((response) => {
        setHeaderInfo(response.data);
        saveDetails(response.data.qhdId);
        setQuoteId(response.data.qhdId);
      })
      .catch((e) => { });
  };

  const saveDetails = (id) => {
    let combId = id;
    let quotedate = moment(startDate).format('DD-MMM-YYYY');
    var i;
    for (i = 0; i < selectedStocks.length; i++) {
      var data = {
        qhdId: combId,
        stockCode: selectedStocks[i].addedcode
      };
      userService
        .postQuoteDetails(data)
        .then((response) => {
          setDetailsInfo(response);

          userService
            .genCombinedQuote(combId, cmpId, quotedate, user?.username)
            .then((response) => {
              userService
                .getCombinedQuotes(id)
                .then((response) => {
                  setCombQuotes(response.data);
                  setHideRow(false);
                  setDisableFields(true);
                })
                .catch((e) => { });
            })
            .catch((e) => { });
        })
        .catch((e) => { });
    }
  };
  const downloadQuotation = async (e, repname) => {
    let repFormat = 'pdf';
    //let repname = 'pricequote_comb';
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
        1,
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

        sweetAlertHandler({ title: 'Report Generation Failed!!', type: 'danger', text: e });
        // navigate('/app/dashboard/analytics', { replace: true });
      });
  };

  const getDeleteQuoteModal = () => {
    setDeleteQuoteModal(true);
  };
  const getNewQuotation = () => {
    setHideRow(true);
    //setQuoteDetails(QuoteInitialState);
    setHideButton(false);
    setClientAddress('');
    setClientPhone('');
    setCode('');
    setSname('');
    setStartDate(new Date());
    setClientName('');
    setDisableFields(false);
    setSelectedStocks([]);
    setQuoteId('');
  };
  const showQuoteDetails = (id) => {
    setQuoteDetails(combQuotes.filter((a) => a.qtnId === id));
    setQuoteDetailsModal(true);
  };
  const deleteQuotation = (event) => {
    event.preventDefault();

    userService
      .archCombQuote(user?.username, quoteId)
      .then((response) => {
        setDeleteQuoteModal(false);
        successHandler({ title: 'Quote Archived!!', type: 'success', text: 'Your quotation has been archived successfully' });
        getNewQuotation();
      })
      .catch((e) => {
        setDeleteQuoteModal(false);
        sweetAlertHandler({ title: 'Archival Error!!', type: 'danger', text: 'Failed to archive quotation' });
      });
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

  const getNewStodateCodes = (d) => {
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

  console.log(company);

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

  const addStockColumns = [
    {
      name: 'Stock Code',
      selector: (row) => row.addedcode,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Stock Name',
      selector: (row) => row.addedname,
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
            onClick={() => removeStock(row.addedId)}
          >
            Remove
          </Button>
        </div>
      )
    }
  ];

  const combinedStockColumns = [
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
      width: '18rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Total Cash Sale Price',
      selector: (row) => row.totalCashSalePrice,
      sortable: true,
      width: '18rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'HP Deposit Amount',
      selector: (row) => row.hpDepositAmount,
      sortable: true,
      width: '18rem',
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
            onClick={() => showQuoteDetails(row.qtnId)}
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
      {currUser&&currUser?.id ? (
        <>
          <Row>
            <Card className="user-profile-list">
              <Card.Body className="p-0">
                <Row>
                  <Col sm={4}>
                    <div className="fieldset">
                      <div className="legend text-dark" style={{ fontSize: '13px' }}>
                        Combined Quotation
                      </div>
                      <Row>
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
                                    disabled={disableFields}
                                    onChange={(date, e) => {
                                      setStartDate(date); getNewStodateCodes(date);
                                    }}
                                  />
                                </Col>
                              </Row>
                            </div>
                          </Col>
                        </Row>
                      </Row>
                      <Row>
                        <Col sm={12}>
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
                              disabled={disableFields}
                              onChange={(e) => setClientName(e.target.value)}
                            />
                          </div>
                        </Col>
                      </Row>
                      <Row>
                        <Col sm={12}>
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
                              disabled={disableFields}
                              onChange={(e) => setClientPhone(e.target.value)}
                            />
                          </div>
                        </Col>
                      </Row>
                      <Row>
                        <Col sm={12}>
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
                              disabled={disableFields}
                              onChange={(e) => setClientAddress(e.target.value)}
                            />
                          </div>
                        </Col>
                      </Row>

                      <Row>
                        <Col sm={6}></Col>
                      </Row>
                    </div>
                  </Col>

                  <Col sm={6}>
                    <div className="fieldset">
                      <div className="legend text-dark" style={{ fontSize: '13px' }}>
                        Selected Items
                      </div>
                      <Row>
                        <Col sm={4}>
                          <Button className="btn btn-sm btn-primary mt-4" style={{ fontSize: '15px' }} onClick={() => showStockCodeModal()}>
                            + Add Item
                          </Button>
                        </Col>
                      </Row>
                      <Row>
                        <Col sm={12}>
                          <DataTable
                            columns={addStockColumns}
                            data={selectedStocks}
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

                      <Row>
                        <Col sm={6}></Col>
                        <Col sm={6}>
                          <div className="form-group fill pb-2">
                            <label className="lb-md" htmlFor="generateButton"></label>
                            <input
                              style={{ backgroundColor: '#454bad', color: 'white', fontSize: '20px' }}
                              type="button"
                              disabled={disableFields}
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
                        <Row>
                          <Col sm={8}>
                            <DataTable
                              columns={combinedStockColumns}
                              data={combQuotes}
                              dense
                              fixedHeader
                              pagination
                              paginationPerPage={5}
                              paginationRowsPerPageOptions={[5, 10, 15]}
                              striped
                              highlightOnHover
                              bordered
                              size="sm"
                            ></DataTable>
                          </Col>
                          <Col sm={4}>
                            <Row>
                              <Col sm={6}>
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
                              <Col sm={6}>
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
                              <Col sm={6}>
                                <div className="form-group fill pb-2">
                                  <label className="lb-md" htmlFor="generateButton"></label>
                                  <input
                                    style={{ backgroundColor: '#48b559', color: 'white', fontSize: '20px' }}
                                    type="button"
                                    className="form form-control form-control-sm btn-sm btn-round"
                                    id="genQuote"
                                    name="genQuote"
                                    value="MMOBILE REPORT"
                                    onClick={(e) => downloadQuotation(e, 'pricequote_mobile_comb')}
                                  />
                                </div>
                              </Col>
                              <Col sm={6}>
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
                            </Row>
                            <Row>
                              <Col sm={12}>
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
                          </Col>
                          <Row></Row>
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
                                      value={moment(quoteDetails[0].quoteDate).format('DD-MM-YYYY')}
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
                                      value={quoteDetails[0].stockName}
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
                                      value={quoteDetails[0].productName}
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
                                      value={quoteDetails[0].supplierName}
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
                                      value={quoteDetails[0].supplierPrice}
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
                                      value={quoteDetails[0].undiscountedAmount}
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
                                      value={quoteDetails[0].discountAmount}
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
                                      value={quoteDetails[0].cashSalePrice}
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
                                      value={quoteDetails[0].saleVatAmount}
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
                                      value={quoteDetails[0].totalCashSalePrice}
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
                                      value={quoteDetails[0].hpDepositAmount}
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
                                      value={quoteDetails[0].hpInstalmentMonths}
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
                                      value={quoteDetails[0].hpMonthlyInstalmentAmount}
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
                                      value={quoteDetails[0].hpTotalInstalmentAmount}
                                    />
                                  </div>
                                </Col>
                                <Col sm={2}>
                                  <div className="form-group fill pb-2">
                                    <label className="lb-md" htmlFor="clientAddress">
                                      HP Admin Fee
                                    </label>
                                    <input
                                      type="text"
                                      className="form form-control form-control-sm"
                                      id="clientAddress"
                                      name="clientAddress"
                                      value={quoteDetails[0].hpAdminFee}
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
                                      value={quoteDetails[0].totalHpPrice}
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

export default CombinedQuote;
