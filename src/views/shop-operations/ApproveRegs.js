import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import DatePicker from 'react-datepicker';
import { Row, Col, Card, Button, Modal } from 'react-bootstrap';
import DataTable from 'react-data-table-component';
import moment from 'moment';
import useAuth from '../../hooks/useAuth';
import '../custom.scss';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import 'react-datepicker/dist/react-datepicker.css';
import 'react-bootstrap-typeahead/css/Typeahead.css';
import ShopService from '../../services/shop-service';
import UserService from '../../services/user-service';





const ApproveRegs = forwardRef((props, ref) => {

    const [pendingReqHeaderDetails, setPendingReqHeaderDetails] = useState([]);
    const [pendingRequisitionDetails, setPendingRequisitionDetails] = useState([]);
    const [orderRecList, setOrderRecList] = useState([]);
    const [viewVerifiedReqModal, setViewVerifiedReqModal] = useState(false);
    const [approve, setApprove] = useState(false);
    const [maxDate, setMaxDate] = useState(new Date());
    const [minDate, setMinDate] = useState(new Date());
    const { user, logout } = useAuth();
    const [verifiedReqHeaders, setVerifiedReqHeaders] = useState([]);
    const [fillVerifiedReqHeaders, setFillVerifiedReqHeaders] = useState([]);
    const [searchVerifiedReqHeaders, setSearchVerifiedReqHeaders] = useState('');
    const [initiate, setInitiate] = useState(false);
    const [viewOnly, setViewOnly] = useState(true);
    const sst_Id = JSON.parse(localStorage.getItem('sstId'));
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [approveReqModal, setApproveReqModal] = useState(false);
    const [selectedStock, setSelectedStock] = useState([]);
    const cmpId = JSON.parse(localStorage.getItem('cmpId'));
    const [stockDetailsModal, setStockDetailsModal] = useState(false);
    const [stockSummary, setStockSummary] = useState([]);
    const [verify, setVerify] = useState(false);
    const [isApprove, setIsApprove] = useState(false);
    const [isReject, setIsReject] = useState(false);
    const [isHeadOffice, setIsHeadOffice] = useState(false);
    const [userShops, setUserShops] = useState([]);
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

    const accessRights = (data) => {
        if (data && data.approveParamChangeYN === 'Y') {
            setApprove(true);
        }
        if (data && data.verifyParamChangeYN === 'Y') {
            setVerify(true);
        }
        if (data && data.initiateParamChangeYN === 'Y') {
            setInitiate(true);
        } else setViewOnly(true);
    };

    const errorHandler = (alert) => {
        const MySwal = withReactContent(Swal);
        MySwal.fire({
            title: alert.title,
            text: alert.text,
            type: alert.type,
            confirmButtonColor: '#f26d74',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Ok!',
        });
    };
    const successHandler = (alert) => {
        const MySwal = withReactContent(Swal);
        MySwal.fire({
            title: alert.title,
            text: alert.text,
            type: alert.type,
            confirmButtonColor: '#917917',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Go Back!',
        });
    };

    const confirmHandler = (alert) => {
        const MySwal = withReactContent(Swal);
        MySwal.fire({
            title: alert.title,
            text: alert.text,
            type: alert.type,
            showCancelButton: true,
            confirmButtonColor: '#917917',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes!',
        }).then((result) => {
            if (result.isConfirmed) {
                finishApproval();
            }
        });;
    };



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

    const getUserShops = () => {
        //let isAdmin = approve === false ? 'N' : 'Y';
        ShopService.getReqShops(user?.id, cmpId)
            .then((response) => {
                let arr = response.data;
                //arr=arr.filter(item=>item.branch_CODE!=='00'&&item.branch_CODE!=='98')
                setUserShops(arr);

            })
            .catch((e) => {
                console.log(e);
            });
    };

    const fetchUserRights = () => {
        var data = { sstId: sst_Id, username: user?.username,cmpId: cmpId  };
        UserService
            .getUserRights(data)
            .then((response) => {
                accessRights(response.data);
            })
            .catch((e) => {
                errorHandler({ title: 'error', type: 'danger', text: e });
            });
    };

    useEffect(() => {

        const result = verifiedReqHeaders.filter((item) => {
            if (!searchVerifiedReqHeaders.includes('\\')) {
                return (
                    item?.rqhid.toString().toLowerCase().match(searchVerifiedReqHeaders.toLowerCase()) ||
                    item?.branchcode.toLowerCase().match(searchVerifiedReqHeaders.toLowerCase())
                );
            } else return '';
        });
        setFillVerifiedReqHeaders(result);
    }, [searchVerifiedReqHeaders, verifiedReqHeaders]);

    const getVerifiedReqHeaders = () => {
        ShopService.getVerifiedUserRequisitions(user?.id, cmpId)
            .then((response) => {
                setVerifiedReqHeaders(response.data);
                setFillVerifiedReqHeaders(response.data);
            }).catch((e) => {
                errorHandler({ title: 'error', type: 'danger', text: e });

            });
    };

    useImperativeHandle(ref, () => ({
        refresheVerifiedReqHeaders() {
            ShopService.getVerifiedUserRequisitions(user?.id, cmpId)
                .then((response) => {
                    setVerifiedReqHeaders(response.data);
                    setFillVerifiedReqHeaders(response.data);
                }).catch((e) => {
                    //  errorHandler({ title: 'error', type: 'danger', text: e });

                });
        }
    }));

    useEffect(() => {
        fetchUserRights();
        getVerifiedReqHeaders();
        getUserShops();
        var y = new Date();

        y.setDate(y.getDate() - 1);

        const day = y.getDay();
        if (day === 0) {
            y.setDate(y.getDate() - 1);
        }

        setMaxDate(new Date());
        setSelectedDate(new Date());
        var d = new Date();
        d.setDate(d.getDate() - 10);
        setMinDate(new Date());


    }, []);


    const approveHeader = () => {
        if (pendingReqHeaderDetails[0].approvalcomments === '' || pendingReqHeaderDetails[0].approvalcomments === null) {
            Swal.fire({
                title: "No comments",
                text: "You have not provided approval comments, do you still wish to proceed?",
                type: "warning",
                showCancelButton: true,
                confirmButtonColor: "#917917",
                confirmButtonText: "Yes, Proceed!",
                cancelButtonText: "No, cancel!",
                closeOnConfirm: false,
                closeOnCancel: false

            }).then((result) => {
                if (result.isConfirmed) {
                    contineApproval();
                }
            });
        }
        else {
            contineApproval();
        }
    };

    const contineApproval = () => {
        ShopService.getReqApprovalStatus(pendingReqHeaderDetails[0].rqhid, cmpId).
            then((inf) => {
                console.log(pendingRequisitionDetails);
                let status = inf.data.trim();
                if (status === 'PENDING') {
                    var arr1 = pendingRequisitionDetails.filter((a) => a.approvalcomments !== null);
                    var arr2 = pendingRequisitionDetails.filter((a) => a.approvalcomments === null);
                    var arr3 = arr1.filter((a) => a.approvalcomments.trim() === '');
                    if (arr3.length > 0 || arr2.length > 0) {
                        confirmHandler({ title: 'Missing approval Comments', type: 'success', text: 'Some items do not have approval comments, do you still wish to proceed?' });
                    }
                    else {
                        finishApproval();
                    }

                }
                else {
                    errorHandler({ title: 'error', type: 'danger', text: 'The purchase requisition has been approved/cancelled/rejected' });
                }
            }).catch((e) => {
                errorHandler({ title: 'error', type: 'danger', text: e });
            });
    };

    const rejectRequisition = () => {
        if (pendingReqHeaderDetails[0].approvalcomments === '' || pendingReqHeaderDetails[0].approvalcomments === null) {

            errorHandler({ title: 'error', type: 'danger', text: 'Comments needed on the reason for cancellation/rejection of the requisition.' });
        }
        else {

            ShopService.getReqApprovalStatus(pendingReqHeaderDetails[0].rqhid, cmpId).
                then((inf) => {
                    let status = inf.data.trim();
                    if (status === 'PENDING') {

                        Swal.fire({
                            title: "Proceed with the rejection",
                            text: "Are you sure you want to proceed with the cancellation/rejection of this requisition?",
                            type: "warning",
                            icon: "warning",
                            showCancelButton: true,
                            confirmButtonColor: "#917917",
                            confirmButtonText: "Yes, Proceed!",
                            cancelButtonText: "No, Stop!",
                            closeOnConfirm: false,
                            closeOnCancel: false

                        }).then((result) => {
                            if (result.isConfirmed) {
                                finishRejection();
                            }
                        });
                    }
                    else {
                        errorHandler({ title: 'error', type: 'danger', text: 'The purchase requisition has been approved/cancelled/rejected.' });

                    }
                }).catch((e) => {
                    errorHandler({ title: 'error', type: 'danger', text: e });

                });
        }
    };

    const finishRejection = () => {
        var data = {
            cmpId: cmpId,
            rqhId: pendingReqHeaderDetails[0].rqhid,
            comments: pendingReqHeaderDetails[0].approvalcomments,
            user: user?.username,
            action: 'R'
        };
        setIsReject(true);
        ShopService.approveRequisition(data)
            .then((response) => {
                Swal.fire({
                    title: "Requisition Rejected",
                    text: "Purchase requisition rejected successfully.",
                    type: "success",
                    showCancelButton: true,
                    icon: "success",
                    confirmButtonColor: "#917917",
                    confirmButtonText: "Close!",
                    closeOnConfirm: false,
                    closeOnCancel: false

                }).then((result) => {
                    if (result.isConfirmed) {
                        setApproveReqModal(false);
                    }
                });
                getVerifiedReqHeaders();
                setIsReject(false);
            }).catch((e) => {
                errorHandler({ title: 'error', type: 'danger', text: e });
                setIsReject(false);
            });
    };

    const finishApproval = () => {
        var data = {
            cmpId: cmpId,
            rqhId: pendingReqHeaderDetails[0].rqhid,
            comments: pendingReqHeaderDetails[0].approvalcomments,
            user: user?.username,
            action: 'A'
        };
        setIsApprove(true);
        ShopService.approveRequisition(data)
            .then((response) => {
                Swal.fire({
                    title: "Requisition Approved",
                    text: "Purchase requisition approved successfully.",
                    type: "success",
                    showCancelButton: true,
                    confirmButtonColor: "#917917",
                    confirmButtonText: "Close!",
                    closeOnConfirm: false,
                    closeOnCancel: false

                }).then((result) => {
                    if (result.isConfirmed) {
                        setApproveReqModal(false);
                        setIsApprove(false);
                    }
                });
                getVerifiedReqHeaders();
                setIsApprove(false);
            }).catch((e) => {
                errorHandler({ title: 'error', type: 'danger', text: e });
                setIsApprove(false);

            });
    };

    const refreshList = (id) => {
        setOrderRecList([]);
        ShopService
            .reqHeaderInfo(id)
            .then((response) => {
                setPendingReqHeaderDetails(response.data);
                ShopService
                    .reqDetailsInfo(id)
                    .then((data) => {
                        setPendingRequisitionDetails(data.data);

                    })
                    .catch((e) => {
                        errorHandler({ title: 'error', type: 'danger', text: e });
                    });

            }).catch((e) => {
                errorHandler({ title: 'error', type: 'danger', text: e });
            });
    }

    const viewVerificationDetails = (row) => {

        setOrderRecList([]);
        ShopService
            .reqHeaderInfo(row.rqhid)
            .then((response) => {
                setPendingReqHeaderDetails(response.data);
                ShopService
                    .reqDetailsInfo(row.rqhid)
                    .then((data) => {
                        setIsHeadOffice(false);
                        setPendingRequisitionDetails(data.data);
                        let reqShop = userShops.filter(item => item.branch_CODE === row.branchcode);
                        if (reqShop[0].head_OFFICE_YN === 'Y') {
                            setIsHeadOffice(true);
                        }
                        setViewVerifiedReqModal(true);

                    })
                    .catch((e) => {
                        errorHandler({ title: 'error', type: 'danger', text: e });
                    });

            }).catch((e) => {
                errorHandler({ title: 'error', type: 'danger', text: e });
            });

    };

    const saveReqChanges = () => {
        ShopService.getReqApprovalStatus(selectedStock[0].rqhid, cmpId).
            then((inf) => {
                let status = inf.data.trim();
                if (status === 'PENDING') {

                    var data = {
                        cmpId: cmpId,
                        rqdId: selectedStock[0].rqdid,
                        qtyApproved: selectedStock[0].quantityapproved,
                        comments: selectedStock[0].approvalcomments
                    };

                    if (selectedStock[0].approvalcomments.trim() === '') {
                        Swal.fire({
                            title: "No comments",
                            text: "You have not provided approval comments, do you still wish to proceed?",
                            type: "warning",
                            showCancelButton: true,
                            confirmButtonColor: "#917917",
                            confirmButtonText: "Yes, Proceed!",
                            cancelButtonText: "No, cancel!",
                            closeOnConfirm: false,
                            closeOnCancel: false

                        }).then((result) => {
                            if (result.isConfirmed) {
                                ShopService.updateReqDetails(data)
                                    .then((response) => {
                                        refreshList(selectedStock[0].rqhid);

                                        successHandler({ title: 'Success', type: 'success', text: 'Changes saved successfully' });
                                        setStockDetailsModal(false);

                                    }).catch((e) => {
                                        errorHandler({ title: 'error', type: 'danger', text: e });
                                    });
                            }
                        });
                    }

                }

                else {
                    errorHandler({ title: 'error', type: 'danger', text: 'The purchase requisition has been approved/cancelled/rejected.' });
                }
            }).catch((e) => {
                errorHandler({ title: 'error', type: 'danger', text: e });
            });
    };

    const viewApprovalDetails = (row) => {
        if (row.createdby.trim() === user?.username.trim()) {
            errorHandler({ title: 'error', type: 'danger', text: 'Cannot be approved by the same person that created the requisition' });
        }
        else {
            ShopService.getReqApprovalStatus(row.rqhid, cmpId).
                then((inf) => {
                    let status = inf.data.trim();
                    if (status === 'PENDING') {
                        setOrderRecList([]);
                        setIsHeadOffice(false);
                        ShopService
                            .reqHeaderInfo(row.rqhid)
                            .then((response) => {
                                setPendingReqHeaderDetails(response.data);
                                ShopService
                                    .reqDetailsInfo(row.rqhid)
                                    .then((data) => {
                                        setPendingRequisitionDetails(data.data);
                                        let reqShop = userShops.filter(item => item.branch_CODE === row.branchcode);
                                        if (reqShop[0].head_OFFICE_YN === 'Y') {
                                            setIsHeadOffice(true);
                                        }
                                        setApproveReqModal(true);

                                    })
                                    .catch((e) => {
                                        errorHandler({ title: 'error', type: 'danger', text: e });
                                    });

                            }).catch((e) => {
                                errorHandler({ title: 'error', type: 'danger', text: e });
                            });
                    }
                    else {
                        errorHandler({ title: 'error', type: 'danger', text: 'The purchase requisition has been approved/cancelled/rejected.' });
                    }
                }).catch((e) => {
                    errorHandler({ title: 'error', type: 'danger', text: e });
                });

        }
    };

    const viewStockDetails = (row) => {

        setSelectedStock(pendingRequisitionDetails.filter((item) => item.rqdid === row.rqdid));

        let curr_month = Number(moment(new Date()).format('MM'));
        let curr_year = Number(moment(new Date()).format('YYYY'));
        let past_month = curr_month - 1;
        let past_year = curr_year;
        if (curr_month === 1) {
            past_month = 12;
            past_year = curr_year - 1;
        }
        var data = {
            stockCode: row.stockcode,
            shopNo: pendingReqHeaderDetails[0].branchcode,
            pastMonth: past_month,
            pastYear: past_year,
            month: curr_month,
            year: curr_year
        }
        ShopService.getStockSummary(data)
            .then((response) => {
                setStockSummary(response.data);
            }).catch((e) => {
                errorHandler({ title: 'error', type: 'danger', text: e });
            });
        setStockDetailsModal(true);
    };
    const handleEditChange = (e) => {
        e.preventDefault();
        const { name, value } = e.target;
        setSelectedStock([{ ...selectedStock[0], [name]: value }]);
    };

    const handleHeadrChange = (e) => {
        e.preventDefault();
        const { name, value } = e.target;
        setPendingReqHeaderDetails([{ ...pendingReqHeaderDetails[0], [name]: value }]);
    };

    const reqColumns = [
        {
            name: 'Stock Code',
            selector: (row) => row.stockcode,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Stock  Name',
            selector: (row) => row.stockname,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },

        {
            name: 'Quantity Requested',
            selector: (row) => row.quantityrequested,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        // {
        //     name: 'Quantity Approved',
        //     selector: (row) => row.quantityapproved,
        //     sortable: true,
        //     width: '8rem',
        //     style: { justifyContent: 'left' }
        // },

        isHeadOffice ?
            {
                name: 'Supplier Price',
                selector: (row) => row.costprice,
                sortable: true,
                width: '8rem',
                style: { justifyContent: 'left' }
            } : {
                name: 'Cash Price',
                selector: (row) => row.cashprice,
                sortable: true,
                width: '8rem',
                style: { justifyContent: 'left' }
            },
        {
            name: 'HP Price',
            selector: (row) => row.hpprice,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Remarks',
            selector: (row) => row.reqreason,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Sub-Category',
            selector: (row) => row.subcatname,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        }
    ];

    const summaryColumns = [
        {
            name: 'Stock at hand',
            selector: (row) => row.stockathand,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Total stock at hand',
            selector: (row) => row.totalstockathand,
            sortable: true,
            width: '9rem',
            style: { justifyContent: 'left' }
        },

        {
            name: 'Last Delivery Date',
            selector: (row) => row.lastdeliverydate,
            sortable: true,
            width: '9rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Quantity of last delivery',
            selector: (row) => row.lastdeliveryqty,
            sortable: true,
            width: '11rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Quantity sold last month',
            selector: (row) => row.saleslastmonth,
            sortable: true,
            width: '11rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Quantity sold this month',
            selector: (row) => row.salesthismonth,
            sortable: true,
            width: '11rem',
            style: { justifyContent: 'left' }
        }
    ];

    const approveReqColumns = [
        {
            name: 'Stock Code',
            selector: (row) => row.stockcode,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Stock  Name',
            selector: (row) => row.stockname,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },

        {
            name: 'Quantity Requested',
            selector: (row) => row.quantityrequested,
            sortable: true,
            width: '10rem',
            style: { justifyContent: 'left' }
        },
        // {
        //     name: 'Quantity Approved',
        //     selector: (row) => row.quantityapproved,
        //     sortable: true,
        //     width: '10rem',
        //     style: { justifyContent: 'left' }
        // },
        isHeadOffice ?
            {
                name: 'Supplier Price',
                selector: (row) => row.costprice,
                sortable: true,
                width: '8rem',
                style: { justifyContent: 'left' }
            } : {
                name: 'Cash Price',
                selector: (row) => row.cashprice,
                sortable: true,
                width: '8rem',
                style: { justifyContent: 'left' }
            },
        {
            name: 'HP Price',
            selector: (row) => row.hpprice,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Remarks',
            selector: (row) => row.reqreason,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Sub-Category',
            selector: (row) => row.subcatname,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Details',
            selector: (row) => (
                <div>
                    <Button
                        variant={'outline-primary'}
                        className={`text-capitalize text-small mx-1`}
                        size="sm"
                        style={{ fontSize: '10px' }}
                        onClick={() => {
                            viewStockDetails(row);
                        }}
                    >
                        View Details
                    </Button>
                </div>
            )
        },

    ];

    const verifiedHeaderColumns = [
        {
            name: 'Requisition No',
            selector: (row) => row.rqhid,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Shop No',
            selector: (row) => row.branchcode,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Shop Name',
            selector: (row) => row.branchname,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Requisition Date',
            selector: (row) => moment(row.reqdate).format('DD/MM/YYYY'),
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Requested By',
            selector: (row) => row.createdby,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Created Date',
            selector: (row) => moment(row.createddate).format('DD/MM/YYYY'),
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Verified By',
            selector: (row) => row.verifiedby,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Verified Date',
            selector: (row) => moment(row.verifieddate).format('DD/MM/YYYY'),
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Details',
            selector: (row) => (
                <div>
                    <Button
                        variant={'outline-primary'}
                        className={`text-capitalize text-small mx-1`}
                        size="sm"
                        style={{ fontSize: '10px' }}
                        onClick={() => {
                            viewVerificationDetails(row);
                        }}
                    >
                        View Details
                    </Button>
                </div>
            )
        },

        {
            name: 'Approve',
            selector: (row) => (
                <div>
                    <Button
                        variant={'outline-primary'}
                        className={`text-capitalize text-small mx-1 ${approve === false ? 'disabled' : ''}`}
                        size="sm"
                        style={{ fontSize: '10px' }}
                        onClick={() => {
                            viewApprovalDetails(row);
                        }}
                    >
                        Approve
                    </Button>
                </div>
            )
        }
    ];

    return (
        currUser&&currUser?.id ? (
            <React.Fragment>
                <DataTable
                    columns={verifiedHeaderColumns}
                    data={fillVerifiedReqHeaders}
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
                            value={searchVerifiedReqHeaders}
                            onChange={(e) => setSearchVerifiedReqHeaders(e.target.value)}
                        />
                    }
                    customStyles={estilos}
                ></DataTable>

                {viewVerifiedReqModal === true ? (
                    <Modal
                        size="xl"
                        show={viewVerifiedReqModal}
                        onHide={() => {
                            setViewVerifiedReqModal(false);
                            // setCustomer(initialState);
                        }}
                        backdrop="static"
                    >
                        <Modal.Header closeButton>
                            <Modal.Title as="h6">Requisition Details</Modal.Title>
                        </Modal.Header>
                        <Modal.Body>

                            <form>

                                <Row>

                                    <Row>
                                        <Col md={2}>
                                            <div className="form-group pb-2 fill ">
                                                <label className="lb-md" htmlFor="shopNo">
                                                    <small className="text-danger"> </small>Requisition No
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="shopNo"
                                                    value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.rqhid}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>

                                        <Col md={2}>
                                            <div className="form-group pb-2 fill ">
                                                <label className="lb-md" htmlFor="shopNo">
                                                    <small className="text-danger"> </small>Shop No
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="shopNo"
                                                    value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.branchcode}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>
                                        <Col md={2}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="branchName ">
                                                    <small className="text-danger"> </small>Branch Name
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="branchName"
                                                    value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.branchname}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>
                                        <Col md={3}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="branchName">
                                                    <small className="text-danger"> </small>Supplier Name
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="branchName"
                                                    value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.suppliername}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>
                                        <Col md={3}>
                                            <Row>
                                                <div className="form-group fill pb-2">
                                                    <label className="lb-md" htmlFor="reqreason">
                                                        Requisition Reason
                                                    </label>
                                                    <textarea
                                                        className="form-ins-input-s readonly"
                                                        id="reqreason"
                                                        name="reqreason"
                                                        rows="2"
                                                        value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.reqreason}

                                                    />
                                                </div>
                                            </Row>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col md={2}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="applicationDate">
                                                    <small className="text-danger"> </small>Requisition Date
                                                </label>
                                                <DatePicker
                                                    type="text"
                                                    className="form-control form-control-sm readonly"
                                                    name="collectDate"
                                                    id="collectDate"
                                                    showIcon
                                                    dateFormat="dd/MM/yyyy"
                                                    maxDate={maxDate}
                                                    minDate={minDate}
                                                    selected={pendingReqHeaderDetails[0] && new Date(pendingReqHeaderDetails[0]?.reqdate)}
                                                />
                                            </div>
                                        </Col>
                                        <Col md={2}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="oldordernumber">
                                                    <small className="text-danger"> </small>Old Order Number
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="oldordernumber"
                                                    value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.oldordernumber}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>
                                        <Col md={4}>
                                            <Row>
                                                <div className="form-group fill pb-2">
                                                    <label className="lb-md" htmlFor="verficationRemarks">
                                                        <small className="text-danger"> </small>  Verification Remarks
                                                    </label>
                                                    <textarea
                                                        className="form-ins-input-s readonly"
                                                        id="verificationRemarks"
                                                        name="verificationRemarks"
                                                        rows="2"
                                                        placeholder="narration..."
                                                        value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.remarks}
                                                        readonly

                                                    />
                                                </div>
                                            </Row>
                                        </Col>
                                        <Col md={3}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="branchName">
                                                    <small className="text-danger"> </small>Requested By
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="branchName"
                                                    value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.createdby}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col md={3}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="branchName">
                                                    <small className="text-danger"> </small>Created Date
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="branchName"
                                                    value={pendingReqHeaderDetails[0] && moment(new Date(pendingReqHeaderDetails[0]?.createddate)).format('DD/MM/YYYY')}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>

                                        <Col md={3}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="branchName">
                                                    <small className="text-danger"> </small>Verified By
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="branchName"
                                                    value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.verifiedby}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>
                                        <Col md={3}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="branchName">
                                                    <small className="text-danger"> </small>Verified Date
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="branchName"
                                                    value={pendingReqHeaderDetails[0] && moment(new Date(pendingReqHeaderDetails[0]?.verifieddate)).format('DD/MM/YYYY')}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>

                                    </Row>
                                </Row>
                            </form>

                            <Row className='mt-3' >
                                <Col md={12}>
                                    <div className="fieldset">
                                        <div className="legend text-dark" style={{ fontSize: '13px' }}>
                                            Order List
                                        </div>
                                        <Row>
                                            <Col sm={12}>
                                                <DataTable
                                                    columns={reqColumns}
                                                    data={pendingRequisitionDetails}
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

                                                    customStyles={estilos}
                                                ></DataTable>
                                            </Col>
                                        </Row>
                                    </div>
                                </Col>
                            </Row>
                        </Modal.Body>
                    </Modal>
                ) : (
                    ''
                )}

                {approveReqModal === true ? (
                    <Modal
                        size="xl"
                        show={approveReqModal}
                        onHide={() => {
                            setApproveReqModal(false);
                            // setCustomer(initialState);
                        }}
                        backdrop="static"
                    >
                        <Modal.Header closeButton>
                            <Modal.Title as="h6">Requisition Details</Modal.Title>
                        </Modal.Header>
                        <Modal.Body>

                            <form>

                                <Row>

                                    <Row>
                                        <Col md={2}>
                                            <div className="form-group pb-2 fill ">
                                                <label className="lb-md" htmlFor="shopNo">
                                                    <small className="text-danger"> </small>Requisition No
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="shopNo"
                                                    value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.rqhid}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>

                                        <Col md={2}>
                                            <div className="form-group pb-2 fill ">
                                                <label className="lb-md" htmlFor="shopNo">
                                                    <small className="text-danger"> </small>Shop No
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="shopNo"
                                                    value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.branchcode}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>
                                        <Col md={2}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="branchName ">
                                                    <small className="text-danger"> </small>Branch Name
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="branchName"
                                                    value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.branchname}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>
                                        <Col md={3}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="branchName">
                                                    <small className="text-danger"> </small>Supplier Name
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="branchName"
                                                    value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.suppliername}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>
                                        <Col md={3}>
                                            <Row>
                                                <div className="form-group fill pb-2">
                                                    <label className="lb-md" htmlFor="reqreason">
                                                        Requisition Reason
                                                    </label>
                                                    <textarea
                                                        className="form-ins-input-s readonly"
                                                        id="reqreason"
                                                        name="reqreason"
                                                        rows="2"
                                                        value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.reqreason}

                                                    />
                                                </div>
                                            </Row>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col md={2}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="applicationDate">
                                                    <small className="text-danger"> </small>Requisition Date
                                                </label>
                                                <DatePicker
                                                    type="text"
                                                    className="form-control form-control-sm readonly"
                                                    name="collectDate"
                                                    id="collectDate"
                                                    showIcon
                                                    dateFormat="dd/MM/yyyy"
                                                    maxDate={maxDate}
                                                    minDate={minDate}
                                                    selected={pendingReqHeaderDetails[0] && new Date(pendingReqHeaderDetails[0]?.reqdate)}
                                                />
                                            </div>
                                        </Col>
                                        <Col md={2}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="oldordernumber">
                                                    <small className="text-danger"> </small>Old Order Number
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="oldordernumber"
                                                    value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.oldordernumber}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>
                                        <Col md={4}>
                                            <Row>
                                                <div className="form-group fill pb-2">
                                                    <label className="lb-md" htmlFor="verficationRemarks">
                                                        <small className="text-danger"> </small>  Verification Remarks
                                                    </label>
                                                    <textarea
                                                        className="form-ins-input-s readonly"
                                                        id="verificationRemarks"
                                                        name="verificationRemarks"
                                                        rows="2"
                                                        placeholder="narration..."
                                                        value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.remarks}
                                                        readonly

                                                    />
                                                </div>
                                            </Row>
                                        </Col>
                                        <Col md={2}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="branchName">
                                                    <small className="text-danger"> </small>Requested By
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="branchName"
                                                    value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.createdby}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>
                                        <Col md={2}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="branchName">
                                                    <small className="text-danger"> </small>Created Date
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="branchName"
                                                    value={pendingReqHeaderDetails[0] && moment(new Date(pendingReqHeaderDetails[0]?.createddate)).format('DD/MM/YYYY')}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>
                                        <Row>
                                            <Col md={3}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md" htmlFor="branchName">
                                                        <small className="text-danger"> </small>Verified By
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-ins-input-s readonly"
                                                        name="branchName"
                                                        value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.verifiedby}
                                                        readOnly
                                                    />
                                                </div>
                                            </Col>
                                            <Col md={3}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md" htmlFor="branchName">
                                                        <small className="text-danger"> </small>Verified Date
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-ins-input-s readonly"
                                                        name="branchName"
                                                        value={pendingReqHeaderDetails[0] && moment(new Date(pendingReqHeaderDetails[0]?.verifieddate)).format('DD/MM/YYYY')}
                                                        readOnly
                                                    />
                                                </div>
                                            </Col>
                                            <Col md={3}>
                                                <Row>
                                                    <div className="form-group fill pb-2">
                                                        <label className="lb-md" htmlFor="approvalcomments">
                                                            Comments
                                                        </label>
                                                        <textarea
                                                            className="form-ins-input-s "
                                                            id="approvalcomments"
                                                            name="approvalcomments"
                                                            rows="2"
                                                            value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.approvalcomments}
                                                            onChange={(e) => { handleHeadrChange(e); }}

                                                        />
                                                    </div>
                                                </Row>
                                            </Col>
                                        </Row>
                                    </Row>
                                </Row>
                            </form>

                            <Row className='mt-3' >
                                <Col md={12}>
                                    <div className="fieldset">
                                        <div className="legend text-dark" style={{ fontSize: '13px' }}>
                                            Order List
                                        </div>
                                        <Row>
                                            <Col sm={12}>
                                                <DataTable
                                                    columns={approveReqColumns}
                                                    data={pendingRequisitionDetails}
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

                                                    customStyles={estilos}
                                                ></DataTable>
                                            </Col>
                                        </Row>
                                    </div>
                                </Col>
                            </Row>
                            <Row className='mb-1'>
                                <Col sm={2}>
                                    <div className="button-container  ">
                                        <Button type="button" className="ins-btn-main-blue-lt mb-0  mt-0 mx-1 "
                                            onClick={approveHeader} style={{ backgroundColor: '#48b559' }} disabled={isApprove}>
                                            {
                                                isApprove ? 'Approving......' : 'Approve'
                                            }
                                        </Button>
                                    </div>
                                </Col>
                                <Col sm={2}>
                                    <div className="button-container  ">
                                        <Button type="button" className="ins-btn-main-blue-lt mb-0  mt-0 mx-1 "
                                            onClick={rejectRequisition} style={{ backgroundColor: '#6b1812' }} disabled={isReject}>
                                            {isReject ? 'Rejecting........' : 'Reject/Cancel'}

                                        </Button>
                                    </div>
                                </Col>
                            </Row>
                        </Modal.Body>
                    </Modal>
                ) : (
                    ''
                )}


                {stockDetailsModal === true ? (
                    <Modal
                        size="xl"
                        show={stockDetailsModal}
                        onHide={() => {
                            setStockDetailsModal(false);
                            // setCustomer(initialState);
                        }}
                        backdrop="static"
                    >
                        <Modal.Header closeButton>
                            <Modal.Title as="h6">Details</Modal.Title>
                        </Modal.Header>
                        <Modal.Body>

                            <form>

                                <Row>

                                    <Row>
                                        <Col md={2}>
                                            <div className="form-group pb-2 fill ">
                                                <label className="lb-md" htmlFor="shopNo">
                                                    <small className="text-danger"> </small>Requisition No
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="shopNo"
                                                    value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.rqhid}
                                                    readOnly
                                                />
                                            </div>

                                        </Col>

                                        <Col md={2}>
                                            <div className="form-group pb-2 fill ">
                                                <label className="lb-md" htmlFor="shopNo">
                                                    <small className="text-danger"> </small>Shop No
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="shopNo"
                                                    value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.branchcode}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>
                                        <Col md={2}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="branchName ">
                                                    <small className="text-danger"> </small>Branch Name
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="branchName"
                                                    value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.branchname}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>
                                        <Col md={3}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="branchName">
                                                    <small className="text-danger"> </small>Supplier Name
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="branchName"
                                                    value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.suppliername}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>
                                        <Col md={3}>
                                            <Row>
                                                <div className="form-group fill pb-2">
                                                    <label className="lb-md" htmlFor="reqreason">
                                                        Requisition Reason
                                                    </label>
                                                    <textarea
                                                        className="form-ins-input-s readonly"
                                                        id="reqreason"
                                                        name="reqreason"
                                                        rows="2"
                                                        value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.reqreason}

                                                    />
                                                </div>
                                            </Row>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col md={2}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="stockcode">
                                                    <small className="text-danger"> </small>Stock Code
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="stockcode"
                                                    value={selectedStock[0] && selectedStock[0]?.stockcode}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>
                                        <Col md={4}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="stockname">
                                                    <small className="text-danger"> </small>Stock Name
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="stockname"
                                                    value={selectedStock[0] && selectedStock[0]?.stockname}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>
                                        <Col md={2}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="productcode">
                                                    <small className="text-danger"> </small>Product Code
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="productcode"
                                                    value={selectedStock[0] && selectedStock[0]?.productcode}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>
                                        <Col md={4}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="productname">
                                                    <small className="text-danger"> </small>Product Name
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="productname"
                                                    value={selectedStock[0] && selectedStock[0]?.productname}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col md={2}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="applicationDate">
                                                    <small className="text-danger"> </small>Requisition Date
                                                </label>
                                                <DatePicker
                                                    type="text"
                                                    className="form-control form-control-sm readonly"
                                                    name="collectDate"
                                                    id="collectDate"
                                                    showIcon
                                                    dateFormat="dd/MM/yyyy"
                                                    maxDate={maxDate}
                                                    minDate={minDate}
                                                    selected={pendingReqHeaderDetails[0] && new Date(pendingReqHeaderDetails[0]?.reqdate)}
                                                />
                                            </div>
                                        </Col>
                                        <Col md={4}>
                                            <Row>
                                                <div className="form-group fill pb-2">
                                                    <label className="lb-md" htmlFor="verficationRemarks">
                                                        <small className="text-danger"> </small>  Verification Remarks
                                                    </label>
                                                    <textarea
                                                        className="form-ins-input-s readonly"
                                                        id="verificationRemarks"
                                                        name="verificationRemarks"
                                                        rows="2"
                                                        placeholder="narration..."
                                                        value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.remarks}
                                                        readonly

                                                    />
                                                </div>
                                            </Row>
                                        </Col>
                                        <Col md={3}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="branchName">
                                                    <small className="text-danger"> </small>Requested By
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="branchName"
                                                    value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.createdby}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>
                                        <Col md={3}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="branchName">
                                                    <small className="text-danger"> </small>Created Date
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-ins-input-s readonly"
                                                    name="branchName"
                                                    value={pendingReqHeaderDetails[0] && moment(new Date(pendingReqHeaderDetails[0]?.createddate)).format('DD/MM/YYYY')}
                                                    readOnly
                                                />
                                            </div>
                                        </Col>
                                        <Row>
                                            <Col sm={2}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md" htmlFor="branchName">
                                                        <small className="text-danger"> </small>Verified By
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-ins-input-s readonly"
                                                        name="branchName"
                                                        value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.verifiedby}
                                                        readOnly
                                                    />
                                                </div>
                                            </Col>
                                            <Col sm={2}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md" htmlFor="branchName">
                                                        <small className="text-danger"> </small>Verified Date
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-ins-input-s readonly"
                                                        name="branchName"
                                                        value={pendingReqHeaderDetails[0] && moment(new Date(pendingReqHeaderDetails[0]?.verifieddate)).format('DD/MM/YYYY')}
                                                        readOnly
                                                    />
                                                </div>
                                            </Col>
                                            <Col sm={3}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md" htmlFor="branchName">
                                                        <small className="text-danger"> </small>Quantity Requested
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-ins-input-s readonly"
                                                        name="branchName"
                                                        value={selectedStock[0] && selectedStock[0]?.quantityrequested}
                                                        readOnly
                                                    />
                                                </div>
                                            </Col>
                                            {/* <Col sm={2}>
                                            <div className="form-group pb-2 fill">
                                                <label className="lb-md" htmlFor="branchName">
                                                    <small className="text-danger">*</small>Quantity Approved
                                                </label>
                                                <input
                                                    type="number"
                                                    className="form-ins-input-s "
                                                    min="0"
                                                    name="quantityapproved"
                                                    value={selectedStock[0] && selectedStock[0]?.quantityapproved}
                                                    onChange={(e) => { handleEditChange(e); }}
                                                />
                                            </div>
                                        </Col> */}
                                            <Col md={3}>

                                                <div className="form-group fill pb-2">
                                                    <label className="lb-md" htmlFor="approvalcomments">
                                                        <small className="text-danger"></small> Remarks                                                </label>
                                                    <textarea
                                                        className="form-ins-input-s "
                                                        id="approvalcomments"
                                                        name="approvalcomments"
                                                        rows="2"
                                                        value={selectedStock[0] && selectedStock[0]?.approvalcomments}
                                                        onChange={(e) => { handleEditChange(e); }}

                                                    />
                                                </div>

                                            </Col>
                                        </Row>
                                        <Row>
                                            <Col sm={2}>
                                                <div className="button-container  ">
                                                    <Button type="button" className="ins-btn-main-blue-lt mb-0  mt-0 mx-1 "
                                                        onClick={saveReqChanges} style={{ backgroundColor: '#174691' }}>
                                                        {' '}
                                                        Save Changes{' '}
                                                    </Button>
                                                </div>
                                            </Col>
                                        </Row>

                                    </Row>
                                </Row>
                            </form>

                            {/* <Row className='mt-3' >
                            <Col md={12}>
                                <div className="fieldset">
                                    <div className="legend text-dark" style={{ fontSize: '13px' }}>
                                        Order History
                                    </div>
                                    <Row>
                                        <Col sm={12}>
                                            <DataTable
                                                columns={summaryColumns}
                                                data={stockSummary}
                                                dense
                                                fixedHeader
                                                // pagination
                                                // paginationPerPage={5}
                                                // paginationRowsPerPageOptions={[5, 10, 15]}
                                                striped
                                                highlightOnHover
                                                bordered
                                                size="sm"
                                                subHeader

                                                customStyles={estilos}
                                            ></DataTable>
                                        </Col>
                                    </Row>
                                </div>
                            </Col>
                        </Row> */}
                        </Modal.Body>
                    </Modal>
                ) : (
                    ''
                )}



            </React.Fragment>
        ) : (
            <>
                
            </>
        )
    );
});

export default ApproveRegs;