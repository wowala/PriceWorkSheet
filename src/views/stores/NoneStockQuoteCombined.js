/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Row, Col, Card, Button, Modal, Form } from 'react-bootstrap';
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

const NoneStockQuoteCombined = () => {
    const inistialStockInfo = {
        stockcode: '',
        stockName: ''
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
    const [quoteIdz, setQuoteId] = useState('');
    const [quoteDetails, setQuoteDetails] = useState(QuoteInitialState);
    const [hiddenButton, setHideButton] = useState(false);
    const [deleteQuoteModal, setDeleteQuoteModal] = useState(false);
    const navigate = useNavigate();
    const [itemQuantity, setItemQuantity] = useState('');
    const [company, setCompany] = useState([]);
    const [jointStockCodes, setJointStockCodes] = useState([]);
    const [jointStockCodesModal, setJointStockCodesModal] = useState(false);
    const [minDate, setMinDate] = useState(new Date());
    const [reportDetails, setReportDetails] = useState([]);
    const [selectedStocks, setSelectedStocks] = useState([]);
    const [isEnabled, setIsEnabled] = useState(false);
    const [isHidden, setIsHidden] = useState(true);
    const [itemName, setItemName] = useState('');
    const [itemSupPrice, setItemSupPrice] = useState(0);
    const [itemVatable, setItemVatable] = useState('');
    const [itemVatRate, setItemVatRate] = useState('');
    const [btnState, setBtnState] = useState(false);
    const [btnGenerate, setBtnGenerate] = useState(false);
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
        let stockDate = moment(startDate).format('DD-MMM-YYYY');
        userService
            .getActiveStocks(cmpId, stockDate)
            .then((response) => {
                setStockInfo(response.data);
                setFillStockInfo(response.data);
            })
            .catch((e) => {
                errorHandler({ title: 'Error', type: 'danger', text: e });
            });
    };

    const fetchMinDate = () => {
        userService
            .getMinDate(cmpId)
            .then((response) => {
                setMinDate(new Date(response.data));
            })
            .catch((e) => {
                errorHandler({ title: 'Error', type: 'danger', text: e });
            });
    };

    const getNewStodateCodes = (d) => {
        if (currUser && currUser?.id) {
            let stockDate = moment(d).format('DD-MMM-YYYY');
            userService
                .getActiveStocks(cmpId, stockDate)
                .then((response) => {
                    setStockInfo(response.data);
                    setFillStockInfo(response.data);
                })
                .catch((e) => {
                    errorHandler({ title: 'Error', type: 'danger', text: e });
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

    const removeItem = (row) => {
        if (currUser && currUser?.id) {
            setSelectedStocks(selectedStocks.filter((item) => item.itemId !== row.itemId));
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

    }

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
            if (
                selectedStocks.length === 0
            ) {
                errorHandler({ title: 'Stock Items Needed!!', type: 'danger', text: 'You must add at least one stock item.' });
            } else {
                let quotedate = moment(startDate).format('DD-MMM-YYYY');
                var data1 = {
                    cmpId: cmpId,
                    supName: quoteDetails.supplier_NAME,
                    user: user?.username,
                    quoteDate: quotedate,
                    weight: quoteDetails.cat_CODE,
                    solarPanel: quoteDetails.solar_PANEL_YN,
                    solarComponent: quoteDetails.solar_COMPONENT_YN,
                    discountPerc: quoteDetails.discount_PERC,
                    stockName: quoteDetails.stock_NAME
                };
                userService.genCombQuoteHeader(data1)
                    .then((response) => {
                        let csq_id = response.data;
                        for (var k = 0; k < selectedStocks.length; k++) {
                            var data2 = {
                                cmpId: cmpId,
                                csqId: csq_id,
                                stockName: selectedStocks[k].itemName,
                                supplierPrice: selectedStocks[k].itemSupPrice,
                                vatableYn: selectedStocks[k].itemVatable,
                                vatRate: selectedStocks[k].itemVatRate,
                                createdBy: user?.username
                            };
                            userService.genCombQuoteNoneStockDetails(data2)
                                .then((response) => {

                                }).catch((e) => {
                                    errorHandler({ title: 'Error', type: 'danger', text: e });
                                });
                            userService.generateCombinedNonStockQuote(csq_id, user?.username)
                                .then((res) => {
                                    setQuoteId(res.data);
                                    showQuoteDetails(res.data);
                                }).catch((e) => {
                                    errorHandler({ title: 'Error', type: 'danger', text: e });
                                });

                        }
                    }).catch((e) => {
                        errorHandler({ title: 'Error', type: 'danger', text: e });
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
                .listNonStockQuotes(id)
                .then((response) => {
                    console.log(response.data);
                    setQuoteDetails(response.data[0]);
                    setReportDetails(response.data);
                    successHandler({ title: 'Quote Generated!!', type: 'success', text: 'Your quotation has been generated successfully' });
                    setHideRow(false);
                    setHideButton(true);
                    setBtnGenerate(true);
                })
                .catch((e) => {
                    errorHandler({ title: 'Error', type: 'danger', text: e });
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
                    quoteIdz,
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
        setDeleteQuoteModal(true);
    };

    const getActiveEndDate = () => {
        userService
            .getActiveEndDate(cmpId)
            .then((response) => {
                setStartDate(new Date(response.data));
            })
            .catch((e) => {
                errorHandler({ title: 'Error', type: 'danger', text: e });
            });
    };

    const deleteQuotation = (event) => {
        event.preventDefault();

        if (currUser && currUser?.id) {
            userService
                .delQuote(user?.username, quoteIdz)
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
            StartNewQuote();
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
                    (item.stockName && item.stockName.toLowerCase().match(searchStockInfo.toLowerCase()))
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
                errorHandler({ title: 'Error', type: 'danger', text: e });
            });
    };
    const viewStocks = () => {
        userService
            .getJointStockCodes(code, cmpId)
            .then((response) => {
                setJointStockCodes(response.data);
            })
            .catch((e) => {
                errorHandler({ title: 'Error', type: 'danger', text: e });
            });
    };

    const showJointStockCodes = () => {
        userService
            .getJointYn(code, cmpId)
            .then((response) => {
                let res = Number(response.data);

                if (res === 0) {
                    sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'This is not a joint stock code. There are no stock codes to list' });
                } else {
                    setJointStockCodesModal(true);
                }
            })
            .catch((e) => {
                errorHandler({ title: 'Error', type: 'danger', text: e });
            });
    };

    const handleInputChange = (e) => {
        e.preventDefault();
        const { name, value } = e.target;
        setQuoteDetails({ ...quoteDetails, [name]: value });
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
            selector: (row) => row.stock_NAME,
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
                        onClick={() => getStockCodeDetails(row.stockcode, row.stock_NAME)}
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
            selector: (row) => row.stock_NAME,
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
        }
    ];
    const cashPriceColumns = [
        {
            name: 'STOCK CODE',
            selector: (row) => row.nonstock_CODE,
            sortable: true,
            // width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'PRODUCT DESCRIPTION',
            selector: (row) => row.stock_NAME,
            sortable: true,
            width: '15rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'SUPPLIER NAME',
            selector: (row) => row.supplier_NAME,
            sortable: true,
            width: '12rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'COST(EX.VAT)',
            selector: (row) => row.supplier_PRICE.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '9rem',
            style: { justifyContent: 'right', paddingRight: '20px' }
        },
        // {
        //   name: 'MARKUP',
        //   selector: (row) => row.mark_UP,
        //   sortable: true,
        //   // width: '6rem',
        //   style: { justifyContent: 'left', paddingLeft: '30px' }
        // },
        {
            name: 'CASH PRICE',
            selector: (row) => row.cash_SALE_PRICE.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '10rem',
            style: { justifyContent: 'right', paddingRight: '60px' }
        },
        {
            name: 'VAT RATE',
            selector: (row) => row.sale_VAT_RATE,
            sortable: true,
            // width: '10rem',
            style: { justifyContent: 'left', paddingRight: '0px' }
        },
        {
            name: 'VAT AMOUNT',
            selector: (row) => row.sale_VAT_AMOUNT.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '10rem',
            style: { justifyContent: 'right', paddingRight: '20px' }
        },
        {
            name: 'TOTAL PRICE',
            selector: (row) => row.total_CASH_SALE_PRICE.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '10rem',
            style: { justifyContent: 'right', paddingRight: '50px' }
        }
    ];

    const HPColumns = [
        {
            name: 'STOCK CODE',
            selector: (row) => row.nonstock_CODE,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'PRODUCT DESCRIPTION',
            selector: (row) => row.stock_NAME,
            sortable: true,
            width: '15rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'SUPPLIER NAME',
            selector: (row) => row.supplier_NAME,
            sortable: true,
            width: '12rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'COST(EX.VAT)',
            selector: (row) => row.supplier_PRICE?.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            width: '10rem',
            style: { justifyContent: 'center' }
        },
        {
            name: 'HP MARKUP',
            selector: (row) => row.hp_MARKUP_PERC,
            sortable: true,
            width: '10rem',
            style: { justifyContent: 'center', paddingRight: '50px' }
        },
        {
            name: 'VAT AMOUNT',
            selector: (row) => row.sale_VAT_AMOUNT?.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            width: '10rem',
            style: { justifyContent: 'center' }
        },
        {
            name: 'PRICE',
            selector: (row) => row.price?.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '10rem',
            style: { justifyContent: 'center' }
        },
        {
            name: 'ADMIN FEE',
            selector: (row) => row.admin_FEE?.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            width: '10rem',
            style: { justifyContent: 'center', paddingRight: '50px' }
        },
        {
            name: 'SALE PRICE',
            selector: (row) => row.total_HP_PRICE?.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            width: '10rem',
            style: { justifyContent: 'center', paddingRight: '50px' }
        },
        {
            name: 'DEPOSIT',
            selector: (row) => row.hp_DEPOSIT_AMOUNT?.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '10rem',
            style: { justifyContent: 'center' }
        },
        {
            name: 'BALANCE',
            selector: (row) => row.hp_TOTAL_INSTALMENT_AMOUNT?.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '10rem',
            style: { justifyContent: 'center' }
        },
        {
            name: 'INSTALMENT',
            selector: (row) =>
                row.hp_MONTHLY_INSTALMENT_AMOUNT?.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            width: '10rem',
            style: { justifyContent: 'center' }
        },
        {
            name: 'MONTHS',
            selector: (row) => row.hp_INSTALMENT_MONTHS,
            sortable: true
            // width: '6rem',
            // style: { justifyContent: 'left', paddingLeft: '0px' }
        }
        // {
        //   name: 'STATUS',
        //   selector: (row) => row.activedormant,
        //   sortable: true
        //   // width: '6rem',
        //   // style: { justifyContent: 'right', paddingRight: '50px' }
        // },
        // {
        //   name: 'IN/OUT STOCK',
        //   selector: (row) => (row.inoutstock === 'I' ? 'IN' : row.inoutstock === 'O' ? 'OUT' : ''),
        //   sortable: true,
        //   width: '9rem'
        //   // style: { justifyContent: 'right', paddingRight: '50px' }
        // }
    ];

    const checkoffColumns = [
        {
            name: 'STOCK CODE',
            selector: (row) => row.nonstock_CODE,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'PRODUCT DESCRIPTION',
            selector: (row) => row.stock_NAME,
            sortable: true,
            width: '12rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'SUPPLIER NAME',
            selector: (row) => row.supplier_NAME,
            sortable: true,
            width: '12rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'CS PRICE 3 MONTHS',
            selector: (row) => row.ordinary_CS_PRICE_3MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '10rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'CS INSTAL 3 MONTHS',
            selector: (row) =>
                row.ordinary_CS_INSTALMENT_3MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '10rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'CS PRICE 6 MONTHS',
            selector: (row) => row.ordinary_CS_PRICE_6MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '8rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'CS INSTAL 6 MONTHS',
            selector: (row) =>
                row.ordinary_CS_INSTALMENT_6MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '10rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'CS PRICE 9 MONTHS',
            selector: (row) => row.ordinary_CS_PRICE_9MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '8rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'CS INSTAL 9 MONTHS',
            selector: (row) =>
                row.ordinary_CS_INSTALMENT_9MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '10rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'CS PRICE 12 MONTHS',
            selector: (row) => row.ordinary_CS_PRICE_12MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '8rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'CS INSTAL 12 MONTHS',
            selector: (row) =>
                row.ordinary_CS_INSTALMENT_12MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '10rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'CS PRICE 15 MONTHS',
            selector: (row) => row.ordinary_CS_PRICE_15MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '8rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'CS INSTAL 15 MONTHS',
            selector: (row) =>
                row.ordinary_CS_INSTALMENT_15MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '10rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'CS PRICE 18 MONTHS',
            selector: (row) => row.ordinary_CS_PRICE_18MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '8rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'CS INSTAL 18 MONTHS',
            selector: (row) =>
                row.ordinary_CS_INSTALMENT_18MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '10rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'CS PRICE 21 MONTHS',
            selector: (row) => row.ordinary_CS_PRICE_21MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '8rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'CS INSTAL 21 MONTHS',
            selector: (row) =>
                row.ordinary_CS_INSTALMENT_21MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '8rem',
            style: { justifyContent: 'right' }
        }
        // {
        //   name: 'SUPPLIER CODE',
        //   selector: (row) => row.supplier_CODE,
        //   sortable: true,
        //   // width: '8rem',
        //   style: { justifyContent: 'center' }
        // },
        // {
        //   name: 'STATUS',
        //   selector: (row) => row.activedormant,
        //   sortable: true,
        //   width: '6rem'
        //   // style: { justifyContent: 'right', paddingRight: '50px' }
        // },
        // {
        //   name: 'IN/OUT STOCK',
        //   selector: (row) => (row.inoutstock === 'I' ? 'IN' : row.inoutstock === 'O' ? 'OUT' : ''),
        //   sortable: true,
        //   width: '9rem'
        //   // style: { justifyContent: 'right', paddingRight: '50px' }
        // }
    ];
    const checkoffMColumns = [
        {
            name: 'STOCK CODE',
            selector: (row) => row.nonstock_CODE,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'PRODUCT DESCRIPTION',
            selector: (row) => row.stock_NAME,
            sortable: true,
            width: '12rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'SUPPLIER NAME',
            selector: (row) => row.supplier_NAME,
            sortable: true,
            width: '12rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'M PRICE 3 MONTHS',
            selector: (row) => row.mobile_CS_PRICE_3MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '10rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'M INSTAL 3 MONTHS',
            selector: (row) => row.mobile_CS_INSTALMENT_3MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '10rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'M PRICE 6 MONTHS',
            selector: (row) => row.mobile_CS_PRICE_6MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '8rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'M INSTAL 6 MONTHS',
            selector: (row) => row.mobile_CS_INSTALMENT_6MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '10rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'M PRICE 9 MONTHS',
            selector: (row) => row.mobile_CS_PRICE_9MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '8rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'M INSTAL 9 MONTHS',
            selector: (row) => row.mobile_CS_INSTALMENT_9MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '10rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'M PRICE 12 MONTHS',
            selector: (row) => row.mobile_CS_PRICE_12MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '8rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'M INSTAL 12 MONTHS',
            selector: (row) =>
                row.mobile_CS_INSTALMENT_12MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '10rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'M PRICE 15 MONTHS',
            selector: (row) => row.mobile_CS_PRICE_15MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '8rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'M INSTAL 15 MONTHS',
            selector: (row) =>
                row.mobile_CS_INSTALMENT_15MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '10rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'M PRICE 18 MONTHS',
            selector: (row) => row.mobile_CS_PRICE_18MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '8rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'M INSTAL 18 MONTHS',
            selector: (row) =>
                row.mobile_CS_INSTALMENT_18MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '10rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'M PRICE 21 MONTHS',
            selector: (row) => row.mobile_CS_PRICE_21MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '8rem',
            style: { justifyContent: 'right' }
        },
        {
            name: 'M INSTAL 21 MONTHS',
            selector: (row) =>
                row.mobile_CS_INSTALMENT_21MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
            sortable: true,
            // width: '8rem',
            style: { justifyContent: 'right' }
        }
        // {
        //   name: 'SUPPLIER CODE',
        //   selector: (row) => row.supplier_CODE,
        //   sortable: true,
        //   // width: '8rem',
        //   style: { justifyContent: 'center' }
        // },
        // {
        //   name: 'STATUS',
        //   selector: (row) => row.activedormant,
        //   sortable: true,
        //   width: '6rem'
        //   // style: { justifyContent: 'right', paddingRight: '50px' }
        // },
        // {
        //   name: 'IN/OUT STOCK',
        //   selector: (row) => (row.inoutstock === 'I' ? 'IN' : row.inoutstock === 'O' ? 'OUT' : ''),
        //   sortable: true,
        //   width: '9rem'
        //   // style: { justifyContent: 'right', paddingRight: '50px' }
        // }
    ];

    const printCashPDF = async (e, repName) => {

        if (currUser && currUser?.id) {
            let repFormat = 'pdf';
            let repname = repName;
            let dateOfQuote = moment(new Date()).format('DD-MM-YYYY');
            let quoteId = 0;
            let clientName = '';
            let clientPhone = '';
            let clientAddress = '';
            let code = '';
            let sname = '';
            let itemQuantity = 1;
            let totalCashSalePrice = 0;
            await userService
                .getQuoteReport(
                    quoteId,
                    repFormat,
                    company.companyName,
                    clientName,
                    clientPhone,
                    clientAddress,
                    code,
                    sname,
                    dateOfQuote,
                    repname,
                    itemQuantity,
                    totalCashSalePrice,
                    company.phyLocation,
                    company.postalAddress,
                    company.town,
                    company.telephone,
                    quoteIdz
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

    const orderReqColumns = [
        {
            name: 'Stock Name',
            selector: (row) => row.itemName,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Supplier Price',
            selector: (row) => row.itemSupPrice,
            sortable: true,
            width: '18rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Vat Rate',
            selector: (row) => row.itemVatRate,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Remove',
            selector: (row) => (
                <div>
                    <Button
                        variant={'outline-primary'}
                        className="text-capitalize text-small mx-1"
                        size="sm"
                        style={{ fontSize: '10px' }}
                        onClick={() => removeItem(row)}
                    >
                        Remove
                    </Button>
                </div>
            )
        }
    ];

    const StartNewQuote = () => {
        setQuoteDetails(QuoteInitialState);
        setQuoteId('');
        setIsEnabled(false);
        setItemName('');
        setItemSupPrice(0);
        setIsHidden(true);
        setItemVatable('');
        setItemVatRate('');
        setSelectedStocks([]);
        setBtnState(false);
        setHideRow(true);
        setHideButton(false);
        setBtnGenerate(false);
    };

    const ProceedWithQuote = () => {
        if (quoteDetails.stock_NAME.trim() === '' || quoteDetails.supplier_NAME.trim() === '') {
            errorHandler({ title: 'Full Details Needed', type: 'danger', text: 'Provide the supplier name and the stock name' });
        }
        else {
            setIsEnabled(true);
            setBtnState(true);
            setIsHidden(false);
        }
    };

    const ProceedReset = () => {
        btnState ? StartNewQuote() : ProceedWithQuote();
    };

    const errorHandler = (alert) => {
        const MySwal = withReactContent(Swal);
        MySwal.fire({
            title: alert.title,
            text: alert.text,
            type: alert.type,
            icon: "error",
            confirmButtonColor: '#f26d74',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Ok!',
        });
    };

    const changeRate = (d) => {
        setItemVatRate(d);
    };


    const resetItem = () => {
        setItemName('');
        setItemSupPrice(0);
        setItemVatable('');
        setItemVatRate('');
    };

    const CheckItemDetails = () => {
        if (itemName.trim() === '' || itemSupPrice === '' || itemSupPrice === 0 || itemVatable === '') {
            errorHandler({ title: 'Full Details Needed', type: 'danger', text: 'Ensure you have specified the stock name, supplier price, and vat rate. Supplier price cannot be empty or equal to 0.' })
        }
        else {
            let len = selectedStocks.length;
            setSelectedStocks([{ itemId: len, itemName: itemName, itemSupPrice: itemSupPrice, itemVatable: itemVatable === '16' ? 'Y' : 'N', itemVatRate: itemVatRate }, ...selectedStocks]);
            resetItem();
        }
    };

    return (
        <React.Fragment>
            {currUser && currUser?.id ? (
                <Row className="mx-1">
                    <Row>
                        <Col sm={5}>
                            <div className="fieldset">
                                <div className="legend text-secondary ins-capsule-g2" style={{ fontSize: '13px' }}>
                                    Combined Non-Stock Quotation
                                </div>
                                <Row>
                                    <Col sm={6}>
                                        <div className="form-group fill pb-2">
                                            <Row>
                                                <label className="lb-md">Quotation Date</label>
                                            </Row>
                                            <DatePicker
                                                type="text"
                                                className="form form-control form-control-sm"
                                                name="quoteDate"
                                                id="quoteDate"
                                                showIcon
                                                dateFormat="dd/MM/yyyy"
                                                minDate={minDate}
                                                maxDate={maximumDate}
                                                selected={startDate}
                                                disabled={isEnabled}
                                                onChange={(date, e) => {
                                                    setStartDate(date);
                                                    getNewStodateCodes(date);
                                                }}
                                            />
                                        </div>
                                    </Col>

                                    <Col sm={6}>
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md">Stock Name</label>
                                            <input
                                                type="text"
                                                className="form form-control form-control-sm"
                                                id="stock_NAME"
                                                name="stock_NAME"
                                                disabled={isEnabled}
                                                value={quoteDetails.stock_NAME}
                                                onChange={handleInputChange}
                                            />
                                        </div>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col sm={6}>
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md">Supplier Name</label>
                                            <input
                                                type="text"
                                                className="form form-control form-control-sm"
                                                id="supplier_NAME"
                                                name="supplier_NAME"
                                                disabled={isEnabled}
                                                value={quoteDetails.supplier_NAME}
                                                onChange={handleInputChange}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={6}>
                                        <div className="">
                                            <label>Weight</label>
                                            <Form.Select
                                                size="sm"
                                                style={{ borderColor: 'black' }}
                                                id="cat_CODE"
                                                name="cat_CODE"
                                                disabled={isEnabled}
                                                value={quoteDetails.cat_CODE}
                                                onChange={handleInputChange}
                                            >
                                                <option value="H">H-Heavy</option>
                                                <option value="L">L-Light</option>
                                            </Form.Select>
                                        </div>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col md={6}>
                                        <div className="">
                                            <label>Solar Panel ?</label>
                                            <Form.Select
                                                size="sm"
                                                style={{ borderColor: 'black' }}
                                                id="solar_PANEL_YN"
                                                name="solar_PANEL_YN"
                                                disabled={isEnabled}
                                                value={quoteDetails.solar_PANEL_YN}
                                                onChange={handleInputChange}
                                            >
                                                <option value="N">No</option>
                                                <option value="Y">Yes</option>
                                            </Form.Select>
                                        </div>
                                    </Col>
                                    <Col md={6}>
                                        <div className="">
                                            <label>Solar Component ?</label>
                                            <Form.Select
                                                size="sm"
                                                style={{ borderColor: 'black' }}
                                                id="solar_COMPONENT_YN"
                                                name="solar_COMPONENT_YN"
                                                disabled={isEnabled}
                                                value={quoteDetails.solar_COMPONENT_YN}
                                                onChange={handleInputChange}
                                            >
                                                <option value="N">No</option>
                                                <option value="Y">Yes</option>
                                            </Form.Select>
                                        </div>
                                    </Col>
                                </Row>

                                <Row>

                                    <Col sm={6} className="mt-1">
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md">Discount Percentage</label>
                                            <input
                                                type="number"
                                                className="form form-control form-control-sm"
                                                id="discount_PERC"
                                                name="discount_PERC"
                                                disabled={isEnabled}
                                                value={quoteDetails.discount_PERC}
                                                onChange={handleInputChange}
                                            />
                                        </div>
                                    </Col>
                                    <Col sm={6}>
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md" htmlFor="generateButton"></label>
                                            <input
                                                style={{ backgroundColor: '#454bad', color: 'white' }}
                                                type="button"
                                                disabled={hiddenButton}
                                                className="form form-control form-control-sm btn-sm btn-round"
                                                id="genQuote"
                                                name="genQuote"
                                                value={btnState ? 'Clear and Reset' : 'Proceed to Add Items'}
                                                onClick={() => ProceedReset()}
                                            />
                                        </div>
                                    </Col>

                                </Row>
                            </div>
                        </Col>
                        <Col sm={3} hidden={isHidden}>
                            <div className="fieldset">
                                <div className="legend text-secondary ins-capsule-g2" style={{ fontSize: '13px' }}>
                                    Stock Items
                                </div>
                                <Row>

                                    <Col sm={6}>
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md">Stock Name</label>
                                            <input
                                                type="text"
                                                className="form form-control form-control-sm"
                                                id="stock_NAME"
                                                name="stock_NAME"
                                                value={itemName}
                                                onChange={(e) => setItemName(e.target.value)}
                                            />
                                        </div>
                                    </Col>

                                    <Col sm={6}>
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md">Supplier Price</label>
                                            <input
                                                type="number"
                                                className="form form-control form-control-sm"
                                                id="supplier_PRICE"
                                                name="supplier_PRICE"
                                                value={itemSupPrice}
                                                onChange={(e) => setItemSupPrice(e.target.value)}
                                            />
                                        </div>
                                    </Col>
                                </Row>
                                <Row>

                                    <Col md={6}>
                                        <div className="">
                                            <label>Vatable ?</label>
                                            <Form.Select
                                                size="sm"
                                                style={{ borderColor: 'black' }}
                                                id="sale_VAT_RATE"
                                                name="sale_VAT_RATE"
                                                value={itemVatable}
                                                onChange={(e) => { setItemVatable(e.target.value); changeRate(e.target.value) }}
                                            >
                                                <option value="">Select</option>
                                                <option value={16}>Yes</option>
                                                <option value={0}>No</option>
                                            </Form.Select>
                                        </div>
                                    </Col>
                                    <Col sm={6} className="mt-1">
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md">VAT Rate</label>
                                            <input
                                                type="number"
                                                className="form form-control form-control-sm"
                                                id="sale_VAT_RATE"
                                                name="sale_VAT_RATE"
                                                value={itemVatRate}

                                            />
                                        </div>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col sm={12}>
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md" htmlFor="generateButton"></label>
                                            <input
                                                style={{ backgroundColor: '#454bad', color: 'white' }}
                                                type="button"
                                                disabled={btnGenerate}
                                                className="form form-control form-control-sm btn-sm btn-round"
                                                id="genQuote"
                                                name="genQuote"
                                                value="Add to List"
                                                onClick={() => CheckItemDetails()}
                                            />
                                        </div>
                                    </Col>

                                </Row>
                            </div>
                        </Col>
                        <Col sm={4} hidden={isHidden}>

                            <div className="fieldset">
                                <div className="legend text-secondary ins-capsule-g2" style={{ fontSize: '13px' }}>
                                    Selected Items
                                </div>
                                <Row>
                                    <DataTable
                                        columns={orderReqColumns}
                                        data={selectedStocks}
                                        dense
                                        fixedHeader
                                        //   pagination
                                        striped
                                        highlightOnHover
                                        bordered
                                        size="sm"
                                        customStyles={estilos}
                                    ></DataTable>
                                </Row>
                                <Row className='mb-1'>
                                    <Col sm={6}>
                                        <div className="button-container  ">
                                            <Button type="button" className="ins-btn-main-blue-lt mb-0  mt-0 mx-1 "
                                                disabled={btnGenerate} onClick={getQuoteDetails} style={{ backgroundColor: '#48b559' }}>
                                                {' '}
                                                Generate Quotation{' '}
                                            </Button>
                                        </div>
                                    </Col>
                                </Row>
                            </div>
                        </Col>
                    </Row>

                    <div hidden={hideRow}>
                        <Row className="mt-3">
                            <div className="fieldset">
                                <div className="legend text-secondary ins-capsule-g2" style={{ fontSize: '13px' }}>
                                    Quotation Details
                                </div>
                                <Row style={{ fontWeight: 'bolder' }}>
                                    <Col sm={2}>
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md">Quote ID</label>
                                            <input
                                                type="text"
                                                className="form form-control form-control-sm"
                                                id="nonstock_CODE"
                                                name="nonstock_CODE"
                                                readOnly="true"
                                                value={quoteDetails.nonstock_CODE}
                                            />
                                        </div>
                                    </Col>
                                    <Col sm={2}>
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md">Quote Date</label>
                                            <input
                                                type="text"
                                                className="form form-control form-control-sm"
                                                id="quote_DATE"
                                                name="quote_DATE"
                                                readOnly="true"
                                                value={moment(quoteDetails.quote_DATE).format('DD-MM-YYYY')}
                                            />
                                        </div>
                                    </Col>

                                    <Col sm={3}>
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md">Stock Name</label>
                                            <input
                                                type="text"
                                                className="form form-control form-control-sm"
                                                id="stock_NAME"
                                                name="stock_NAME"
                                                readOnly="true"
                                                value={quoteDetails.stock_NAME}
                                            />
                                        </div>
                                    </Col>
                                    <Col sm={2}>
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md">Category</label>
                                            <input
                                                type="text"
                                                className="form form-control form-control-sm"
                                                id="cat_CODE"
                                                name="cat_CODE"
                                                readOnly="true"
                                                value={quoteDetails.cat_CODE}
                                            />
                                        </div>
                                    </Col>
                                    <Col sm={3}>
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md">Supplier Name</label>
                                            <input
                                                type="text"
                                                className="form form-control form-control-sm"
                                                id="supplier_NAME"
                                                name="supplier_NAME"
                                                value={quoteDetails.supplier_NAME}
                                            />
                                        </div>
                                    </Col>
                                </Row>

                                <Row style={{ fontWeight: 'bolder' }}>
                                    <Col sm={2}>
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md">Supplier Price</label>
                                            <input
                                                type="text"
                                                className="form form-control form-control-sm"
                                                id="supplier_PRICE"
                                                name="supplier_PRICE"
                                                value={quoteDetails.supplier_PRICE}
                                            />
                                        </div>
                                    </Col>
                                    <Col sm={2}>
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md">Price Before Discount</label>
                                            <input
                                                type="text"
                                                className="form form-control form-control-sm"
                                                id="cashprice_BEFORE_DISCOUNT"
                                                name="cashprice_BEFORE_DISCOUNT"
                                                value={quoteDetails.cashprice_BEFORE_DISCOUNT}
                                            />
                                        </div>
                                    </Col>
                                    <Col sm={2}>
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md">Discount Amount</label>
                                            <input
                                                type="text"
                                                className="form form-control form-control-sm"
                                                id="discount_AMOUNT"
                                                name="discount_AMOUNT"
                                                value={quoteDetails.discount_AMOUNT}
                                            />
                                        </div>
                                    </Col>
                                    <Col sm={2}>
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md">Cash Sale Price</label>
                                            <input
                                                type="text"
                                                className="form form-control form-control-sm"
                                                id="cash_SALE_PRICE"
                                                name="cash_SALE_PRICE"
                                                value={quoteDetails.cash_SALE_PRICE}
                                            />
                                        </div>
                                    </Col>
                                    <Col sm={2}>
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md">Sale VAT Amount</label>
                                            <input
                                                type="text"
                                                className="form form-control form-control-sm"
                                                id="sale_VAT_AMOUNT"
                                                name="sale_VAT_AMOUNT"
                                                value={quoteDetails.sale_VAT_AMOUNT}
                                            />
                                        </div>
                                    </Col>
                                    {/* <Col sm={2}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md">Dicount Percentage</label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="discount_PERC"
                        name="discount_PERC"
                        value={quoteDetails.discount_PERC}
                      />
                    </div>
                  </Col> */}
                                    <Col sm={2}>
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md">Total Cash Sale Price</label>
                                            <input
                                                type="text"
                                                className="form form-control form-control-sm"
                                                id="total_CASH_SALE_PRICE"
                                                name="total_CASH_SALE_PRICE"
                                                value={quoteDetails.total_CASH_SALE_PRICE}
                                            />
                                        </div>
                                    </Col>
                                </Row>
                                <Row style={{ fontWeight: 'bolder' }}>
                                    <Col sm={2} className="mt-3">
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md">HP Deposit Amount</label>
                                            <input
                                                type="text"
                                                className="form form-control form-control-sm"
                                                id="hp_DEPOSIT_AMOUNT"
                                                name="hp_DEPOSIT_AMOUNT"
                                                value={quoteDetails.hp_DEPOSIT_AMOUNT}
                                            />
                                        </div>
                                    </Col>
                                    <Col sm={2} className="mt-3">
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md">HP Instalment Months</label>
                                            <input
                                                type="text"
                                                className="form form-control form-control-sm"
                                                id="hp_INSTALMENT_MONTHS"
                                                name="hp_INSTALMENT_MONTHS"
                                                value={quoteDetails.hp_INSTALMENT_MONTHS}
                                            />
                                        </div>
                                    </Col>
                                    <Col sm={2}>
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md">HP Monthly Instalment Amount</label>
                                            <input
                                                type="text"
                                                className="form form-control form-control-sm"
                                                id="hp_MONTHLY_INSTALMENT_AMOUNT"
                                                name="hp_MONTHLY_INSTALMENT_AMOUNT"
                                                value={quoteDetails.hp_MONTHLY_INSTALMENT_AMOUNT}
                                            />
                                        </div>
                                    </Col>
                                    <Col sm={2}>
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md">HP Total Instalment Amount</label>
                                            <input
                                                type="text"
                                                className="form form-control form-control-sm"
                                                id="hp_TOTAL_INSTALMENT_AMOUNT"
                                                name="hp_TOTAL_INSTALMENT_AMOUNT"
                                                value={quoteDetails.hp_TOTAL_INSTALMENT_AMOUNT}
                                            />
                                        </div>
                                    </Col>
                                    <Col sm={2} className="mt-3">
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md">HP Admin Fee</label>
                                            <input
                                                type="text"
                                                className="form form-control form-control-sm"
                                                id="admin_FEE"
                                                name="admin_FEE"
                                                value={quoteDetails.admin_FEE}
                                            />
                                        </div>
                                    </Col>
                                    <Col sm={2} className="mt-3">
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md">Total HP Price</label>
                                            <input
                                                type="text"
                                                className="form form-control form-control-sm"
                                                id="total_HP_PRICE"
                                                name="total_HP_PRICE"
                                                value={quoteDetails.total_HP_PRICE}
                                            />
                                        </div>
                                    </Col>
                                </Row>
                            </div>
                        </Row>
                        <Row className="mt-3">
                            <div className="fieldset">
                                <div className="legend text-secondary ins-capsule-g2" style={{ fontSize: '13px' }}>
                                    Cash Price Details
                                </div>
                                <DataTable
                                    columns={cashPriceColumns}
                                    data={reportDetails}
                                    dense
                                    fixedHeader
                                    //   pagination
                                    striped
                                    highlightOnHover
                                    bordered
                                    size="sm"
                                    customStyles={estilos}
                                ></DataTable>
                            </div>
                        </Row>
                        <Row className="mt-3">
                            <div className="fieldset">
                                <div className="legend text-secondary ins-capsule-g2" style={{ fontSize: '13px' }}>
                                    Hire Purchase Price Details
                                </div>
                                <DataTable
                                    columns={HPColumns}
                                    data={reportDetails}
                                    dense
                                    fixedHeader
                                    //   pagination
                                    striped
                                    highlightOnHover
                                    bordered
                                    size="sm"
                                    customStyles={estilos}
                                ></DataTable>
                            </div>
                        </Row>
                        <Row className="mt-3">
                            <div className="fieldset">
                                <div className="legend text-secondary ins-capsule-g2" style={{ fontSize: '13px' }}>
                                    Checkoff Price Details
                                </div>
                                <DataTable
                                    columns={checkoffColumns}
                                    data={reportDetails}
                                    dense
                                    fixedHeader
                                    //   pagination
                                    striped
                                    highlightOnHover
                                    bordered
                                    size="sm"
                                    customStyles={estilos}
                                ></DataTable>
                            </div>
                        </Row>
                        <Row className="mt-3">
                            <div className="fieldset">
                                <div className="legend text-secondary ins-capsule-g2" style={{ fontSize: '13px' }}>
                                    Mobile Checkoff Price Details
                                </div>
                                <DataTable
                                    columns={checkoffMColumns}
                                    data={reportDetails}
                                    dense
                                    fixedHeader
                                    //   pagination
                                    striped
                                    highlightOnHover
                                    bordered
                                    size="sm"
                                    customStyles={estilos}
                                ></DataTable>
                            </div>
                        </Row>
                        <Row>
                            {/* <Col sm={2}>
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
                    onClick={() => {
                      viewStocks();
                      showJointStockCodes();
                    }}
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
              </Col> */}
                            <Col sm={8}></Col>

                            <Col sm={2}>
                                <div className="form-group fill pb-2">
                                    <label className="lb-md" htmlFor="generateButton"></label>
                                    <input
                                        style={{ backgroundColor: '#48b559', color: 'white', fontSize: '20px' }}
                                        type="button"
                                        className="form form-control form-control-sm btn-sm btn-round"
                                        id="newQuote"
                                        name="newQuote"
                                        value="GENERATE PDF"
                                        onClick={(e) => printCashPDF(e, 'common_price_rpt')}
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
                </Row>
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

export default NoneStockQuoteCombined;
