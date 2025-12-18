import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Button, Modal } from 'react-bootstrap';
import UserService from '../../services/user-service';
import useAuth from '../../hooks/useAuth';
import DataTable from 'react-data-table-component';
import moment from 'moment';
import Swal from 'sweetalert2';
import { estilos } from '../../components/Widgets/estilos';
import '../../views/custom.scss';
import '../../views/custom.css';

const Banks = () => {
    const [activeProfileTab, setActiveProfileTab] = useState('branches');

    const profileTabClass = 'nav-link text-reset';
    const profileTabActiveClass = 'nav-link text-reset active';
    const [loading, setLoading] = useState(false);
    const profilePanClass = 'tab-pane fade';
    const profilePanActiveClass = 'tab-pane fade show active';
    const { user } = useAuth();
    const cmpId = JSON.parse(localStorage.getItem('cmpId'));
    const [isOpen1, setIsOpen1] = useState(false);
    const [isOpen2, setIsOpen2] = useState(false);
    const [isOpen3, setIsOpen3] = useState(false);
    const [isOpen4, setIsOpen4] = useState(false);
    const [bankSelected, setBankSelected] = useState({});
    const [bankHeadersData, setBankHeadersData] = useState([]);
    const [bankBranchesData, setBankBranchesData] = useState([]);

    const [searchBankHeaderData, setSearchBankHeaderData] = useState('');
    const [filteredBankHeaders, setFilteredBankHeaders] = useState([]);
    const [searchBankBranchData, setSearchBankBranchData] = useState('');
    const [filteredBankBranches, setFilteredBankBranches] = useState([]);

    const [newBankHeader, setNewBankHeader] = useState([]);
    const [newBankBranch, setNewBankBranch] = useState([]);


    const bankHeaders = [
        {
            name: 'Bank Code',
            selector: (row) => row.bankHeaderCode,
            sortable: true,
            width: '7rem'
        },
        {
            name: 'Bank Name',
            selector: (row) => row.bankHeaderName,
            sortable: true,
            width: '9rem'
        },
        {
            name: 'Action',
            selector: (row) => (
                <div>
                    <Button
                        variant={'outline-primary'}
                        size="sm"
                        className={`text-capitalize text-small mx-1`}
                        style={{ fontSize: '10px', backgroundColor: '#2dce89', color: 'white' }}
                        onClick={() => {
                            editBankHeader(row.sysBankId);
                        }}
                    >
                        View / Edit
                    </Button>
                    <Button
                        variant={'outline-primary'}
                        size="sm"
                        className={`text-capitalize text-small mx-1`}
                        style={{ fontSize: '10px', backgroundColor: '#f34040', color: '#ffff' }}
                        onClick={(event) => { deleteBankHeader(event, row.sysBankId); }}
                    >
                        Delete
                    </Button>
                </div>
            )
        }
    ];

    const bankBranches = [
        {
            name: 'Branch Code',
            selector: (row) => row.bankCode,
            sortable: true,
            width: '10rem'
        },
        {
            name: 'Branch Name',
            selector: (row) => row.bankName,
            sortable: true,
            width: '10rem'
        },
        {
            name: 'Action',
            selector: (row) => (
                <div>
                    <Button
                        variant={'outline-primary'}
                        size="sm"
                        className={`text-capitalize text-small mx-1`}
                        style={{ fontSize: '10px', backgroundColor: '#2dce89', color: 'white' }}
                        onClick={() => {
                            editBankBranch(row.sysBranchId);
                        }}
                    >
                        View / Edit
                    </Button>
                    <Button
                        variant={'outline-primary'}
                        size="sm"
                        className={`text-capitalize text-small mx-1`}
                        style={{ fontSize: '10px', backgroundColor: '#f34040', color: '#ffff' }}
                        onClick={(event) => { deleteBankBranch(event, row.sysBranchId); }}
                    >
                        Delete
                    </Button>
                </div>
            )
        }
    ];

    const handleInputChange1 = (event) => {
        const { name, value } = event.target;
        setNewBankHeader({ ...newBankHeader, [name]: value });
    };

    const handleInputChange2 = (event) => {
        const { name, value } = event.target;
        setNewBankBranch({ ...newBankBranch, [name]: value });
    };

    const defaultSelectedRows = useCallback((row, index) => {
        return row[0] === index;
    }, []);

    const handleSelectedRowsChange = (state) => {
        const selectedBank = state.selectedRows[0] || {};
        setBankSelected(selectedBank);

        if (selectedBank.bankHeaderCode) {
            setLoading(true);
            UserService.getBankBranchesByHeader(selectedBank.bankHeaderCode, cmpId)
                .then((response) => {
                    setBankBranchesData(response.data);
                    setFilteredBankBranches(response.data);
                    setLoading(false);
                })
                .catch((error) => {
                    console.error("Error fetching branch details: ", error);
                    setBankBranchesData([]);
                    setFilteredBankBranches([]);
                    setLoading(false);
                });
        } else {
            setBankBranchesData([]);
            setFilteredBankBranches([]);
            setLoading(false);
        }
    };

    const fetchBankHeaders = (cmpId) => {
        UserService.getBankHeadersBySacco(cmpId)
            .then((response) => {
                setBankHeadersData(response.data);
                setFilteredBankHeaders(response.data);
            })
            .catch((e) => {
                console.log(e);
            });
    };

    useEffect(() => {
        fetchBankHeaders(cmpId);
    }, [cmpId]);


    useEffect(() => {
        const result = bankHeadersData.filter((item) => {
            if (!searchBankHeaderData.includes('\\')) {
                return (
                    (item.bankHeaderCode && item.bankHeaderCode.toString().toLowerCase().match(searchBankHeaderData.toLowerCase())) ||
                    (item.bankHeaderName && item.bankHeaderName.toString().toLowerCase().match(searchBankHeaderData.toLowerCase()))
                );
            } else {
                return '';
            }
        });
        setFilteredBankHeaders(result);
    }, [bankHeadersData, searchBankHeaderData]);

    useEffect(() => {
        const result = bankBranchesData.filter((item) => {
            if (!searchBankBranchData.includes('\\')) {
                return (
                    (item.bankCode && item.bankCode.toString().toLowerCase().match(searchBankBranchData.toLowerCase())) ||
                    (item.bankName && item.bankName.toString().toLowerCase().match(searchBankBranchData.toLowerCase())) ||
                    (item.bankShortName && item.bankShortName.toString().toLowerCase().match(searchBankBranchData.toLowerCase()))
                );
            } else {
                return '';
            }
        });
        setFilteredBankBranches(result);
    }, [bankBranchesData, searchBankBranchData]);

    const handleChange1 = (e) => {
        setSearchBankHeaderData(e.target.value);
    };

    const handleChange2 = (e) => {
        setSearchBankBranchData(e.target.value);
    };

    const createBankHeader = async (event) => {
        event.preventDefault();
        setLoading(true);

        const approvalConfirmation = await Swal.fire({
            title: "Proceed?",
            text: "Are you sure you want to add a new bank?",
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
            const response = await UserService.getBankHeadersBySacco(cmpId);
            const bankHeaders = response.data;

            const bankCodeExixts = bankHeaders.some((header) => header.bankHeaderCode === newBankHeader.bankHeaderCode);
            if (bankCodeExixts) {
                setLoading(false);
                await Swal.fire({
                    title: "Duplicate Bank Code",
                    text: "The Bank code you entered already exists in this SACCO",
                    icon: "error",
                    confirmButtonColor: "#917917",
                });
                return;
            }

            const data = {
                cmpId: cmpId,
                bankHeaderCode: newBankHeader.bankHeaderCode,
                bankHeaderName: newBankHeader.bankHeaderName,
                createdBy: user.username,
                createdDate: moment(new Date().toLocaleString() + '').format('YYYY-MM-DD'),
            };

            await UserService.postBankHeaders(data);
            setNewBankHeader([]);
            setIsOpen1(false);
            setLoading(false);
            customAlert("Bank added successfully", "success");
            fetchBankHeaders(cmpId);
        } catch (error) {
            console.error("Error creating new bank:", error);
            setLoading(false);
            customAlert("Bank could not be added", "error");
        }
    };

    const createBankBranch = async (event) => {
        event.preventDefault();
        setLoading(true);

        const approvalConfirmation = await Swal.fire({
            title: "Proceed?",
            text: "Are you sure you want to add a new bank?",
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
            const response = await UserService.getBankBranchesBySacco(cmpId);
            const bankBranches = response.data;

            const branchCodeExists = bankBranches.some((branch) => branch.bankCode === newBankBranch.bankCode);
            if (branchCodeExists) {
                setLoading(false);
                await Swal.fire({
                    title: "Duplicate Branch Code",
                    text: "The Branch code you entered already exists in this SACCO",
                    icon: "error",
                    confirmButtonColor: "#917917",
                });
                return;
            }

            const data = {
                cmpId: cmpId,
                bankCode: `${bankSelected.bankHeaderCode}-${newBankBranch.branchCode}`,
                bankName: `${bankSelected.bankHeaderName} ${newBankBranch.bankShortName}`,
                bankHeaderCode: bankSelected.bankHeaderCode,
                bankShortName: newBankBranch.bankShortName,
                branchCode: newBankBranch.branchCode,
                town: newBankBranch.town,
                createdBy: user.username,
                createdDate: moment(new Date().toLocaleString() + '').format('YYYY-MM-DD'),
                sysBankId: bankSelected.sysBankId,
            };

            await UserService.postBankBranches(data);
            setNewBankBranch([]);
            setIsOpen3(false);
            setLoading(false);
            customAlert("Branch added successfully", "success");
            handleSelectedRowsChange({ selectedRows: [bankSelected] });
        } catch (error) {
            console.error("Error creating new branch:", error);
            setLoading(false);
            customAlert("Branch could not be added", "error");
        }
    };

    const editBankHeader = async (sysBankId) => {
        try {
            const bankH = await UserService.getBankHeadersById(sysBankId);

            if (bankH && bankH.data) {
                setNewBankHeader(bankH.data);
                setIsOpen2(true);
            }

        } catch (error) {
            console.error('Error fetching Bank:', error);

            setNewBankHeader([]);
        }
    };

    const editBankBranch = async (sysBranchId) => {
        try {
            const bankB = await UserService.getBankBranchesById(sysBranchId);

            if (bankB && bankB.data) {
                setNewBankBranch(bankB.data);
                setIsOpen4(true);
            }

        } catch (error) {
            console.error('Error fetching Branch:', error);

            setNewBankBranch([]);
        }
    };

    const handleSaveChanges1 = async (e) => {
        setLoading(true);
        e.preventDefault();
        const approvalConfirmation = await Swal.fire({
            title: "Proceed?",
            text: 'Are you sure you want to Edit Bank?',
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

        newBankHeader.modifiedBy = user?.username || "SYSTEM";
        newBankHeader.modifiedDate = moment(new Date().toLocaleString() + '').format('YYYY-MM-DD');

        try {
            const data = {
                sysBankId: newBankHeader.sysBankId
            };

            await UserService.putBankHeaders(newBankHeader.sysBankId, newBankHeader);
            await UserService.updatebankBranchCode(data);
            customAlert('Bank Updated Successfully', 'success');
            setNewBankHeader([]);
            setIsOpen2(false);
            setLoading(false);
            fetchBankHeaders(cmpId);

        } catch (error) {
            console.error("Error saving Bank:", error);
            customAlert('Bank Not Updated ', 'warning');
            setLoading(false);
        }
    };

    const handleSaveChanges2 = async (e) => {
        setLoading(true);
        e.preventDefault();
        const approvalConfirmation = await Swal.fire({
            title: "Proceed?",
            text: 'Are you sure you want to Edit Branch?',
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
        newBankBranch.bankCode = `${bankSelected.bankHeaderCode}-${newBankBranch.branchCode}`;
        newBankBranch.bankName = `${bankSelected.bankHeaderName} ${newBankBranch.bankShortName}`;
        newBankBranch.modifiedBy = user?.username || "SYSTEM";
        newBankBranch.modifiedDate = moment(new Date().toLocaleString() + '').format('YYYY-MM-DD');

        try {
            await UserService.putBankBranches(newBankBranch.sysBranchId, newBankBranch);
            customAlert('Branch Updated Successfully', 'success');
            setNewBankBranch([]);
            handleSelectedRowsChange({ selectedRows: [bankSelected] });
            setIsOpen4(false);
            setLoading(false);

        } catch (error) {
            console.error("Error saving Branch:", error);
            customAlert('Branch Not Updated ', 'warning');
            setLoading(false);
        }
    };

    const deleteBankHeader = async (event, sysBankId) => {
        event.preventDefault();

        if (bankBranchesData && bankBranchesData.length > 0) {
            Swal.fire({
                title: "Error",
                text: "You cannot delete a bank with branches.",
                icon: "error",
                confirmButtonColor: "#917917",
            });
            return;
        }
        const approvalConfirmation = await Swal.fire({
            title: "Proceed?",
            text: 'Are you sure you want to Delete This Bank?',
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
        bankHeaderDeletion(sysBankId);
    };

    const bankHeaderDeletion = (sysBankId) => {
        UserService.delBankHeaders(sysBankId)
            .then((response) => {

                customAlert('Bank Deleted Successfully', 'success');
                fetchBankHeaders(cmpId)

            })
            .catch((e) => {
                customAlert('Bank Not Deleted ', 'error');

            });
    };

    const deleteBankBranch = async (event, sysBranchId) => {
        event.preventDefault();
        const approvalConfirmation = await Swal.fire({
            title: "Proceed?",
            text: 'Are you sure you want to Delete This Branch?',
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
        bankBranchDeletion(sysBranchId);

    };

    const bankBranchDeletion = (sysBranchId) => {
        UserService.delBankBranches(sysBranchId)
            .then((response) => {
                customAlert('Branch Deleted Successfully', 'success');
                handleSelectedRowsChange({ selectedRows: [bankSelected] });
            })
            .catch((e) => {
                customAlert('Branch Not Deleted ', 'error');
            });
    };

    const handleBankCodeBlur = () => {
        const otherBankHeaders = bankHeadersData.filter(
            (banks) => banks.sysBankId !== newBankHeader.sysBankId
        );

        const bankHeaderCodeExists = otherBankHeaders.some(
            (banks) => banks.bankHeaderCode.toLowerCase() === newBankHeader.bankHeaderCode.toLowerCase()
        );

        if (bankHeaderCodeExists) {
            Swal.fire({
                title: "Duplicate Bank Code",
                text: "The Bank Code you entered is already in use in this SACCO.",
                icon: "error",
                confirmButtonColor: "#917917",
            });
            setLoading(true);
        } else {
            setLoading(false);
        }
    };

    const handleBranchCodeBlur = () => {
        const otherBankBranches = bankBranchesData.filter(
            (branches) => branches.sysBranchId !== newBankBranch.sysBranchId
        );

        const branchCodeExists = otherBankBranches.some(
            (branches) => branches.branchCode.toLowerCase() === newBankBranch.branchCode.toLowerCase()
        );

        if (branchCodeExists) {
            Swal.fire({
                title: "Duplicate Branch Code",
                text: "The Branch Code you entered is already in use in this Bank.",
                icon: "error",
                confirmButtonColor: "#917917",
            }); setLoading(true);
        } else {
            setLoading(false);
        }
    };

    const customAlert = (v, w) => {
        Swal.fire({
            text: v,
            icon: w
        });
    };
    const targetHeight = 28;
    const styles = {
        control: (base) => ({
            ...base,
            minHeight: 'initial'
        }),
        valueContainer: (base) => ({
            ...base,
            height: `${targetHeight - 1 - 1}px`,
            padding: '0 8px'
        }),
        clearIndicator: (base) => ({
            ...base,
            padding: `${(targetHeight - 20 - 1 - 1) / 2}px`
        }),
        dropdownIndicator: (base) => ({
            ...base,
            padding: `${(targetHeight - 20 - 1 - 1) / 2}px`
        })
    };

    return (
        <>
            <Card className="user-profile user-card mb-2">
                <Card.Body>
                    <div className="fieldset-frame-g2">
                        <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                            Banks
                        </div>
                        <Row>
                            <Col>
                                <DataTable
                                    columns={bankHeaders}
                                    data={filteredBankHeaders}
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
                                    selectableRowsComponentProps={{ 'aria-label': 'Select row' }}
                                    customStyles={estilos}
                                    onSelectedRowsChange={handleSelectedRowsChange}
                                    selectableRowSelected={defaultSelectedRows}
                                    subHeader
                                    subHeaderComponent={
                                        <Row>
                                            <Col>
                                                <Button
                                                    type="submit"
                                                    className="ins-btn-main-blue-lt mt-1"
                                                    disabled={loading}
                                                    onClick={() => setIsOpen1(true)}
                                                >
                                                    Add New Bank
                                                </Button>
                                            </Col>
                                            <Col>
                                                <input
                                                    type="text"
                                                    className="form-control form-control-sm mt-1"
                                                    placeholder="Search..."
                                                    autoFocus
                                                    value={searchBankHeaderData}
                                                    onChange={handleChange1}
                                                />
                                            </Col>
                                        </Row>
                                    }
                                ></DataTable>
                            </Col>
                        </Row>
                    </div>

                    <Row>
                        <ul className="nav nav-tabs profile-tabs nav-fill mt-1" id="myTab" role="tablist">
                            <li className="nav-item">
                                <Link
                                    to="#"
                                    className={activeProfileTab === 'branches' ? profileTabActiveClass : profileTabClass}
                                    onClick={() => {
                                        setActiveProfileTab('branches');
                                    }}
                                    id="branches-tab"
                                >
                                    <i className="feather icon-archived mr-2 px-2" />
                                    Branches
                                </Link>
                            </li>
                            <></>
                        </ul>
                    </Row>
                </Card.Body>
            </Card>
            <Row>
                <div className="tab-content">
                    <div className={activeProfileTab === 'branches' ? profilePanActiveClass : profilePanClass} id="branches">
                        <div className="fieldset">
                            <div className="legend text-secondary pagelblue" style={{ fontSize: '10px' }}>
                                Branches
                            </div>
                            <Col>
                                <DataTable
                                    columns={bankBranches}
                                    data={filteredBankBranches}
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
                                    selectableRowsComponentProps={{ 'aria-label': 'Select row' }}
                                    selectableRowSelected={defaultSelectedRows}
                                    subHeader
                                    subHeaderComponent={
                                        <Row>
                                            <Col>
                                                <Button
                                                    type="submit"
                                                    className="ins-btn-main-blue-lt mt-1"
                                                    disabled={loading}
                                                    onClick={() => setIsOpen3(true)}
                                                >
                                                    {loading ? 'Loading Branches...' : 'Add Bank Branch'}
                                                </Button>
                                            </Col>
                                            <Col>
                                                <input
                                                    type="text"
                                                    className="form-control form-control-sm mt-1"
                                                    placeholder="Search..."
                                                    autoFocus
                                                    value={searchBankBranchData}
                                                    onChange={handleChange2}
                                                />
                                            </Col>
                                        </Row>
                                    }
                                    customStyles={estilos}
                                ></DataTable>
                            </Col>


                        </div>
                    </div>
                </div>
            </Row>
            {/* --------------new Bank modal------------------- */}
            <Modal
                size="md"
                show={isOpen1}
                onHide={() => {
                    setIsOpen1(false);
                    setNewBankHeader([]);
                }}
                backdrop="static"
            >
                <Modal.Header closeButton>
                    <Modal.Title as="h6">Enter New Bank</Modal.Title>
                </Modal.Header>
                <Modal.Body className="pagelblue">
                    <Row>
                        <Col sm={6}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Bank Code
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s"
                                    id="bankHeaderCode"
                                    name="bankHeaderCode"
                                    placeholder="Bank Code"
                                    onBlur={handleBankCodeBlur}
                                    onChange={handleInputChange1}
                                />
                            </div>
                        </Col>
                        <Col sm={6}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Bank Name</label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s"
                                    id="bankHeaderName"
                                    name="bankHeaderName"
                                    placeholder="bankName"
                                    onChange={handleInputChange1}
                                />
                            </div>
                        </Col>
                    </Row>

                </Modal.Body>
                <Modal.Footer>

                    <Button
                        type="submit"
                        className="ins-btn-main-blue-lt mt-1"
                        disabled={
                            !newBankHeader.bankHeaderCode?.trim() ||
                            !newBankHeader.bankHeaderName?.trim() ||
                            loading
                        }
                        onClick={(event) => {
                            if (newBankHeader.bankHeaderCode?.trim() && newBankHeader.bankHeaderName?.trim()) {
                                createBankHeader(event);
                            } else {
                                customAlert('A field is empty, please try filling it', 'error');
                            }
                        }}
                    >
                        {loading ? 'Adding New Bank...' : 'Add Bank'}
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* --------------Edit Bank modal------------------- */}
            <Modal
                size="md"
                show={isOpen2}
                onHide={() => {
                    setIsOpen2(false);
                    setNewBankHeader([]);
                }}
                backdrop="static"
            >
                <Modal.Header closeButton>
                    <Modal.Title as="h6">Edit Bank</Modal.Title>
                </Modal.Header>
                <Modal.Body className="pagelblue">
                    <Row>
                        <Col sm={6}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Bank Code
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s"
                                    id="bankHeaderCode"
                                    name="bankHeaderCode"
                                    placeholder="Bank Code"
                                    value={newBankHeader.bankHeaderCode}
                                    onChange={handleInputChange1}
                                    onBlur={handleBankCodeBlur}

                                />
                            </div>
                        </Col>
                        <Col sm={6}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Bank Name</label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s"
                                    id="bankHeaderName"
                                    name="bankHeaderName"
                                    placeholder="bankName"
                                    value={newBankHeader.bankHeaderName}
                                    onChange={handleInputChange1}
                                />
                            </div>
                        </Col>
                    </Row>

                </Modal.Body>
                <Modal.Footer>

                    <Button
                        type="submit"
                        className="ins-btn-main-blue-lt mt-1"
                        disabled={
                            !newBankHeader.bankHeaderCode?.trim() ||
                            !newBankHeader.bankHeaderName?.trim() ||
                            loading
                        }
                        onClick={handleSaveChanges1}
                    >
                        {loading ? 'Editting Bank...' : 'Edit Bank'}
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* --------------new Branch modal------------------- */}
            <Modal
                size="md"
                show={isOpen3}
                onHide={() => {
                    setIsOpen3(false);
                    setNewBankBranch([]);
                }}
                backdrop="static"
            >
                <Modal.Header closeButton>
                    <Modal.Title as="h6">Enter New Branch</Modal.Title>
                </Modal.Header>
                <Modal.Body className="pagelblue">
                    <Row>
                        <Row>
                            <Col sm={6}>
                                <div className="form-group fill pb-2">
                                    <label className="lb-md-blue">
                                        <small className="text-danger">* </small>Bank Code
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control form-ins-input-s readonly"
                                        id="bankHeaderCode"
                                        name="bankHeaderCode"
                                        placeholder="Bank Code"
                                        value={bankSelected?.bankHeaderCode || ""}
                                        onChange={handleInputChange2}
                                        readOnly
                                    />
                                </div>
                            </Col>
                            <Col sm={6}>
                                <div className="form-group fill pb-2">
                                    <label className="lb-md-blue">
                                        <small className="text-danger">* </small>Bank Name</label>
                                    <input
                                        type="text"
                                        className="form-control form-ins-input-s readonly"
                                        id="bankName"
                                        name="bankName"
                                        value={bankSelected?.bankHeaderName || ""}
                                        placeholder="Bank Name"
                                        onChange={handleInputChange2}
                                        readOnly
                                    />
                                </div>
                            </Col>
                        </Row>
                        <Row>
                            <Col sm={6}>
                                <div className="form-group fill pb-2">
                                    <label className="lb-md-blue">
                                        <small className="text-danger">* </small>Branch Code
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control form-ins-input-s"
                                        id="branchCode"
                                        name="branchCode"
                                        placeholder="Branch Code"
                                        onChange={handleInputChange2}
                                        onBlur={handleBranchCodeBlur}
                                    />
                                </div>
                            </Col>
                            <Col sm={6}>
                                <div className="form-group fill pb-2">
                                    <label className="lb-md-blue">
                                        <small className="text-danger">* </small>Branch Name (Town)</label>
                                    <input
                                        type="text"
                                        className="form-control form-ins-input-s"
                                        id="bankShortName"
                                        name="bankShortName"
                                        placeholder="Branch Name"
                                        onChange={handleInputChange2}
                                    />
                                </div>
                            </Col>
                        </Row>
                    </Row>


                </Modal.Body>
                <Modal.Footer>

                    <Button
                        type="submit"
                        className="ins-btn-main-blue-lt mt-1 text-end"
                        disabled={
                            !newBankBranch.branchCode?.trim() ||
                            !newBankBranch.bankShortName?.trim() ||
                            loading

                        }
                        onClick={(event) => {
                            if (newBankBranch.branchCode?.trim() && newBankBranch.bankShortName?.trim()) {
                                createBankBranch(event);
                            } else {
                                customAlert('A field is empty, please try filling it', 'error');
                            }
                        }}
                    >
                        {loading ? 'Adding New Branch...' : 'Add Branch'}
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* --------------Edit Branch modal------------------- */}
            <Modal
                size="md"
                show={isOpen4}
                onHide={() => {
                    setIsOpen4(false);
                    setNewBankBranch([]);
                }}
                backdrop="static"
            >
                <Modal.Header closeButton>
                    <Modal.Title as="h6">Edit Branch</Modal.Title>
                </Modal.Header>
                <Modal.Body className="pagelblue">
                    <Row>
                        <Row>
                            <Col sm={6}>
                                <div className="form-group fill pb-2">
                                    <label className="lb-md-blue">
                                        <small className="text-danger">* </small>Bank Code
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control form-ins-input-s readonly"
                                        id="bankCode"
                                        name="bankCode"
                                        placeholder="Bank Code"
                                        value={newBankBranch.bankCode}
                                        onChange={handleInputChange2}
                                        readOnly
                                    />
                                </div>
                            </Col>
                            <Col sm={6}>
                                <div className="form-group fill pb-2">
                                    <label className="lb-md-blue">
                                        <small className="text-danger">* </small>Bank Name</label>
                                    <input
                                        type="text"
                                        className="form-control form-ins-input-s readonly"
                                        id="bankName"
                                        name="bankName"
                                        placeholder="Bank Name"
                                        value={newBankBranch.bankName}
                                        onChange={handleInputChange2}
                                        readOnly
                                    />
                                </div>
                            </Col>
                        </Row>
                        <Row>
                            <Col sm={6}>
                                <div className="form-group fill pb-2">
                                    <label className="lb-md-blue">
                                        <small className="text-danger">* </small>Branch Code
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control form-ins-input-s"
                                        id="branchCode"
                                        name="branchCode"
                                        placeholder="Branch Code"
                                        value={newBankBranch.branchCode}
                                        onChange={handleInputChange2}
                                        onBlur={handleBranchCodeBlur}

                                    />
                                </div>
                            </Col>
                            <Col sm={6}>
                                <div className="form-group fill pb-2">
                                    <label className="lb-md-blue">
                                        <small className="text-danger">* </small>Branch Name</label>
                                    <input
                                        type="text"
                                        className="form-control form-ins-input-s"
                                        id="bankShortName"
                                        name="bankShortName"
                                        placeholder="Branch Name"
                                        value={newBankBranch.bankShortName}
                                        onChange={handleInputChange2}
                                    />
                                </div>
                            </Col>
                        </Row>
                    </Row>
                </Modal.Body>
                <Modal.Footer>

                    <Button
                        type="submit"
                        className="ins-btn-main-blue-lt mt-1"
                        disabled={
                            !newBankBranch.branchCode?.trim() ||
                            !newBankBranch.bankShortName?.trim() ||
                            loading
                        }
                        onClick={handleSaveChanges2}
                    >
                        {loading ? 'Editting Branch...' : 'Edit Branch'}
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default Banks;
