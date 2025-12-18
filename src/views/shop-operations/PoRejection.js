
import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Button, Modal } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import 'react-datepicker/dist/react-datepicker.css';
import '../../views/custom.scss';
import DatePicker from 'react-datepicker';
import userService from '../../services/user-service';
import DataTable from 'react-data-table-component';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import moment from 'moment';
import '../../views/custom.scss';
import { estilos } from '../../components/Widgets/estilos';
import { RSquare, RCircleFill } from 'react-bootstrap-icons';

const PoRejection = () => {
    const { user, logout } = useAuth();
    const cmpId = JSON.parse(localStorage.getItem('cmpId'));

    const initalRejectedPosState = {
        rpoId: 0,
        phdId: 0,
        poNumber: '',
        stockCode: '',
        stockName: '',
        itemSerialNumber: '',
        deliveryNoteNumber: '',
        deliveryNoteDate: new Date(),
        consignmentNumber: '',
        consignmentDate: new Date(),
        narration: '',
        createdBy: user?.username,
        createdDate: new Date(),
        status: 'PENDING',
        statusBy: user?.username,
        statusDate: new Date(),
        purchaseType: '',
        cmpId: cmpId,
        branchCode: ''
    }

    const [activeProfileTab, setActiveProfileTab] = useState('home');
    const profileTabClass = 'nav-link text-reset';
    const profileTabActiveClass = 'nav-link text-reset active';
    const profilePanClass = 'tab-pane fade';
    const profilePanActiveClass = 'tab-pane fade show active';
    const [rejectedPos, setRejectedPos] = useState(initalRejectedPosState);
    const [pendingPos, setPendingPos] = useState([]);
    const [filteredPendingPos, setFilteredPendingPos] = useState('');
    const [searchPendingPos, setSearchPendingPos] = useState('');
    const [pendingPosModal, setPendingPosModal] = useState(false);
    const [attachedStocks, setAttachedStocks] = useState([]);
    const [pendingTransfers, setPendingTransfers] = useState([]);
    const [filteredPendingTransfers, setFilteredPendingTransfers] = useState('');
    const [searchPendingTransfers, setSearchPendingTransfers] = useState('');
    const [pendingTransfersModal, setPendingTransfersModal] = useState(false);
    const [rejectedGaas, setRejectedGaas] = useState([]);
    const [filteredRejectedGaas, setFilteredRejectedGaas] = useState([]);
    const [searchRejectedGaas, setSearchRejectedGaas] = useState('');

    const [rejectedGaasApproved, setRejectedGaasApproved] = useState([]);
    const [filteredRejectedGaasApproved, setFilteredRejectedGaasApproved] = useState([]);
    const [searchRejectedGaasApproved, setSearchRejectedGaasApproved] = useState('');
    const [readOnlyStatus, setReadOnlyStatus] = useState(false);
    const [detailModal, setDetailsModal] = useState(false);
    const [currUser, setCurrUser] = useState([]);


    const handleLogout =  () => {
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

    //This is for displaying the error messages
    const failureHandler = (alert) => {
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
    //this is for displaying the success messages
    const successHandler = (alert) => {
        const MySwal = withReactContent(Swal);
        MySwal.fire({
            title: alert.title,
            text: alert.text,
            type: alert.type,
            icon: "success",
            confirmButtonColor: '#917917',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Ok!',
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setRejectedPos({ ...rejectedPos, [name]: value });
    };

    const fetchPendingPos = () => {
        var data = { cmpId: cmpId, userId: user?.id, approvalStatus: 'APPROVED' };
        userService.getPoNotInGaa(data)
            .then((response) => {
                setPendingPos(response.data);
                setFilteredPendingPos(response.data);
            })
            .catch((e) => {
                console.log(e);
            });
    };

    const fetchPendingTransfers = () => {
        var data = { cmpId: cmpId, userId: user?.id, approvalStatus: 'APPROVED' };
        userService.getShopTransfers(data)
            .then((response) => {
                setPendingTransfers(response.data);
                setFilteredPendingTransfers(response.data);
            })
            .catch((e) => {
                console.log(e);
            });
    };

    useEffect(() => {
        fetchPendingPos();
        fetchPendingTransfers();
        getGaasRejected('PENDING');
        getGaasRejectedApproved('APPROVED');
    }, []);

    useEffect(() => {
        const result = pendingPos.filter((item) => {
            if (!searchPendingPos.includes('\\')) {
                return (
                    (item.po_NUMBER && item.po_NUMBER.toLowerCase().match(searchPendingPos.toLowerCase())) ||
                    (item.branch_CODE && item.branch_CODE.toString().toLowerCase().natch(searchPendingPos.toLowerCase())) ||
                    (item.branch_NAME && item.branch_NAME.toLowerCase().match(searchPendingPos.toLowerCase())) ||
                    (item.supplier_NAME && item.supplier_NAME.toLowerCase().match(searchPendingPos.toLowerCase()))
                )
            }
            else return ''
        });
        setFilteredPendingPos(result)

    }, [searchPendingPos, pendingPos]);

    useEffect(() => {
        const result = pendingTransfers.filter((item) => {
            if (!searchPendingTransfers.includes('\\')) {
                return (
                    (item.invoice_NUMBER && item.invoice_NUMBER.toLowerCase().match(searchPendingTransfers.toLowerCase())) ||
                    (item.from_BRANCH_NAME && item.from_BRANCH_NAME.toLowerCase().natch(searchPendingTransfers.toLowerCase())) ||
                    (item.to_BRANCH_NAME && item.to_BRANCH_NAME.toLowerCase().match(searchPendingTransfers.toLowerCase()))

                )
            }
            else return ''
        });
        setFilteredPendingTransfers(result)

    }, [searchPendingTransfers, pendingTransfers]);

    const selectPo = (row) => {
        setAttachedStocks([]);
        setRejectedPos({ ...rejectedPos, phdId: row.phd_ID, poNumber: row.po_NUMBER, purchaseType: 'Purchase', stockCode: '', stockName: '', itemSerialNumber: '', deliveryNoteNumber: '', consignmentNumber: '', narration: '', branchCode: row.branch_CODE });
        setPendingPosModal(false);
        setSearchPendingPos('');
        userService.poStocksForRejection(cmpId, row.phd_ID)
            .then((res) => {
                setAttachedStocks(res.data);
            }).catch((e) => {
                failureHandler({ title: 'Error', text: e });
            });
    }

    const selectTransfer = (row) => {
        setAttachedStocks([]);
        setRejectedPos({ ...rejectedPos, phdId: row.sth_ID, poNumber: row.invoice_NUMBER, purchaseType: 'Transfer', stockCode: '', stockName: '', itemSerialNumber: '', deliveryNoteNumber: '', consignmentNumber: '', narration: '', branchCode: row.to_BRANCH_CODE });
        setPendingTransfersModal(false);
        setSearchPendingTransfers('');
        userService.transferStocksForRejection(cmpId, row.sth_ID)
            .then((res) => {
                setAttachedStocks(res.data);
            }).catch((e) => {
                failureHandler({ title: 'Error', text: e });
            });

    };

    const changeStockCode = (val) => {
        let stockName = '';
        let arr1 = attachedStocks.filter(item => item.stockCode === val);
        if (arr1.length > 0) {
            stockName = arr1[0].stockName;
        }
        setRejectedPos({ ...rejectedPos, stockCode: val, stockName: stockName });
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        if (rejectedPos?.poNumber === '' || rejectedPos.poNumber === null || rejectedPos.poNumber === undefined) {
            failureHandler({ title: 'Error', text: 'You must select a pruchase order or transfer invoice' })
        }
        else if (rejectedPos?.stockCode === '' || rejectedPos.stockCode === null || rejectedPos.stockCode === undefined) {
            failureHandler({ title: 'Error', text: 'You must select a stock code' })
        }
        else {

            userService.postRejectPos(rejectedPos)
                .then((res) => {
                    successHandler({ title: 'SUCCESS', text: 'Item successfully submitted for rejection' });
                    setRejectedPos(initalRejectedPosState);
                    getGaasRejected('PENDING');
                    getGaasRejectedApproved('APPROVED');

                }).catch((e) => {
                    failureHandler({ title: 'Error', text: e });
                });
        }
    }

    const handleUpdate = (event) => {
        event.preventDefault();
        if (rejectedPos?.poNumber === '' || rejectedPos.poNumber === null || rejectedPos.poNumber === undefined) {
            failureHandler({ title: 'Error', text: 'You must select a pruchase order or transfer invoice' })
        }
        else if (rejectedPos?.stockCode === '' || rejectedPos.stockCode === null || rejectedPos.stockCode === undefined) {
            failureHandler({ title: 'Error', text: 'You must select a stock code' })
        }
        else {

            userService.putRejectPos(rejectedPos?.rpoId, rejectedPos)
                .then((res) => {
                    successHandler({ title: 'SUCCESS', text: 'Item successfully updated' });
                    setRejectedPos(initalRejectedPosState);
                    getGaasRejected('PENDING');
                    getGaasRejectedApproved('APPROVED');
                    setDetailsModal(false);

                }).catch((e) => {
                    failureHandler({ title: 'Error', text: e });
                });
        }
    }

    const getGaasRejected = (stat) => {
        userService.getRejectedGaas(cmpId, stat, user?.username)
            .then((res) => {
                setRejectedGaas(res.data);
                setFilteredRejectedGaas(res.data);
                setSearchRejectedGaas('');
            }).catch((e) => {

            })
    };

    useEffect(() => {
        const result = rejectedGaas.filter((item) => {
            if (!searchRejectedGaas.includes('\\')) {
                return (
                    (item.poNumber && item.poNumber.toLowerCase().match(searchRejectedGaas.toLowerCase())) ||
                    (item.purchaseType && item.purchaseType.toLowerCase().match(searchRejectedGaas.toLowerCase())) ||
                    (item.stockName && item.stockName.toLowerCase().match(searchRejectedGaas.toLowerCase())) ||
                    (item.deliveryNoteNumber && item.deliveryNoteNumber.toLowerCase().match(searchRejectedGaas.toLowerCase())) ||
                    (item.consignmentNumber && item.consignmentNumber.toLowerCase().match(searchRejectedGaas.toLowerCase())) ||
                    (item.createdBy && item.createdBy.toLowerCase().match(searchRejectedGaas.toLowerCase()))
                )
            } else return ''
        });
        setFilteredRejectedGaas(result);

    }, [searchRejectedGaas, rejectedGaas]);

    useEffect(() => {
        const result = rejectedGaasApproved.filter((item) => {
            if (!searchRejectedGaasApproved.includes('\\')) {
                return (
                    (item.poNumber && item.poNumber.toLowerCase().match(searchRejectedGaasApproved.toLowerCase())) ||
                    (item.purchaseType && item.purchaseType.toLowerCase().match(searchRejectedGaasApproved.toLowerCase())) ||
                    (item.stockName && item.stockName.toLowerCase().match(searchRejectedGaasApproved.toLowerCase())) ||
                    (item.deliveryNoteNumber && item.deliveryNoteNumber.toLowerCase().match(searchRejectedGaasApproved.toLowerCase())) ||
                    (item.consignmentNumber && item.consignmentNumber.toLowerCase().match(searchRejectedGaasApproved.toLowerCase())) ||
                    (item.createdBy && item.createdBy.toLowerCase().match(searchRejectedGaasApproved.toLowerCase()))
                )
            } else return ''
        });
        setFilteredRejectedGaasApproved(result);

    }, [searchRejectedGaasApproved, rejectedGaasApproved])

    const getGaasRejectedApproved = (stat) => {
        userService.getRejectedGaas(cmpId, stat, user?.username)
            .then((res) => {
                setRejectedGaasApproved(res.data);
                setFilteredRejectedGaasApproved(res.data);
                setSearchRejectedGaasApproved('');
            }).catch((e) => {

            })
    }

    const viewDetails = (row) => {
        setRejectedPos(row);
        if (row.createdBy !== user?.username || row.status !== 'PENDING') {
            setReadOnlyStatus(true);
        }
        setDetailsModal(true);
    }

    const updateGaa = (action) => {
        let act = 'approve';
        if (action === 'CANCELLED') {
            act = 'cancel'
        }
        Swal.fire({
            title: "Confirm",
            text: "Are you sure you want to " + act + "?",
            type: "warning",
            showCancelButton: true,
            confirmButtonColor: "#917917",
            confirmButtonText: "Yes, Proceed!",
            cancelButtonText: "No, cancel!",
            closeOnConfirm: false,
            closeOnCancel: false

        }).then((result) => {
            if (result.isConfirmed) {
                userService.updateRejectedGaas(cmpId, rejectedPos?.rpoId, action, user?.username)
                    .then((res) => {
                        successHandler({ title: 'SUCCESS', text: 'Item successfully ' + action });
                        setRejectedPos(initalRejectedPosState);
                        getGaasRejected('PENDING');
                        getGaasRejectedApproved('APPROVED');
                        setDetailsModal(false);
                    }).catch((e) => {
                        failureHandler({ title: 'Error', text: e });
                    });
            }
        });

    }

    const pendingPosColumns = [
        {
            name: 'Purchase Order#',
            selector: (row) => row.po_NUMBER,
            sortable: true,
            width: '8rem'
        },
        {
            name: 'Order Date',
            selector: (row) => moment(row?.order_DATE).format('DD-MM-YYYY'),
            sortable: true,
            width: '8rem'
        },
        {
            name: 'Shop No#',
            selector: (row) => row.branch_CODE,
            sortable: true,
            width: '6rem'
        },
        {
            name: 'Shop',
            selector: (row) => row.branch_NAME,
            sortable: true,
            width: '10rem'
        },
        {
            name: 'Vendor',
            selector: (row) => row.supplier_NAME,
            sortable: true,
            width: '14rem'
        },
        {
            name: 'Created By',
            selector: (row) => row.created_BY,
            sortable: true
        },
        {
            name: 'Creation Date',
            selector: (row) => (row.created_DATE ? moment(row?.created_DATE).format('DD-MM-YYYY') : ''),
            sortable: true
        },
        {
            name: 'Action',
            selector: (row) => (
                <div>
                    <Button
                        variant={'outline-primary'}
                        className="text-capitalize text-small mx-1"
                        size="sm"
                        style={{ fontSize: '10px' }}
                        onClick={() => selectPo(row)}
                    >
                        Details
                    </Button>
                </div>
            )
        }
    ];

    const pendingTransferColumns = [
        {
            name: 'Invoice No#',
            selector: (row) => row.invoice_NUMBER,
            sortable: true,
            width: '6rem'
        },
        {
            name: 'Process Date',
            selector: (row) => (row.process_DATE ? moment(row?.process_DATE).format('DD-MM-YYYY') : ''),
            sortable: true,
            width: '7rem'
        },
        {
            name: 'Ex. Delivery Date',
            selector: (row) => (row.expected_DELIVERY_DATE ? moment(row?.expected_DELIVERY_DATE).format('DD-MM-YYYY') : ''),
            sortable: true,
            width: '8rem'
        },
        {
            name: 'From Shop',
            selector: (row) => row.from_BRANCH_NAME,
            sortable: true
        },
        {
            name: 'To Shop',
            selector: (row) => row.to_BRANCH_NAME,
            sortable: true
        },
        {
            name: 'Requested By',
            selector: (row) => row.requested_BY,
            sortable: true
        },
        {
            name: 'Requested DATE',
            selector: (row) => (row.requested_DATE ? moment(row?.requested_DATE).format('DD-MM-YYYY') : ''),
            sortable: true
        },
        {
            name: 'Action',
            selector: (row) => (
                <div>
                    <Button
                        variant={'outline-primary'}
                        className="text-capitalize text-small mx-1"
                        size="sm"
                        style={{ fontSize: '10px' }}
                        onClick={() => selectTransfer(row)}
                    >
                        select
                    </Button>
                </div>
            )
        }
    ];

    const rejectedGaasColumns = [
        {
            name: 'Order #',
            selector: (row) => row.poNumber,
            sortable: true,
            width: '6rem'
        },
        {
            name: 'Type',
            selector: (row) => row.purchaseType,
            sortable: true,
            width: '7rem'
        },
        {
            name: 'Stock',
            selector: (row) => row.stockName,
            sortable: true,
            width: '8rem'
        },
        {
            name: 'Delivery Note#',
            selector: (row) => row.deliveryNoteNumber,
            sortable: true
        },
        {
            name: 'Consignment Note#',
            selector: (row) => row.consignmentNumber,
            sortable: true
        },
        {
            name: 'Rejected By',
            selector: (row) => row.createdBy,
            sortable: true
        },
        {
            name: 'Action',
            selector: (row) => (
                <div>
                    <Button
                        variant={'outline-primary'}
                        className="text-capitalize text-small mx-1"
                        size="sm"
                        style={{ fontSize: '10px' }}
                        onClick={() => viewDetails(row)}
                    >
                        select
                    </Button>
                </div>
            )
        }
    ];


    return (
        <React.Fragment>
            {currUser&&currUser?.id? (
                <>
                    <Row style={{ backgroundColor: 'white' }}>
                        <Card className="user-profile-list small-fonts">
                            <Card.Body className="p-0">
                                <Row className="mt-2 mx-2">
                                    <card className="user-profile user-card mb-0 p-0 ">
                                        <Col md={12} className="mt-md-0">
                                            <ul className="nav nav-tabs profile-tabs nav-fill mt-1" id="myTab" role="tablist">
                                                <li className="nav-item">
                                                    <Link
                                                        to="#"
                                                        className={`tab-fonts ${activeProfileTab === 'home' ? profileTabActiveClass : profileTabClass}`}
                                                        onClick={() => {
                                                            setActiveProfileTab('home');
                                                        }}
                                                        id="home-tab"
                                                    >
                                                        <i className="mr-2 px-2"><RCircleFill size={20} /></i>
                                                        New Rejection
                                                    </Link>
                                                </li>


                                                <li className="nav-item">
                                                    <Link
                                                        to="#"
                                                        className={`tab-fonts ${activeProfileTab === 'approvedRejections' ? profileTabActiveClass : profileTabClass}`}
                                                        onClick={() => {
                                                            setActiveProfileTab('approvedRejections');
                                                        }}
                                                        id="approvedRejections"
                                                    >
                                                        <i className="mr-2 px-2"><RSquare size={20} /></i>
                                                        Approved Rejections
                                                    </Link>
                                                </li>
                                            </ul>
                                        </Col>
                                    </card>
                                </Row>
                                <div className="tab-content">
                                    <div className={activeProfileTab === 'home' ? profilePanActiveClass : profilePanClass} id="home">
                                        <div>
                                            <Row className='mt-4'>

                                                <div className="fieldset">
                                                    <div className="legend text-dark" style={{ fontSize: '13px' }}>

                                                    </div>

                                                    <form autocomplete="off" onSubmit={handleSubmit}>
                                                        <Row>
                                                            <Col sm={3}>
                                                                <div className="form-group pb-2 fill">
                                                                    <label className="lb-md" htmlFor="OtherEMail ">
                                                                        <small className="text-danger"> </small>
                                                                    </label>
                                                                    <input
                                                                        style={{ backgroundColor: '#110f75', color: 'white' }}
                                                                        type="button"
                                                                        className="form form-control form-control-sm btn-sm btn-round"
                                                                        id="approveBatch"
                                                                        name="approveBatch"
                                                                        value="Select Purchase Order"

                                                                        onClick={() => { setPendingPosModal(true); setSearchPendingPos('') }}

                                                                    />
                                                                </div>
                                                            </Col>
                                                            <Col sm={3}>
                                                                <div className="form-group pb-2 fill">
                                                                    <label className="lb-md" htmlFor="OtherEMail ">
                                                                        <small className="text-danger"> </small>
                                                                    </label>
                                                                    <input
                                                                        style={{ backgroundColor: '#110f75', color: 'white' }}
                                                                        type="button"
                                                                        className="form form-control form-control-sm btn-sm btn-round"
                                                                        id="approveBatch"
                                                                        name="approveBatch"
                                                                        value="Select Inter-Shop Transfer"

                                                                        onClick={() => { setPendingTransfersModal(true); setSearchPendingTransfers('') }}

                                                                    />
                                                                </div>
                                                            </Col>
                                                        </Row>
                                                        <Row>
                                                            <Col sm={3}>
                                                                <div className="form-group pb-2 fill">
                                                                    <label className="lb-md small-fonts" htmlFor="poNumber">
                                                                        Purchase Order/Transfer Invoice #
                                                                    </label>
                                                                    <input
                                                                        type="text"
                                                                        className="form-ins-input-s input1 readonly"
                                                                        name="poNumber"
                                                                        placeholder="Click to Search"
                                                                        value={rejectedPos?.poNumber}
                                                                        required
                                                                        readOnly

                                                                    />
                                                                </div>
                                                            </Col>
                                                            <Col sm={3}>
                                                                <div className="form-group fill pb-2">
                                                                    <label className="lb-md small-fonts" htmlFor="stockCode">
                                                                        Stock
                                                                    </label>
                                                                    <select
                                                                        name="stockCode"
                                                                        className={`form-ins-input-s input1 readonly`}
                                                                        Value={rejectedPos?.stockCode}
                                                                        onChange={(e) => {
                                                                            changeStockCode(e.target.value);
                                                                        }}
                                                                    >    <option selected={rejectedPos?.stockCode === ''} value=''>Select Stock</option>
                                                                        {attachedStocks.map((item, index) => (
                                                                            <option key={index} selected={rejectedPos?.stockCode === item.stockCode} value={item.stockCode}>{item.stockCode + '-' + item.stockName}</option>

                                                                        ))}
                                                                    </select>
                                                                </div>
                                                            </Col>
                                                            <Col sm={2}>
                                                                <div className="form-group pb-2 fill">
                                                                    <label className="lb-md small-fonts" htmlFor="itemSerialNumber">
                                                                        Item Serial #
                                                                    </label>
                                                                    <input
                                                                        type="text"
                                                                        className="form-ins-input-s input1"
                                                                        name="itemSerialNumber"
                                                                        placeholder="Serial......"
                                                                        value={rejectedPos?.itemSerialNumber}
                                                                        onChange={(e) => { handleChange(e) }}
                                                                        required

                                                                    />
                                                                </div>
                                                            </Col>
                                                            <Col sm={2}>
                                                                <div className="form-group pb-2 fill">
                                                                    <label className="lb-md small-fonts" htmlFor="deliveryNoteNumber">
                                                                        Delivery Note #
                                                                    </label>
                                                                    <input
                                                                        type="text"
                                                                        className="form-ins-input-s input1"
                                                                        name="deliveryNoteNumber"
                                                                        placeholder="Delivery Note.."
                                                                        value={rejectedPos?.deliveryNoteNumber}
                                                                        onChange={(e) => { handleChange(e) }}
                                                                        required

                                                                    />
                                                                </div>
                                                            </Col>
                                                            <Col sm={2}>
                                                                <div className="form-group pb-2 fill">
                                                                    <Row>
                                                                        <label className="lb-md small-fonts" htmlFor="docDate">
                                                                            Delivery Note Date
                                                                        </label>
                                                                    </Row>
                                                                    <Row>
                                                                        <Col sm={12}>
                                                                            <DatePicker
                                                                                type="text"
                                                                                className="form-control form-control-sm form-ins-input-s"
                                                                                name="docDate"
                                                                                id="docDate"
                                                                                showIcon
                                                                                dateFormat="dd/MM/yyyy"
                                                                                maxDate={new Date()}
                                                                                selected={moment(rejectedPos?.deliveryNoteDate).toDate()}
                                                                                // disabled={disableAllFields ? disableAllFields : isDisabled}
                                                                                onChange={(date, e) => {
                                                                                    setRejectedPos({ ...rejectedPos, deliveryNoteDate: date });
                                                                                }}
                                                                            />
                                                                        </Col>
                                                                    </Row>
                                                                </div>
                                                            </Col>
                                                        </Row>
                                                        <Row>
                                                            <Col sm={2}>
                                                                <div className="form-group pb-2 fill">
                                                                    <label className="lb-md small-fonts" htmlFor="consignmentNumber">
                                                                        Consignment #
                                                                    </label>
                                                                    <input
                                                                        type="text"
                                                                        className="form-ins-input-s input1"
                                                                        name="consignmentNumber"
                                                                        placeholder="Consignment...."
                                                                        value={rejectedPos?.consignmentNumber}
                                                                        onChange={(e) => { handleChange(e) }}
                                                                        required

                                                                    />
                                                                </div>
                                                            </Col>
                                                            <Col sm={2}>
                                                                <div className="form-group pb-2 fill">
                                                                    <Row>
                                                                        <label className="lb-md small-fonts" htmlFor="docDate">
                                                                            Consignment Date
                                                                        </label>
                                                                    </Row>
                                                                    <Row>
                                                                        <Col sm={12}>
                                                                            <DatePicker
                                                                                type="text"
                                                                                className="form-control form-control-sm form-ins-input-s"
                                                                                name="docDate"
                                                                                id="docDate"
                                                                                showIcon
                                                                                dateFormat="dd/MM/yyyy"
                                                                                maxDate={new Date()}
                                                                                selected={moment(rejectedPos?.consignmentDate).toDate()}
                                                                                // disabled={disableAllFields ? disableAllFields : isDisabled}
                                                                                onChange={(date, e) => {
                                                                                    setRejectedPos({ ...rejectedPos, consignmentDate: date });
                                                                                }}
                                                                            />
                                                                        </Col>
                                                                    </Row>
                                                                </div>
                                                            </Col>
                                                            <Col sm={4}>
                                                                <div className="form-group fill pb-2">
                                                                    <label className="lb-md small-fonts" htmlFor="narration">
                                                                        <small className="text-danger"></small>Narration
                                                                    </label>
                                                                    <textarea
                                                                        className="form-ins-input-s"
                                                                        id="narration"
                                                                        name="narration"
                                                                        rows="2"
                                                                        placeholder="Rejection Reason..."
                                                                        value={rejectedPos?.narration}
                                                                        onChange={(e) => handleChange(e)}
                                                                        required
                                                                    />
                                                                </div>
                                                            </Col>
                                                            <Col sm={3}>
                                                                <div className="form-group pb-2 fill">
                                                                    <label className="lb-md" htmlFor="OtherEMail ">
                                                                        <small className="text-danger"> </small>
                                                                    </label>
                                                                    <input
                                                                        style={{ backgroundColor: '#489c4f', color: 'white' }}
                                                                        type="submit"
                                                                        className="form form-control form-control-sm btn-sm btn-round"
                                                                        id="approveBatch"
                                                                        name="approveBatch"
                                                                        value="Submit"
                                                                    />
                                                                </div>
                                                            </Col>
                                                        </Row>
                                                    </form>
                                                </div>

                                            </Row>
                                            <Row className='mt-4'>

                                                <div className="fieldset">
                                                    <div className="legend text-dark" style={{ fontSize: '13px' }}>
                                                        Rejections Awaiting Approval
                                                    </div>
                                                    <Row>

                                                        <Col sm={12}>
                                                            <DataTable
                                                                columns={rejectedGaasColumns}
                                                                data={filteredRejectedGaas}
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
                                                                        value={searchRejectedGaas}
                                                                        onChange={(e) => setSearchRejectedGaas(e.target.value)}
                                                                    />
                                                                }
                                                                customStyles={estilos}
                                                            ></DataTable>
                                                        </Col>
                                                    </Row>
                                                </div>
                                            </Row>
                                        </div>
                                    </div>
                                    <div className={activeProfileTab === 'approvedRejections' ? profilePanActiveClass : profilePanClass} id="approvedRejections">
                                        <div>
                                            <Row className='mt-4'>

                                                <div className="fieldset">
                                                    <div className="legend text-dark" style={{ fontSize: '13px' }}>
                                                        Approved Rejections
                                                    </div>
                                                    <Row>

                                                        <Col sm={12}>
                                                            <DataTable
                                                                columns={rejectedGaasColumns}
                                                                data={filteredRejectedGaasApproved}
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
                                                                        value={searchRejectedGaasApproved}
                                                                        onChange={(e) => setSearchRejectedGaasApproved(e.target.value)}
                                                                    />
                                                                }
                                                                customStyles={estilos}
                                                            ></DataTable>
                                                        </Col>
                                                    </Row>
                                                </div>
                                            </Row>
                                        </div>
                                    </div>
                                </div>
                            </Card.Body>
                        </Card>
                    </Row>

                    {pendingPosModal === true ? (
                        <Modal
                            size="xl"
                            show={pendingPosModal}
                            onHide={() => {
                                setPendingPosModal(false);
                                setSearchPendingPos('');
                            }}
                            backdrop="static"
                        >
                            <Modal.Header closeButton>
                                <Modal.Title as="h6">Pending Purchase Orders</Modal.Title>
                            </Modal.Header>
                            <Modal.Body>
                                <div>
                                    <div className=" card p-3">
                                        <Card className="user-profile-list">
                                            <Card.Body className="p-2">
                                                <Row>

                                                    <Col sm={12}>
                                                        <DataTable
                                                            columns={pendingPosColumns}
                                                            data={filteredPendingPos}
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
                                                                    value={searchPendingPos}
                                                                    onChange={(e) => setSearchPendingPos(e.target.value)}
                                                                />
                                                            }
                                                            customStyles={estilos}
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
                    {pendingTransfersModal === true ? (
                        <Modal
                            size="xl"
                            show={pendingTransfersModal}
                            onHide={() => {
                                setPendingTransfersModal(false);
                                setSearchPendingTransfers('');
                            }}
                            backdrop="static"
                        >
                            <Modal.Header closeButton>
                                <Modal.Title as="h6">Pending Transfer Requests</Modal.Title>
                            </Modal.Header>
                            <Modal.Body>
                                <div>
                                    <div className=" card p-3">
                                        <Card className="user-profile-list">
                                            <Card.Body className="p-2">
                                                <Row>

                                                    <Col sm={12}>
                                                        <DataTable
                                                            columns={pendingTransferColumns}
                                                            data={filteredPendingTransfers}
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
                                                                    value={searchPendingTransfers}
                                                                    onChange={(e) => setSearchPendingTransfers(e.target.value)}
                                                                />
                                                            }
                                                            customStyles={estilos}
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

                    {detailModal === true ? (
                        <Modal
                            size="xl"
                            show={detailModal}
                            onHide={() => {
                                setDetailsModal(false);
                                setRejectedPos(initalRejectedPosState);
                                setReadOnlyStatus(false);
                            }}
                            backdrop="static"
                        >
                            <Modal.Header closeButton>
                                <Modal.Title as="h6">Details</Modal.Title>
                            </Modal.Header>
                            <Modal.Body>
                                <div>
                                    <div className=" card p-3">
                                        <Card className="user-profile-list">
                                            <Card.Body className="p-2">
                                                <Row className='mt-4'>

                                                    <div className="fieldset">
                                                        <div className="legend text-dark" style={{ fontSize: '13px' }}>

                                                        </div>

                                                        <form autocomplete="off" onSubmit={handleUpdate}>
                                                            <Row>
                                                                <Col sm={3}>
                                                                    <div className="form-group pb-2 fill">
                                                                        <label className="lb-md small-fonts" htmlFor="poNumber">
                                                                            Purchase Order/Transfer Invoice #
                                                                        </label>
                                                                        <input
                                                                            type="text"
                                                                            className="form-ins-input-s input1 readonly"
                                                                            name="poNumber"
                                                                            value={rejectedPos?.poNumber}
                                                                            required
                                                                            readOnly

                                                                        />
                                                                    </div>
                                                                </Col>
                                                                <Col sm={2}>
                                                                    <div className="form-group pb-2 fill">
                                                                        <label className="lb-md small-fonts" htmlFor="stockCode">
                                                                            Stock Code
                                                                        </label>
                                                                        <input
                                                                            type="text"
                                                                            className="form-ins-input-s input1 readonly"
                                                                            name="stockCode"
                                                                            value={rejectedPos?.stockCode}
                                                                            required
                                                                            readOnly

                                                                        />
                                                                    </div>
                                                                </Col>
                                                                <Col sm={3}>
                                                                    <div className="form-group pb-2 fill">
                                                                        <label className="lb-md small-fonts" htmlFor="stockName">
                                                                            Stock Name
                                                                        </label>
                                                                        <input
                                                                            type="text"
                                                                            className="form-ins-input-s input1 readonly"
                                                                            name="stockName"
                                                                            value={rejectedPos?.stockName}
                                                                            required
                                                                            readOnly

                                                                        />
                                                                    </div>
                                                                </Col>
                                                                <Col sm={2}>
                                                                    <div className="form-group pb-2 fill">
                                                                        <label className="lb-md small-fonts" htmlFor="itemSerialNumber">
                                                                            Item Serial #
                                                                        </label>
                                                                        <input
                                                                            type="text"
                                                                            className={`form-ins-input-s input1 ${readOnlyStatus === true ? 'readonly' : ''}`}
                                                                            name="itemSerialNumber"
                                                                            value={rejectedPos?.itemSerialNumber}
                                                                            onChange={(e) => { handleChange(e) }}
                                                                            readOnly={readOnlyStatus}

                                                                        />
                                                                    </div>
                                                                </Col>
                                                                <Col sm={2}>
                                                                    <div className="form-group pb-2 fill">
                                                                        <label className="lb-md small-fonts" htmlFor="deliveryNoteNumber">
                                                                            Delivery Note #
                                                                        </label>
                                                                        <input
                                                                            type="text"
                                                                            className={`form-ins-input-s input1 ${readOnlyStatus === true ? 'readonly' : ''}`}
                                                                            name="deliveryNoteNumber"
                                                                            placeholder="Delivery Note.."
                                                                            value={rejectedPos?.deliveryNoteNumber}
                                                                            onChange={(e) => { handleChange(e) }}
                                                                            required
                                                                            readOnly={readOnlyStatus}

                                                                        />
                                                                    </div>
                                                                </Col>
                                                            </Row>
                                                            <Row>
                                                                <Col sm={2}>
                                                                    <div className="form-group pb-2 fill">
                                                                        <Row>
                                                                            <label className="lb-md small-fonts" htmlFor="docDate">
                                                                                Delivery Note Date
                                                                            </label>
                                                                        </Row>
                                                                        <Row>
                                                                            <Col sm={12}>
                                                                                <DatePicker
                                                                                    type="date"
                                                                                    className={`form-ins-input-s input1 ${readOnlyStatus === true ? 'readonly' : ''}`}
                                                                                    name="docDate"
                                                                                    id="docDate"
                                                                                    showIcon
                                                                                    dateFormat="dd/MM/yyyy"
                                                                                    maxDate={new Date()}
                                                                                    selected={moment(rejectedPos?.deliveryNoteDate).toDate()}
                                                                                    // disabled={disableAllFields ? disableAllFields : isDisabled}
                                                                                    onChange={(date, e) => {
                                                                                        setRejectedPos({ ...rejectedPos, deliveryNoteDate: date });
                                                                                    }}
                                                                                    readOnly={readOnlyStatus}
                                                                                />
                                                                            </Col>
                                                                        </Row>
                                                                    </div>
                                                                </Col>

                                                                <Col sm={2}>
                                                                    <div className="form-group pb-2 fill">
                                                                        <label className="lb-md small-fonts" htmlFor="consignmentNumber">
                                                                            Consignment #
                                                                        </label>
                                                                        <input
                                                                            type="text"
                                                                            className={`form-ins-input-s input1 ${readOnlyStatus === true ? 'readonly' : ''}`}
                                                                            name="consignmentNumber"
                                                                            placeholder="Consignment...."
                                                                            value={rejectedPos?.consignmentNumber}
                                                                            onChange={(e) => { handleChange(e) }}
                                                                            required
                                                                            readOnly={readOnlyStatus}

                                                                        />
                                                                    </div>
                                                                </Col>
                                                                <Col sm={2}>
                                                                    <div className="form-group pb-2 fill">
                                                                        <Row>
                                                                            <label className="lb-md small-fonts" htmlFor="docDate">
                                                                                Consignment Date
                                                                            </label>
                                                                        </Row>
                                                                        <Row>
                                                                            <Col sm={12}>
                                                                                <DatePicker
                                                                                    type="text"
                                                                                    className={`form-ins-input-s input1 ${readOnlyStatus === true ? 'readonly' : ''}`}
                                                                                    name="docDate"
                                                                                    id="docDate"
                                                                                    showIcon
                                                                                    dateFormat="dd/MM/yyyy"
                                                                                    maxDate={new Date()}
                                                                                    selected={moment(rejectedPos?.consignmentDate).toDate()}
                                                                                    // disabled={disableAllFields ? disableAllFields : isDisabled}
                                                                                    onChange={(date, e) => {
                                                                                        setRejectedPos({ ...rejectedPos, consignmentDate: date });
                                                                                    }}
                                                                                    readOnly={readOnlyStatus}
                                                                                />
                                                                            </Col>
                                                                        </Row>
                                                                    </div>
                                                                </Col>
                                                                <Col sm={3}>
                                                                    <div className="form-group fill pb-2">
                                                                        <label className="lb-md small-fonts" htmlFor="narration">
                                                                            <small className="text-danger"></small>Narration
                                                                        </label>
                                                                        <textarea
                                                                            className={`form-ins-input-s input1 ${readOnlyStatus === true ? 'readonly' : ''}`}
                                                                            id="narration"
                                                                            name="narration"
                                                                            rows="2"
                                                                            placeholder="Rejection Reason..."
                                                                            value={rejectedPos?.narration}
                                                                            onChange={(e) => handleChange(e)}
                                                                            required
                                                                            readOnly={readOnlyStatus}
                                                                        />
                                                                    </div>
                                                                </Col>
                                                            </Row>
                                                            <Row>
                                                                <Col sm={6}>
                                                                    <div className="form-group fill pb-2">
                                                                        <label className="lb-md small-fonts" htmlFor="narration">

                                                                        </label>

                                                                        <label className="lb-md small-fonts" htmlFor="narration">
                                                                            {'Rejected By: ' + rejectedPos?.createdBy + ' on ' + moment(rejectedPos.createdDate).format('DD/MM/YYYY')}
                                                                        </label>

                                                                    </div>
                                                                </Col>
                                                            </Row>
                                                            <Row>
                                                                {!readOnlyStatus &&
                                                                    <Col sm={2}>
                                                                        <div className="form-group pb-2 fill">
                                                                            <label className="lb-md" htmlFor="OtherEMail ">
                                                                                <small className="text-danger"> </small>
                                                                            </label>
                                                                            <input
                                                                                style={{ backgroundColor: '#489c4f', color: 'white' }}
                                                                                type="submit"
                                                                                className="form form-control form-control-sm btn-sm btn-round"
                                                                                id="approveBatch"
                                                                                name="approveBatch"
                                                                                value="Save Changes"
                                                                            />
                                                                        </div>
                                                                    </Col>
                                                                }
                                                                {!readOnlyStatus &&
                                                                    <Col sm={2}>
                                                                        <div className="form-group pb-2 fill">
                                                                            <label className="lb-md" htmlFor="OtherEMail ">
                                                                                <small className="text-danger"> </small>
                                                                            </label>
                                                                            <input
                                                                                style={{ backgroundColor: '#7d0f1c', color: 'white' }}
                                                                                type="button"
                                                                                className="form form-control form-control-sm btn-sm btn-round"
                                                                                id="approveBatch"
                                                                                name="approveBatch"
                                                                                value="Cancel"
                                                                                onClick={() => updateGaa('CANCELLED')}
                                                                            />
                                                                        </div>
                                                                    </Col>
                                                                }
                                                                {readOnlyStatus && rejectedPos.status === 'PENDING' &&
                                                                    <Col sm={2}>
                                                                        <div className="form-group pb-2 fill">
                                                                            <label className="lb-md" htmlFor="OtherEMail ">
                                                                                <small className="text-danger"> </small>
                                                                            </label>
                                                                            <input
                                                                                style={{ backgroundColor: '#1ba30f', color: 'white' }}
                                                                                type="button"
                                                                                className="form form-control form-control-sm btn-sm btn-round"
                                                                                id="approveBatch"
                                                                                name="approveBatch"
                                                                                value="Approve Rejection"
                                                                                onClick={() => { updateGaa('APPROVED') }}
                                                                            />
                                                                        </div>
                                                                    </Col>
                                                                }
                                                                <Col sm={2}>
                                                                    <div className="form-group pb-2 fill">
                                                                        <label className="lb-md" htmlFor="OtherEMail ">
                                                                            <small className="text-danger"> </small>
                                                                        </label>
                                                                        <input
                                                                            style={{ backgroundColor: '#a34d0f', color: 'white' }}
                                                                            type="button"
                                                                            className="form form-control form-control-sm btn-sm btn-round"
                                                                            id="approveBatch"
                                                                            name="approveBatch"
                                                                            value="Close"
                                                                            onClick={() => {
                                                                                setDetailsModal(false);
                                                                                setRejectedPos(initalRejectedPosState);
                                                                                setReadOnlyStatus(false);
                                                                            }}
                                                                        />
                                                                    </div>
                                                                </Col>
                                                            </Row>
                                                        </form>
                                                    </div>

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
               
              </>
            )}
        </React.Fragment>
    )
}

export default PoRejection;