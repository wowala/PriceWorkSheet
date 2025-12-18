import { useState, useEffect, useCallback } from "react";
import { Row, Col, Card, Button, Modal } from "react-bootstrap";
import DataTable from "react-data-table-component";
import { estilos } from "../../components/Widgets/estilos";
import moment from "moment";
import Swal from "sweetalert2";
import Select from "react-select";
import DatePicker from "react-datepicker";
import UserService from "../../services/user-service";
import useAuth from "../../hooks/useAuth";
import "../../views/custom.scss";
import Session from "../../components/Widgets/Session";

const CfsTransactionCodes = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [searchInvoiceInfo, setSearchInvoiceInfo] = useState("");
    const cmpId = JSON.parse(localStorage.getItem("cmpId"));
    const sstId = JSON.parse(localStorage.getItem("sstId"));

    const [initiate, setInitiate] = useState(false);
    const [approve, setApprove] = useState(false);
    const [viewOnly, setViewOnly] = useState(true);
    const [verify, setVerify] = useState(false);
    const [hApprove, setHApprove] = useState(false);
    const [branches, setBranches] = useState([]);
    const [compBanks, setCompBanks] = useState([]);
    const [filTrancodes, setFilTrancodes] = useState([]);
    const [allMainAccounts, setAllMainAccounts] = useState([]);
    const [accountEdit, setAccountEdit] = useState({});
    const [chequeEdit, setChequeEdit] = useState({});
    const [update, setUpdate] = useState(false);
    const [companyUsers, setCompanyUsers] = useState([]);
    const [tranprivs, setTranPrivs] = useState([]);
    const [hpStartDate, setHpStartDate] = useState(new Date());
    const [hpEndDate, setHpEndDate] = useState(new Date());
    const [searchtranCode, setSearchTran] = useState("");

    const customAlert = (v, w) => {
        Swal.fire({
            text: v,
            icon: w,
        });
    };
    const colAmortHeader = [
        {
            name: "Tran Code",
            selector: (row) => row.tranCode,
            sortable: true,
            width: "6rem",
        },
        {
            name: "Name",
            selector: (row) => row.tranName,
            sortable: true,
            width: "20rem",
        },
        {
            name: "Type",
            selector: (row) => row.tranType,
            sortable: true,
            width: "5rem",
        },
        {
            name: "Status",
            selector: (row) => (
                <div
                    className={`${row.frozen === "Y" ? "text-danger" : "text-success"}`}
                >
                    {row.frozen === "Y" ? "FROZEN" : "ACTIVE"}
                </div>
            ),
            sortable: true,
            width: "5rem",
        },
        {
            name: "Created By",
            selector: (row) => row.createdBy,
            sortable: true,
            width: "10rem",
        },
        {
            name: "Created On",
            selector: (row) =>
                row.createdDate ? moment(row.createdDate).format("DD-MM-YYYY") : "",
            sortable: true,
            width: "6rem",
        },
        {
            name: "Action",
            selector: (row) => (
                <Row>
                    <Col>
                        <Button
                            variant={"outline-primary"}
                            className={`text-capitalize text-small mx-1`}
                            size="sm"
                            style={{
                                fontSize: "10px",
                                backgroundColor: "#2dce89",
                                color: "white",
                            }}
                            onClick={() => {
                                setOpen(true);
                                setAccountEdit(row);
                                setUpdate(true);
                            }}
                        >
                            View Details
                        </Button>
                    </Col>
                </Row>
            ),
        },
    ];

    const colAmortDetails = [
        {
            name: "Serial No#",
            selector: (row) => row.tprId,
            sortable: true,
            // width: "5rem",
        },
        {
            name: "Tran Code",
            selector: (row) => row.tranCode,
            sortable: true,
            // width: "15rem",
        },
        {
            name: "User",
            selector: (row) => row.userName,
            sortable: true,
            // width: "15rem",
        },
        {
            name: "Allow Create ?",
            selector: (row) => (
                <div className="text-primary">
                    {row.allowCreate === "Y" ? "ACTIVE" : "NO"}
                </div>
            ),
            sortable: true,
            // width: "6rem",
        },
        {
            name: "Allow Change ?",
            selector: (row) => (
                <div className="text-primary">
                    {row.allowModify === "Y" ? "ACTIVE" : "NO"}
                </div>
            ),
            sortable: true,
            // width: "6rem",
        },
        {
            name: "Allow Approve ?",
            selector: (row) => (
                <div className="text-primary">
                    {row.allowApprove === "Y" ? "ACTIVE" : "NO"}
                </div>
            ),
            sortable: true,
            // width: "6rem",
        },
        {
            name: "Approval Limit",
            selector: (row) => row.maxApprovlimit,
            sortable: true,
            // width: "6rem",
        },
        {
            name: "From Date",
            selector: (row) =>
                row.startDate ? moment(row.startDate).format("DD-MM-YYYY") : "",
            sortable: true,
            width: "6rem",
        },
        {
            name: "To Date",
            selector: (row) =>
                row.endDate ? moment(row.endDate).format("DD-MM-YYYY") : "",
            sortable: true,
            width: "6rem",
        },
        {
            name: "Action",
            selector: (row) => (
                <Button
                    variant={"outline-primary"}
                    className={`text-capitalize text-small mx-1`}
                    size="sm"
                    style={{
                        fontSize: "10px",
                        backgroundColor: "#2dce89",
                        color: "white",
                    }}
                    onClick={() => {
                        setIsOpen(true);
                        setChequeEdit(row);
                        setUpdate(true);
                    }}
                >
                    View Details
                </Button>
            ),
            // width: "10rem",
        },
    ];

    useEffect(() => {
        fetchBranches();
        fetchAllTranCodes(cmpId);
        fetchMainAccounts(cmpId);
        fetchCompanyUsers();
    }, [cmpId]);

    useEffect(() => {
        var data = { sstId: sstId, username: user?.username, cmpId: cmpId };
        UserService.getUserRights(data)
            .then((response) => {
                accessRights(response.data);
                console.log('approval rightsd', response, data);
            })
            .catch((e) => {
                console.log(e);
            });
    }, [cmpId, sstId, user?.username]);

    async function fetchBranches() {
        try {
            const response = await UserService.getBranchesByCmpId(cmpId);
            setBranches(response.data);
        } catch (error) {
            console.error("Error fetching branches:", error);
        }
    }

    const accessRights = (data) => {
        if (data && data.happroveParamChangeYN === "Y") {
            setHApprove(true);
        }
        if (data && data.approveParamChangeYN === "Y") {
            setApprove(true);
        }
        if (data && data.verifyParamChangeYN === "Y") {
            setVerify(true);
        }
        if (data && data.initiateParamChangeYN === "Y") {
            setInitiate(true);
        } else setViewOnly(true);
    };

    const fetchAllTranCodes = (id) => {
        setLoading(true);
        UserService.getAllTranCodes(id)
            .then((res) => {
                console.log(res.data);
                setCompBanks(res.data);
                setFilTrancodes(res.data);
                setLoading(false);
            })
            .catch((e) => {
                console.log(e);
                setLoading(false);
            });
    };

    async function fetchMainAccounts(id) {
        try {
            const response = await UserService.getMainAccountsByCmpId(id);
            setAllMainAccounts(response.data);
        } catch (error) {
            console.error("Error fetching Main Accounts:", error);
        }
    }

    const fetchCompanyUsers = () => {
        // UserService.getUsers()
        UserService.getCompanySystemUsers(cmpId, sstId)
            .then((res) => {
                console.log("USERS", res.data);
                setCompanyUsers(res.data);
                setLoading(false);
            })
            .catch((e) => {
                console.log(e);
                setLoading(false);
            });
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;

        if (type === "checkbox") {
            setAccountEdit((prev) => ({
                ...prev,
                [name]: checked ? "Y" : "N",
            }));
            return;
        } else if (type === "radio" && name === "type") {
            const trans = {
                R: "RECEIPTS",
                P: "PAYMENTS",
                S: "SUPPLIER BILLS",
                T: "INTERNAL TRANSFER",
                D: "DEBIT NOTE",
                C: "CREDIT NOTE",
                O: "PURCHASE ORDERS",
                J: "JOURNALS",
                B: "BANK STATEMENT UPLOADS",
                "n/a": null,
            };
            setAccountEdit((prevState) => ({
                ...prevState,
                tranType: value === "n/a" ? null : value,
                accountCategory: trans[value] ?? null,
            }));
        } else {
            setAccountEdit((prevState) => ({ ...prevState, [name]: value }));
            return;
        }
    };

    const handleInputChange2 = (e) => {
        const { name, value, type, checked } = e.target;

        if (type === "checkbox") {
            setChequeEdit((prev) => ({
                ...prev,
                [name]: checked ? "Y" : "N",
            }));
            return;
        } else {
            setChequeEdit((prevState) => ({ ...prevState, [name]: value }));
            return;
        }
    };

    const postTransactionCode = (e) => {
        e.preventDefault();
        setLoading(true);
        var data = {
            cmpId: cmpId,
            tranCode: accountEdit.tranCode,
            tranType: accountEdit.tranType,
            tranName: accountEdit.tranName,
            tranShortName: accountEdit.tranShortName,
            accountCode: accountEdit.accountCode,
            otherAccountCode: accountEdit.otherAccountCode,
            branchCode: accountEdit.branchCode,
            frozen: accountEdit.frozen,
            autoGenerate: accountEdit.autoGenerate,
            reversalTypeYn: accountEdit.reversalTypeYn,
            bankrecTypeYn: accountEdit.bankrecTypeYn,
            restrictAccounts: accountEdit.restrictAccounts,
            stockSupplierYn: accountEdit.stockSupplierYn,
            departmentCode: accountEdit.departmentCode,
            cashBankYn: accountEdit.cashBankYn,
            hpDepositYn: accountEdit.hpDepositYn,
            hpinstalmentYn: accountEdit.hpinstalmentYn,
            invoiceRequiredYn: accountEdit.invoiceRequiredYn,
            otherDepositYn: accountEdit.otherDepositYn,
            subaccountCode: accountEdit.subaccountCode,
            createdBy: user?.username,
            createdDate: moment(new Date().toLocaleString() + '').format('YYYY-MM-DD'),
        };
        UserService.postTranCode(data)
            .then((res) => {
                attachTransactionPrivs(res.data);
                attachTransactionSerials(res.data);
            })
            .catch((e) => {
                console.log(e);
                customAlert("Could not add code", "error");
                setLoading(false);
            });
    };

    const attachTransactionPrivs = (res) => {
        setLoading(true);
        console.log("ataching", res);
        var data = {
            cmpId: cmpId,
            tranCode: res.tranCode,
            userName: user?.username,
            allowCreate: 'Y',
            allowModify: 'Y',
            allowApprove: 'Y',
            maxApprovlimit: 100000000,
            startDate: moment(new Date().toLocaleString() + '').format('YYYY-MM-DD'),
            endDate: moment('2099-12-12').format('YYYY-MM-DD'),
            createdBy: user?.username,
            createdDate: moment(new Date().toLocaleString() + '').format('YYYY-MM-DD'),
        };
        UserService.postTranPrivs(data)
            .then((res) => {
                fetchAllTranCodes(cmpId);
                customAlert("Transaction code added successfully", "success");
                setLoading(false);
                setOpen(false);
                setAccountEdit([]);
            })
            .catch((e) => {
                console.log(e);
                customAlert("Could not add priviledge", "error");
                setLoading(false);
            })

        setLoading(false);
    };

    const attachTransactionSerials = (res) => {
        setLoading(true);
        var data = {
            cmpId: cmpId,
            tranCode: res.tranCode,
            startDate: moment().startOf('year').format('YYYY-MM-DD'),
            endDate: moment().endOf('year').format('YYYY-MM-DD'),
            accountYear: moment().year(),
            currentNumber: 1000,
            maxNumber: 9999999,
            createdBy: user?.username,
            createdDate: moment(new Date().toLocaleString() + '').format('YYYY-MM-DD'),
        };
        console.log('data to be saved', data);
        UserService.postTranSerials(data)
            .then((res) => {
            })
            .catch((e) => {
                console.log(e);
                customAlert("Could not add transaction serials", "error");
                setLoading(false);
            })

        setLoading(false);
    };

    const updateTransactionCode = (e) => {
        e.preventDefault();
        setLoading(true);
        var data = {
            trcId: accountEdit.trcId,
            cmpId: cmpId,
            tranCode: accountEdit.tranCode,
            tranType: accountEdit.tranType,
            tranName: accountEdit.tranName,
            tranShortName: accountEdit.tranShortName,
            accountCode: accountEdit.accountCode,
            otherAccountCode: accountEdit.otherAccountCode,
            branchCode: accountEdit.branchCode,
            frozen: accountEdit.frozen,
            autoGenerate: accountEdit.autoGenerate,
            reversalTypeYn: accountEdit.reversalTypeYn,
            bankrecTypeYn: accountEdit.bankrecTypeYn,
            restrictAccounts: accountEdit.restrictAccounts,
            stockSupplierYn: accountEdit.stockSupplierYn,
            departmentCode: accountEdit.departmentCode,
            cashBankYn: accountEdit.cashBankYn,
            hpDepositYn: accountEdit.hpDepositYn,
            hpinstalmentYn: accountEdit.hpinstalmentYn,
            invoiceRequiredYn: accountEdit.invoiceRequiredYn,
            otherDepositYn: accountEdit.otherDepositYn,
            subaccountCode: accountEdit.subaccountCode,
            createdBy: accountEdit.createdBy,
            createdDate: accountEdit.createdDate,
            modifiedBy: user?.username,
            modifiedDate: moment(new Date()).format("YYYY-MM-DD"),
        };
        UserService.updateTranCode(data)
            .then((res) => {
                fetchAllTranCodes(cmpId);
                customAlert("Transaction code updated successfully", "success");
                setLoading(false);
                setOpen(false);
            })
            .catch((e) => {
                console.log(e);
                customAlert("Could not update transaction", "error");
                setLoading(false);
            });
    };

    const fetchTranPrivsByCmpId = ({ selectedRows }) => {
        fetchCompanyUsers();
        setLoading(true);
        setAccountEdit(selectedRows[0] ? selectedRows[0] : {});
        var data = { cmpId: cmpId, tranCode: selectedRows[0]?.tranCode };
        UserService.getAllTranPrivs(data)
            .then((res) => {
                setTranPrivs(res.data);
                setLoading(false);
            })
            .catch((e) => {
                console.log(e);
                setLoading(false);
            });
    };

    const postTransactionPrivs = (e) => {
        e.preventDefault();
        setLoading(true);
        var data = {
            cmpId: cmpId,
            tranCode: chequeEdit.tranCode,
            userName: chequeEdit.userName,
            allowCreate: chequeEdit.allowCreate,
            allowModify: chequeEdit.allowModify,
            allowApprove: chequeEdit.allowApprove,
            maxApprovlimit: chequeEdit.maxApprovlimit,
            startDate: hpStartDate,
            endDate: hpEndDate,
            createdBy: user?.username,
        };
        hApprove
            ? UserService.postTranPrivs(data)
                .then((res) => {
                    fetchAllTranCodes(cmpId);
                    customAlert("Tran priviledge added successfully", "success");
                    setLoading(false);
                    setIsOpen(false);
                    setChequeEdit({});
                })
                .catch((e) => {
                    console.log(e);
                    customAlert("Could not add priviledge", "error");
                    setLoading(false);
                })
            : customAlert(
                "You do not have the priviledge to assign others priviledges",
                "warning"
            );
        setLoading(false);
    };

    const updateTransactionPrivs = (e) => {
        e.preventDefault();
        setLoading(true);
        var data = {
            tprId: chequeEdit.tprId,
            cmpId: chequeEdit.cmpId,
            tranCode: chequeEdit.tranCode,
            userName: chequeEdit.userName,
            allowCreate: chequeEdit.allowCreate,
            allowModify: chequeEdit.allowModify,
            allowApprove: chequeEdit.allowApprove,
            maxApprovlimit: chequeEdit.maxApprovlimit,
            startDate: chequeEdit.startDate,
            endDate: chequeEdit.endDate,
            createdBy: chequeEdit.createdBy,
            createdDate: chequeEdit.createdDate,
            modifiedBy: user?.username,
            modifiedDate: moment(new Date()).format("YYYY-MM-DD"),
        };
        hApprove
            ? UserService.updateTranPrivs(data)
                .then((res) => {
                    let dat = { cmpId: cmpId, tranCode: chequeEdit.tranCode };
                    UserService.getAllTranPrivs(dat)
                        .then((res) => {
                            setTranPrivs(res.data);
                        })
                        .catch((e) => {
                            console.log(e);
                        });
                    customAlert("Tran priviledge updated successfully", "success");
                    setLoading(false);
                    setIsOpen(false);
                    setChequeEdit({});
                })
                .catch((e) => {
                    console.log(e);
                    customAlert("Could not update priviledge", "error");
                    setLoading(false);
                })
            : customAlert(
                "You do not have the priviledge to assign others priviledges",
                "warning"
            );
        setLoading(false);
    };

    const rectifyHpDate = (date) => {
        if (date > hpEndDate) {
            setHpEndDate(date);
        }
    };

    const defaultSelectedRows = useCallback((row, index) => {
        return row[0] === index;
    }, []);

    const targetHeight = 30;
    const styles = {
        control: (base) => ({
            ...base,
            minHeight: "initial",
        }),
        valueContainer: (base) => ({
            ...base,
            height: `${targetHeight - 1 - 1}px`,
            padding: "0 8px",
        }),
        clearIndicator: (base) => ({
            ...base,
            padding: `${(targetHeight - 20 - 1 - 1) / 2}px`,
        }),
        dropdownIndicator: (base) => ({
            ...base,
            padding: `${(targetHeight - 20 - 1 - 1) / 2}px`,
        }),
    };

    useEffect(() => {
        const result = compBanks.filter((item) => {
            if (!searchtranCode.includes("\\")) {
                return (
                    (item.tranCode &&
                        item.tranCode
                            .toString()
                            .toLowerCase()
                            .match(searchtranCode.toLowerCase())) ||
                    (item.tranName &&
                        item.tranName
                            .toString()
                            .toLowerCase()
                            .match(searchtranCode.toLowerCase()))
                );
            } else return "";
        });
        setFilTrancodes(result);
    }, [searchtranCode, compBanks]);

    return (
        <>
            <Session />
            <Card className="user-profile user-card">
                <Card.Body>
                    <div className="fieldset">
                        <div className="legend text-secondary" style={{ fontSize: "10px" }}>
                            TRANSACTION CODES
                        </div>
                        <DataTable
                            columns={colAmortHeader}
                            data={filTrancodes}
                            dense
                            fixedHeader
                            pagination
                            striped
                            bordered
                            highlightOnHover
                            size="sm"
                            paginationPerPage={5}
                            paginationRowsPerPageOptions={[5, 10, 15]}
                            selectableRows
                            selectableRowsSingle
                            selectableRowsHighlight
                            onSelectedRowsChange={fetchTranPrivsByCmpId}
                            selectableRowSelected={defaultSelectedRows}
                            subHeader
                            subHeaderComponent={
                                <Row>
                                    <Col className="text-start">
                                        <Button
                                            className="ins-btn-main-blue-lt"
                                            onClick={() => {
                                                setOpen(true);
                                                setUpdate(false);
                                                setAccountEdit({});
                                            }}
                                            disabled={loading}
                                        >
                                            Add Transaction Type
                                        </Button>
                                    </Col>
                                    <Col className="text-end">
                                        <input
                                            type="text"
                                            className="form-control form-control-sm"
                                            style={{ height: "5px" }}
                                            placeholder="Search..."
                                            autoFocus
                                            value={searchtranCode}
                                            onChange={(e) => setSearchTran(e.target.value)}
                                        />
                                    </Col>
                                </Row>
                            }
                            customStyles={estilos}
                        ></DataTable>
                    </div>
                </Card.Body>
            </Card>
            <div className="fieldset">
                <div className="legend text-secondary" style={{ fontSize: "10px" }}>
                    TRANSACTION PRIVILEDGES
                </div>
                <DataTable
                    columns={colAmortDetails}
                    data={tranprivs}
                    dense
                    fixedHeader
                    pagination
                    striped
                    bordered
                    highlightOnHover
                    size="sm"
                    paginationPerPage={6}
                    paginationRowsPerPageOptions={[6, 10, 15]}
                    customStyles={estilos}
                    subHeader
                    subHeaderComponent={
                        <Row>
                            <Col className="text-start">
                                <Button
                                    className="ins-btn-main-blue-lt"
                                    onClick={() => {
                                        setIsOpen(true);
                                        setUpdate(false);
                                        setAccountEdit({});
                                        setChequeEdit({});
                                    }}
                                    disabled={loading}
                                >
                                    Add Transaction Priviledge
                                </Button>
                            </Col>
                            <Col className="text-end">
                                <input
                                    type="text"
                                    className="form-control form-control-sm"
                                    style={{ height: "5px" }}
                                    placeholder="Search..."
                                    autoFocus
                                    value={searchInvoiceInfo}
                                    onChange={(e) => setSearchInvoiceInfo(e.target.value)}
                                />
                            </Col>
                        </Row>
                    }
                ></DataTable>
            </div>
            {/* create new trans type*/}
            <Modal
                size="xl"
                show={open}
                backdrop="static"
                onHide={() => {
                    setOpen(false);
                }}
            >
                <Modal.Header closeButton>
                    <Modal.Title as="h6">
                        {update ? "Update Transaction Code" : "Create New Transaction Code"}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="pagelblue">
                    <form
                        onSubmit={(e) =>
                            update ? updateTransactionCode(e) : postTransactionCode(e)
                        }
                    >
                        <Row>
                            <Col sm={4}>
                                <div className="form-group pb-2 fill">
                                    <label className="lb-md" htmlFor="applicationDate">
                                        <small className="text-danger">* </small>Transaction Code.
                                    </label>
                                    <input
                                        type="text"
                                        className="form-ins-input-s"
                                        name="tranCode"
                                        value={accountEdit.tranCode}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </Col>
                            <Col sm={4}>
                                <div className="form-group pb-2 fill">
                                    <label className="lb-md" htmlFor="applicationDate">
                                        <small className="text-danger">* </small>Transaction Name.
                                    </label>
                                    <input
                                        type="text"
                                        className="form-ins-input-s"
                                        name="tranName"
                                        value={accountEdit.tranName}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </Col>
                            <Col sm={4}>
                                <div className="form-group pb-2 fill">
                                    <label className="lb-md" htmlFor="applicationDate">
                                        <small className="text-danger">* </small>Transaction Short
                                        Name
                                    </label>
                                    <input
                                        type="text"
                                        className="form-ins-input-s"
                                        name="tranShortName"
                                        value={accountEdit.tranShortName}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </Col>
                        </Row>
                        <Row>
                            <Col sm={4}>
                                <div className="form-group fill pb-2">
                                    <label className="lb-md-blue">Select Branch</label>
                                    <Select
                                        menuPortalTarget={document.body}
                                        menuPosition="fixed"
                                        styles={{
                                            ...styles,
                                            menuPortal: base => ({ ...base, zIndex: 9997 }),
                                        }}
                                        className="react-select-container"
                                        classNamePrefix="react-select"
                                        name="branchCode"
                                        id="branchCode"
                                        options={[
                                            { value: "", label: "Type to Search" },
                                            ...branches.map((option) => ({
                                                value: option,
                                                label: `${option.branchCode} - ${option.branchName}`,
                                            })),
                                        ]}
                                        onChange={(e) => {
                                            try {
                                                setAccountEdit((prevState) => ({
                                                    ...prevState,
                                                    branchCode: e.value.branchCode,
                                                }));
                                            } catch (error) {
                                                console.error("Error parsing selected option:", error);
                                            }
                                        }}
                                        placeholder="Select a branch"
                                        value={
                                            accountEdit.branchCode
                                                ? {
                                                    value: accountEdit.branchCode,
                                                    label: `${accountEdit.branchCode} - ${branches.find(
                                                        (type) =>
                                                            type.branchCode === accountEdit.branchCode
                                                    )?.branchName || ""
                                                        }`,
                                                }
                                                : null
                                        }
                                    />
                                </div>
                            </Col>
                            <Col sm={4}>
                                <div className="form-group fill pb-2">
                                    <label className="lb-md-blue">
                                        <small className="text-danger">* </small>Default Account
                                    </label>
                                    <Select
                                        menuPortalTarget={document.body}
                                        menuPosition="fixed"
                                        styles={{
                                            ...styles,
                                            menuPortal: base => ({ ...base, zIndex: 9998 }),
                                        }}
                                        className="react-select-container"
                                        classNamePrefix="react-select"
                                        name="accountCode"
                                        id="accountCode"
                                        options={[
                                            { value: "", label: "Type to Search" },
                                            ...allMainAccounts.map((option) => ({
                                                value: option,
                                                label: `${option.accountCode} - ${option.accountName}`,
                                            })),
                                        ]}
                                        onChange={(e) => {
                                            try {
                                                setAccountEdit((prevState) => ({
                                                    ...prevState,
                                                    accountCode: e.value.accountCode,
                                                }));
                                            } catch (error) {
                                                console.error("Error parsing selected option:", error);
                                            }
                                        }}
                                        placeholder="Select a branch"
                                        value={
                                            accountEdit.accountCode
                                                ? {
                                                    value: accountEdit.accountCode,
                                                    label: `${accountEdit.accountCode} - ${allMainAccounts.find(
                                                        (type) =>
                                                            type.accountCode === accountEdit.accountCode
                                                    )?.accountName || ""
                                                        }`,
                                                }
                                                : null
                                        }
                                    />
                                </div>
                            </Col>
                            <Col sm={4}>
                                <div className="form-group fill pb-2">
                                    <label className="lb-md-blue">
                                        <small className="text-danger">* </small>Corresponding Account
                                    </label>
                                    <Select
                                        menuPortalTarget={document.body}
                                        menuPosition="fixed"
                                        styles={{
                                            ...styles,
                                            menuPortal: base => ({ ...base, zIndex: 9999 }),
                                        }}
                                        className="react-select-container"
                                        classNamePrefix="react-select"
                                        name="otherAccountCode"
                                        id="otherAccountCode"
                                        options={[
                                            { value: "", label: "Type to Search" },
                                            ...allMainAccounts.map((option) => ({
                                                value: option,
                                                label: `${option.accountCode} - ${option.accountName}`,
                                            })),
                                        ]}
                                        onChange={(e) => {
                                            try {
                                                setAccountEdit((prevState) => ({
                                                    ...prevState,
                                                    otherAccountCode: e.value.accountCode,
                                                }));
                                            } catch (error) {
                                                console.error("Error parsing selected option:", error);
                                            }
                                        }}
                                        placeholder="Select a branch"
                                        value={
                                            accountEdit.otherAccountCode
                                                ? {
                                                    value: accountEdit.otherAccountCode,
                                                    label: `${accountEdit.otherAccountCode} - ${allMainAccounts.find(
                                                        (type) =>
                                                            type.accountCode ===
                                                            accountEdit.otherAccountCode
                                                    )?.accountName || ""
                                                        }`,
                                                }
                                                : null
                                        }
                                    />
                                </div>
                            </Col>
                        </Row>
                        <Row>
                            <Col md={8}>
                                <div className="fieldset mt-2">
                                    <div
                                        className="legend text-secondary"
                                        style={{ fontSize: "10px" }}
                                    >
                                        TYPE
                                    </div>
                                    <Row>
                                        <Col md={4}>
                                            <div className="form-group1 fill pb-2">
                                                <input
                                                    type="radio"
                                                    className="input1 mx-2"
                                                    id="RS"
                                                    value="R"
                                                    name="type"
                                                    onChange={handleInputChange}
                                                    checked={accountEdit.tranType === "R"}
                                                />
                                                <label>Receipts</label>
                                            </div>
                                        </Col>
                                        <Col md={4}>
                                            <div className="form-group1 fill pb-2">
                                                <input
                                                    type="radio"
                                                    className="input1 mx-2"
                                                    id="P"
                                                    value="P"
                                                    name="type"
                                                    onChange={handleInputChange}
                                                    checked={accountEdit.tranType === "P"}
                                                />
                                                <label>Payments</label>
                                            </div>
                                        </Col>
                                        <Col md={4}>
                                            <div className="form-group1 fill pb-2">
                                                <input
                                                    type="radio"
                                                    className="input1 mx-2"
                                                    id="S"
                                                    value="S"
                                                    name="type"
                                                    onChange={handleInputChange}
                                                    checked={accountEdit.tranType === "S"}
                                                />
                                                <label>Supplier Bills</label>
                                            </div>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col md={4}>
                                            <div className="form-group1 fill pb-2">
                                                <input
                                                    type="radio"
                                                    className="input1 mx-2"
                                                    id="T"
                                                    value="T"
                                                    name="type"
                                                    onChange={handleInputChange}
                                                    checked={accountEdit.tranType === "T"}
                                                />
                                                <label>Internal Transfer</label>
                                            </div>
                                        </Col>
                                        <Col md={4}>
                                            <div className="form-group1 fill pb-2">
                                                <input
                                                    type="radio"
                                                    className="input1 mx-2"
                                                    id="D"
                                                    value="D"
                                                    name="type"
                                                    onChange={handleInputChange}
                                                    checked={accountEdit.tranType === "D"}
                                                />
                                                <label>Debit Note</label>
                                            </div>
                                        </Col>
                                        <Col md={4}>
                                            <div className="form-group1 fill pb-2">
                                                <input
                                                    type="radio"
                                                    className="input1 mx-2"
                                                    id="C"
                                                    value="C"
                                                    name="type"
                                                    onChange={handleInputChange}
                                                    checked={accountEdit.tranType === "C"}
                                                />
                                                <label>Credit Note</label>
                                            </div>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col md={4}>
                                            <div className="form-group1 fill pb-2">
                                                <input
                                                    type="radio"
                                                    className="input1 mx-2"
                                                    id="O"
                                                    value="O"
                                                    name="type"
                                                    onChange={handleInputChange}
                                                    checked={accountEdit.tranType === "O"}
                                                />
                                                <label>Purchase Orders</label>
                                            </div>
                                        </Col>
                                        <Col md={4}>
                                            <div className="form-group1 fill pb-2">
                                                <input
                                                    type="radio"
                                                    className="input1 mx-2"
                                                    id="J"
                                                    value="J"
                                                    name="type"
                                                    onChange={handleInputChange}
                                                    checked={accountEdit.tranType === "J"}
                                                />
                                                <label>Journals</label>
                                            </div>
                                        </Col>
                                        <Col md={4}>
                                            <div className="form-group1 fill pb-2">
                                                <input
                                                    type="radio"
                                                    className="input1 mx-2"
                                                    id="BS"
                                                    value="B"
                                                    name="type"
                                                    onChange={handleInputChange}
                                                    checked={accountEdit.tranType === "B"}
                                                />
                                                <label>Bank Statement Upload</label>
                                            </div>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col md={4}>
                                            <div className="form-group1 fill pb-2">
                                                <input
                                                    type="radio"
                                                    className="input1 mx-2"
                                                    id="n/a"
                                                    value="n/a"
                                                    name="type"
                                                    onChange={handleInputChange}
                                                    checked={accountEdit.tranType === null}
                                                />
                                                <label>N/A</label>
                                            </div>
                                        </Col>
                                    </Row>
                                </div>
                            </Col>
                            <Col md={4}>
                                <Row>
                                    <Col>
                                        <Row>
                                            <Col md={6} className="mt-4">
                                                <div className="form-group fill pb-2 text-end">
                                                    <label>Frozen ?</label>
                                                    <input
                                                        type="checkbox"
                                                        className="input1 mx-2"
                                                        id="frozen"
                                                        name="frozen"
                                                        onChange={handleInputChange}
                                                        checked={accountEdit.frozen === "Y"}
                                                    />
                                                </div>
                                            </Col>
                                            <Col md={6} className="mt-4">
                                                <div className="form-group fill pb-2 text-end">
                                                    <label>Reversal Tran ?</label>
                                                    <input
                                                        type="checkbox"
                                                        className="input1 mx-2"
                                                        id="reversalTypeYn"
                                                        name="reversalTypeYn"
                                                        onChange={handleInputChange}
                                                        checked={accountEdit.reversalTypeYn === "Y"}
                                                    />
                                                </div>
                                            </Col>
                                        </Row>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col md={6} className="mt-4">
                                        <div className="form-group fill pb-2 text-end">
                                            <label>Autogenerate ?</label>
                                            <input
                                                type="checkbox"
                                                className="input1 mx-2"
                                                id="autoGenerate"
                                                name="autoGenerate"
                                                onChange={handleInputChange}
                                                checked={accountEdit.autoGenerate === "Y"}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={6} className="mt-4">
                                        <div className="form-group fill pb-2 text-end">
                                            <label>Restrict Acc ?</label>
                                            <input
                                                type="checkbox"
                                                className="input1 mx-2"
                                                id="restrictAccounts"
                                                name="restrictAccounts"
                                                onChange={handleInputChange}
                                                checked={accountEdit.restrictAccounts === "Y"}
                                            />
                                        </div>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col className="mt-4">
                                        <div className="form-group fill pb-2 text-end">
                                            <label>Bank reconciliation Type ?</label>
                                            <input
                                                type="checkbox"
                                                className="input1 mx-2"
                                                id="bankrecTypeYn"
                                                name="bankrecTypeYn"
                                                onChange={handleInputChange}
                                                checked={accountEdit.bankrecTypeYn === "Y"}
                                            />
                                        </div>
                                    </Col>
                                </Row>
                            </Col>
                        </Row>
                        <hr className="my-2" />
                        <Row>
                            <Col md={12}>
                                <Button
                                    type="submit"
                                    className="ins-btn-main-blue-lt"
                                    disabled={loading}
                                >
                                    {loading
                                        ? `${update ? "Updating..." : "Adding"}`
                                        : `${update ? "Update" : "Add"}`}
                                </Button>
                            </Col>
                        </Row>
                    </form>
                </Modal.Body>
            </Modal>

            {/* Attach privs*/}
            <Modal
                size="lg"
                show={isOpen}
                backdrop="static"
                onHide={() => {
                    setIsOpen(false);
                    setChequeEdit({});
                }}
            >
                <Modal.Header closeButton>
                    <Modal.Title as="h6">
                        {update ? "Update Priviledges" : "Add Priviledges"}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="pagelblue">
                    <form
                        onSubmit={(e) =>
                            update ? updateTransactionPrivs(e) : postTransactionPrivs(e)
                        }
                    >
                        <Row>
                            <Col md={4}>
                                <div className="form-group fill pb-2">
                                    <label className="lb-md-blue">Select User</label>
                                    <Select
                                        menuPortalTarget={document.body}
                                        menuPosition="fixed"
                                        styles={{
                                            ...styles,
                                            menuPortal: base => ({ ...base, zIndex: 9998 }),
                                        }}
                                        className="react-select-container"
                                        classNamePrefix="react-select"
                                        name="userName"
                                        id="userName"
                                        options={[
                                            { value: "", label: "Type to Search" },
                                            ...companyUsers.map((option) => ({
                                                value: option,
                                                label: `${option.username}`,
                                            })),
                                        ]}
                                        onChange={(e) => {
                                            try {
                                                setChequeEdit((prevState) => ({
                                                    ...prevState,
                                                    userName: e.value.username,
                                                }));
                                            } catch (error) {
                                                console.error("Error parsing selected option:", error);
                                            }
                                        }}
                                        placeholder="Select a User"
                                        value={
                                            chequeEdit.userName
                                                ? {
                                                    value: chequeEdit.userName,
                                                    label: `${chequeEdit.userName}`,
                                                }
                                                : null
                                        }
                                    />
                                </div>
                            </Col>
                            {!update ? (
                                <Col md={4}>
                                    <div className="form-group fill pb-2">
                                        <label className="lb-md-blue">Select Transaction Type</label>
                                        <Select
                                            menuPortalTarget={document.body}
                                            menuPosition="fixed"
                                            styles={{
                                                ...styles,
                                                menuPortal: base => ({ ...base, zIndex: 9999 }),
                                            }}
                                            className="react-select-container"
                                            classNamePrefix="react-select"
                                            name="tranCode"
                                            id="tranCode"
                                            options={[
                                                { value: "", label: "Type to Search" },
                                                ...compBanks.map((option) => ({
                                                    value: option,
                                                    label: `${option.tranCode} - ${option.tranName}`,
                                                })),
                                            ]}
                                            onChange={(e) => {
                                                try {
                                                    setChequeEdit((prevState) => ({
                                                        ...prevState,
                                                        tranCode: e.value.tranCode,
                                                    }));
                                                } catch (error) {
                                                    console.error(
                                                        "Error parsing selected option:",
                                                        error
                                                    );
                                                }
                                            }}
                                            placeholder="Select Transaction Type"
                                            value={
                                                chequeEdit.tranCode
                                                    ? {
                                                        value: chequeEdit.tranCode,
                                                        label: `${chequeEdit.tranCode} - ${compBanks.find(
                                                            (account) =>
                                                                account.tranCode === chequeEdit.tranCode
                                                        ).tranName
                                                            }`,
                                                    }
                                                    : null
                                            }
                                        />
                                    </div>
                                </Col>
                            ) : (
                                <></>
                            )}
                            <Col md={4}>
                                <div className="form-group pb-2 fill">
                                    <label className="lb-md" htmlFor="applicationDate">
                                        <small className="text-danger">* </small>From Date.
                                    </label>
                                    <DatePicker
                                        type="text"
                                        className="form-control form-control-sm"
                                        name="startDate"
                                        id="startDate"
                                        showIcon
                                        dateFormat="dd/MM/yyyy"
                                        maxDate={new Date()}
                                        selected={
                                            chequeEdit.startDate
                                                ? new Date(chequeEdit.startDate)
                                                : hpStartDate
                                        }
                                        onChange={(date) => {
                                            chequeEdit.startDate
                                                ? setChequeEdit((prevState) => ({
                                                    ...prevState,
                                                    startDate: date,
                                                }))
                                                : setHpStartDate(date);
                                            rectifyHpDate(date);
                                        }}
                                    />
                                </div>
                            </Col>
                            <Col md={4}>
                                <div className="form-group pb-2 fill">
                                    <label className="lb-md" htmlFor="applicationDate">
                                        <small className="text-danger">* </small>To Date.
                                    </label>
                                    <DatePicker
                                        type="text"
                                        className="form-control form-control-sm"
                                        name="endDate"
                                        id="endDate"
                                        showIcon
                                        dateFormat="dd/MM/yyyy"
                                        minDate={hpStartDate}
                                        selected={
                                            chequeEdit.endDate
                                                ? new Date(chequeEdit.endDate)
                                                : hpStartDate > hpEndDate
                                                    ? hpStartDate
                                                    : hpEndDate
                                        }
                                        onChange={(date) => {
                                            chequeEdit.endDate
                                                ? setChequeEdit((prevState) => ({
                                                    ...prevState,
                                                    endDate: date,
                                                }))
                                                : setHpEndDate(date);
                                        }}
                                    />
                                </div>
                            </Col>
                        </Row>
                        <Row>
                            <Col md={3}>
                                <div className="form-group pb-2 fill">
                                    <label className="lb-md" htmlFor="applicationDate">
                                        <small className="text-danger">* </small>Maximum Approval
                                        Limit.
                                    </label>
                                    <input
                                        type="number"
                                        className="form-ins-input-s"
                                        name="maxApprovlimit"
                                        value={chequeEdit.maxApprovlimit}
                                        onChange={handleInputChange2}
                                    />
                                </div>
                            </Col>
                            <Col md={3} className="mt-4">
                                <div className="form-group fill pb-2 text-end">
                                    <label>Allow Create ?</label>
                                    <input
                                        type="checkbox"
                                        className="input1 mx-2"
                                        id="allowCreate"
                                        name="allowCreate"
                                        onChange={handleInputChange2}
                                        checked={chequeEdit.allowCreate === "Y"}
                                    />
                                </div>
                            </Col>
                            <Col md={3} className="mt-4">
                                <div className="form-group fill pb-2 text-end">
                                    <label>Allow Modify ?</label>
                                    <input
                                        type="checkbox"
                                        className="input1 mx-2"
                                        id="allowModify"
                                        name="allowModify"
                                        onChange={handleInputChange2}
                                        checked={chequeEdit.allowModify === "Y"}
                                    />
                                </div>
                            </Col>
                            <Col md={3} className="mt-4">
                                <div className="form-group fill pb-2 text-end">
                                    <label>Allow Approve ?</label>
                                    <input
                                        type="checkbox"
                                        className="input1 mx-2"
                                        id="allowApprove"
                                        name="allowApprove"
                                        onChange={handleInputChange2}
                                        checked={chequeEdit.allowApprove === "Y"}
                                    />
                                </div>
                            </Col>
                        </Row>
                        <hr className="my-2" />
                        <Row>
                            <Col className="positionButtonEnd">
                                <Button
                                    type="submit"
                                    className="ins-btn-main-blue-lt"
                                    disabled={loading}
                                >
                                    {loading
                                        ? `${update
                                            ? "Updating Priviledges..."
                                            : "Adding Priviledges"
                                        }`
                                        : `${update ? "Update Priviledges" : "Add Priviledges"}`}
                                </Button>
                            </Col>
                        </Row>
                    </form>
                </Modal.Body>
            </Modal>
        </>
    );
};

export default CfsTransactionCodes;
