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

const ChartOfAccounts = () => {
    const [activeProfileTab, setActiveProfileTab] = useState('gensub-accounts');

    const profileTabClass = 'nav-link text-reset';
    const profileTabActiveClass = 'nav-link text-reset active';
    const [loading, setLoading] = useState(false);
    const profilePanClass = 'tab-pane fade';
    const profilePanActiveClass = 'tab-pane fade show active';
    const { user } = useAuth();
    const cmpId = JSON.parse(localStorage.getItem('cmpId'));
    const [isDiv, setIsDiv] = useState(true);
    const [isDiv1, setIsDiv1] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [isOpen1, setIsOpen1] = useState(false);
    const [isOpen2, setIsOpen2] = useState(false);
    const [isOpen3, setIsOpen3] = useState(false);
    const [mainAccounts, setMainAccounts] = useState([]);
    const [allMainAccounts, setAllMainAccounts] = useState([]);
    const [filteredMainAccounts, setFilteredMainAccounts] = useState([]);
    const [searchMainAccounts, setSearchMainAccounts] = useState([]);
    const [newGlAccount, setNewGlAccount] = useState([]);
    const [mainSubAccounts, setMainSubAccounts] = useState([]);
    const [filteredMainSubAccounts, setFilteredMainSubAccounts] = useState([]);
    const [searchMainSubAccounts, setSearchMainSubAccounts] = useState([]);
    const [newMainSubAccount, setNewMainSubAccount] = useState([]);
    const [accountYears, setAccountYears] = useState([]);
    const [filteredAccountYears, setFilteredAccountYears] = useState([]);
    const [searchAccountYears, setSearchAccountYears] = useState([]);
    const [accBudgets, setAccBudgets] = useState([]);
    const [filteredAccBudgets, setFilteredAccBudgets] = useState([]);
    const [searchAccBudgets, setSearchAccBudgets] = useState([]);
    const [deptAccBudgets, setDeptAccBudgets] = useState([]);
    const [filteredDeptAccBudgets, setFilteredDeptAccBudgets] = useState([]);
    const [searchDeptAccBudgets, setSearchDeptAccBudgets] = useState([]);
    const [branchAccBudgets, setBranchAccBudgets] = useState([]);
    const [filteredBranchAccBudgets, setFilteredBranchAccBudgets] = useState([]);
    const [searchBranchAccBudgets, setSearchBranchAccBudgets] = useState([]);

    const [mainAccSelected, setMainAccSelected] = useState({});
    const [accYearSelected, setAccYearSelected] = useState({});
    const [accBudgetSelected, setAccBudgetSelected] = useState({});
    const [branchBudgetSelected, setBranchBudgetSelected] = useState({});

    const glMainAccounts = [
        {
            name: 'Account Code',
            selector: (row) => row.accountCode,
            sortable: true,
            width: '7rem'
        },
        {
            name: 'Account Name',
            selector: (row) => row.accountName,
            sortable: true,
            width: '9rem'
        },
        {
            name: 'Short Name',
            selector: (row) => row.accountShortName,
            sortable: true,
            width: '9rem'
        },
        {
            name: 'Category',
            selector: (row) => row.accountCategory,
            sortable: true,
            width: '7rem'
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
                            editMainAccount(row.macId);
                        }}
                        disabled={loading}
                    >
                        View / Edit
                    </Button>
                </div>
            )
        }
    ];

    const mainSubAccountsCol = [
        {
            name: 'Sub Account Code',
            selector: (row) => row.subaccount_CODE,
            sortable: true,
            width: '10rem'
        },
        {
            name: 'Sub Account Name',
            selector: (row) => row.subaccount_NAME,
            sortable: true,
            width: '10rem'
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
                            editSubAccount(row.msa_ID);
                        }}
                        disabled={loading}
                    >
                        View / Edit
                    </Button>
                </div>
            )
        }
    ];

    const accountYearsCol = [
        {
            name: 'Calendar Year',
            selector: (row) => row.calendarYear,
            sortable: true,
            width: '7rem'
        },
        {
            name: 'Account Year',
            selector: (row) => row.accountYear,
            sortable: true,
            width: '7rem'
        }
    ];

    const accountBudgetsCol = [
        {
            name: 'Month',
            selector: (row) => row.calendarMonth,
            sortable: true,
            width: '6rem'
        },
        {
            name: 'Account Code',
            selector: (row) => row.accountCode,
            sortable: true,
            width: '9rem'
        },
        {
            name: 'Monthly Budget',
            selector: (row) => row.amount,
            sortable: true,
            width: '7rem',
            cell: (row) => (
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', paddingRight: '10px' }}>
                    <span>KES</span>
                    <span>{row.amount ? row.amount.toLocaleString() : ''}</span>
                </div>
            ),
        }
    ];

    const branchBudgetsCol = [
        {
            name: 'Branch Code',
            selector: (row) => row.branchCode,
            sortable: true,
            width: '10rem'
        },
        {
            name: 'Budget Amount',
            selector: (row) => row.amount,
            sortable: true,
            width: '10rem',
            cell: (row) => (
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', paddingRight: '10px' }}>
                    <span>KES</span>
                    <span>{row.amount ? row.amount.toLocaleString() : ''}</span>
                </div>
            ),
        }
    ];

    const departmentBudgetsCol = [
        {
            name: 'Department Code',
            selector: (row) => row.departmentCode,
            sortable: true,
            width: '10rem'
        },
        {
            name: 'Budget Amount',
            selector: (row) => row.amount,
            sortable: true,
            width: '10rem',
            cell: (row) => (
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', paddingRight: '10px' }}>
                    <span>KES</span>
                    <span>{row.amount ? row.amount.toLocaleString() : ''}</span>
                </div>
            ),
        }
    ];

    const fetchMainAccountsByCmpId = async (cmpId) => {
        setLoading(true);
        await UserService.getCfsMainAccounts(cmpId)
            .then((response) => {
                setMainAccounts(response.data);
                setFilteredMainAccounts(response.data);
                setLoading(false);
            })
            .catch((e) => {
                console.log("error", e);
                setLoading(false);
            });
    };

    const fetchAllMainAccountsByCmpId = async (cmpId) => {
        setLoading(true);
        await UserService.getAllCfsMainAccounts(cmpId)
            .then((response) => {
                setAllMainAccounts(response.data);
                setLoading(false);
            })
            .catch((e) => {
                console.log("error", e);
                setLoading(false);
            });
    };

    const fetchFrozenMainAccountsByCmpId = async (cmpId) => {
        setLoading(true);
        await UserService.getFrozenCfsMainAccounts(cmpId)
            .then((response) => {
                setMainAccounts(response.data);
                setFilteredMainAccounts(response.data);
                setLoading(false);
            })
            .catch((e) => {
                console.log("error", e);
                setLoading(false);
            });
    };

    const fetchAccountYearsByCmpId = async (cmpId) => {
        setLoading(true);
        await UserService.getCfsAccountYearsByCmpid(cmpId)
            .then((response) => {
                setAccountYears(response.data);
                setFilteredAccountYears(response.data);
                setLoading(false);
            })
            .catch((e) => {
                console.log("error", e);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchMainAccountsByCmpId(cmpId);
        fetchAccountYearsByCmpId(cmpId);
        fetchAllMainAccountsByCmpId(cmpId);
    }, [cmpId]);

    const handleChange1 = (e) => {
        setSearchMainAccounts(e.target.value);
    };

    const handleChange2 = (e) => {
        setSearchMainSubAccounts(e.target.value);
    };

    const handleChange3 = (e) => {
        setSearchAccountYears(e.target.value);
    };

    const handleChange4 = (e) => {
        setSearchAccBudgets(e.target.value);
    };

    const handleChange5 = (e) => {
        setSearchBranchAccBudgets(e.target.value);
    };

    const handleChange6 = (e) => {
        setSearchDeptAccBudgets(e.target.value);
    };

    useEffect(() => {
        if (typeof searchMainAccounts !== 'string') return;

        const result = mainAccounts.filter((item) => {
            if (!searchMainAccounts.includes('\\')) {
                const searchText = searchMainAccounts.toLowerCase();
                return (
                    (item.accountCode && item.accountCode.toString().toLowerCase().includes(searchText)) ||
                    (item.accountName && item.accountName.toString().toLowerCase().includes(searchText)) ||
                    (item.accountShortName && item.accountShortName.toString().toLowerCase().includes(searchText)) ||
                    (item.accountCategory && item.accountCategory.toString().toLowerCase().includes(searchText))
                );
            } else {
                return false;
            }
        });

        setFilteredMainAccounts(result);
    }, [mainAccounts, searchMainAccounts]);

    useEffect(() => {
        if (typeof searchMainSubAccounts !== 'string') return;

        const result = mainSubAccounts.filter((item) => {
            if (!searchMainSubAccounts.includes('\\')) {
                const searchText = searchMainSubAccounts.toLowerCase();
                return (
                    (item.subaccount_CODE && item.subaccount_CODE.toString().toLowerCase().includes(searchText)) ||
                    (item.subaccount_NAME && item.subaccount_NAME.toString().toLowerCase().includes(searchText))
                );
            } else {
                return false;
            }
        });

        setFilteredMainSubAccounts(result);
    }, [mainSubAccounts, searchMainSubAccounts]);

    useEffect(() => {
        if (typeof searchAccountYears !== 'string') return;

        const result = accountYears.filter((item) => {
            if (!searchAccountYears.includes('\\')) {
                const searchText = searchAccountYears.toLowerCase();
                return (
                    (item.accountYear && item.accountYear.toString().toLowerCase().includes(searchText)) ||
                    (item.calendarYear && item.calendarYear.toString().toLowerCase().includes(searchText))
                );
            } else {
                return false;
            }
        });

        setFilteredAccountYears(result);
    }, [accountYears, searchAccountYears]);

    useEffect(() => {
        if (typeof searchMainAccounts !== 'string') return;

        const result = mainAccounts.filter((item) => {
            if (!searchMainAccounts.includes('\\')) {
                const searchText = searchMainAccounts.toLowerCase();
                return (
                    (item.accountCode && item.accountCode.toString().toLowerCase().includes(searchText)) ||
                    (item.accountName && item.accountName.toString().toLowerCase().includes(searchText)) ||
                    (item.accountShortName && item.accountShortName.toString().toLowerCase().includes(searchText)) ||
                    (item.accountCategory && item.accountCategory.toString().toLowerCase().includes(searchText))
                );
            } else {
                return false;
            }
        });

        setFilteredMainAccounts(result);
    }, [mainAccounts, searchMainAccounts]);

    useEffect(() => {
        if (typeof searchAccBudgets !== 'string') return;

        const result = accBudgets.filter((item) => {
            if (!searchAccBudgets.includes('\\')) {
                const searchText = searchAccBudgets.toLowerCase();
                return (
                    (item.calenderMonth && item.calenderMonth.toString().toLowerCase().includes(searchText)) ||
                    (item.amount && item.amount.toString().toLowerCase().includes(searchText))
                );
            } else {
                return false;
            }
        });

        setFilteredAccBudgets(result);
    }, [accBudgets, searchAccBudgets]);

    useEffect(() => {
        if (typeof searchBranchAccBudgets !== 'string') return;

        const result = branchAccBudgets.filter((item) => {
            if (!searchBranchAccBudgets.includes('\\')) {
                const searchText = searchBranchAccBudgets.toLowerCase();
                return (
                    (item.branchCode && item.branchCode.toString().toLowerCase().includes(searchText)) ||
                    (item.amount && item.amount.toString().toLowerCase().includes(searchText))
                );
            } else {
                return false;
            }
        });

        setFilteredBranchAccBudgets(result);
    }, [branchAccBudgets, searchBranchAccBudgets]);

    useEffect(() => {
        if (typeof searchDeptAccBudgets !== 'string') return;

        const result = deptAccBudgets.filter((item) => {
            if (!searchDeptAccBudgets.includes('\\')) {
                const searchText = searchDeptAccBudgets.toLowerCase();
                return (
                    (item.departmentCode && item.departmentCode.toString().toLowerCase().includes(searchText)) ||
                    (item.amount && item.amount.toString().toLowerCase().includes(searchText))
                );
            } else {
                return false;
            }
        });

        setFilteredDeptAccBudgets(result);
    }, [deptAccBudgets, searchDeptAccBudgets]);

    const defaultSelectedRows = useCallback((row, index) => {
        return row[0] === index;
    }, []);

    const handleSelectedRowsChange = (state) => {
        const selectedMainAcc = state.selectedRows[0] || {};
        setMainAccSelected(selectedMainAcc);
        // setSelectedRows(state.selectedRows);

        if (selectedMainAcc.accountCode) {
            setLoading(true);
            UserService.getCfsMainSubAccountsbyAccountCode(selectedMainAcc.accountCode, cmpId)
                .then((response) => {
                    console.log(response.data);
                    const subAccounts = response.data;
                    setFilteredMainSubAccounts(subAccounts);
                    setMainSubAccounts(subAccounts);
                    setLoading(false);
                })
                .catch(() => {
                    setMainSubAccounts([]);
                    setFilteredMainSubAccounts([]);
                    setLoading(false);
                });
        } else {
            setMainSubAccounts([]);
            setFilteredMainSubAccounts([]);
            setLoading(false);
        }
    };

    const handleSelectedYearRowsChange = (state) => {
        const selectedYear = state.selectedRows[0] || {};
        setAccYearSelected(selectedYear);
        // setSelectedRows(state.selectedRows);

        if (selectedYear.ayrId) {
            setLoading(true);
            UserService.getCfsAccountBudgetsByCmpidandYear(cmpId, selectedYear.calendarYear)
                .then((response) => {
                    const accBudgets = response.data;
                    setAccBudgets(accBudgets);
                    setFilteredAccBudgets(accBudgets);
                    setLoading(false);
                })
                .catch(() => {
                    setAccBudgets([]);
                    setFilteredAccBudgets([]);
                    setLoading(false);
                });
        } else {
            setAccBudgets([]);
            setFilteredAccBudgets([]);
            setLoading(false);
        }
    };

    const handleSelectedAccRowsChange = (state) => {
        const selectedAcc = state.selectedRows[0] || {};
        setAccBudgetSelected(selectedAcc);

        if (selectedAcc.acbId) {
            setLoading(true);
            UserService.getCfsBranchBudgetsByCmpidandYear(cmpId, selectedAcc.calendarYear, selectedAcc.calendarMonth)
                .then((response) => {
                    const branchBudgets = response.data;
                    setBranchAccBudgets(branchBudgets);
                    setFilteredBranchAccBudgets(branchBudgets);
                    setLoading(false);
                })
                .catch(() => {
                    setBranchAccBudgets([]);
                    setFilteredBranchAccBudgets([]);
                    setLoading(false);
                });
        } else {
            setBranchAccBudgets([]);
            setFilteredBranchAccBudgets([]);
            setLoading(false);
        }
    };

    const handleSelectedBranchRowsChange = (state) => {
        const selectedBranch = state.selectedRows[0] || {};
        setBranchBudgetSelected(selectedBranch);

        if (selectedBranch.abrnId) {
            setLoading(true);
            UserService.getCfsDeptBudgetsByCmpidYearandBranch(cmpId, selectedBranch.calendarYear, selectedBranch.calendarMonth, selectedBranch.branchCode)
                .then((response) => {
                    const deptBudgets = response.data;
                    setDeptAccBudgets(deptBudgets);
                    setFilteredDeptAccBudgets(deptBudgets);
                    setLoading(false);
                    console.log("brn res", response);
                })
                .catch(() => {
                    setDeptAccBudgets([]);
                    setFilteredDeptAccBudgets([]);
                    setLoading(false);
                });
        } else {
            setDeptAccBudgets([]);
            setFilteredDeptAccBudgets([]);
            setLoading(false);
        }
    };

    const handleInputChange1 = (event) => {
        const { name, value, type, checked } = event.target;

        if (type === 'checkbox') {
            setNewGlAccount(prev => ({
                ...prev,
                [name]: checked ? 'Y' : 'N'
            }));
            return;
        }

        if (name === 'accountCategory') {
            const CODE_MAP = {
                INCOME: "I",
                EXPENSE: "E",
                ASSET: "A",
                LIABILITY: "L",
                EQUITY: "Q",
                RESERVE: "R",
                "n/a": null
            };
            setNewGlAccount(prev => ({
                ...prev,
                accountCategory: value === 'n/a' ? null : value,
                accountType: CODE_MAP[value] ?? null
            }));
            return;
        }

        if (name === 'mainControlMc') {
            setNewGlAccount(prev => ({
                ...prev,
                mainControlMc: value || null
            }));
            return;
        }

        setNewGlAccount(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleInputChange2 = (event) => {
        const { name, value } = event.target;
        setNewMainSubAccount({ ...newMainSubAccount, [name]: value });
    };

    const createNewGlAccount = async (event) => {
        event.preventDefault();
        setLoading(true);

        const approvalConfirmation = await Swal.fire({
            title: "Proceed?",
            text: 'Are you sure you want to Create New GL Account? ',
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
        createNewMainAccount();
    };

    const createNewMainAccount = () => {
        var data = {
            accountCode: newGlAccount.accountCode,
            cmpId: cmpId,
            accountName: newGlAccount.accountName,
            accountShortName: newGlAccount.accountShortName,
            oldGlCode: newGlAccount.oldGlCode,
            accountCategory: newGlAccount.accountCategory,
            accountType: newGlAccount.accountType,
            createdBy: user?.username,
            createdDate: moment(new Date().toLocaleString() + '').format('YYYY-MM-DD'),
            applyTax: newGlAccount.applyTax,
            frozen: newGlAccount.frozen,
            openEntryFlag: newGlAccount.openEntryFlag,
            clearingYn: newGlAccount.clearingYn,
            cashBankYn: newGlAccount.cashBankYn,
            externalAcccountYn: newGlAccount.externalAcccountYn,
            receiptingYn: newGlAccount.receiptingYn,
            newYn: newGlAccount.newYn,
        };

        UserService.postCfsMainAccounts(data)
            .then((response) => {
                if (isDiv === true) {
                    fetchMainAccountsByCmpId(cmpId);
                }
                else {
                    fetchFrozenMainAccountsByCmpId(cmpId);
                }
                customAlert(`GL Account Created Successfully`, 'success');
                setLoading(false);
                setIsOpen(false);

            })
            .catch((e) => {
                setLoading(false);
            });
    }

    const createNewMainSubAccount = async (event) => {
        event.preventDefault();
        setLoading(true);

        const approvalConfirmation = await Swal.fire({
            title: "Proceed?",
            text: 'Are you sure you want to Create New Sub Account? ',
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
        createNewSubAccount();
    };

    const createNewSubAccount = () => {
        var data = {
            subaccountCode: newMainSubAccount.subaccountCode,
            cmpId: cmpId,
            subaccountName: newMainSubAccount.subaccountName,
            createdBy: user?.username,
            createdDate: moment(new Date().toLocaleString() + '').format('YYYY-MM-DD'),
            accountCode: mainAccSelected.accountCode,
        };
        console.log(data);

        UserService.postCfsMainSubAccounts(data)
            .then((response) => {
                if (isDiv === true) {
                    fetchMainAccountsByCmpId(cmpId);
                }
                else {
                    fetchFrozenMainAccountsByCmpId(cmpId);
                }
                handleSelectedRowsChange({ selectedRows: [mainAccSelected] });
                customAlert(`Sub Account Created Successfully`, 'success');
                setLoading(false);
                setIsOpen(false);

            })
            .catch((e) => {
                setLoading(false);
            });
    }

    const editMainAccount = async (macId) => {
        try {
            const mainAccount = await UserService.getCfsMainAccountsById(macId);

            if (mainAccount && mainAccount.data) {
                setNewGlAccount(mainAccount.data);
                setIsOpen1(true);
            }
        } catch (error) {
            console.error('Error fetching Main Account:', error);

            setNewGlAccount([]);
        }
    };

    const editSelectedAccount = async (event) => {
        event.preventDefault();
        setLoading(true);
        const approvalConfirmation = await Swal.fire({
            title: "Proceed?",
            text: 'Are you sure you want to Edit GL  Account?',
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

        newGlAccount.modifiedBy = user?.username || "SYSTEM";
        newGlAccount.modifiedDate = moment(new Date().toLocaleString() + '').format('YYYY-MM-DD');

        try {
            await UserService.putCfsMainAccounts(newGlAccount.macId, newGlAccount);
            if (isDiv === true) {
                fetchMainAccountsByCmpId(cmpId);
            }
            else {
                fetchFrozenMainAccountsByCmpId(cmpId);
            }
            customAlert('GL Account Updated Successfully', 'success');
            setLoading(false);
            setIsOpen1(false);

        } catch (error) {
            console.error("Error Updating GL Account:", error);
            customAlert('GL Account Not Updated ', 'warning');
            setLoading(false);
        }
    }

    const editSubAccount = async (msaId) => {
        try {
            const mainSubAccount = await UserService.getCfsMainSubAccountsById(msaId);

            if (mainSubAccount && mainSubAccount.data) {
                setNewMainSubAccount(mainSubAccount.data);
                setIsOpen3(true);
            }
        } catch (error) {
            console.error('Error fetching Main Sub Account:', error);
            setNewMainSubAccount([]);
        }
    };

    const editSelectedMainSubAccount = async (event) => {
        event.preventDefault();
        setLoading(true);
        const approvalConfirmation = await Swal.fire({
            title: "Proceed?",
            text: 'Are you sure you want to Edit Sub  Account?',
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

        newMainSubAccount.modifiedBy = user?.username || "SYSTEM";
        newMainSubAccount.modifiedDate = moment(new Date().toLocaleString() + '').format('YYYY-MM-DD');

        try {
            await UserService.putCfsMainSubAccounts(newMainSubAccount.msaId, newMainSubAccount);
            if (isDiv === true) {
                fetchMainAccountsByCmpId(cmpId);
            }
            else {
                fetchFrozenMainAccountsByCmpId(cmpId);
            }
            customAlert('Sub Account Updated Successfully', 'success');
            setLoading(false);
            setIsOpen1(false);

        } catch (error) {
            console.error("Error Updating Sub Account:", error);
            customAlert('Sub Account Not Updated ', 'warning');
            setLoading(false);
        }
    }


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

    const handleAccountCodeBlur = () => {
        console.log(allMainAccounts);

        const otherAccounts = allMainAccounts.filter(
            (account) => account.macId !== newGlAccount.macId
        );

        const accountCodeExists = otherAccounts.some(
            (account) => account.accountCode === newGlAccount.accountCode
        );

        if (accountCodeExists) {
            Swal.fire({
                title: "Duplicate Account Code",
                text: "The account code you entered exists.",
                icon: "error",
                confirmButtonColor: "#917917",
            });
            setLoading(true);
        } else {
            setLoading(false);
        }
    };

    const handleSubaccountCodeBlur = () => {

        const otherAccounts = mainSubAccounts.filter(
            (account) => account.msaId !== newMainSubAccount.msaId
        );

        const accountCodeExists = otherAccounts.some(
            (account) => account.accountCode === newGlAccount.accountCode
        );

        if (accountCodeExists) {
            Swal.fire({
                title: "Duplicate Sub Account Code",
                text: "The account code you entered exists.",
                icon: "error",
                confirmButtonColor: "#917917",
            });
            setLoading(true);
        } else {
            setLoading(false);
        }
    };


    return (
        <>
            <Card className="user-profile user-card mb-2">
                <Card.Body>
                    <div className="fieldset-frame-g2">
                        <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                            GL Accounts
                        </div>
                        <Row>
                            <Col
                                className={`legend text-secondary mt-3 p-2 mx-3 ${isDiv ? 'ins-capsule-g1' : 'ins-capsule-g2'}`}
                                style={{ cursor: 'pointer' }}
                                onClick={() => {
                                    setMainAccounts([]);
                                    setFilteredMainAccounts([]);
                                    fetchMainAccountsByCmpId(cmpId);
                                    setIsDiv(true);
                                    setIsDiv1(false);
                                }}
                            >
                                Active
                            </Col>
                            <Col
                                className={`legend text-secondary mt-3 p-2 mx-3 ${isDiv1 ? 'ins-capsule-g1' : 'ins-capsule-g2'}`}
                                style={{ cursor: 'pointer' }}
                                onClick={() => {
                                    setMainAccounts([]);
                                    setFilteredMainAccounts([]);
                                    fetchFrozenMainAccountsByCmpId(cmpId);
                                    setIsDiv1(true);
                                    setIsDiv(false);
                                }}
                            >
                                Frozen
                            </Col>
                        </Row>

                        <div hidden={isDiv}>
                            <Row>
                                <Col md={6}>
                                    <DataTable
                                        columns={glMainAccounts}
                                        data={filteredMainAccounts}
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
                                                <Col className="text">
                                                    <Button
                                                        className="ins-btn-main-blue-lt"
                                                        disabled={loading}
                                                        onClick={() => setIsOpen(true)}>
                                                        {loading ? 'Adding Gl Account...' : 'New GL Account'}
                                                    </Button>
                                                </Col>
                                                <Col>
                                                    <input
                                                        type="text"
                                                        className={`form-control form-control-sm mx-6`}
                                                        style={{ height: '5px', width: '100%' }}
                                                        placeholder="Search..."
                                                        autoFocus
                                                        value={searchMainAccounts}
                                                        onChange={handleChange1}
                                                    />
                                                </Col>
                                            </Row>
                                        }
                                    ></DataTable>
                                </Col>
                                <Col md={6}>
                                    <Row>
                                        <Col md={12}>
                                            <div className="fieldset">
                                                <div className="legend text-secondary pagelblue" style={{ fontSize: '10px' }}>
                                                    Account Types
                                                </div>
                                                <Row>
                                                    <Col md={3}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                INCOME
                                                            </label>
                                                            <input
                                                                type="radio"
                                                                className="input1 mx-2"
                                                                id="INCOME"
                                                                value="INCOME"
                                                                name="accountCategory"
                                                                onChange={handleInputChange1}
                                                                checked={mainAccSelected.accountCategory === 'INCOME'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={3}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                EXPENSE
                                                            </label>
                                                            <input
                                                                type="radio"
                                                                className="input1 mx-2"
                                                                id="EXPENSE"
                                                                value="EXPENSE"
                                                                onChange={handleInputChange1}
                                                                name="accountCategory"
                                                                checked={mainAccSelected.accountCategory === 'EXPENSE'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={3}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                ASSET
                                                            </label>
                                                            <input
                                                                type="radio"
                                                                className="input1 mx-2"
                                                                id="ASSET"
                                                                value="ASSET"
                                                                onChange={handleInputChange1}
                                                                name="accountCategory"
                                                                checked={mainAccSelected.accountCategory === 'ASSET'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={3}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                LIABILITY
                                                            </label>
                                                            <input
                                                                type="radio"
                                                                className="input1 mx-2"
                                                                id="LIABILITY"
                                                                value="LIABILITY"
                                                                onChange={handleInputChange1}
                                                                name="accountCategory"
                                                                checked={mainAccSelected.accountCategory === 'LIABILITY'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={3}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                EQUITY
                                                            </label>
                                                            <input
                                                                type="radio"
                                                                className="input1 mx-2"
                                                                id="EQUITY"
                                                                value="EQUITY"
                                                                onChange={handleInputChange1}
                                                                name="accountCategory"
                                                                checked={mainAccSelected.accountCategory === 'EQUITY'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={3}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                RESERVE
                                                            </label>
                                                            <input
                                                                type="radio"
                                                                className="input1 mx-2"
                                                                id="RESERVE"
                                                                value="RESERVE"
                                                                onChange={handleInputChange1}
                                                                name="accountCategory"
                                                                checked={mainAccSelected.accountCategory === 'RESERVE'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={3}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <Row>
                                                                <label>
                                                                    N/A
                                                                </label>
                                                            </Row>
                                                            <input
                                                                type="radio"
                                                                className="input1 mx-2"
                                                                id="n/a"
                                                                name="accountCategory"
                                                                value={!mainAccSelected.accountCategory}
                                                                onChange={handleInputChange1}
                                                            />
                                                        </div>
                                                    </Col>
                                                </Row>
                                            </div>
                                        </Col>
                                        <Col md={12}>
                                            <div className="fieldset">
                                                <Row>
                                                    <Col md={4}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>Main Account</label>
                                                            <input
                                                                type="radio"
                                                                className="input1 mx-2"
                                                                id="main"
                                                                name="mainControlMc"
                                                                value="M"
                                                                checked={mainAccSelected.mainControlMc === 'M'}
                                                                onChange={handleInputChange1}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={5}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>Control Account</label>
                                                            <input
                                                                type="radio"
                                                                className="input1 mx-2"
                                                                id="control"
                                                                name="mainControlMc"
                                                                value="C"
                                                                checked={mainAccSelected.mainControlMc === 'C'}
                                                                onChange={handleInputChange1}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={3}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <Row>
                                                                <label>N/A</label>
                                                            </Row>
                                                            <input
                                                                type="radio"
                                                                className="input1 mx-2"
                                                                id="n/a"
                                                                name="mainControlMc"
                                                                value=""
                                                                checked={!mainAccSelected.mainControlMc}
                                                                onChange={handleInputChange1}
                                                            />
                                                        </div>
                                                    </Col>
                                                </Row>
                                            </div>
                                        </Col>
                                        <Col md={12}>
                                            <div className="fieldset">
                                                <Row>
                                                    <Col md={4}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                Tax Applicable
                                                            </label>
                                                            <input
                                                                type="checkbox"
                                                                className="input1 mx-2"
                                                                id="applyTax"
                                                                name="applyTax"
                                                                onChange={handleInputChange1}
                                                                checked={mainAccSelected.applyTax === 'Y'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={4}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                Open Entry
                                                            </label>
                                                            <input
                                                                type="checkbox"
                                                                className="input1 mx-2"
                                                                id="openEntryFlag"
                                                                name="openEntryFlag"
                                                                onChange={handleInputChange1}
                                                                checked={mainAccSelected.openEntryFlag === 'Y'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={3}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                Clearing
                                                            </label>
                                                            <input
                                                                type="checkbox"
                                                                className="input1 mx-2"
                                                                id="clearingYn"
                                                                name="clearingYn"
                                                                onChange={handleInputChange1}
                                                                checked={mainAccSelected.clearingYn === 'Y'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={4}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                Cash / Bank
                                                            </label>
                                                            <input
                                                                type="checkbox"
                                                                className="input1 mx-2"
                                                                id="cashBankYn"
                                                                name="cashbankYn"
                                                                onChange={handleInputChange1}
                                                                checked={mainAccSelected.cashbankYn === 'Y'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={4}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                External Acc
                                                            </label>
                                                            <input
                                                                type="checkbox"
                                                                className="input1 mx-2"
                                                                id="externalAccountYn"
                                                                name="externalAccountYn"
                                                                onChange={handleInputChange1}
                                                                checked={mainAccSelected.externalAccountYn === 'Y'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={4}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                Receipting?
                                                            </label>
                                                            <input
                                                                type="checkbox"
                                                                className="input1 mx-2"
                                                                id="receiptingYn"
                                                                name="receiptingYn"
                                                                onChange={handleInputChange1}
                                                                checked={mainAccSelected.receiptingYn === 'Y'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={4}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <Row>
                                                                <label>
                                                                    Freeze?
                                                                </label>
                                                            </Row>
                                                            <input
                                                                type="checkbox"
                                                                className="input1 mx-2"
                                                                id="frozen"
                                                                name="frozen"
                                                                onChange={handleInputChange1}
                                                                checked={mainAccSelected.frozen === 'Y'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={4}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <Row>
                                                                <label>
                                                                    New
                                                                </label>
                                                            </Row>
                                                            <input
                                                                type="checkbox"
                                                                className="input1 mx-2"
                                                                id="newYn"
                                                                name="newYn"
                                                                onChange={handleInputChange1}
                                                                checked={mainAccSelected.newYn === 'Y'}
                                                            />
                                                        </div>
                                                    </Col>
                                                </Row>

                                            </div>
                                        </Col>
                                    </Row>
                                </Col>

                            </Row>
                        </div>
                        <div hidden={isDiv1}>
                            <Row>
                                <Col md={6}>
                                    <DataTable
                                        columns={glMainAccounts}
                                        data={filteredMainAccounts}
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
                                                <Col className="text">
                                                    <Button
                                                        className="ins-btn-main-blue-lt"
                                                        disabled={loading}
                                                        onClick={() => setIsOpen(true)}>
                                                        {loading ? 'Adding Gl Account...' : 'New GL Account'}
                                                    </Button>
                                                </Col>
                                                <Col>
                                                    <input
                                                        type="text"
                                                        className={`form-control form-control-sm mx-6`}
                                                        style={{ height: '5px', width: '100%' }}
                                                        placeholder="Search..."
                                                        autoFocus
                                                        value={searchMainAccounts}
                                                        onChange={handleChange1}
                                                    />
                                                </Col>
                                            </Row>
                                        }
                                    ></DataTable>
                                </Col>
                                <Col md={6}>
                                    <Row>
                                        <Col md={12}>
                                            <div className="fieldset">
                                                <div className="legend text-secondary pagelblue" style={{ fontSize: '10px' }}>
                                                    Account Types
                                                </div>
                                                <Row>
                                                    <Col md={3}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                INCOME
                                                            </label>
                                                            <input
                                                                type="radio"
                                                                className="input1 mx-2"
                                                                id="INCOME"
                                                                value="INCOME"
                                                                name="accountCategory"
                                                                onChange={handleInputChange1}
                                                                checked={mainAccSelected.accountCategory === 'INCOME'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={3}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                EXPENSE
                                                            </label>
                                                            <input
                                                                type="radio"
                                                                className="input1 mx-2"
                                                                id="EXPENSE"
                                                                value="EXPENSE"
                                                                onChange={handleInputChange1}
                                                                name="accountCategory"
                                                                checked={mainAccSelected.accountCategory === 'EXPENSE'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={3}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                ASSET
                                                            </label>
                                                            <input
                                                                type="radio"
                                                                className="input1 mx-2"
                                                                id="ASSET"
                                                                value="ASSET"
                                                                onChange={handleInputChange1}
                                                                name="accountCategory"
                                                                checked={mainAccSelected.accountCategory === 'ASSET'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={3}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                LIABILITY
                                                            </label>
                                                            <input
                                                                type="radio"
                                                                className="input1 mx-2"
                                                                id="LIABILITY"
                                                                value="LIABILITY"
                                                                onChange={handleInputChange1}
                                                                name="accountCategory"
                                                                checked={mainAccSelected.accountCategory === 'LIABILITY'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={3}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                EQUITY
                                                            </label>
                                                            <input
                                                                type="radio"
                                                                className="input1 mx-2"
                                                                id="EQUITY"
                                                                value="EQUITY"
                                                                onChange={handleInputChange1}
                                                                name="accountCategory"
                                                                checked={mainAccSelected.accountCategory === 'EQUITY'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={3}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                RESERVE
                                                            </label>
                                                            <input
                                                                type="radio"
                                                                className="input1 mx-2"
                                                                id="RESERVE"
                                                                value="RESERVE"
                                                                onChange={handleInputChange1}
                                                                name="accountCategory"
                                                                checked={mainAccSelected.accountCategory === 'RESERVE'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={3}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <Row>
                                                                <label>
                                                                    N/A
                                                                </label>
                                                            </Row>
                                                            <input
                                                                type="radio"
                                                                className="input1 mx-2"
                                                                id="n/a"
                                                                name="accountCategory"
                                                                value={!mainAccSelected.accountCategory}
                                                                onChange={handleInputChange1}
                                                            />
                                                        </div>
                                                    </Col>
                                                </Row>
                                            </div>
                                        </Col>
                                        <Col md={12}>
                                            <div className="fieldset">
                                                <Row>
                                                    <Col md={4}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>Main Account</label>
                                                            <input
                                                                type="radio"
                                                                className="input1 mx-2"
                                                                id="main"
                                                                name="mainControlMc"
                                                                value="M"
                                                                checked={mainAccSelected.mainControlMc === 'M'}
                                                                onChange={handleInputChange1}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={5}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>Control Account</label>
                                                            <input
                                                                type="radio"
                                                                className="input1 mx-2"
                                                                id="control"
                                                                name="mainControlMc"
                                                                value="C"
                                                                checked={mainAccSelected.mainControlMc === 'C'}
                                                                onChange={handleInputChange1}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={3}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <Row>
                                                                <label>N/A</label>
                                                            </Row>
                                                            <input
                                                                type="radio"
                                                                className="input1 mx-2"
                                                                id="n/a"
                                                                name="mainControlMc"
                                                                value=""
                                                                checked={!mainAccSelected.mainControlMc}
                                                                onChange={handleInputChange1}
                                                            />
                                                        </div>
                                                    </Col>
                                                </Row>
                                            </div>
                                        </Col>
                                        <Col md={12}>
                                            <div className="fieldset">
                                                <Row>
                                                    <Col md={4}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                Tax Applicable
                                                            </label>
                                                            <input
                                                                type="checkbox"
                                                                className="input1 mx-2"
                                                                id="applyTax"
                                                                name="applyTax"
                                                                onChange={handleInputChange1}
                                                                checked={mainAccSelected.applyTax === 'Y'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={4}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                Open Entry
                                                            </label>
                                                            <input
                                                                type="checkbox"
                                                                className="input1 mx-2"
                                                                id="openEntryFlag"
                                                                name="openEntryFlag"
                                                                onChange={handleInputChange1}
                                                                checked={mainAccSelected.openEntryFlag === 'Y'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={3}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                Clearing
                                                            </label>
                                                            <input
                                                                type="checkbox"
                                                                className="input1 mx-2"
                                                                id="clearingYn"
                                                                name="clearingYn"
                                                                onChange={handleInputChange1}
                                                                checked={mainAccSelected.clearingYn === 'Y'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={4}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                Cash / Bank
                                                            </label>
                                                            <input
                                                                type="checkbox"
                                                                className="input1 mx-2"
                                                                id="cashBankYn"
                                                                name="cashbankYn"
                                                                onChange={handleInputChange1}
                                                                checked={mainAccSelected.cashbankYn === 'Y'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={4}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                External Acc
                                                            </label>
                                                            <input
                                                                type="checkbox"
                                                                className="input1 mx-2"
                                                                id="externalAccountYn"
                                                                name="externalAccountYn"
                                                                onChange={handleInputChange1}
                                                                checked={mainAccSelected.externalAccountYn === 'Y'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={4}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <label>
                                                                Receipting?
                                                            </label>
                                                            <input
                                                                type="checkbox"
                                                                className="input1 mx-2"
                                                                id="receiptingYn"
                                                                name="receiptingYn"
                                                                onChange={handleInputChange1}
                                                                checked={mainAccSelected.receiptingYn === 'Y'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={4}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <Row>
                                                                <label>
                                                                    Freeze?
                                                                </label>
                                                            </Row>
                                                            <input
                                                                type="checkbox"
                                                                className="input1 mx-2"
                                                                id="frozen"
                                                                name="frozen"
                                                                onChange={handleInputChange1}
                                                                checked={mainAccSelected.frozen === 'Y'}
                                                            />
                                                        </div>
                                                    </Col>
                                                    <Col md={4}>
                                                        <div className="form-group fill pb-2 text-end">
                                                            <Row>
                                                                <label>
                                                                    New
                                                                </label>
                                                            </Row>
                                                            <input
                                                                type="checkbox"
                                                                className="input1 mx-2"
                                                                id="newYn"
                                                                name="newYn"
                                                                onChange={handleInputChange1}
                                                                checked={mainAccSelected.newYn === 'Y'}
                                                            />
                                                        </div>
                                                    </Col>
                                                </Row>

                                            </div>
                                        </Col>
                                    </Row>
                                </Col>

                            </Row>
                        </div>
                    </div>

                    <Row>
                        <ul className="nav nav-tabs profile-tabs nav-fill mt-1" id="myTab" role="tablist">
                            <li className="nav-item">
                                <Link
                                    to="#"
                                    className={activeProfileTab === 'gensub-accounts' ? profileTabActiveClass : profileTabClass}
                                    onClick={() => {
                                        setActiveProfileTab('gensub-accounts');
                                    }}
                                    id="gensub-accounts-tab"
                                >
                                    <i className="feather icon-archived mr-2 px-2" />
                                    Generated Sub Accounts
                                </Link>
                            </li>
                            <li className="nav-item">
                                <Link
                                    to="#"
                                    className={activeProfileTab === 'budgets' ? profileTabActiveClass : profileTabClass}
                                    onClick={() => {
                                        setActiveProfileTab('budgets');
                                    }}
                                    id="budgets-tab"
                                >
                                    <i className="feather icon-archived mr-2 px-2" />
                                    Budgets
                                </Link>
                            </li><li className="nav-item">
                                <Link
                                    to="#"
                                    className={activeProfileTab === 'sub-accounts' ? profileTabActiveClass : profileTabClass}
                                    onClick={() => {
                                        setActiveProfileTab('sub-accounts');
                                    }}
                                    id="sub-accounts-tab"
                                >
                                    <i className="feather icon-archived mr-2 px-2" />
                                    Sub Accounts
                                </Link>
                            </li>
                            <></>
                        </ul>
                    </Row>
                </Card.Body>
            </Card>
            <Row>
                <div className="tab-content">
                    <div className={activeProfileTab === 'gensub-accounts' ? profilePanActiveClass : profilePanClass} id="gensub-accounts">
                        <div className="fieldset">
                            <div className="legend text-secondary pagelblue" style={{ fontSize: '10px' }}>
                                Generated Sub Accounts
                            </div>

                            <DataTable
                                columns={mainSubAccountsCol}
                                data={filteredMainSubAccounts}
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
                                subHeader
                                subHeaderComponent={
                                    <Row>
                                        <Col className="text">
                                            <Button
                                                className="ins-btn-main-blue-lt"
                                                disabled={loading}
                                                onClick={() => setIsOpen2(true)}>
                                                {loading ? 'Link Sub Account...' : 'New Sub Account'}
                                            </Button>
                                        </Col>
                                        <Col>
                                            <input
                                                type="text"
                                                className={`form-control form-control-sm mx-6`}
                                                style={{ height: '5px', width: '100%' }}
                                                placeholder="Search..."
                                                autoFocus
                                                value={searchMainSubAccounts}
                                                onChange={handleChange2}
                                            />
                                        </Col>
                                    </Row>
                                }
                            ></DataTable>
                        </div>
                    </div>
                </div>
            </Row>
            <Row>
                <div className="tab-content">
                    <div className={activeProfileTab === 'budgets' ? profilePanActiveClass : profilePanClass} id="budgets">
                        <div className="fieldset">
                            <div className="legend text-secondary pagelblue" style={{ fontSize: '10px' }}>
                                Annual / Monthly Budgets
                            </div>
                            <Col>
                                <Row>
                                    <Col sm={8}>
                                        <Row>
                                            <Col md={4}>
                                                <DataTable
                                                    columns={accountYearsCol}
                                                    data={filteredAccountYears}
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
                                                    onSelectedRowsChange={handleSelectedYearRowsChange}
                                                    selectableRowsComponentProps={{ 'aria-label': 'Select row' }}
                                                    selectableRowSelected={defaultSelectedRows}
                                                    subHeader
                                                    subHeaderComponent={
                                                        <Row>
                                                            <Col>
                                                                <input
                                                                    type="text"
                                                                    className="form-control form-control-sm mt-1"
                                                                    placeholder="Search..."
                                                                    autoFocus
                                                                    value={searchAccountYears}
                                                                    onChange={handleChange3}
                                                                />
                                                            </Col>
                                                        </Row>
                                                    }
                                                    customStyles={estilos}
                                                ></DataTable>
                                            </Col>
                                            <Col md={8}>
                                                <DataTable
                                                    columns={accountBudgetsCol}
                                                    data={filteredAccBudgets}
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
                                                    onSelectedRowsChange={handleSelectedAccRowsChange}
                                                    selectableRowsComponentProps={{ 'aria-label': 'Select row' }}
                                                    selectableRowSelected={defaultSelectedRows}
                                                    subHeader
                                                    subHeaderComponent={
                                                        <Row>
                                                            <Col>
                                                                <input
                                                                    type="text"
                                                                    className="form-control form-control-sm mt-1"
                                                                    placeholder="Search..."
                                                                    autoFocus
                                                                    value={searchAccBudgets}
                                                                    onChange={handleChange4}
                                                                />
                                                            </Col>
                                                        </Row>
                                                    }
                                                    customStyles={estilos}
                                                ></DataTable>
                                            </Col>
                                        </Row>
                                    </Col>
                                    <Col md={4}>
                                        <Row>
                                            <div className="fieldset">
                                                <div className="legend text-secondary pagelblue" style={{ fontSize: '10px' }}>
                                                    Branch - Wise
                                                </div>
                                                <DataTable
                                                    columns={branchBudgetsCol}
                                                    data={filteredBranchAccBudgets}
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
                                                    onSelectedRowsChange={handleSelectedBranchRowsChange}
                                                    selectableRowsComponentProps={{ 'aria-label': 'Select row' }}
                                                    selectableRowSelected={defaultSelectedRows}
                                                    subHeader
                                                    subHeaderComponent={
                                                        <Row>
                                                            <Col>
                                                                <input
                                                                    type="text"
                                                                    className="form-control form-control-sm mt-1"
                                                                    placeholder="Search..."
                                                                    autoFocus
                                                                    value={searchBranchAccBudgets}
                                                                    onChange={handleChange5}
                                                                />
                                                            </Col>
                                                        </Row>
                                                    }
                                                    customStyles={estilos}
                                                ></DataTable>
                                            </div>
                                        </Row>
                                        <br />
                                        <Row>
                                            <div className="fieldset">
                                                <div className="legend text-secondary pagelblue" style={{ fontSize: '10px' }}>
                                                    Departments
                                                </div>
                                                <DataTable
                                                    columns={departmentBudgetsCol}
                                                    data={filteredDeptAccBudgets}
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
                                                    // onSelectedRowsChange={handleSelectedAccRowsChange}
                                                    selectableRowsComponentProps={{ 'aria-label': 'Select row' }}
                                                    selectableRowSelected={defaultSelectedRows}
                                                    subHeader
                                                    subHeaderComponent={
                                                        <Row>
                                                            <Col>
                                                                <input
                                                                    type="text"
                                                                    className="form-control form-control-sm mt-1"
                                                                    placeholder="Search..."
                                                                    autoFocus
                                                                    value={searchDeptAccBudgets}
                                                                    onChange={handleChange6}
                                                                />
                                                            </Col>
                                                        </Row>
                                                    }
                                                    customStyles={estilos}
                                                ></DataTable>
                                            </div>
                                        </Row>
                                    </Col>

                                </Row>
                            </Col>


                        </div>
                    </div>
                </div>
            </Row>
            <Row>
                <div className="tab-content">
                    <div className={activeProfileTab === 'sub-accounts' ? profilePanActiveClass : profilePanClass} id="sub-accounts">
                        <div className="fieldset">
                            <div className="legend text-secondary pagelblue" style={{ fontSize: '10px' }}>
                                Sub Accounts
                            </div>

                            <DataTable
                                columns={mainSubAccountsCol}
                                data={filteredMainSubAccounts}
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
                                subHeader
                                subHeaderComponent={
                                    <Row>
                                        <Col className="text">
                                            <Button
                                                className="ins-btn-main-blue-lt"
                                                disabled={loading}
                                                onClick={() => setIsOpen(true)}>
                                                {loading ? 'Link Sub Account...' : 'New Sub Account'}
                                            </Button>
                                        </Col>
                                        <Col>
                                            <input
                                                type="text"
                                                className={`form-control form-control-sm mx-6`}
                                                style={{ height: '5px', width: '100%' }}
                                                placeholder="Search..."
                                                autoFocus
                                                value={searchMainSubAccounts}
                                                onChange={handleChange2}
                                            />
                                        </Col>
                                    </Row>
                                }
                            ></DataTable>
                        </div>
                    </div>
                </div>
            </Row>
            {/* --------------New GL Account modal------------------- */}
            <Modal
                size="xl"
                show={isOpen}
                onHide={() => {
                    setIsOpen(false);
                    setNewGlAccount([]);
                    // setSelectedDetails([]);
                }}
                backdrop="static"
            >
                <Modal.Header closeButton>New GL Account</Modal.Header>
                <Modal.Body className="pagelblue">
                    <Row>
                        <Col sm={3}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Account Code
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s"
                                    id="accountCode"
                                    name="accountCode"
                                    placeholder="account Code"
                                    onChange={handleInputChange1}
                                    onBlur={handleAccountCodeBlur}
                                />
                            </div>
                        </Col>
                        <Col sm={3}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Account Name
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s"
                                    id="accountName"
                                    name="accountName"
                                    placeholder="account Name"
                                    onChange={handleInputChange1}
                                />
                            </div>
                        </Col>
                        <Col sm={3}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Account Short Name
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s"
                                    id="accountShortName"
                                    name="accountShortName"
                                    placeholder="account Short Name"
                                    onChange={handleInputChange1}
                                />
                            </div>
                        </Col>
                        <Col sm={3}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Old GL Code
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s"
                                    id="oldGlCode"
                                    name="oldGlCode"
                                    placeholder="old Gl Code"
                                    onChange={handleInputChange1}
                                />
                            </div>
                        </Col>
                    </Row>
                    <Row>
                        <Col md={4}>
                            <div className="fieldset">
                                <div className="legend text-secondary pagelblue" style={{ fontSize: '10px' }}>
                                    Account Types
                                </div>
                                <Row>
                                    <Col md={3}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                INCOME
                                            </label>
                                            <input
                                                type="radio"
                                                className="input1 mx-2"
                                                id="INCOME"
                                                name="accountCategory"
                                                value="INCOME"
                                                onChange={handleInputChange1}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={3}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                EXPENSE
                                            </label>
                                            <input
                                                type="radio"
                                                className="input1 mx-2"
                                                id="EXPENSE"
                                                name="accountCategory"
                                                value="EXPENSE"
                                                onChange={handleInputChange1}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={3}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                ASSET
                                            </label>
                                            <input
                                                type="radio"
                                                className="input1 mx-2"
                                                id="ASSET"
                                                name="accountCategory"
                                                value="ASSET"
                                                onChange={handleInputChange1}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={3}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                LIABILITY
                                            </label>
                                            <input
                                                type="radio"
                                                className="input1 mx-2"
                                                id="LIABILITY"
                                                name="accountCategory"
                                                value="LIABILITY"
                                                onChange={handleInputChange1}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={3}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                EQUITY
                                            </label>
                                            <input
                                                type="radio"
                                                className="input1 mx-2"
                                                id="EQUITY"
                                                name="accountCategory"
                                                value="EQUITY"
                                                onChange={handleInputChange1}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={3}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                RESERVE
                                            </label>
                                            <input
                                                type="radio"
                                                className="input1 mx-2"
                                                id="RESERVE"
                                                name="accountCategory"
                                                value="RESERVE"
                                                onChange={handleInputChange1}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={3}>
                                        <div className="form-group fill pb-2 text-end">
                                            <Row>
                                                <label>
                                                    N/A
                                                </label>
                                            </Row>
                                            <input
                                                type="radio"
                                                className="input1 mx-2"
                                                id="n/a"
                                                name="accountCategory"
                                                value="n/a"
                                                onChange={handleInputChange1}
                                            />
                                        </div>
                                    </Col>
                                </Row>
                            </div>
                        </Col>
                        <Col md={4}>
                            <div className="fieldset">
                                <div className="legend text-secondary pagelblue" style={{ fontSize: '10px' }}>
                                    Main / Control
                                </div>
                                <Row>
                                    <Col md={4}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>Main Account</label>
                                            <input
                                                type="radio"
                                                className="input1 mx-2"
                                                id="main"
                                                name="mainControlMc"
                                                value="M"
                                                checked={newGlAccount.mainControlMc === 'M'}
                                                onChange={handleInputChange1}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={5}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>Control Account</label>
                                            <input
                                                type="radio"
                                                className="input1 mx-2"
                                                id="control"
                                                name="mainControlMc"
                                                value="C"
                                                checked={newGlAccount.mainControlMc === 'C'}
                                                onChange={handleInputChange1}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={3}>
                                        <div className="form-group fill pb-2 text-end">
                                            <Row>
                                                <label>N/A</label>
                                            </Row>
                                            <input
                                                type="radio"
                                                className="input1 mx-2"
                                                id="n/a"
                                                name="mainControlMc"
                                                value=""
                                                checked={!newGlAccount.mainControlMc}
                                                onChange={handleInputChange1}
                                            />
                                        </div>
                                    </Col>
                                </Row>
                            </div>
                        </Col>
                        <Col md={4}>
                            <div className="fieldset">
                                <div className="legend text-secondary pagelblue" style={{ fontSize: '10px' }}>
                                    More
                                </div>
                                <Row>
                                    <Col md={4}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                Tax Applicable
                                            </label>
                                            <input
                                                type="checkbox"
                                                className="input1 mx-2"
                                                id="applyTax"
                                                name="applyTax"
                                                onChange={handleInputChange1}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={4}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                Open Entry
                                            </label>
                                            <input
                                                type="checkbox"
                                                className="input1 mx-2"
                                                id="openEntryFlag"
                                                name="openEntryFlag"
                                                onChange={handleInputChange1}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={3}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                Clearing
                                            </label>
                                            <input
                                                type="checkbox"
                                                className="input1 mx-2"
                                                id="clearingYn"
                                                name="clearingYn"
                                                onChange={handleInputChange1}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={4}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                Cash / Bank
                                            </label>
                                            <input
                                                type="checkbox"
                                                className="input1 mx-2"
                                                id="cashBankYn"
                                                name="cashbankYn"
                                                onChange={handleInputChange1}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={4}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                External Acc
                                            </label>
                                            <input
                                                type="checkbox"
                                                className="input1 mx-2"
                                                id="externalAccountYn"
                                                name="externalAccountYn"
                                                onChange={handleInputChange1}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={4}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                Receipting?
                                            </label>
                                            <input
                                                type="checkbox"
                                                className="input1 mx-2"
                                                id="receiptingYn"
                                                name="receiptingYn"
                                                onChange={handleInputChange1}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={4}>
                                        <div className="form-group fill pb-2 text-end">
                                            <Row>
                                                <label>
                                                    New
                                                </label>
                                            </Row>
                                            <input
                                                type="checkbox"
                                                className="input1 mx-2"
                                                id="newYn"
                                                name="newYn"
                                                onChange={handleInputChange1}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={4}>
                                        <div className="form-group fill pb-2 text-end">
                                            <Row>
                                                <label>
                                                    Frozen
                                                </label>
                                            </Row>
                                            <input
                                                type="checkbox"
                                                className="input1 mx-2"
                                                id="frozen"
                                                name="frozen"
                                                onChange={handleInputChange1}
                                            />
                                        </div>
                                    </Col>
                                </Row>

                            </div>
                        </Col>

                    </Row>
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        type="submit"
                        className="ins-btn-main-blue-lt mt-1"
                        disabled={
                            loading
                        }
                        onClick={(event) => {
                            createNewGlAccount(event);
                        }}
                    >
                        {loading ? 'Submitting...' : 'Submit'}
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* --------------Edit GL Account modal------------------- */}
            <Modal
                size="xl"
                show={isOpen1}
                onHide={() => {
                    setIsOpen1(false);
                    setNewGlAccount([]);
                    // setSelectedDetails([]);
                }}
                backdrop="static"
            >
                <Modal.Header closeButton>View / Edit GL Account</Modal.Header>
                <Modal.Body className="pagelblue">
                    <Row>
                        <Col sm={3}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Account Code
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s"
                                    id="accountCode"
                                    name="accountCode"
                                    placeholder="account Code"
                                    onChange={handleInputChange1}
                                    value={newGlAccount.accountCode}
                                    onBlur={handleAccountCodeBlur}
                                />
                            </div>
                        </Col>
                        <Col sm={3}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Account Name
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s"
                                    id="accountName"
                                    name="accountName"
                                    placeholder="account Name"
                                    onChange={handleInputChange1}
                                    value={newGlAccount.accountName}
                                />
                            </div>
                        </Col>
                        <Col sm={3}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Account Short Name
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s"
                                    id="accountShortName"
                                    name="accountShortName"
                                    placeholder="account Short Name"
                                    onChange={handleInputChange1}
                                    value={newGlAccount.accountShortName}
                                />
                            </div>
                        </Col>
                        <Col sm={3}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Old GL Code
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s"
                                    id="oldGlCode"
                                    name="oldGlCode"
                                    placeholder="old Gl Code"
                                    onChange={handleInputChange1}
                                    value={newGlAccount.oldGlCode}
                                />
                            </div>
                        </Col>
                    </Row>
                    <Row>
                        <Col md={4}>
                            <div className="fieldset">
                                <div className="legend text-secondary pagelblue" style={{ fontSize: '10px' }}>
                                    Account Types
                                </div>
                                <Row>
                                    <Col md={3}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                INCOME
                                            </label>
                                            <input
                                                type="radio"
                                                className="input1 mx-2"
                                                id="INCOME"
                                                value="INCOME"
                                                name="accountCategory"
                                                onChange={handleInputChange1}
                                                checked={newGlAccount.accountCategory === 'INCOME'}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={3}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                EXPENSE
                                            </label>
                                            <input
                                                type="radio"
                                                className="input1 mx-2"
                                                id="EXPENSE"
                                                value="EXPENSE"
                                                onChange={handleInputChange1}
                                                name="accountCategory"
                                                checked={newGlAccount.accountCategory === 'EXPENSE'}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={3}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                ASSET
                                            </label>
                                            <input
                                                type="radio"
                                                className="input1 mx-2"
                                                id="ASSET"
                                                value="ASSET"
                                                onChange={handleInputChange1}
                                                name="accountCategory"
                                                checked={newGlAccount.accountCategory === 'ASSET'}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={3}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                LIABILITY
                                            </label>
                                            <input
                                                type="radio"
                                                className="input1 mx-2"
                                                id="LIABILITY"
                                                value="LIABILITY"
                                                onChange={handleInputChange1}
                                                name="accountCategory"
                                                checked={newGlAccount.accountCategory === 'LIABILITY'}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={3}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                EQUITY
                                            </label>
                                            <input
                                                type="radio"
                                                className="input1 mx-2"
                                                id="EQUITY"
                                                value="EQUITY"
                                                onChange={handleInputChange1}
                                                name="accountCategory"
                                                checked={newGlAccount.accountCategory === 'EQUITY'}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={3}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                RESERVE
                                            </label>
                                            <input
                                                type="radio"
                                                className="input1 mx-2"
                                                id="RESERVE"
                                                value="RESERVE"
                                                onChange={handleInputChange1}
                                                name="accountCategory"
                                                checked={newGlAccount.accountCategory === 'RESERVE'}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={3}>
                                        <div className="form-group fill pb-2 text-end">
                                            <Row>
                                                <label>
                                                    N/A
                                                </label>
                                            </Row>
                                            <input
                                                type="radio"
                                                className="input1 mx-2"
                                                id="n/a"
                                                value="n/a"
                                                name="accountCategory"
                                                onChange={handleInputChange1}
                                                checked={!newGlAccount.accountCategory}
                                            />
                                        </div>
                                    </Col>
                                </Row>
                            </div>
                        </Col>
                        <Col md={4}>
                            <div className="fieldset">
                                <div className="legend text-secondary pagelblue" style={{ fontSize: '10px' }}>
                                    Main / Control
                                </div>
                                <Row>
                                    <Col md={4}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>Main Account</label>
                                            <input
                                                type="radio"
                                                className="input1 mx-2"
                                                id="main"
                                                name="mainControlMc"
                                                value="M"
                                                checked={newGlAccount.mainControlMc === 'M'}
                                                onChange={handleInputChange1}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={5}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>Control Account</label>
                                            <input
                                                type="radio"
                                                className="input1 mx-2"
                                                id="control"
                                                name="mainControlMc"
                                                value="C"
                                                checked={newGlAccount.mainControlMc === 'C'}
                                                onChange={handleInputChange1}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={3}>
                                        <div className="form-group fill pb-2 text-end">
                                            <Row>
                                                <label>N/A</label>
                                            </Row>
                                            <input
                                                type="radio"
                                                className="input1 mx-2"
                                                id="n/a"
                                                name="mainControlMc"
                                                value=""
                                                checked={!newGlAccount.mainControlMc}
                                                onChange={handleInputChange1}
                                            />
                                        </div>
                                    </Col>
                                </Row>
                            </div>
                        </Col>

                        <Col md={4}>
                            <div className="fieldset">
                                <div className="legend text-secondary pagelblue" style={{ fontSize: '10px' }}>
                                    More
                                </div>
                                <Row>
                                    <Col md={4}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                Tax Applicable
                                            </label>
                                            <input
                                                type="checkbox"
                                                className="input1 mx-2"
                                                id="applyTax"
                                                name="applyTax"
                                                onChange={handleInputChange1}
                                                checked={newGlAccount.applyTax === 'Y'}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={4}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                Open Entry
                                            </label>
                                            <input
                                                type="checkbox"
                                                className="input1 mx-2"
                                                id="openEntryFlag"
                                                name="openEntryFlag"
                                                onChange={handleInputChange1}
                                                checked={newGlAccount.openEntryFlag === 'Y'}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={3}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                Clearing
                                            </label>
                                            <input
                                                type="checkbox"
                                                className="input1 mx-2"
                                                id="clearingYn"
                                                name="clearingYn"
                                                onChange={handleInputChange1}
                                                checked={newGlAccount.clearingYn === 'Y'}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={4}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                Cash / Bank
                                            </label>
                                            <input
                                                type="checkbox"
                                                className="input1 mx-2"
                                                id="cashBankYn"
                                                name="cashbankYn"
                                                onChange={handleInputChange1}
                                                checked={newGlAccount.cashbankYn === 'Y'}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={4}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                External Acc
                                            </label>
                                            <input
                                                type="checkbox"
                                                className="input1 mx-2"
                                                id="externalAccountYn"
                                                name="externalAccountYn"
                                                onChange={handleInputChange1}
                                                checked={newGlAccount.externalAccountYn === 'Y'}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={4}>
                                        <div className="form-group fill pb-2 text-end">
                                            <label>
                                                Receipting?
                                            </label>
                                            <input
                                                type="checkbox"
                                                className="input1 mx-2"
                                                id="receiptingYn"
                                                name="receiptingYn"
                                                onChange={handleInputChange1}
                                                checked={newGlAccount.receiptingYn === 'Y'}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={4}>
                                        <div className="form-group fill pb-2 text-end">
                                            <Row>
                                                <label>
                                                    Freeze?
                                                </label>
                                            </Row>
                                            <input
                                                type="checkbox"
                                                className="input1 mx-2"
                                                id="frozen"
                                                name="frozen"
                                                onChange={handleInputChange1}
                                                checked={newGlAccount.frozen === 'Y'}
                                            />
                                        </div>
                                    </Col>
                                    <Col md={4}>
                                        <div className="form-group fill pb-2 text-end">
                                            <Row>
                                                <label>
                                                    New
                                                </label>
                                            </Row>
                                            <input
                                                type="checkbox"
                                                className="input1 mx-2"
                                                id="newYn"
                                                name="newYn"
                                                onChange={handleInputChange1}
                                                checked={newGlAccount.newYn === 'Y'}
                                            />
                                        </div>
                                    </Col>
                                </Row>

                            </div>
                        </Col>

                    </Row>
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        type="submit"
                        className="ins-btn-main-blue-lt mt-1"
                        disabled={
                            loading
                        }
                        onClick={(event) => {
                            editSelectedAccount(event);
                        }}
                    >
                        {loading ? 'Submitting...' : 'Submit'}
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* --------------New Sub Account modal------------------- */}
            <Modal
                size="xl"
                show={isOpen2}
                onHide={() => {
                    setIsOpen2(false);
                    setNewMainSubAccount([]);
                }}
                backdrop="static"
            >
                <Modal.Header closeButton>New Sub Account</Modal.Header>
                <Modal.Body className="pagelblue">
                    <Row>
                        <Col sm={3}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Sub Account Code
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s"
                                    id="subaccountCode"
                                    name="subaccountCode"
                                    placeholder="subaccount Code"
                                    onChange={handleInputChange2}
                                    onBlur={handleSubaccountCodeBlur}
                                />
                            </div>
                        </Col>
                        <Col sm={3}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Sub Account Name
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s"
                                    id="subaccountName"
                                    name="subaccountName"
                                    placeholder="subaccount Name"
                                    onChange={handleInputChange2}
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
                            loading
                        }
                        onClick={(event) => {
                            createNewMainSubAccount(event);
                        }}
                    >
                        {loading ? 'Submitting...' : 'Submit'}
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* --------------Edit Sub Account modal------------------- */}
            <Modal
                size="xl"
                show={isOpen3}
                onHide={() => {
                    setIsOpen3(false);
                    setNewMainSubAccount([]);
                }}
                backdrop="static"
            >
                <Modal.Header closeButton>Edit Sub Account</Modal.Header>
                <Modal.Body className="pagelblue">
                    <Row>
                        <Col sm={3}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Sub Account Code
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s"
                                    id="subaccountCode"
                                    name="subaccountCode"
                                    placeholder="subaccount Code"
                                    onChange={handleInputChange2}
                                    value={newMainSubAccount.subaccountCode}
                                    onBlur={handleSubaccountCodeBlur}
                                />
                            </div>
                        </Col>
                        <Col sm={3}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Sub Account Name
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s"
                                    id="subaccountName"
                                    name="subaccountName"
                                    placeholder="subaccount Name"
                                    onChange={handleInputChange2}
                                    value={newMainSubAccount.subaccountName}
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
                            loading
                        }
                        onClick={(event) => {
                            editSelectedMainSubAccount(event);
                        }}
                    >
                        {loading ? 'Submitting...' : 'Submit'}
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default ChartOfAccounts;
