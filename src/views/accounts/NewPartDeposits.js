import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Button, Modal, Form } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import 'react-datepicker/dist/react-datepicker.css';
import '../../views/custom.scss';
import userService from '../../services/user-service';
import shopService from '../../services/shop-service';
import DataTable from 'react-data-table-component';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import moment from 'moment';
import { estilos } from '../../components/Widgets/estilos';


const NewPartDeposits = () => {
    const navigate = useNavigate();
    const cmpId = JSON.parse(localStorage.getItem('cmpId'));
    const { user, logout } = useAuth();

    var initialTemporaryReceipts = {
        trhId: 0,
        tempReceiptNumber: '',
        tempReceiptDate: new Date(),
        custCode: '',
        custName: '',
        cmpId: cmpId,
        branchCode: '',
        branchName: '',
        payeeName: '',
        payeeAddress: '',
        employer: '',
        department: '',
        idNumber: '',
        occupation: '',
        mobileNo: '',
        amount: 0,
        amountInWords: '',
        hpNumber: '',
        stockCode: '',
        stockName: '',
        createdBy: user?.username,
        createdDate: new Date(),
        modifiedBy: user?.username,
        approvedYn: '',
        approvedBy: '',
        approvalComments: '',
        depositTo: '',
        utilizedYn: ''

    }

    const [activeProfileTab, setActiveProfileTab] = useState('home');
    const profileTabClass = 'nav-link text-reset';
    const profileTabActiveClass = 'nav-link text-reset active';
    const profilePanClass = 'tab-pane fade';
    const profilePanActiveClass = 'tab-pane fade show active';
    const [isNewDeposit, setIsNewDeposit] = useState(true);
    const [isNewTempReceipt, setIsNewTempReceipt] = useState(false);
    const [isNewSuspense, setIsNewSuspense] = useState(false);
    const [customerModal, setCustomerModal] = useState(false);
    const [customerData, setCustomerData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [totalRows, setTotalRows] = useState(0);
    const [perPage, setPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [tempReceipts, setTempReceipts] = useState(initialTemporaryReceipts);
    const [branchModal, setBranchModal] = useState(false);
    const [userBranches, setUserBranches] = useState([]);
    const [filteredUserBranches, setFilteredUserBranches] = useState([]);
    const [searchBranch, setSearchBranch] = useState('');
    const [amountToWords, setAmountToWords] = useState('');
    const [tempCustHps, setTempCustHps] = useState([]);
    const [custHpsModal, setCustHpsModal] = useState(false);
    const [availableStocks, setAvailableStocks] = useState([]);
    const [filteredAvailableStocks, setFilteredAvailableStocks] = useState([]);
    const [searchAvailableStocks, setSearchAvailableStocks] = useState('');
    const [availableStocksModal, setAvailableStocksModal] = useState(false);
    const [availableBalance, setAvailableBalance] = useState('');
    const [companyInfo, setCompanyInfo] = useState([]);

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

    const fetchCustomers = async (id, id1, id2) => {
        setLoading(true);
        var data = { id: id, offset: id1, pageSize: id2 };
        await userService
            .getCustomerByCmpId(data)
            .then((response) => {
                setCustomerData(response.data);
                setTotalRows(response.data.length);
                setLoading(false);
            })
            .catch((e) => {
                console.log(e);
                setLoading(false);
            });
    };

    const handlePageChange = (page) => {
        var data = { id: cmpId, offset: page, pageSize: perPage };
        fetchCustomers(data);
        setCurrentPage(page);
    };

    const selectCustomer = (row) => {
        console.log(row);
        let add = ((row.postal_ADDRESS !== null || row.postal_ADDRESS !== '' || row.postal_ADDRESS !== undefined) && row.postal_ADDRESS.includes(('box').toUpperCase()) ? row.postal_ADDRESS.toUpperCase().split('BOX')[1].trim() : row.postal_ADDRESS)
        let cd = row.postal_CODE === null || row.postal_CODE === undefined || row.postal_CODE === '' ? '' : '-' + row.postal_CODE;
        let twn = row.town === null || row.town === undefined || row.town === '' ? '' : '  ' + row.town;
        let custAddress = add + cd + twn;
        let mob1 = row.mobile_NO === null || row.mobile_NO === undefined || row.mobile_NO === '' ? '' : row.mobile_NO;
        let mob2 = row.mobile_NO_2 === null || row.mobile_NO_2 === undefined || row.mobile_NO_2 === '' ? '' : row.mobile_NO_2;
        let mob3 = row.telephone_NO === null || row.telephone_NO === undefined || row.telephone_NO === '' ? '' : row.telephone_NO;
        let mob = mob1 !== '' && mob2 !== '' && mob3 !== '' ? mob1 + '/' + mob2 + '/' + mob3 : mob1 !== '' && mob2 !== '' && mob3 === '' ? mob1 + '/' + mob2 : mob1 !== '' && mob2 === '' && mob3 !== '' ?
            mob1 + '/' + mob3 : mob1 !== '' && mob2 === '' && mob3 === '' ? mob1 : mob1 === '' && mob2 !== '' && mob3 !== '' ? mob2 + '/' + mob3 : mob1 === '' && mob2 !== '' && mob3 === '' ?
                mob2 : mob1 === '' && mob2 === '' && mob3 !== '' ? mob3 : ''
        let customerName = (row.first_NAME ? row.first_NAME : '') + ' ' +
            (row.middle_NAME ? row.middle_NAME : '') + ' ' +
            (row.last_NAME ? row.last_NAME : '')

        setTempReceipts({
            ...tempReceipts, custCode: row.cust_CODE, custName: customerName, payeeName: customerName, payeeAddress: custAddress,
            employer: row.employer_NAME, department: '', idNumber: row.id_NUMBER, occupation: row.occup_DESCRIPTION, mobileNo: mob

        });


        setCustomerModal(false);
    };

    const handlePerRowsChange = async (newPerPage, page) => {
        var data = { id: cmpId, offset: page, pageSize: newPerPage };
        fetchCustomers(data);
        setPerPage(newPerPage);
    };

    useEffect(() => {
        fetchCustomers(cmpId, currentPage, perPage);
    }, [cmpId, currentPage, perPage]);

    const fillCustomers = async (id) => {
        setLoading(true);
        var data = { id: cmpId, nationalId: id.toUpperCase(), offset: 1, pageSize: 10 };
        if (!id) {
            fetchCustomers(cmpId, 1, 10);
        }
        await userService
            .getCustomerByCmpIdAndId(data)
            .then((response) => {
                setCustomerData(response.data);
                setTotalRows(response.data.length);
                setLoading(false);
            })
            .catch((e) => {
                console.log(e);
                setLoading(false);
            });
    };

    const selectBranch = (row) => {
        if (tempReceipts?.custCode === '') {
            failureHandler({ title: 'Customer Needed', text: 'You must first select the customer' });
        }
        else {
            setAvailableBalance('');
            userService.getBranchTempBal(cmpId, row.branch_CODE).then((res) => {
                setAvailableBalance(res.data);
                setTempReceipts({
                    ...tempReceipts, branchCode: row.branch_CODE, branchName: row.branch_NAME
                });

                setBranchModal(false);

            }).catch((e) => {
                failureHandler({ title: 'Error', text: e });
            });

        }
    };

    const getUserShops = () => {
        //let isAdmin = approve === false ? 'N' : 'Y';

        shopService.getReqShops(user?.id, cmpId)
            .then((response) => {
                const shops = response.data.map((item, index) => {
                    return {
                        branch_CODE: item.branch_CODE,
                        branch_NAME: item.branch_NAME
                    };
                });
                setUserBranches(shops);
                setFilteredUserBranches(shops);
            })
            .catch((e) => {
                console.log(e);
            });

    };

    const getCompanyDetails = () => {
        userService.getCompById(cmpId)
            .then((response) => {
                setCompanyInfo(response.data);
            })
            .catch((e) => {
                console.log(e);
            });
    };

    useEffect(() => {
        getUserShops();
        getCompanyDetails();
    }, []);

    useEffect(() => {
        const result = userBranches.filter((item) => {
            if (!searchBranch.includes('\\')) {
                return (
                    (item?.branch_CODE && item?.branch_CODE.toLowerCase().match(searchBranch.toLowerCase())) ||
                    (item?.branch_NAME && item?.branch_NAME.toLowerCase().match(searchBranch.toLowerCase()))
                );
            } else return '';
        });
        setFilteredUserBranches(result);
    }, [searchBranch, userBranches]);

    const showBranchModal = () => {
        setBranchModal(true);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setTempReceipts({ ...tempReceipts, [name]: value });
    };

    const continuePartDeposit = (e) => {
        e.preventDefault();
        if (tempReceipts?.custCode === '' || tempReceipts?.custCode === null || tempReceipts?.custCode === undefined) {
            failureHandler({ title: 'No Customer', text: 'You must select a cusotmer' });
            return;
        }
        if (tempReceipts?.branchCode === '' || tempReceipts?.branchCode === null || tempReceipts?.branchCode === undefined) {
            failureHandler({ title: 'No Branch', text: 'You must select a branch' });
            return;
        }

        if (tempReceipts?.depositTo === '' || tempReceipts?.depositTo === null || tempReceipts?.depositTo === undefined) {
            failureHandler({ title: 'Error', text: 'You must select where you want to deposit the money to' });
            return;
        }

        if (tempReceipts?.amount === '' || tempReceipts?.amount === null || tempReceipts?.amount === undefined || tempReceipts?.amount === 0 || Number(tempReceipts?.amount) <= 0) {
            failureHandler({ title: 'Wrong amount', text: 'Amount cannot be empty or less than or equal to 0' });
            return;
        }
        if (tempReceipts?.payeeName === '' || tempReceipts?.payeeName === null || tempReceipts?.payeeName === undefined) {
            failureHandler({ title: 'No Payee', text: 'You must provide the name of the payee' });
            return;
        }
        if (tempReceipts?.occupation === '' || tempReceipts?.occupation === null || tempReceipts?.occupation === undefined) {
            failureHandler({ title: 'No Occupation', text: 'The occupation information of the customer has not been captured in the customer information. Please, ensure that these are provided and validated before you can proceed' });
            return;
        }

        if (tempReceipts?.mobileNo === '' || tempReceipts?.mobileNo === null || tempReceipts?.mobileNo === undefined) {
            failureHandler({ title: 'No contanct information', text: 'The contact information of the customer has not been captured in the customer information. Please, ensure that these are provided and validated before you can proceed' });
            return;
        }

        let custAmount = Number(tempReceipts?.amount);
        let availableBal = Number(availableBalance);
        let allowedmax = Number(companyInfo?.maximumAmountAtHand);

        let totalIn = custAmount + availableBal;

        if (tempReceipts?.depositTo === 'TEMPR') {
            if (totalIn > allowedmax) {
                let t = 'New amount of ' + custAmount + ' plus temporary balance of ' + availableBal + ' exceed maximum amount of ' + allowedmax + '. Consider moving some of the cash received earlier to suspense before you proceed. Alteranatived, you can choose to move the customer amount to suspense.';
                failureHandler({ title: 'Maximu will be Surppassed', text: t });
                return;
            }
        }


        setIsNewDeposit(false);


        var data = {
            cmpId: cmpId,
            transType: 'TEMPR',
            branchCode: tempReceipts?.branchCode,
            transDate: moment(new Date()).format('YYYY-MM-DD')
        }
        userService.getPolNo(data)
            .then((res) => {
                let temprNumber = res.data;
                setTempReceipts({ ...tempReceipts, amountInWords: amountToWords, tempReceiptNumber: temprNumber, hpNumber: temprNumber });

                var d2 = {
                    cmpId: cmpId,
                    branchCode: tempReceipts?.branchCode,
                    custCode: tempReceipts?.custCode
                }
                userService.getTemCustHPs(d2)
                    .then((re) => {
                        setTempCustHps(re.data);
                    }).catch((e) => {

                    })
            }).catch((e) => {

            })

        var d3 = {
            cmpId: cmpId,
            branchCode: tempReceipts?.branchCode,
        }

        userService.saleItems(d3)
            .then((re) => {
                setAvailableStocks(re.data);
                setFilteredAvailableStocks(re.data);
            }).catch((e) => {
                //failureHandler({ title: 'Error', text: e });
            });
        setIsNewTempReceipt(true);
    };

    useEffect(() => {
        userService.getAmountToWords(tempReceipts?.amount)
            .then((re) => {
                if (tempReceipts?.amount === 0 || tempReceipts?.amount === '' || tempReceipts?.amount === null || tempReceipts.amount === undefined) {
                    setAmountToWords('')
                }
                else {
                    setAmountToWords(re.data);
                }
            }).catch((e) => {

            });
    }, [tempReceipts?.amount]);

    const selectTempHp = (row) => {


        setTempReceipts({
            ...tempReceipts, hpNumber: row.hpNumber, stockCode: row.stockCode, stockName: row.stockCode + '-' + row.stockName
        });

        setCustHpsModal(false);
    };

    const viweCustHpModal = () => {
        setCustHpsModal(true);
    }

    const selectAvailableStock = (row) => {

        setTempReceipts({
            ...tempReceipts, sshId: '', stockCode: row.stockcode, stockName: row.stockcode + ' - ' + row.stockname
        });

        setAvailableStocksModal(false);
    };

    const getAvailableStocks = () => {
        setAvailableStocksModal(true);
    }

    useEffect(() => {
        const result = availableStocks.filter((item) => {
            if (!searchAvailableStocks.includes('\\')) {
                return (
                    (item && item?.stockcode.toString().match(searchAvailableStocks.toLowerCase())) ||
                    (item && item?.stockname.toString().match(searchAvailableStocks.toLowerCase())) ||
                    (item && item?.itemserialnumber.toLowerCase().match(searchAvailableStocks.toLowerCase())) ||
                    (item && item?.itemsystemserialno.toString().match(searchAvailableStocks.toLowerCase()))

                );
            } else return '';
        });
        setFilteredAvailableStocks(result);
    }, [searchAvailableStocks, availableStocks]);

    const submitTemporaryReceipt = async (e) => {
        e.preventDefault();
        if (tempReceipts?.amount === '' || tempReceipts?.amount === null || tempReceipts?.amount === undefined || tempReceipts?.amount === 0 || Number(tempReceipts?.amount) <= 0) {
            failureHandler({ title: 'Wrong amount', text: 'Amount cannot be empty or less than or equal to 0' });
            return;
        }
        if (tempReceipts?.payeeName === '' || tempReceipts?.payeeName === null || tempReceipts?.payeeName === undefined) {
            failureHandler({ title: 'No Payee', text: 'You must provide the name of the payee' });
            return;
        }

        if (tempReceipts?.depositTo === 'TEMPR' && (tempReceipts?.stockCode === '' || tempReceipts?.stockCode === null || tempReceipts?.stockCode === undefined)) {
            failureHandler({ title: 'No Stock Item', text: 'You must select stock item' });
            return;
        }
        await userService.postTempReceiptHeaders(tempReceipts).then((res) => {

            Swal.fire({
                title: "Submitted",
                text: "Temporary receipt submitted successfully. Click the OK button to view it for further action",
                type: "warning",
                confirmButtonColor: "#917917",
                confirmButtonText: "OK",
                closeOnConfirm: false,
                closeOnCancel: false

            }).then((result) => {
                if (result.isConfirmed) {
                    navigate('/receipts/view-part-deposits');
                }
            });

        }).catch((e) => {
            failureHandler({ title: 'Error', text: e })
        })


    }

    const customerCol = [
        {
            name: 'National Id#',
            selector: (row) => row.id_NUMBER,
            sortable: true,
            width: '8rem'
        },
        {
            name: 'Customer Code',
            selector: (row) => row.cust_CODE,
            sortable: true,
            width: '9rem'
        },
        {
            name: 'Name',
            selector: (row) =>
                (row.first_NAME ? row.first_NAME : '') +
                ' ' +
                (row.middle_NAME ? row.middle_NAME : '') +
                ' ' +
                (row.last_NAME ? row.last_NAME : ''),
            sortable: true,
            width: '20rem'
        },
        {
            name: 'Action',
            selector: (row) => (
                <div>
                    <Button
                        variant={'outline-primary'}
                        className="text-capitalize text-small"
                        size="sm"
                        style={{ fontSize: '10px' }}
                        onClick={() => {
                            selectCustomer(row)
                        }}
                    >
                        Select Customer
                    </Button>
                </div>
            ),
            sortable: true
        }
    ];

    const branchColumns = [
        {
            name: 'Shop No',
            selector: (row) => row.branch_CODE,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Shop  Name',
            selector: (row) => row.branch_NAME,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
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
                        onClick={() => selectBranch(row)}
                    >
                        select Shop
                    </Button>
                </div>
            )
        }
    ];

    const custHpColumns = [
        {
            name: 'HP ID',
            selector: (row) => row.hpNumber,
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
            width: '8rem',
            style: { justifyContent: 'left' }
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
                        onClick={() => selectTempHp(row)}
                    >
                        select
                    </Button>
                </div>
            )
        }
    ];

    const availableStocksColumns = [
        {
            name: 'Stock Code',
            selector: (row) => row.stockcode,
            sortable: true,
            width: '6rem'
        },
        {
            name: 'Stock Name',
            selector: (row) => row.stockname,
            sortable: true,
            width: '9rem'
        },
        {
            name: 'Item Serial#',
            selector: (row) => row.itemserialnumber,
            sortable: true,
            width: '8rem'
        },
        {
            name: 'Item System Serial#',
            selector: (row) => row.itemsystemserialno,
            sortable: true,
            width: '8rem'
        },
        {
            name: 'Action',
            selector: (row) => (
                <div>
                    <Button
                        variant={'outline-primary'}
                        className="text-capitalize text-small"
                        size="sm"
                        style={{ fontSize: '10px' }}
                        onClick={() => {
                            selectAvailableStock(row)
                        }}
                    >
                        Select Sale Item
                    </Button>
                </div>
            ),
            sortable: true
        }
    ];


    return (
        <React.Fragment>
            {isNewTempReceipt === true ? (
                <Modal
                    size="xl"
                    show={isNewTempReceipt}
                    backdrop="static"
                >
                    <Modal.Header>
                        <Modal.Title as="h6">New Temporary Receipt</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <div>
                            <div className=" card p-3">
                                <Card className="user-profile-list">
                                    <Card.Body className="p-2">
                                        <Row>
                                            <Col sm={3}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md small-fonts" htmlFor="custName">
                                                        Customer Name
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-ins-input-s input1 readonly"
                                                        name="custName"
                                                        value={tempReceipts?.custName}
                                                    />
                                                </div>
                                            </Col>
                                            <Col sm={2}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md small-fonts" htmlFor="branchName">
                                                        Shop
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-ins-input-s input1 readonly"
                                                        name="branchName"
                                                        placeholder="Click to Search"
                                                        value={tempReceipts?.branchName}
                                                    />
                                                </div>
                                            </Col>
                                            <Col sm={3}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md small-fonts" htmlFor="payee">
                                                        Payee
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-ins-input-s input1"
                                                        name="payeeName"
                                                        placeholder="Enter Payee ...."
                                                        value={tempReceipts?.payeeName}
                                                        onChange={(e) => { handleInputChange(e) }}
                                                    />
                                                </div>
                                            </Col>
                                            <Col sm={4}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md small-fonts" htmlFor="payeeAddress">
                                                        Address
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-ins-input-s input1 readonly"
                                                        name="payeeAddress"
                                                        value={tempReceipts?.payeeAddress}
                                                    />
                                                </div>
                                            </Col>
                                        </Row>
                                        <Row>
                                            <Col sm={3}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md small-fonts" htmlFor="employer">
                                                        Employer
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-ins-input-s input1 readonly"
                                                        name="employer"
                                                        value={tempReceipts?.employer}
                                                    />
                                                </div>
                                            </Col>
                                            <Col sm={3}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md small-fonts" htmlFor="department">
                                                        Department
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-ins-input-s input1"
                                                        name="department"
                                                        placeholder="Enter Department ...."
                                                        value={tempReceipts?.department}
                                                        onChange={(e) => { handleInputChange(e) }}
                                                    />
                                                </div>
                                            </Col>
                                            < Col sm={3}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md small-fonts" htmlFor="idNumber">
                                                        Id Number
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-ins-input-s input1 readonly"
                                                        name="idNumber"
                                                        value={tempReceipts?.idNumber}
                                                    />
                                                </div>
                                            </Col>
                                            < Col sm={3}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md small-fonts" htmlFor="occupation">
                                                        Occupation
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-ins-input-s input1 readonly"
                                                        name="occupation"
                                                        value={tempReceipts?.occupation}
                                                    />
                                                </div>
                                            </Col>
                                        </Row>
                                        <Row>
                                            < Col sm={4}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md small-fonts" htmlFor="mobileNo">
                                                        Contacts
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-ins-input-s input1 readonly"
                                                        name="mobileNo"
                                                        value={tempReceipts?.mobileNo}
                                                    />
                                                </div>
                                            </Col>
                                            <Col sm={2}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md small-fonts" htmlFor="amount">
                                                        Amount
                                                    </label>
                                                    <input
                                                        type="number"
                                                        className="form-ins-input-s input1 readonly"
                                                        name="amount"
                                                        placeholder="Enter Amount ...."
                                                        value={tempReceipts?.amount}
                                                        onChange={(e) => { handleInputChange(e) }}
                                                        readOnly
                                                    />
                                                </div>
                                            </Col>
                                            < Col sm={3}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md small-fonts" htmlFor="tempReceiptNumber">
                                                        Temporary Receipt Number
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-ins-input-s input1 readonly"
                                                        name="tempReceiptNumber"
                                                        value={tempReceipts?.tempReceiptNumber}
                                                    />
                                                </div>
                                            </Col>
                                            <Col sm={3}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md small-fonts" htmlFor="hpNumber">
                                                        HP Number
                                                    </label>
                                                    <input
                                                        type="hpNumber"
                                                        className="form-ins-input-s input1 readonly"
                                                        name="amount"
                                                        placeholder="Click to Search"
                                                        value={tempReceipts?.hpNumber}
                                                        onClick={viweCustHpModal}

                                                    />
                                                </div>
                                            </Col>
                                        </Row>
                                        <Row>
                                            <Col sm={4}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md small-fonts" htmlFor="stockName">
                                                        Stock Item
                                                    </label>
                                                    <input
                                                        type="stockName"
                                                        className="form-ins-input-s input1 readonly"
                                                        name="amount"
                                                        placeholder="Click to Search"
                                                        value={tempReceipts?.stockName}
                                                        onClick={() => getAvailableStocks()}

                                                    />
                                                </div>
                                            </Col>
                                            <Col sm={4}></Col>
                                            <Col sm={2}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md" htmlFor="OtherEMail ">
                                                        <small className="text-danger"> </small>
                                                    </label>
                                                    <input
                                                        style={{ backgroundColor: '#15a15b', color: 'white' }}
                                                        type="button"
                                                        className="form form-control form-control-sm btn-sm btn-round"
                                                        id="submitTemp"
                                                        name="submitTemp"
                                                        value="Submit"
                                                        onClick={(e) => submitTemporaryReceipt(e)}

                                                    />
                                                </div>
                                            </Col>
                                            <Col sm={2}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md" htmlFor="OtherEMail ">
                                                        <small className="text-danger"> </small>
                                                    </label>
                                                    <input
                                                        style={{ backgroundColor: '#470a06', color: 'white' }}
                                                        type="button"
                                                        className="form form-control form-control-sm btn-sm btn-round"
                                                        id="cancelTemp"
                                                        name="cancelTemp"
                                                        value="Cancel"
                                                        onClick={() => { setTempReceipts(initialTemporaryReceipts); setIsNewTempReceipt(false); setIsNewDeposit(true); setTempCustHps([]) }}

                                                    />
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

            {isNewDeposit === true ? (
                <Modal
                    size="lg"
                    show={isNewDeposit}
                    backdrop="static"
                >
                    <Modal.Header>
                        <Modal.Title as="h6">New Part Deposit</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <div>
                            <div className=" card p-3">
                                <Card className="user-profile-list">
                                    <Card.Body className="p-2">
                                        <Row>
                                            <Col sm={6}>
                                                <label className="lb-md small-fonts" htmlFor="customer">

                                                </label>
                                                <Form.Select
                                                    className="form-ins-input-s capitalize"
                                                    name="customer"
                                                    onClick={() => setCustomerModal(true)}
                                                    placeholder={'Select Customer'}

                                                >
                                                    <option value={tempReceipts?.custCode}>{`${tempReceipts?.custCode !== ''
                                                        ? tempReceipts?.custName
                                                        : 'Select Customer'
                                                        }`}</option>
                                                </Form.Select>
                                            </Col>
                                            <Col sm={6}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md small-fonts" htmlFor="branchName">
                                                        Shop
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-ins-input-s input1"
                                                        name="branchName"
                                                        placeholder="Click to Search"
                                                        value={tempReceipts?.branchName}
                                                        required
                                                        onClick={() => showBranchModal()}
                                                    />
                                                </div>
                                            </Col>
                                        </Row>
                                        <Row>
                                            <Col sm={4}>
                                                <label className="lb-md small-fonts" htmlFor="depositTo">
                                                    Deposit To
                                                </label>
                                                <Form.Select
                                                    className="form-ins-input-s capitalize"
                                                    name="depositTo"
                                                    value={tempReceipts?.depositTo}
                                                    onChange={(e) => { handleInputChange(e) }}
                                                >
                                                    <option value="">Select Option</option>
                                                    <option value="TEMPR">Temporary Receipts</option>
                                                    <option value="SUSP">Suspense</option>
                                                </Form.Select>
                                            </Col>
                                            <Col sm={4}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md small-fonts" htmlFor="amount">
                                                        Amount
                                                    </label>
                                                    <input
                                                        type="number"
                                                        className="form-ins-input-s input1"
                                                        name="amount"
                                                        placeholder="Enter amount ...."
                                                        value={tempReceipts?.amount}
                                                        onChange={(e) => { handleInputChange(e) }}
                                                    />
                                                </div>
                                            </Col>
                                            <Col sm={4}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md small-fonts" htmlFor="payee">
                                                        Payee
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-ins-input-s input1"
                                                        name="payeeName"
                                                        placeholder="Enter Payee ...."
                                                        value={tempReceipts?.payeeName}
                                                        onChange={(e) => { handleInputChange(e) }}
                                                    />
                                                </div>
                                            </Col>
                                        </Row>
                                        <Row>
                                            <Col sm={4}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md small-fonts" htmlFor="amount">
                                                        Amount At Hand
                                                    </label>
                                                    <input
                                                        type="number"
                                                        className="form-ins-input-s input1 readonly"
                                                        name="availableBalance"
                                                        value={availableBalance === '' ? 0 : availableBalance}
                                                        readOnly
                                                    />
                                                </div>
                                            </Col>
                                        </Row>
                                        <Row>
                                            <Col sm={6}></Col>
                                            <Col sm={3}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md" htmlFor="OtherEMail ">
                                                        <small className="text-danger"> </small>
                                                    </label>
                                                    <input
                                                        style={{ backgroundColor: '#15a15b', color: 'white' }}
                                                        type="button"
                                                        className="form form-control form-control-sm btn-sm btn-round"
                                                        id="continue"
                                                        name="continue"
                                                        value="Continue"
                                                        onClick={(e) => continuePartDeposit(e)}

                                                    />
                                                </div>
                                            </Col>
                                            <Col sm={3}>
                                                <div className="form-group pb-2 fill">
                                                    <label className="lb-md" htmlFor="OtherEMail ">
                                                        <small className="text-danger"> </small>
                                                    </label>
                                                    <input
                                                        style={{ backgroundColor: '#470a06', color: 'white' }}
                                                        type="button"
                                                        className="form form-control form-control-sm btn-sm btn-round"
                                                        id="close"
                                                        name="close"
                                                        value="Close"
                                                        onClick={() => { setTempReceipts(initialTemporaryReceipts); setIsNewDeposit(false); setTempCustHps([]) }}

                                                    />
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

            {customerModal === true ? (
                <Modal
                    size="lg"
                    show={customerModal}
                    onHide={() => {
                        setCustomerModal(false);
                    }}
                    backdrop="static"
                >
                    <Modal.Header closeButton>
                        <Modal.Title as="h6">customers</Modal.Title>
                    </Modal.Header>
                    <Modal.Body className="pagelblue">
                        <div className="fieldset-frame-g2">
                            <DataTable
                                columns={customerCol}
                                data={customerData}
                                progressPending={loading}
                                dense
                                fixedHeader
                                pagination
                                paginationServer
                                paginationTotalRows={totalRows}
                                paginationDefaultPage={currentPage}
                                paginationPerPage={perPage}
                                onChangeRowsPerPage={handlePerRowsChange}
                                onChangePage={handlePageChange}
                                striped
                                bordered
                                highlightOnHover
                                size="sm"
                                // paginationPerPage={5}
                                // paginationRowsPerPageOptions={[5, 10, 15]}
                                subHeader
                                subHeaderComponent={
                                    <Row>
                                        <Col>
                                            <input
                                                type="search"
                                                className="form-control form-control-sm mt-1"
                                                placeholder="Search..."
                                                onChange={(e) => fillCustomers(e.target.value)}
                                            />
                                        </Col>
                                    </Row>
                                }
                                customStyles={estilos}
                            // conditionalRowStyles={rowStyle}
                            // subHeader
                            // subHeaderComponent={

                            // }
                            ></DataTable>
                        </div>
                    </Modal.Body>
                </Modal>
            ) : (
                ''
            )

            }
            {branchModal === true ? (
                <Modal
                    size="lg"
                    show={branchModal}
                    onHide={() => {
                        setBranchModal(false);
                        // setCustomer(initialState);
                    }}
                    backdrop="static"
                >
                    <Modal.Header closeButton>
                        <Modal.Title as="h6">Branch</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <div>
                            <div className=" card p-3">
                                <Card className="user-profile-list">
                                    <Card.Body className="p-2">
                                        <Row>
                                            <Col sm={2}></Col>
                                            <Col sm={8}>
                                                <DataTable
                                                    columns={branchColumns}
                                                    data={filteredUserBranches}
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
                                                            value={searchBranch}
                                                            onChange={(e) => setSearchBranch(e.target.value)}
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

            {custHpsModal === true ? (
                <Modal
                    size="lg"
                    show={custHpsModal}
                    onHide={() => {
                        setCustHpsModal(false);
                        // setCustomer(initialState);
                    }}
                    backdrop="static"
                >
                    <Modal.Header closeButton>
                        <Modal.Title as="h6">Pending HPs</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <div>
                            <div className=" card p-3">
                                <Card className="user-profile-list">
                                    <Card.Body className="p-2">
                                        <Row>

                                            <Col sm={8}>
                                                <DataTable
                                                    columns={custHpColumns}
                                                    data={tempCustHps}
                                                    dense
                                                    fixedHeader
                                                    striped
                                                    highlightOnHover
                                                    bordered
                                                    size="sm"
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

            {availableStocksModal === true ? (
                <Modal
                    size="lg"
                    show={availableStocksModal}
                    onHide={() => {
                        setAvailableStocksModal(false);
                        setSearchAvailableStocks('');
                    }}
                    backdrop="static"
                >
                    <Modal.Header closeButton>
                        <Modal.Title as="h6">Available Stock Items</Modal.Title>
                    </Modal.Header>
                    <Modal.Body className="pagelblue">
                        <div className="fieldset-frame-g2">
                            <DataTable
                                columns={availableStocksColumns}
                                data={filteredAvailableStocks}
                                dense
                                fixedHeader
                                pagination
                                striped
                                bordered
                                highlightOnHover
                                size="sm"
                                paginationPerPage={5}
                                paginationRowsPerPageOptions={[5, 10, 15]}
                                subHeader
                                subHeaderComponent={
                                    <input
                                        type="text"
                                        className="form-control w-25"
                                        placeholder="Search..."
                                        autoFocus
                                        value={searchAvailableStocks}
                                        onChange={(e) => setSearchAvailableStocks(e.target.value)}
                                    />
                                }
                                customStyles={estilos}
                            ></DataTable>
                        </div>
                    </Modal.Body>
                </Modal>
            ) : (
                ''
            )

            }
        </React.Fragment>
    );


}


export default NewPartDeposits;