import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Row, Col, Card, Button, Modal } from 'react-bootstrap';
import { NavLink } from 'react-router-dom';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import axios from 'axios';
import filesaver from 'file-saver';
import 'react-datepicker/dist/react-datepicker.css';
import './custom.scss';
import userService from '../../services/user-service';
import DataTable from 'react-data-table-component';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import moment from 'moment';
import DatePicker from 'react-datepicker';
import CsvDownloader from 'react-csv-downloader';
import QuoteInitialState from './QuoteInfo';
import combQuoteInitialState from './QuoteInfo';
import { API_URLU } from '../../config/constant';
import { estilos } from '../../components/Widgets/estilos';

const Reports = () => {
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
  const [activeProfileTab, setActiveProfileTab] = useState('home');
  const profileTabClass = 'nav-link text-reset';
  const profileTabActiveClass = 'nav-link text-reset active';
  const profilePanClass = 'tab-pane fade';
  const profilePanActiveClass = 'tab-pane fade show active';
  const { user } = useAuth();
  const [fillStockInfo, setFillStockInfo] = useState([]);
  const [searchStockInfo, setSearchStockInfo] = useState('');
  const [search, setSearch] = useState('');
  const [filRecords, setFilRecords] = useState([]);
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const companyName = JSON.parse(localStorage.getItem('companyName'));
  const [quoteDetails, setQuoteDetails] = useState([QuoteInitialState]);
  const navigate = useNavigate();
  const [combQuotes, setCombQuotes] = useState([]);
  const [quoteDetailsModal, setQuoteDetailsModal] = useState(false);
  const [startDate, setStartDate] = useState();
  const [lastDate, setLastDate] = useState(new Date());
  const [viewModal, setViewModal] = useState(false);
  const [priceCataloq, setPriceCatalog] = useState([]);
  const [company, setCompany] = useState([]);

  let maximumDate = new Date();

  const showSingleQuotes = () => {
    userService
      .getCompanyStocks(cmpId)
      .then((response) => {
        setCombQuotes(response.data);
        setFillStockInfo(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const showViewModal = () => {
    let d = new Date();
    d.setDate(d.getDate() - 7);
    setStartDate(d);
    setLastDate(new Date());
    setViewModal(true);
  };

  useEffect(() => {
    const result = combQuotes.filter((item) => {
      if (!searchStockInfo.includes('\\')) {
        return (
          (item.stockcode && item.stockcode.toLowerCase().match(searchStockInfo.toLowerCase())) ||
          (item.stockname && item.stockname.toLowerCase().match(searchStockInfo.toLowerCase()))
        );
      } else return '';
    });
    setFillStockInfo(result);
  }, [searchStockInfo, combQuotes]);

  const searchCombQuotes = () => {
    const fDate = new Date(startDate);
    const lDate = new Date(lastDate);
    const result = combQuotes.filter((item) => {
      return new Date(item.quoteDate).getDate() >= fDate.getDate() && new Date(item.quoteDate).getDate() <= lDate.getDate();
    });

    setFillStockInfo(result);
    setViewModal(false);
  };

  useEffect(() => {
    const result = priceCataloq.filter((item) => {
      if (!search.includes('\\')) {
        return (
          (item.stock_CODE && item.stock_CODE.toLowerCase().match(search.toLowerCase())) ||
          (item.stock_NAME && item.stock_NAME.toLowerCase().match(search.toLowerCase())) ||
          (item.supplier_CODE && item.supplier_CODE.toLowerCase().match(search.toLowerCase()))
        );
      } else return '';
    });
    setFilRecords(result);
  }, [priceCataloq, search]);

  useEffect(() => {
    showSingleQuotes();
    fetchPriceCataloq();
    fetchCompany();
  }, [showSingleQuotes]);

  const downloadQuotation = async (e) => {
    let repFormat = 'pdf';
    let repname = 'pricequote_new';
    let dateOfQuote = moment(quoteDetails[0].quoteDate).format('DD-MM-YYYY');
    await userService
      .getQuoteReport(
        quoteDetails[0].qtnId,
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
        quoteDetails[0].totalCashSalePrice,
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

  const showQuoteDetails = (id) => {
    setQuoteDetails(combQuotes.filter((a) => a.qtnId === id));
    setQuoteDetailsModal(true);
  };

  const fetchPriceCataloq = () => {
    userService
      .getPriceCataloq(2024, 1)
      .then((response) => {
        setPriceCatalog(response.data);
        setFilRecords(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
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

  console.log(company);

  const columns = [
    {
      id: 'stockcode',
      displayName: 'STOCK CODE'
    },
    {
      id: 'stockname',
      displayName: 'PRODUCT DESCRIPTION'
    },
    {
      id: 'computercost',
      displayName: 'COST(EX.VAT)'
    },
    {
      id: 'markup',
      displayName: 'MARKUP'
    },
    {
      id: 'cashcost',
      displayName: 'CASH PRICE'
    },
    {
      id: 'vatrateinn',
      displayName: 'VAT RATE'
    },
    {
      id: 'vatinnn',
      displayName: 'VAT AMOUNT'
    },

    {
      id: 'totalprice',
      displayName: 'TOTAL PRICE'
    }
  ];

  const combinedStockColumns = [
    {
      name: 'STOCK CODE',
      selector: (row) => row.stockcode,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'PRODUCT DESCRIPTION',
      selector: (row) => row.stockname,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'COST(EX.VAT)',
      selector: (row) => row.computercost,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'MARKUP',
      selector: (row) => row.markup,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'CASH PRICE',
      selector: (row) => row.cashcost,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'VAT RATE',
      selector: (row) => row.vatrateinn,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'VAT AMOUNT',
      selector: (row) => row.vatinnn,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'TOTAL PRICE',
      selector: (row) => row.totalprice,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    }
  ];

  const checkoffColumns = [
    {
      name: 'STOCK CODE',
      selector: (row) => row.stock_CODE,
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'PRODUCT DESCRIPTION',
      selector: (row) => row.stock_NAME,
      sortable: true,
      width: '18rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'PRICE2MTH3',
      selector: (row) => row.ordinary_CS_PRICE_3MONTHS,
      sortable: true
      // width: '8rem',
      // style: { justifyContent: 'center' }
    },
    {
      name: 'InstlMth3',
      selector: (row) => row.ordinary_CS_INSTALMENT_3MONTHS,
      sortable: true
      // width: '10rem',
      // style: { justifyContent: 'center' }
    },
    {
      name: 'PRICE2MTH6',
      selector: (row) => row.ordinary_CS_PRICE_6MONTHS,
      sortable: true
      // width: '8rem',
      // style: { justifyContent: 'center' }
    },
    {
      name: 'InstlMth6',
      selector: (row) => row.ordinary_CS_INSTALMENT_6MONTHS,
      sortable: true
      // width: '10rem',
      // style: { justifyContent: 'center' }
    },
    {
      name: 'PRICE2MTHS9',
      selector: (row) => row.ordinary_CS_PRICE_9MONTHS,
      sortable: true
      // width: '8rem',
      // style: { justifyContent: 'center' }
    },
    {
      name: 'InstlMth9',
      selector: (row) => row.ordinary_CS_INSTALMENT_9MONTHS,
      sortable: true
      // width: '10rem',
      // style: { justifyContent: 'center' }
    },
    {
      name: 'PRICE2MTH12',
      selector: (row) => row.ordinary_CS_PRICE_12MONTHS,
      sortable: true
      // width: '8rem',
      // style: { justifyContent: 'center' }
    },
    {
      name: 'InstlMth12',
      selector: (row) => row.ordinary_CS_INSTALMENT_12MONTHS,
      sortable: true
      // width: '10rem',
      // style: { justifyContent: 'center' }
    },
    {
      name: 'PRICE2MTH15',
      selector: (row) => row.ordinary_CS_PRICE_15MONTHS,
      sortable: true
      // width: '8rem',
      // style: { justifyContent: 'center' }
    },
    {
      name: 'InstlMth15',
      selector: (row) => row.ordinary_CS_INSTALMENT_15MONTHS,
      sortable: true
      // width: '10rem',
      // style: { justifyContent: 'center' }
    },
    {
      name: 'PRICE2MTH18',
      selector: (row) => row.ordinary_CS_PRICE_18MONTHS,
      sortable: true
      // width: '8rem',
      // style: { justifyContent: 'center' }
    },
    {
      name: 'InstlMth18',
      selector: (row) => row.ordinary_CS_INSTALMENT_18MONTHS,
      sortable: true
      // width: '10rem',
      // style: { justifyContent: 'center' }
    },
    {
      name: 'PRICE2MTH21',
      selector: (row) => row.ordinary_CS_PRICE_21MONTHS,
      sortable: true
      // width: '8rem',
      // style: { justifyContent: 'center' }
    },
    {
      name: 'InstlMth21',
      selector: (row) => row.ordinary_CS_INSTALMENT_21MONTHS,
      sortable: true
      // width: '8rem',
      // style: { justifyContent: 'center' }
    },
    {
      name: 'SUPPLIER CODE',
      selector: (row) => row.supplier_CODE,
      sortable: true,
      width: '8rem'
      // style: { justifyContent: 'center' }
    }
  ];

  const columns1 = [
    {
      id: 'stock_CODE',
      displayName: 'STOCK CODE'
    },
    {
      id: 'stock_NAME',
      displayName: 'PRODUCT DESCRIPTION'
    },
    {
      id: 'ordinary_CS_PRICE_3MONTHS',
      displayName: 'PRICE2MTH3'
    },
    {
      id: 'ordinary_CS_INSTALMENT_3MONTHS',
      displayName: 'InstlMth3'
    },

    {
      id: 'ordinary_CS_PRICE_6MONTHS',
      displayName: 'PRICE2MTH6'
    },
    {
      id: 'ordinary_CS_INSTALMENT_6MONTHS',
      displayName: 'InstlMth6'
    },

    {
      id: 'ordinary_CS_PRICE_9MONTHS',
      displayName: 'PRICE2MTH9'
    },
    {
      id: 'ordinary_CS_INSTALMENT_9MONTHS',
      displayName: 'InstlMth9'
    },

    {
      id: 'ordinary_CS_PRICE_12MONTHS',
      displayName: 'PRICE2MTH12'
    },
    {
      id: 'ordinary_CS_INSTALMENT_12MONTHS',
      displayName: 'InstlMth12'
    },

    {
      id: 'ordinary_CS_PRICE_15MONTHS',
      displayName: 'PRICE2MTH15'
    },
    {
      id: 'ordinary_CS_INSTALMENT_15MONTHS',
      displayName: 'InstlMth15'
    },

    {
      id: 'ordinary_CS_PRICE_18MONTHS',
      displayName: 'PRICE2MTH18'
    },
    {
      id: 'ordinary_CS_INSTALMENT_18MONTHS',
      displayName: 'InstlMth18'
    },

    {
      id: 'ordinary_CS_PRICE_21MONTHS',
      displayName: 'PRICE2MTH21'
    },
    {
      id: 'ordinary_CS_INSTALMENT_21MONTHS',
      displayName: 'InstlMth21'
    },

    {
      id: 'supplier_CODE',
      displayName: 'SUPPLIER CODE'
    }
  ];

  return (
    <React.Fragment>
      {user ? (
        <>
          <Row className="mt-md-0">
            <div className="user-profile ms-3">
              <Col md={12} className="mt-md-0">
                <ul className="nav nav-tabs profile-tabs nav-fill" id="myTab" role="tablist">
                  <li className="nav-item">
                    <Link
                      to="#"
                      className={activeProfileTab === 'home' ? profileTabActiveClass : profileTabClass}
                      onClick={() => {
                        setActiveProfileTab('home');
                      }}
                      id="home-tab"
                    >
                      <i className="feather mr-2 px-2  " />
                      Cash Price
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      to="#"
                      className={activeProfileTab === 'hirePurchase' ? profileTabActiveClass : profileTabClass}
                      onClick={() => {
                        setActiveProfileTab('hirePurchase');
                      }}
                      id="hirePurchase"
                    >
                      <i className="feather mr-2 px-2" />
                      Hire Purchase Price
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      to="#"
                      className={activeProfileTab === 'checkoff' ? profileTabActiveClass : profileTabClass}
                      onClick={() => {
                        setActiveProfileTab('checkoff');
                      }}
                      id="checkoff"
                    >
                      <i className="feather mr-2 px-2" />
                      Checkoff Price
                    </Link>
                  </li>
                </ul>
              </Col>
            </div>
          </Row>
          <Row>
            <div className="tab-content">
              <div className={activeProfileTab === 'home' ? profilePanActiveClass : profilePanClass} id="home">
                <div className=" mx-1 mt-3">
                  <div className="fieldset">
                    <div className="legend text-dark" style={{ fontSize: '13px' }}></div>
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
                        <div className="row w-100">
                          <div className="col-md-6 text-start">
                            <CsvDownloader
                              style={{ fontSize: '15px', backgroundColor: 'grey', color: 'white', marginLeft: '0px' }}
                              filename="CashPrice"
                              extension=".csv"
                              separator=","
                              columns={columns}
                              datas={fillStockInfo}
                              text="Export csv"
                            />
                          </div>
                          <div className="col-md-6 text-end">
                            <input
                              type="text"
                              className="form-control text-end"
                              placeholder="Search..."
                              style={{}}
                              autoFocus
                              value={searchStockInfo}
                              onChange={(e) => setSearchStockInfo(e.target.value)}
                            />
                          </div>
                        </div>
                      }
                    ></DataTable>
                  </div>
                </div>
              </div>

              <div className={activeProfileTab === 'hirePurchase' ? profilePanActiveClass : profilePanClass} id="hirePurchase">
                <div className=" mx-1 mt-3">
                  <div className="fieldset">
                    <div className="legend text-dark" style={{ fontSize: '13px' }}></div>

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
                        <div className="row w-100">
                          <div className="col-md-6 text-start">
                            <CsvDownloader
                              style={{ fontSize: '15px', backgroundColor: 'grey', color: 'white', marginLeft: '0px' }}
                              filename="CashPrice"
                              extension=".csv"
                              separator=","
                              columns={columns}
                              datas={fillStockInfo}
                              text="Export csv"
                            />
                          </div>
                          <div className="col-md-6 text-end">
                            <input
                              type="text"
                              className="form-control text-end"
                              placeholder="Search..."
                              style={{}}
                              autoFocus
                              value={searchStockInfo}
                              onChange={(e) => setSearchStockInfo(e.target.value)}
                            />
                          </div>
                        </div>
                      }
                    ></DataTable>
                  </div>
                </div>
              </div>

              <div className={activeProfileTab === 'checkoff' ? profilePanActiveClass : profilePanClass} id="checkoff">
                <div className="mt-3">
                  <div className="fieldset">
                    <div className="legend text-dark" style={{ fontSize: '13px' }}></div>
                    <DataTable
                      columns={checkoffColumns}
                      data={filRecords}
                      dense
                      fixedHeader
                      pagination
                      striped
                      highlightOnHover
                      bordered
                      size="sm"
                      subHeader
                      subHeaderComponent={
                        <div className="row w-100">
                          <div className="col-md-6 text-start">
                            <CsvDownloader
                              style={{ fontSize: '15px', backgroundColor: 'grey', color: 'white', marginLeft: '0px' }}
                              filename="checkoffPrice"
                              extension=".csv"
                              separator=","
                              columns={columns1}
                              datas={filRecords}
                              text="Export csv"
                            />
                          </div>
                          <div className="col-md-6 text-end">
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
                  </div>
                </div>
              </div>
            </div>
          </Row>
          {/* Modal start */}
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
                                      Quote ID
                                    </label>
                                    <input
                                      type="text"
                                      className="form form-control form-control-sm"
                                      id="quoteID"
                                      name="quoteID"
                                      readOnly="true"
                                      value={quoteDetails[0].qtnId}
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
                                      value={quoteDetails[0].hpDepositAmount}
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
                                      value={quoteDetails[0].hpInstalmentMonths}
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
                              <Row>
                                <Col sm={10}></Col>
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
                                      onClick={(e) => downloadQuotation(e)}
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
        </>
      ) : (
        <>
          <NavLink to="/auth/signin-2" className="f-w-400">
            No component
          </NavLink>
        </>
      )}
    </React.Fragment>
  );
};

export default Reports;
