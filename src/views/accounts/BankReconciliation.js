import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Row, Col, Card, Button, Modal, Form } from 'react-bootstrap';
import UserService from '../../services/user-service';
import useAuth from '../../hooks/useAuth';
import DataTable from 'react-data-table-component';
import moment from 'moment';
import Swal from 'sweetalert2';
import { estilos } from '../../components/Widgets/estilos';
import '../../views/custom.scss';
import '../../views/custom.css';
import * as XLSX from 'xlsx';

const BankReconciliation = () => {
    const [activeProfileTab, setActiveProfileTab] = useState('details');
    const [activeDetailTab, setActiveDetailTab] = useState('unmatched');

    const profileTabClass = 'nav-link text-reset';
    const profileTabActiveClass = 'nav-link text-reset active';
    const detailTabClass = 'nav-link text-reset';
    const detailTabActiveClass = 'nav-link text-reset active';
    const [loading, setLoading] = useState(false);
    const profilePanClass = 'tab-pane fade';
    const profilePanActiveClass = 'tab-pane fade show active'
    const detailPanClass = 'tab-pane fade';
    const detailPanActiveClass = 'tab-pane fade show active'
    const { user } = useAuth();
    const navigate = useNavigate();
    const cmpId = JSON.parse(localStorage.getItem('cmpId'));
    const [isOpen, setIsOpen] = useState(false);
    const [bankUploadHeader, setBankUploadHeader] = useState([]);
    const [reconciliationBanksData, setReconciliationBanksData] = useState([]);
    const [searchReconciliationBanksData, setSearchReconciliationBanksData] = useState('');
    const [filteredReconciliationBanksData, setFilteredReconciliationBanksData] = useState([]);

    const [bankStatHData, setBankStatHData] = useState([]);
    const [searchBankStatHData, setSearchBankStatHData] = useState('');
    const [filteredBankStatHData, setFilteredBankStatHData] = useState([]);

    const [bankStatDetData, setBankStatDetData] = useState([]);
    const [searchBankStatDetData, setSearchBankStatDetData] = useState('');
    const [filteredBankStatDetData, setFilteredBankStatDetData] = useState([]);
    const [bankRecTranCodes, setBankRecTranCodes] = useState([]);

    const [bankSelected, setBankSelected] = useState({});
    const [headerSelected, setHeaderSelected] = useState({});
    const [selectedBankRows, setSelectedBankRows] = useState([]);
    const [selectedHeaderRows, setSelectedHeaderRows] = useState([]);
    const [tFile, setTFile] = useState(null);
    const [excelFile, setExcelFile] = useState(null);
    const [excelData, setExcelData] = useState(null);
    const [isPreviewed, setIsPreviewed] = useState(false);
    const [open, setOpen] = useState(false);
    const [open2, setOpen2] = useState(false);
    const [selectedDetails, setSelectedDetails] = useState([]);

    const banks = [
        {
            name: 'Bank Code',
            selector: (row) => row.bank_CODE,
            sortable: true,
            width: '6rem'
        },
        {
            name: 'Account Name',
            selector: (row) => row.account_NAME,
            sortable: true,
            width: '11rem'
        },
        {
            name: 'Branch Name',
            selector: (row) => row.branch_NAME,
            sortable: true,
            width: '16rem'
        },
        {
            name: 'Account Code',
            selector: (row) => row.account_CODE,
            sortable: true,
            width: '7rem'
        },
        {
            name: 'Bank Account No',
            selector: (row) => row.bank_ACCOUNT_NO,
            sortable: true,
            width: '9rem'
        },
    ];

    const bankStatHeaders = [
        {
            name: 'Tran Code',
            selector: (row) => row.tran_CODE,
            sortable: true,
            width: '5rem'
        },
        {
            name: 'Doc Number',
            selector: (row) => row.doc_NUMBER,
            sortable: true,
            width: '6rem'
        },
        {
            name: 'Doc Date',
            selector: (row) => moment(row.trans_DATE).format('DD-MMM-YYYY '),
            sortable: true,
            width: '7rem'
        },
        {
            name: 'Account Code',
            selector: (row) => row.account_CODE,
            sortable: true,
            width: '8rem'
        },
        {
            name: 'Status',
            selector: (row) => row.approval_STATUS,
            sortable: true,
            width: '6rem',
            cell: (row) => {
                let statusText;
                let color;
                switch (row.approval_STATUS) {
                    case 'A':
                        statusText = 'Approved';
                        color = 'green';
                        break;
                    case 'D':
                        statusText = 'Declined';
                        color = 'red';
                        break;
                    default:
                        statusText = 'Pending';
                        color = 'orange';
                        break;
                }

                return <span style={{ color }}>{statusText}</span>;
            }
        },
        {
            name: 'DR/CR',
            selector: (row) => row.opening_BAL_DRCR_FLAG,
            sortable: true,
            width: '4rem'
        },
        {
            name: 'Amount',
            selector: (row) => row.opening_BAL,
            sortable: true,
            width: '7rem',
            cell: (row) => (
                <div style={{ textAlign: 'Right' }}>
                    {row.currency_CODE ? row.currency_CODE.toLocaleString() : ''} . {row.opening_BAL ? row.opening_BAL.toLocaleString() : ''}
                </div>
            ),
        },
        {
            name: 'Action',
            selector: (row) => (
                <div>
                    {/* <Button
                        variant={'outline-primary'}
                        className={`text-capitalize text-small mx-1`}
                        size="sm"
                        style={{ fontSize: '10px', backgroundColor: '#2dce89', color: 'white' }}
                        onClick={() => {
                            matchDetails(row.bsh_ID);
                        }}
                        disabled={loading}
                    >
                        View / Edit
                    </Button> */}
                    {/* {row.approval_STATUS === 'A' && (
                        <Button
                            variant={'outline-primary'}
                            className={`text-capitalize text-small mx-1`}
                            size="sm"
                            style={{ fontSize: '10px', backgroundColor: '#d3e3fd', color: '#000000' }}
                            onClick={(e) => {
                                fetchUserByName(e, row, 'Journal_Voucher');
                            }}
                            disabled={loading}
                        >
                            Print Journal
                        </Button>
                    )} */}
                    {row.approval_STATUS === null && (
                        <>
                            <Button
                                variant={'outline-primary'}
                                className={`text-capitalize text-small mx-1`}
                                size="sm"
                                style={{ fontSize: '10px', backgroundColor: '#0000ff', color: 'white' }}
                                onClick={(e) => {
                                    approveBankUploads(e, row.bsh_ID);
                                }}
                                disabled={loading}
                            >
                                Approve
                            </Button>
                            <Button
                                variant={'outline-primary'}
                                className={`text-capitalize text-small mx-1`}
                                size="sm"
                                style={{ fontSize: '10px', backgroundColor: '#f34040', color: 'white' }}
                                onClick={(e) => {
                                    declineBankUploads(e, row.bsh_ID);
                                }}
                                disabled={loading}
                            >
                                Decline
                            </Button>
                        </>
                    )}
                </div>
            )
        }
    ];

    const bankStatDetails = [
        {
            name: 'Tran Code',
            selector: (row) => row.tranCode,
            sortable: true,
            width: '5rem'
        },
        {
            name: 'Doc Number',
            selector: (row) => row.docNumber,
            sortable: true,
            width: '6rem'
        },
        {
            name: 'Trans Date',
            selector: (row) => moment(row.transDate).format('DD-MMM-YYYY '),
            sortable: true,
            width: '8rem'
        },
        {
            name: 'Account Code',
            selector: (row) => row.accountCode,
            sortable: true,
            width: '7rem'
        },
        {
            name: 'Particulars',
            selector: (row) => row.particulars,
            sortable: true,
            width: '9rem'
        },
        {
            name: 'Currency',
            selector: (row) => row.currencyCode,
            sortable: true,
            width: '5rem'
        },
        {
            name: 'Debit',
            selector: (row) => row.moneyOutDr,
            sortable: true,
            width: '5rem',
        },
        {
            name: 'Credit',
            selector: (row) => row.moneyInCr,
            sortable: true,
            width: '5rem',
        },
        {
            name: 'Serial No',
            selector: (row) => row.serialNo,
            sortable: true,
            width: '5rem',
        },
        {
            name: 'Action',
            selector: (row) => (
                <div>
                    <Button
                        variant={'outline-primary'}
                        className={`text-capitalize text-small mx-1`}
                        size="sm"
                        style={{ fontSize: '10px', backgroundColor: '#2dce89', color: 'white' }}
                        onClick={() => {
                            matchDetails(row.bsdId);
                        }}
                        disabled={loading}
                    >
                        Match
                    </Button>
                </div>
            )
        }
    ];

    const colSelectedOpenTrans = [
        {
            name: 'Doc Date',
            selector: (row) => moment(row.doc_DATE).format('DD-MMM-YYYY '),
            sortable: true,
            width: '7rem'
        },
        {
            name: 'Tran Code',
            selector: (row) => row.tran_CODE,
            sortable: true,
            width: '5rem'
        },
        {
            name: 'Doc Number',
            selector: (row) => row.doc_NUMBER,
            sortable: true,
            width: '5rem'
        },
        {
            name: 'Account Code',
            selector: (row) => row.account_CODE,
            sortable: true,
            width: '5rem'
        },
        {
            name: 'Currency Code',
            selector: (row) => row.currency_CODE,
            sortable: true,
            width: '5rem'
        },
        {
            name: 'Amount',
            selector: (row) => row.lc_AMOUNT,
            sortable: true,
            width: '5rem'
        },
        {
            name: 'Matched Amount',
            selector: (row) => (
                <div>
                    <input
                        autoFocus
                        type="text"
                        className="form-control form-control-sm"
                        style={{ border: '1px', borderColor: '#436396' }}
                        name="lcAmount"
                        value={row.lcAmount || ""}
                        onChange={(e) => handleInputChange2(e, row, "amount")}
                        placeholder="0"
                    />
                </div>
            ),
            sortable: true,
            width: '9rem',
        },

    ];

    const excelColumns = excelData && excelData.length > 0
        ? Object.keys(excelData[0]).map((key) => ({
            name: key,
            selector: (row) => row[key] || "N/A",
            sortable: true,
        }))
        : [];

    const fetchReconciliationBanks = async () => {
        setLoading(true);
        await UserService.getBankReconciliationBanks()
            .then((response) => {
                setReconciliationBanksData(response.data);
                setFilteredReconciliationBanksData(response.data);
                setLoading(false);
            })
            .catch((e) => {
                setLoading(false);
            });
    };

    const fetchBankRecTranCodes = async (cmpId) => {
        setLoading(true);
        await UserService.getBankRecTransactionCodes(cmpId)
            .then((response) => {
                setBankRecTranCodes(response.data);
                setLoading(false);
            })
            .catch((e) => {
                setLoading(false);
            });
    };


    useEffect(() => {
        fetchReconciliationBanks();
        fetchBankRecTranCodes(cmpId);
    }, [cmpId]);


    const defaultSelectedBankRows = useCallback((row, index) => {
        return row[0] === index;
    }, []);

    const defaultSelectedHeaderRows = useCallback((row, index) => {
        return row[0] === index;
    }, []);

    const handleSelectedBankRowsChange = (state) => {
        const selectedBank = state.selectedRows[0] || {};
        setBankSelected(selectedBank);
        setSelectedBankRows(state.selectedRows);

        if (selectedBank.account_CODE) {
            setLoading(true);
            UserService.getBankStatementsHeadersByAccountCodeCmpId(1, selectedBank.account_CODE)
                .then((response) => {
                    const statHeaders = response.data;
                    setBankStatHData(statHeaders);
                    setFilteredBankStatHData(statHeaders);
                    setLoading(false);
                })
                .catch(() => {
                    setBankStatHData([]);
                    setFilteredBankStatHData([]);
                    setLoading(false);
                });
        } else {
            setBankStatHData([]);
            setFilteredBankStatHData([]);
            setLoading(false);
        }
    };

    const handleSelectedHeaderRowsChange = (state) => {
        const selectedHeader = state.selectedRows[0] || {};
        setHeaderSelected(selectedHeader);
        setSelectedHeaderRows(state.selectedRows);

        if (selectedHeader.bsh_ID) {
            setLoading(true);
            UserService.getBankStatementDetailsByHeaderId(selectedHeader.bsh_ID)
                .then((response) => {
                    const statDetails = response.data
                    setBankStatDetData(statDetails);
                    setFilteredBankStatDetData(statDetails);
                    setLoading(false);
                })
                .catch(() => {
                    setBankStatDetData([]);
                    setFilteredBankStatDetData([]);
                    setLoading(false);
                });
        } else {
            setBankStatDetData([]);
            setFilteredBankStatDetData([]);
            setLoading(false);
        }
    };

    const handleChange1 = (e) => {
        setSearchReconciliationBanksData(e.target.value);
    };

    const handleChange2 = (e) => {
        setSearchBankStatHData(e.target.value);
    };

    const handleChange3 = (e) => {
        setSearchBankStatDetData(e.target.value);
    };

    useEffect(() => {
        const result = reconciliationBanksData.filter((item) => {
            if (!searchReconciliationBanksData.includes('\\')) {
                return (
                    (item.bank_CODE && item.bank_CODE.toString().toLowerCase().match(searchReconciliationBanksData.toLowerCase())) ||
                    (item.branch_CODE && item.branch_CODE.toString().toLowerCase().match(searchReconciliationBanksData.toLowerCase())) ||
                    (item.branch_NAME && item.branch_NAME.toString().toLowerCase().match(searchReconciliationBanksData.toLowerCase())) ||
                    (item.account_NAME && item.account_NAME.toString().toLowerCase().match(searchReconciliationBanksData.toLowerCase())) ||
                    (item.bank_ACCOUNT_NO && item.bank_ACCOUNT_NO.toString().toLowerCase().match(searchReconciliationBanksData.toLowerCase())) ||
                    (item.account_CODE && item.account_CODE.toString().toLowerCase().match(searchReconciliationBanksData.toLowerCase()))
                );
            } else {
                return '';
            }
        });
        setFilteredReconciliationBanksData(result);
    }, [reconciliationBanksData, searchReconciliationBanksData]);

    useEffect(() => {
        const result = bankStatHData.filter((item) => {
            if (!searchBankStatHData.includes('\\')) {
                return (
                    (item.tran_CODE && item.tran_CODE.toString().toLowerCase().match(searchBankStatHData.toLowerCase())) ||
                    (item.doc_NUMBER && item.doc_NUMBER.toString().toLowerCase().match(searchBankStatHData.toLowerCase())) ||
                    (item.account_CODE && item.account_CODE.toString().toLowerCase().match(searchBankStatHData.toLowerCase())) ||
                    (item.currency_CODE && item.currency_CODE.toString().toLowerCase().match(searchBankStatHData.toLowerCase())) ||
                    (item.opening_BAL_DRCR_FLAG && item.opening_BAL_DRCR_FLAG.toString().toLowerCase().match(searchBankStatHData.toLowerCase())) ||
                    (item.opening_BAL && item.opening_BAL.toString().toLowerCase().match(searchBankStatHData.toLowerCase()))
                );
            } else {
                return '';
            }
        });
        setFilteredBankStatHData(result);
    }, [bankStatHData, searchBankStatHData]);

    useEffect(() => {
        const result = bankStatDetData.filter((item) => {
            if (!searchBankStatDetData.includes('\\')) {
                return (
                    (item.tranCode && item.tranCode.toString().toLowerCase().match(searchBankStatDetData.toLowerCase())) ||
                    (item.docNumber && item.docNumber.toString().toLowerCase().match(searchBankStatDetData.toLowerCase())) ||
                    (item.accountCode && item.accountCode.toString().toLowerCase().match(searchBankStatDetData.toLowerCase())) ||
                    (item.particulars && item.particulars.toString().toLowerCase().match(searchBankStatDetData.toLowerCase())) ||
                    (item.moneyOutDr && item.moneyOutDr.toString().toLowerCase().match(searchBankStatDetData.toLowerCase())) ||
                    (item.moneyInCr && item.moneyInCr.toString().toLowerCase().match(searchBankStatDetData.toLowerCase())) ||
                    (item.serialNo && item.serialNo.toString().toLowerCase().match(searchBankStatDetData.toLowerCase()))
                );
            } else {
                return '';
            }
        });
        setFilteredBankStatDetData(result);
    }, [bankStatDetData, searchBankStatDetData]);

    const customAlert = (v, w) => {
        Swal.fire({
            text: v,
            icon: w
        });
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setBankUploadHeader((prevState) => ({ ...prevState, [name]: value }));
    };

    const handleInputChange2 = (e, row, field) => {
        setSelectedDetails((prevDetails) =>
            prevDetails.map((item) =>
                item.jdtId === row.jdtId ? { ...item, [field]: e.target.value } : item
            )
        );
    };

    const saveBankStatementsHeaders = async (event) => {
        event.preventDefault();
        setLoading(true);

        const approvalConfirmation = await Swal.fire({
            title: "Proceed?",
            text: "Are you sure you want to create batch for upload?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#917917",
            confirmButtonText: "Yes, Proceed!",
            cancelButtonText: "No, Cancel",
            reverseButtons: false,
        });

        if (!approvalConfirmation.isConfirmed) {
            setLoading(false);
            return;
        }

        var data1 = {
            cmpId: cmpId,
            tranCode: bankUploadHeader.tranCode,
            docDate: moment().format('DD-MMM-YYYY'),
            accountYear: new Date().getFullYear()
        };
        UserService.getPaymentDocNumber(data1)
            .then((re) => {
                let msg = re.data;
                if (msg === 'EXHAUSTED' || msg === 'DUPLICATE DATES' || msg === 'NO SERIAL') {
                    let err =
                        msg === 'EXHAUSTED'
                            ? 'You have exhausted your serial numbers'
                            : msg === 'DUPLICATE DATES'
                                ? 'You have more than one date specified for the selected tran code, doc date, and accout year'
                                : 'No serial number specified for the selected tran code';
                    customAlert(err, 'error');
                    setLoading(false);
                    return;
                } else {
                    const data = {
                        cmpId: cmpId,
                        transDate: bankUploadHeader.transDate,
                        tranCode: bankUploadHeader.tranCode,
                        currencyCode: 'KES',
                        docNumber: msg,
                        openingBal: bankUploadHeader.openingBal,
                        openingBalDrcrFlag: bankUploadHeader.openingBalDrcrFlag,
                        accountCode: bankSelected.account_CODE,
                        comments: bankUploadHeader.comments,
                        createdBy: user?.username,
                        createdDate: moment(new Date().toLocaleString() + '').format('YYYY-MM-DD'),
                    };

                    UserService.postBankRecHeaders(data)
                        .then((res) => {
                            fetchReconciliationBanks();
                            setBankUploadHeader([]);
                            customAlert('Bank Upload Created Successfully', 'success');
                            setIsOpen(false);

                            if (selectedBankRows.length > 0) {
                                handleSelectedBankRowsChange({ selectedRows: selectedBankRows });
                            }

                            if (selectedHeaderRows.length > 0) {
                                handleSelectedHeaderRowsChange({ selectedRows: selectedHeaderRows });
                            }
                        })
                        .catch((e) => {
                            customAlert(e, 'error');
                            setLoading(false);
                        });
                }
            })
            .catch((e) => {
                customAlert(e, 'error');
                setLoading(false);
                return;
            });
    }


    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];

        if (!selectedFile) {
            customAlert("Please select a file.", "error");
            return;
        }

        const validFileTypes = ["application/vnd.ms-excel", "text/csv"];
        if (!validFileTypes.includes(selectedFile.type)) {
            customAlert("Please select only Excel or CSV file types.", "error");
            setTFile(null);
            setExcelFile(null);
            return;
        }

        setTFile(selectedFile);
        setIsPreviewed(false);

        const reader = new FileReader();
        reader.readAsArrayBuffer(selectedFile);
        reader.onload = (e) => {
            setExcelFile(e.target.result);
        };
    };

    const handleFileSubmit = (e) => {
        e.preventDefault();

        if (!excelFile) {
            customAlert("No file to process.", "error");
            return;
        }

        try {
            const workbook = XLSX.read(excelFile, { type: "buffer" });
            const worksheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[worksheetName];
            const data = XLSX.utils.sheet_to_json(worksheet);

            if (!validateCsv(data)) {
                return;
            }

            const processedData = data.map((row) => ({
                ...row,
                transDate: convertExcelDate(row.transDate),
            }));

            setExcelData(processedData.slice(0, 20));
            setIsPreviewed(true);
            customAlert("File processed successfully. Ready for upload.", "success");
        } catch (error) {
            customAlert("Error processing file. Please try again.", "error");
            console.error(error);
        }
    };

    const handleUpload = () => {
        setLoading(true);
        if (!tFile) {
            customAlert("Please select a file before uploading.", "error");
            setLoading(false);
            return;
        }

        if (!isPreviewed) {
            customAlert("Please preview the file before uploading.", "error");
            setLoading(false);
            return;
        }

        const formData = new FormData();
        formData.append("file", tFile);
        formData.append("bshId", headerSelected.bsh_ID);
        formData.append("cmpId", cmpId);
        formData.append("tranCode", headerSelected.tran_CODE);
        formData.append("docNumber", headerSelected.doc_NUMBER);
        formData.append("accountCode", headerSelected.account_CODE);

        UserService.uploadBankStatementDetails(formData)
            .then((response) => {
                if (response.status === 201) {
                    customAlert("Bank Statements added successfully.", "success");
                    setLoading(false);
                    setOpen(false);
                    setExcelData([]);
                    if (selectedBankRows.length > 0) {
                        handleSelectedBankRowsChange({ selectedRows: selectedBankRows });
                    }

                    if (selectedHeaderRows.length > 0) {
                        handleSelectedHeaderRowsChange({ selectedRows: selectedHeaderRows });
                    }
                } else if (response.status === 206) {
                    customAlert(
                        "Bank Statements added successfully, but there were some errors: " +
                        response.data.join(", "),
                        "warning"
                    );
                    setLoading(false);
                    setOpen(false);
                    setExcelData([]);
                    console.log("Ignored combinations:", response.data);
                }
            })
            .catch((error) => {
                const backendMessage =
                    error.response?.data || "Upload failed. Please try again.";
                customAlert(backendMessage, "error");
                setLoading(false);
            });

        setTFile(null);
    };

    const validateCsv = (data) => {
        const requiredColumns = ["amount", "currencyCode", "debitCreditFlag", "serialNo"];
        const headers = Object.keys(data[0]);

        for (const column of requiredColumns) {
            if (!headers.includes(column)) {
                customAlert(`Missing required column: ${column}`, "error");
                return false;
            }
        }
        return true;
    };

    const convertExcelDate = (serial) => {
        const epoch = new Date(Date.UTC(1899, 11, 30));
        const days = Math.floor(serial);
        const milliseconds = (serial - days) * 86400 * 1000;
        return new Date(epoch.getTime() + days * 86400 * 1000 + milliseconds)
            .toISOString()
            .split("T")[0];
    };

    const approveBankUploads = async (e, bshId) => {
        e.preventDefault();

        const bankRecHeaders = await UserService.getBankRecHeadersById(bshId);

        if (bankRecHeaders && bankRecHeaders.data) {
            setBankUploadHeader(bankRecHeaders.data);
        }

        const approvalConfirmation = await Swal.fire({
            title: "Proceed?",
            text: 'Are you sure you want to Approve Upload?',
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#917917",
            confirmButtonText: "Yes, Proceed!",
            cancelButtonText: "No, Cancel",
            reverseButtons: false,
        });

        if (!approvalConfirmation.isConfirmed) {
            setLoading(false);
            return;
        }

        try {

            if (bshId) {
                var data = {
                    bshId: bshId,
                    user: user?.username || "SYSTEM",
                    cmpId: cmpId
                };
                UserService.approveBankUpload(data)
                    .then((res) => {
                        customAlert('Bank Upload approved successfully', 'success');
                        setBankUploadHeader([]);
                        if (selectedBankRows.length > 0) {
                            handleSelectedBankRowsChange({ selectedRows: selectedBankRows });
                        }

                        if (selectedHeaderRows.length > 0) {
                            handleSelectedHeaderRowsChange({ selectedRows: selectedHeaderRows });
                        }
                    })
                    .catch((e) => {
                        customAlert('Bank upload not approved', 'error');
                    });
            } else {
                console.error('Error: Upload ID is undefined or invalid');
            }
        } catch (error) {
            console.error('Error updating bank upload status:', error);
            customAlert('Error saving bank upload status', 'error');
        }
    };

    const declineBankUploads = async (e, bshId) => {
        e.preventDefault();

        const bankRecHeaders = await UserService.getBankRecHeadersById(bshId);

        if (bankRecHeaders && bankRecHeaders.data) {
            setBankUploadHeader(bankRecHeaders.data);
        }

        const approvalConfirmation = await Swal.fire({
            title: "Proceed?",
            text: 'Are you sure you want to Decline Upload Header?',
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#917917",
            confirmButtonText: "Yes, Proceed!",
            cancelButtonText: "No, Cancel",
            reverseButtons: false,
        });

        if (!approvalConfirmation.isConfirmed) {
            setLoading(false);
            return;
        }

        try {

            if (bshId) {
                var data = {
                    bshId: bshId,
                    user: user?.username || "SYSTEM",
                    cmpId: cmpId
                };
                UserService.declineBankUpload(data)
                    .then((res) => {
                        customAlert('Bank Upload declined successfully', 'success');
                        setBankUploadHeader([]);
                        if (selectedBankRows.length > 0) {
                            handleSelectedBankRowsChange({ selectedRows: selectedBankRows });
                        }

                        if (selectedHeaderRows.length > 0) {
                            handleSelectedHeaderRowsChange({ selectedRows: selectedHeaderRows });
                        }
                    })
                    .catch((e) => {
                        customAlert('Bank upload not declined', 'error');
                    });
            } else {
                console.error('Error: Header ID is undefined or invalid');
            }
        } catch (error) {
            console.error('Error updating bank upload status:', error);
            customAlert('Error saving bank upload status', 'error');
        }
    };

    const matchDetails = async (bsdId) => {
        console.log("BSD ID", bsdId);
        try {

            const transMatchDetails = await UserService.getBankOpenTransByDetailId(bsdId);

            if (transMatchDetails && transMatchDetails.data) {
                const updatedDetails = transMatchDetails.data.map((item) => ({
                    ...item,
                }));

                setSelectedDetails(updatedDetails);
                setOpen2(true);
            }

        } catch (error) {
            console.error('Error fetching Details To Match:', error);

            setSelectedDetails([]);
        }
    };

    return (
        <>
            <Card className="user-profile user-card mb-2">
                <Card.Body>
                    <div>
                        <Row>
                            <Col md={5}>
                                <div className="fieldset-frame-g2">
                                    <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                                        Banks
                                    </div>
                                    <DataTable
                                        columns={banks}
                                        data={filteredReconciliationBanksData}
                                        dense
                                        fixedHeader
                                        striped
                                        bordered
                                        highlightOnHover
                                        size="sm"
                                        pagination
                                        paginationRowsPerPageOptions={[5, 10, 15]}
                                        selectableRows
                                        selectableRowsSingle
                                        selectableRowsHighlight
                                        onSelectedRowsChange={handleSelectedBankRowsChange}
                                        selectableRowSelected={defaultSelectedBankRows}
                                        selectableRowsComponentProps={{ 'aria-label': 'Select row' }}
                                        selectedRows={selectedBankRows}
                                        customStyles={estilos}
                                        subHeader
                                        subHeaderComponent={
                                            <Row>
                                                <Col>
                                                    <input
                                                        type="text"
                                                        className={`form-control form-control-sm mx-6`}
                                                        style={{ height: '5px', width: '100%' }}
                                                        placeholder="Search..."
                                                        autoFocus
                                                        value={searchReconciliationBanksData}
                                                        onChange={handleChange1}
                                                    />
                                                </Col>
                                            </Row>
                                        }
                                    ></DataTable>
                                </div>
                            </Col>
                            <Col md={7}>
                                <div className="fieldset-frame-g2">
                                    <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                                        Uploaded Bank Statements
                                    </div>
                                    <DataTable
                                        columns={bankStatHeaders}
                                        data={filteredBankStatHData}
                                        dense
                                        fixedHeader
                                        striped
                                        bordered
                                        highlightOnHover
                                        size="sm"
                                        pagination
                                        paginationRowsPerPageOptions={[5, 10, 15]}
                                        selectableRows
                                        selectableRowsSingle
                                        selectableRowsHighlight
                                        onSelectedRowsChange={handleSelectedHeaderRowsChange}
                                        selectableRowSelected={defaultSelectedHeaderRows}
                                        selectableRowsComponentProps={{ 'aria-label': 'Select row' }}
                                        selectedRows={selectedHeaderRows}
                                        customStyles={estilos}
                                        subHeader
                                        subHeaderComponent={
                                            <Row>

                                                <Col>
                                                    <Button
                                                        className="ins-btn-main-blue-lt"
                                                        onClick={() => {
                                                            setIsOpen(true);
                                                        }}
                                                        disabled={loading}
                                                    >
                                                        New Bank upload
                                                    </Button>
                                                </Col>
                                                <Col>
                                                    <input
                                                        type="text"
                                                        className={`form-control form-control-sm mx-6`}
                                                        style={{ height: '5px', width: '100%' }}
                                                        placeholder="Search..."
                                                        autoFocus
                                                        value={searchBankStatHData}
                                                        onChange={handleChange2}
                                                    />
                                                </Col>
                                            </Row>
                                        }
                                    ></DataTable>
                                </div>
                            </Col>
                        </Row>
                    </div>

                    <Row>
                        <ul className="nav nav-tabs profile-tabs nav-fill mt-1" id="myTab" role="tablist">
                            <li className="nav-item">
                                <Link
                                    to="#"
                                    className={activeProfileTab === 'details' ? profileTabActiveClass : profileTabClass}
                                    onClick={() => {
                                        setActiveProfileTab('details');
                                    }}
                                    id="details-tab"
                                >
                                    <i className="feather icon-archived mr-2 px-2" />
                                    Details
                                </Link>
                            </li>
                            <li className="nav-item">
                                <Link
                                    to="#"
                                    className={activeProfileTab === 'reports' ? profileTabActiveClass : profileTabClass}
                                    onClick={() => {
                                        setActiveProfileTab('reports');
                                    }}
                                    id="reports-tab"
                                >
                                    <i className="feather icon-archived mr-2 px-2" />
                                    Reports
                                </Link>
                            </li>
                            <>

                            </>
                        </ul>
                    </Row>
                </Card.Body>
            </Card>
            <div className="tab-content">
                <div className={activeProfileTab === 'details' ? profilePanActiveClass : profilePanClass} id="details">
                    <Card>
                        <Card.Body>
                            <Row className="">
                                <div className="fieldset">
                                    <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                                        Uploaded Bank Statements Transactions
                                    </div>

                                    <DataTable
                                        columns={bankStatDetails}
                                        data={filteredBankStatDetData}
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
                                            <Row>
                                                <Col>
                                                    <Button
                                                        className="ins-btn-main-blue-lt"
                                                        disabled={loading}
                                                        onClick={() => setOpen(true)}
                                                    >
                                                        {loading ? 'Uploading Statements...' : 'Upload Statements'}
                                                    </Button>
                                                </Col>
                                                <Col>
                                                    <input
                                                        type="text"
                                                        className="form-control form-control-sm mt-1"
                                                        placeholder="Search..."
                                                        autoFocus
                                                        value={searchBankStatDetData}
                                                        onChange={handleChange3}
                                                    />
                                                </Col>

                                            </Row>
                                        }
                                        customStyles={estilos}
                                    ></DataTable>
                                </div>
                            </Row>
                        </Card.Body>
                        <Card.Footer className="bg-primary"></Card.Footer>
                    </Card>
                </div>
            </div>
            <div className="tab-content">
                <div className={activeProfileTab === 'reports' ? profilePanActiveClass : profilePanClass} id="reports">
                    <Card>
                        <Card.Body>
                            <Row className="">
                                <div className="fieldset">
                                    <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                                        Reports
                                    </div>
                                    <DataTable
                                        columns={bankStatDetails}
                                        // data={filteredBankStatDetData}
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
                                            <Row>
                                                <Col>
                                                    <input
                                                        type="text"
                                                        className="form-control form-control-sm mt-1"
                                                        placeholder="Search..."
                                                        autoFocus
                                                    // value={searchBankStatDetData}
                                                    // onChange={handleChange3}
                                                    />
                                                </Col>

                                            </Row>
                                        }
                                        customStyles={estilos}
                                    ></DataTable>
                                </div>
                            </Row>
                        </Card.Body>
                        <Card.Footer className="bg-primary"></Card.Footer>
                    </Card>
                </div>
            </div>

            {/* New Bank Upload*/}
            <Modal
                size="xl"
                show={isOpen}
                backdrop="static"
                onHide={() => {
                    setIsOpen(false);
                    setBankUploadHeader([]);
                }}
            >
                <Modal.Header closeButton>
                    <Modal.Title as="h6">Bank Upload</Modal.Title>
                </Modal.Header>
                <Modal.Body className="pagelblue">
                    <form onSubmit={(e) => saveBankStatementsHeaders(e)}>
                        <Row>
                            <Col md={3}>
                                <div className="form-group pb-2 fill">
                                    <label className="lb-md" htmlFor="applicationDate">
                                        <small className="text-danger">* </small>Select Transaction Code and Name
                                    </label>
                                    <Form.Select
                                        className="form-ins-input-s"
                                        name="tranCode"
                                        onChange={(e) => {
                                            if (e.target.value) {
                                                setBankUploadHeader((prevState) => ({
                                                    ...prevState,
                                                    tranCode: JSON.parse(e.target.value).tran_CODE,
                                                    tranName: JSON.parse(e.target.value).tran_NAME,
                                                }));
                                            } else return;
                                        }}
                                    >
                                        <option value="">Select Transaction Code </option>
                                        {bankRecTranCodes.map((option, index) => (
                                            <option key={`${option.tran_CODE}-${option.tran_NAME}-${index}`} value={JSON.stringify(option)}>
                                                {`${option.tran_CODE} - ${option.tran_NAME}`}
                                            </option>
                                        ))}
                                    </Form.Select>
                                </div>
                            </Col>
                            <Col md={3}>
                                <div className="form-group pb-2 fill">
                                    <label className="lb-md" htmlFor="applicationDate">
                                        <small className="text-danger">* </small>Date
                                    </label>
                                    <input
                                        type="date"
                                        className="form-ins-input-s"
                                        name="transDate"
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                            </Col>
                            <Col md={3}>
                                <div className="form-group pb-2 fill">
                                    <label className="lb-md" htmlFor="applicationDate">
                                        <small className="text-danger">* </small> Currency Code
                                    </label>
                                    <input
                                        type="text"
                                        className="form-ins-input-s input1"
                                        name="currencyCode"
                                        placeholder="Currency Code"
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </Col>
                            <Col md={3}>
                                <div className="form-group pb-2 fill">
                                    <label className="lb-md" htmlFor="applicationDate">
                                        <small className="text-danger">* </small> Statement Opening Bal
                                    </label>
                                    <input
                                        type="text"
                                        className="form-ins-input-s input1"
                                        name="openingBal"
                                        placeholder="Opening Bal"
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </Col>
                            <Col md={3}>
                                <div className="form-group pb-2 fill">
                                    <label className="lb-md" htmlFor="applicationDate">
                                        <small className="text-danger">* </small> Opening Dr/Cr Flag
                                    </label>
                                    <input
                                        type="text"
                                        className="form-ins-input-s input1"
                                        name="openingBalDrcrFlag"
                                        placeholder="Flag"
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </Col>
                            <Col md={3}>
                                <div className="form-group pb-2 fill">
                                    <label className="lb-md">
                                        <small className="text-danger">* </small>Comments
                                    </label>
                                    <textarea
                                        type="text"
                                        className="form-ins-input-s input1"
                                        name="comments"
                                        placeholder="comments"
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                            </Col>
                        </Row>
                        <Row>
                            <Col>
                                <Button
                                    type="submit"
                                    className="ins-btn-main-blue-lt"
                                    disabled={
                                        loading ||
                                        !bankUploadHeader.tranCode?.trim() ||
                                        !bankUploadHeader.transDate?.trim() ||
                                        !bankUploadHeader.openingBalDrcrFlag?.trim()
                                    }>
                                    Create Upload
                                </Button>
                            </Col>
                            <Col></Col>
                        </Row>
                    </form>
                </Modal.Body>
            </Modal>

            {/* Upload Bank Transactions*/}
            <Modal
                size="xl"
                show={open}
                onHide={() => {
                    setOpen(false);
                    setExcelData([]);
                }}
            >
                <Modal.Header closeButton>
                    <Modal.Title as="h6">Transactions Excel File Upload</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="wrapper">
                        <input type="file" accept=".xlsx, .xls, .csv" onChange={handleFileChange} />
                        <button
                            type="button"
                            className="btn btn-primary btn-md my-3 mx-3"
                            onClick={handleFileSubmit}
                            disabled={loading}
                        >
                            Preview
                        </button>

                        <button
                            type="button"
                            className="btn btn-success btn-md my-3"
                            onClick={handleUpload}
                            disabled={loading}
                        >
                            Upload
                        </button>

                        <button
                            type="button"
                            className="btn btn-danger btn-md mx-3 my-3"
                            onClick={() => {
                                setExcelData([]);
                            }}
                            disabled={loading}
                        >
                            Clear
                        </button>

                        <div className="fieldset-frame-g2">
                            <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                                UPLOAD MEMBERS PREVIEW
                            </div>
                            <DataTable
                                columns={excelColumns}
                                data={excelData || []}
                                progressPending={loading}
                                dense
                                fixedHeader
                                pagination
                                striped
                                bordered
                                highlightOnHover
                                size="sm"
                                paginationPerPage={5}
                                paginationRowsPerPageOptions={[5, 10, 15]}
                                customStyles={estilos}
                            ></DataTable>
                        </div>
                    </div>
                </Modal.Body>
            </Modal>

            {/* Tranasctions Match Modal*/}
            <Modal
                size="xl"
                show={open2}
                backdrop="static"
                onHide={() => {
                    setOpen2(false);
                    setBankUploadHeader([]);
                }}
            >
                <Modal.Header closeButton>
                    <Modal.Title as="h6">Match Transactions</Modal.Title>
                </Modal.Header>
                <Modal.Body className="pagelblue">
                    <form onSubmit={(e) => saveBankStatementsHeaders(e)}>
                        <Card className="user-profile user-card mb-2">
                            <Card.Body>
                                <Row className="mb-2">
                                    <Col>
                                        <div className="fieldset">
                                            <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                                                Bank Statement Transactions
                                            </div>
                                            <DataTable
                                                columns={colSelectedOpenTrans}
                                                data={selectedDetails}
                                                dense
                                                fixedHeader
                                                pagination
                                                striped
                                                bordered
                                                selectableRows
                                                selectableRowsSingle
                                                selectableRowsHighlight
                                                // selectableRowSelected={defaultSelectedRows}
                                                // onSelectedRowsChange={(row) => setCurr(row)}
                                                // onRowClicked={(row) => {setCurrId(row.hdeskId); setCurrPending(row)}}
                                                highlightOnHover
                                                size="sm"
                                                paginationPerPage={5}
                                                paginationRowsPerPageOptions={[5, 10, 15]}
                                                customStyles={estilos}
                                            // conditionalRowStyles={rowStyle}
                                            ></DataTable>
                                        </div>
                                    </Col>
                                </Row>
                                <Row>
                                    <ul className="nav nav-tabs profile-tabs nav-fill mt-1" id="myTab" role="tablist">
                                        <li className="nav-item">
                                            <Link
                                                to="#"
                                                className={activeDetailTab === 'unmatched' ? detailTabActiveClass : detailTabClass}
                                                onClick={() => {
                                                    setActiveDetailTab('unmatched');
                                                }}
                                                id="unmatched-tab"
                                            >
                                                <i className="feather icon-archived mr-2 px-2" />
                                                Unmatched
                                            </Link>
                                        </li>
                                        <li className="nav-item">
                                            <Link
                                                to="#"
                                                className={activeDetailTab === 'matched' ? detailTabActiveClass : detailTabClass}
                                                onClick={() => {
                                                    setActiveDetailTab('matched');
                                                }}
                                                id="matched-tab"
                                            >
                                                <i className="feather icon-archived mr-2 px-2" />
                                                Matched
                                            </Link>
                                        </li>
                                        <li className="nav-item">
                                            <Link
                                                to="#"
                                                className={activeDetailTab === 'reversed' ? detailTabActiveClass : detailTabClass}
                                                onClick={() => {
                                                    setActiveDetailTab('reversed');
                                                }}
                                                id="reversed-tab"
                                            >
                                                <i className="feather icon-archived mr-2 px-2" />
                                                Reversed
                                            </Link>
                                        </li>
                                        <>

                                        </>
                                    </ul>
                                </Row>
                                <br></br>
                                <Row>
                                    <div className="tab-content">
                                        <div className={activeDetailTab === 'unmatched' ? detailPanActiveClass : detailPanClass} id="unmatched">

                                            <Row className="">
                                                <div className="fieldset">
                                                    <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                                                        Unmatched Book Transactions
                                                    </div>

                                                    <DataTable
                                                        columns={colSelectedOpenTrans}
                                                        data={selectedDetails}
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
                                                            <Row>
                                                                <Col>
                                                                    <input
                                                                        type="text"
                                                                        className="form-control form-control-sm mt-1"
                                                                        placeholder="Search..."
                                                                        autoFocus
                                                                        value={searchBankStatDetData}
                                                                        onChange={handleChange3}
                                                                    />
                                                                </Col>

                                                            </Row>
                                                        }
                                                        customStyles={estilos}
                                                    ></DataTable>
                                                </div>
                                            </Row>
                                            <br></br>
                                            <Row >
                                                <Col md={9}>
                                                </Col>
                                                <Col md={3} className="text-end">
                                                    <Button
                                                        type="submit"
                                                        className="ins-btn-main-blue-lt text-end"
                                                        disabled={
                                                            loading ||
                                                            !bankUploadHeader.tranCode?.trim() ||
                                                            !bankUploadHeader.transDate?.trim() ||
                                                            !bankUploadHeader.openingBalDrcrFlag?.trim()
                                                        }>
                                                        Confirm
                                                    </Button>
                                                </Col>
                                            </Row>
                                        </div>
                                    </div>
                                    <div className="tab-content">
                                        <div className={activeDetailTab === 'matched' ? detailPanActiveClass : detailPanClass} id="matched">

                                            <Row className="">
                                                <div className="fieldset">
                                                    <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                                                        Matched Book Transactions
                                                    </div>

                                                    <DataTable
                                                        columns={colSelectedOpenTrans}
                                                        data={selectedDetails}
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
                                                            <Row>
                                                                <Col>
                                                                    <input
                                                                        type="text"
                                                                        className="form-control form-control-sm mt-1"
                                                                        placeholder="Search..."
                                                                        autoFocus
                                                                        value={searchBankStatDetData}
                                                                        onChange={handleChange3}
                                                                    />
                                                                </Col>

                                                            </Row>
                                                        }
                                                        customStyles={estilos}
                                                    ></DataTable>
                                                </div>
                                            </Row>
                                        </div>
                                    </div>
                                    <div className="tab-content">
                                        <div className={activeDetailTab === 'reversed' ? detailPanActiveClass : detailPanClass} id="reversed">

                                            <Row className="">
                                                <div className="fieldset">
                                                    <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                                                        Unmatched Bank Items
                                                    </div>

                                                    <DataTable
                                                        columns={colSelectedOpenTrans}
                                                        data={selectedDetails}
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
                                                            <Row>
                                                                <Col>
                                                                    <input
                                                                        type="text"
                                                                        className="form-control form-control-sm mt-1"
                                                                        placeholder="Search..."
                                                                        autoFocus
                                                                        value={searchBankStatDetData}
                                                                        onChange={handleChange3}
                                                                    />
                                                                </Col>

                                                            </Row>
                                                        }
                                                        customStyles={estilos}
                                                    ></DataTable>
                                                </div>
                                            </Row>
                                        </div>
                                    </div>
                                </Row>
                            </Card.Body>
                        </Card>
                    </form>
                </Modal.Body>
            </Modal>
        </>
    );

};

export default BankReconciliation;
