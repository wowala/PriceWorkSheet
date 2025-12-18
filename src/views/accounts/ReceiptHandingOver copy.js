import React, { useState, useEffect, useCallback, useRef, useImperativeHandle, forwardRef } from 'react';
import { Row, Col, Card, Button, Modal } from 'react-bootstrap';
import { Link, NavLink } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import 'react-datepicker/dist/react-datepicker.css';
import '../../views/custom.scss';
import DatePicker from 'react-datepicker';
import userService from '../../services/user-service';
import DataTable from 'react-data-table-component';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import moment from 'moment';
import ShopService from '../../services/shop-service';
import '../../views/custom.scss';
import cmastService from '../../services/cmast-service';
import { estilos } from '../../components/Widgets/estilos';
import { Trash, PSquareFill, BackspaceReverseFill, Bank, TypeUnderline, Bank2, GripHorizontal } from 'react-bootstrap-icons';
import { IMGURL, API_URLU } from '../../config/constant';
import { title } from 'process';


const ReceiptHandingOver = () => {
    const [activeProfileTab, setActiveProfileTab] = useState('home');
    const profileTabClass = 'nav-link text-reset';
    const profileTabActiveClass = 'nav-link text-reset active';
    const profilePanClass = 'tab-pane fade';
    const profilePanActiveClass = 'tab-pane fade show active';
    const { user, logout } = useAuth();
    const cmpId = JSON.parse(localStorage.getItem('cmpId'));
    const [userReceipts, setUserReceipts] = useState([]);
    const [fillUserBranchReceipts, setFillUserBranchReceipts] = useState([]);
    const [searchUserReceipts, setSearchUserReceipts] = useState('');
    const [bankingBranchCode, setBankingBranchCode] = useState('');
    const [bankingBranchName, setBankingBranchName] = useState('');
    const [bankingBranchModal, setBankingBranchModal] = useState(false);
    const [bankedBranchCode, setBankedBranchCode] = useState('');
    const [bankedBranchName, setBankedBranchName] = useState('');
    const [bankedBranchModal, setBankedBranchModal] = useState(false);
    const [selectedFromShop, setSelectedFromShop] = useState([]);
    const [fillSelectedFromShop, setFillSelectedFromShop] = useState([]);
    const [searchBankingBranchCode, setSearchBankingBranchCode] = useState('');
    const [searchBankedBranchCode, setSearchBankedBranchCode] = useState('');
    const [receiptDate, setReceiptDate] = useState('');
    const [hideDetails, setHideDetails] = useState('hidden');
    const [manager, setManager] = useState('');
    const [totalAmount, setTotalAmount] = useState('');
    const [selectedReceipts, setSelectedReceipts] = useState([]);
    const [allUserBranches, setAllUserBranches] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [searchUsers, setSearchUsers] = useState('');
    const [usersModal, setUsersModal] = useState(false);
    const [bankerModal, setBankerModal] = useState(false);
    const [allUserReceipts, setAllUserReceipts] = useState([]);
    const [allUnapprovedHanded, setAllUnapprovedHanded] = useState([]);
    const [filterUnapprovedHanded, setFilterUnapprovedHanded] = useState([]);
    const [searchUnapprovedHanded, setSearchUnapprovedHanded] = useState('');
    const [approvalModal, setApprovalModal] = useState(false);
    const [selectedUnapproved, setSelectedUnapproved] = useState([]);
    const [unapprovedDetails, setUnapprovedDetails] = useState([]);
    const [approvedAmount, setApprovedAmount] = useState('');
    const [approvalComments, setApprovalComments] = useState('');
    const [assignedRecepts, setAssignedReceipts] = useState([]);
    const [filteredReceipts, setFilteredReceipts] = useState([]);
    const [receiptDates, setReceiptDates] = useState([]);
    const [bankingAccountCode, setBankingAccountCode] = useState('');
    const [bankingAccountName, setBankingAccountName] = useState('');
    const [fillBankAccounts, setFillBankAccounts] = useState([]);
    const [searchBankAccounts, setSearchBankAccounts] = useState('');
    const [bankingAccountsModal, setBankingAccountsModal] = useState(false);
    const [nonCollectionAccounts, setNonCollectionAccounts] = useState([]);
    const [bankedBy, setBankedBy] = useState('');
    const [bankedAmount, setBankedAmount] = useState('');
    const [selectedFilteredReceipts, setSelectedFilteredReceipts] = useState([]);
    const [bankingDate, setBankingDate] = useState(new Date());
    const [bankingDocNumber, setBankingDocNumber] = useState('');
    const [bankingTranCode, setBankingTranCode] = useState('');
    const [clearRows, setClearRows] = useState(false);
    const [unapprovedBatches, setUnapprovedBatches] = useState([]);
    const [filterUnapprovedBatches, setFilterUnapprovedBatches] = useState([]);
    const [searchUnapprovedBatches, setSearchUnapprovedBatches] = useState('');
    const [verifiedBatches, setVerifiedBatches] = useState([]);
    const [filteredVerifiedBatches, setFilteredVerifiedBatches] = useState([]);
    const [searchVerifiedBatches, setSearchVerifiedBatches] = useState('');
    const [approvedBatches, setApprovedBatches] = useState([]);
    const [filterApprovedBatches, setFilterApprovedBatches] = useState([]);
    const [searchApprovedBatches, setSearchApprovedBatches] = useState('');
    const [bankedReceipts, setBankedReceipts] = useState([]);
    const [approvedBankedReceipts, setApprovedBankedReceipts] = useState([]);
    const [bankedAt, setBankedAt] = useState('');
    const [totalBanked, setTotalBanked] = useState('');
    const [receiptUrl, setReceiptUrl] = useState('');
    const [bankedApprovalModal, setBankedApprovalModal] = useState(false);
    const [comments, setComments] = useState('');
    const [savingImage, setSavingImage] = useState(false);
    const [selectedBatch, setSelectedBatch] = useState([]);
    const [selectedApprovedBatch, setSelectedApprovedBatch] = useState([]);
    const [currUser, setCurrUser] = useState([]);
    const [totalToBank, setTotalToBank] = useState('');
    const [totalIssued, setTotalIssued] = useState('')
    const [totalBalance, setTotalBalance] = useState('');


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

    //declaring the maximum date that a user can see in a datepicker
    let maximumDate = new Date();
    //maximumDate.setDate(maximumDate.getDate() - 1);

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

    //This is for fetching all the receipts that a user has done and yet they have not been handed over
    const ShowCompanyReceipts = () => {
        userService.getUnbankedReceipts(cmpId, user?.username)
            .then((response) => {
                setUserReceipts(response.data);
                //setFillUserBranchReceipts(response.data);

            }).catch((e) => {
                console.log(e);
            });
    };

    //this function us for filtering the receipts the user has done but not handed based on the branch and the date the receipt was done
    //this looks at the branch and take and does not return any result if either of the two has not been provided
    const FilterUserReceipts = (val, selectedType) => {
        //first clear all resutls so that when we search, we come with new results based on the search
        setHideDetails('hidden');
        setManager('');
        setTotalAmount('');
        setSelectedReceipts([]);
        setAllUsers([]);
        setFilteredUsers([]);
        setSearchUsers('');
        setFillUserBranchReceipts([]);
        setAllUserReceipts([]);

        //first we check if it is the brach that we have cliecked on and check of the receipt date has been provided, if not, we clear the results of the prvious receipts
        if (selectedType === 'B') {
            if (receiptDate === '' || receiptDate === null || receiptDate === undefined) {
                //in case the receipt date is not provided, clear results of the previous receits
                setFillUserBranchReceipts([]); //this can be filtered and contain less results
                setAllUserReceipts([]); //this will hold all the results of the search
            }
            else {
                //this is called when the branch is provide and the receipt date is also provided
                //we check of any receipts have been retured and if so, we unhide the fields relevant to the receipt process
                let arr = userReceipts.filter((item) => item.branchCode === val && moment(new Date(item.docDate)).format('DD/MM/YYYY') === moment(new Date(receiptDate)).format('DD/MM/YYYY'));
                if (arr.length > 0) {
                    setHideDetails('')
                    setAllUsers(allUserBranches.filter(item => item.branchCode === val && item.userName !== user?.username));
                    setFilteredUsers(allUserBranches.filter(item => item.branchCode === val && item.userName !== user?.username));
                }
                setFillUserBranchReceipts(userReceipts.filter((item) => item.branchCode === val && moment(new Date(item.docDate)).format('DD/MM/YYYY') === moment(new Date(receiptDate)).format('DD/MM/YYYY')));
                setAllUserReceipts(userReceipts.filter((item) => item.branchCode === val && moment(new Date(item.docDate)).format('DD/MM/YYYY') === moment(new Date(receiptDate)).format('DD/MM/YYYY')));
            }
        } //this is called when it is the receipt date that we have clicked on
        else {
            if (bankingBranchCode === '' || bankingBranchCode === null || bankingBranchCode === undefined) {
                setFillUserBranchReceipts([]);
                setAllUserReceipts([]);
            }
            else {
                let arr = userReceipts.filter((item) => item.branchCode === bankingBranchCode && moment(new Date(item.docDate)).format('DD/MM/YYYY') === moment(new Date(val)).format('DD/MM/YYYY'));
                if (arr.length > 0) {
                    setHideDetails('');
                    setAllUsers(allUserBranches.filter(item => item.branchCode === bankingBranchCode && item.userName !== user?.username));
                    setFilteredUsers(allUserBranches.filter(item => item.branchCode === bankingBranchCode && item.userName !== user?.username));
                }
                setFillUserBranchReceipts(userReceipts.filter((item) => item.branchCode === bankingBranchCode && moment(new Date(item.docDate)).format('DD/MM/YYYY') === moment(new Date(val)).format('DD/MM/YYYY')));
                setAllUserReceipts(userReceipts.filter((item) => item.branchCode === bankingBranchCode && moment(new Date(item.docDate)).format('DD/MM/YYYY') === moment(new Date(val)).format('DD/MM/YYYY')));
            }
        }
    };
    //get the branches attached to the company users
    const getCompUserBranches = () => {
        userService.getCompanyUserBranches(cmpId)
            .then((resp) => {
                setAllUserBranches(resp.data);
            }).catch((e) => {

            });
    }
    const showBankingBranchModal = () => {
        setBankingBranchModal(true);
    };

    const showBankedBranchModal = () => {
        setBankedBranchModal(true);
    };
    //upon selecting a branch this is called and we go back to filter the user receipts
    const SelectReceiptBranch = (row) => {
        FilterUserReceipts(row.branch_CODE, 'B');
        setBankingBranchCode(row.branch_CODE);
        setBankingBranchName(row.branch_NAME);

        setBankingBranchModal(false);
    };

    const SelectBankBranch = (row) => {
        setAllUsers([]);
        setFilteredUsers([]);
        setBankedBranchCode(row.branch_CODE);
        setBankedBranchName(row.branch_NAME);



        setBankedBranchModal(false);
    };

    const ReceiptBankingHandOver = () => {
        userService.handOverForBanking(cmpId, user?.username)
            .then((re) => {
                setAssignedReceipts(re.data);
                let arr_dates = [];
                let res = re.data;
                for (var i = 0; i < res.length; i++) {
                    if (arr_dates.length === 0) {
                        let rctDates = [{ receiptDate: res[i]?.docDate }];
                        Array.prototype.push.apply(arr_dates, rctDates);
                    }
                    else {
                        let arr = arr_dates.filter(item => item.receiptDate === res[i].docDate);

                        if (arr.length === 0) {
                            let rctDates = [{ receiptDate: res[i]?.docDate }];
                            Array.prototype.push.apply(arr_dates, rctDates);
                        }
                    }
                }
                console.log(arr_dates);
                setReceiptDates(arr_dates);
            }).catch((e) => {
                console.log(e);
            });
    };

    const showAllAccountCodes = () => {
        userService
            .getAllBankAccounts(cmpId)
            .then((response) => {
                let arr1 = response.data;
                setNonCollectionAccounts(arr1.filter(item => item.collectionaccountyn === 'N'));
                setFillBankAccounts(arr1.filter(item => item.collectionaccountyn === 'N'));
            })
            .catch((e) => {
                console.log(e);
            });
    };

    useEffect(() => {
        getUserShops();
        ShowCompanyReceipts();
        getCompUserBranches();
        fillUnapprovedHanded();
        ReceiptBankingHandOver();
        showAllAccountCodes();
        getDefaultBankingTranCode();
        getUnapprovedBatches();
        getApprovedBatches();

    }, []);

    const getDefaultBankingTranCode = () => {
        userService.getBankingTranCode(cmpId)
            .then((res) => {
                setBankingTranCode(res.data.trim());
            }).catch((e) => {
                console.log(e);
            });
    }

    const fillUnapprovedHanded = () => {
        userService.getUnApprovedHanded(cmpId, user?.username)
            .then((res) => {
                setAllUnapprovedHanded(res.data);
                setFilterUnapprovedHanded(res.data);
            }).catch((e) => {
                console.log(e);
            })
    };

    useEffect(() => {
        const result = allUnapprovedHanded.filter((item) => {
            if (!searchUnapprovedHanded.includes('\\')) {
                return (
                    (item.createdBy && item.createdBy.toLowerCase().match(searchUnapprovedHanded.toLowerCase())) ||
                    (item.docDate && item.docDate.toLowerCase().match(searchUnapprovedHanded.toLowerCase())) ||
                    (item.branchCode && item.branchCode.toLowerCase().match(searchUnapprovedHanded.toLowerCase()))
                )
            } else return ''
        });
        setFilterUnapprovedHanded(result);

    }, [searchUnapprovedHanded, allUnapprovedHanded]);

    const showSelectedDetails = (row) => {
        let selected = row.selectedRows;
        setSelectedUnapproved(selected[0]);
        userService.fetchHandedReceiptDetails(cmpId, row.selectedRows[0]?.hdoId)
            .then((res) => {
                setUnapprovedDetails(res.data);
            }).catch((e) => {
                console.log(e);
            });
    }

    //this is for getting the shops attached to a logged in user?. It is from these shops that we filter the receipts attached to them
    const getUserShops = () => {
        //let isAdmin = approve === false ? 'N' : 'Y';

        ShopService.getReqShops(user?.id, cmpId)
            .then((response) => {
                const shops = response.data.map((item, index) => {
                    return {
                        branch_CODE: item.branch_CODE,
                        branch_NAME: item.branch_NAME
                    };
                });
                setSelectedFromShop(shops);
                // setRecBranches(shops);
                setFillSelectedFromShop(shops);
            })
            .catch((e) => {
                console.log(e);
            });

    };

    useEffect(() => {
        const result = selectedFromShop.filter((item) => {
            if (!searchBankingBranchCode.includes('\\')) {
                return (
                    (item.branch_CODE && item.branch_CODE.toLowerCase().match(searchBankingBranchCode.toLowerCase())) ||
                    (item.branch_NAME && item.branch_NAME.toLowerCase().match(searchBankingBranchCode.toLowerCase()))
                );
            } else return '';
        });
        setFillSelectedFromShop(result);
    }, [searchBankingBranchCode, selectedFromShop]);

    useEffect(() => {
        const result = allUsers.filter((item) => {
            if (!searchUsers.includes('\\')) {
                return (
                    item.userName && item.userName.toLowerCase().match(searchUsers.toLowerCase())
                )
            } else return ''
        });
        setFilteredUsers(result)
    }, [searchUsers, allUsers]);

    const showUsersModal = () => {
        setUsersModal(true);
    }

    const showBankerModal = () => {
        if (bankedBranchCode === '') {
            failureHandler({ title: 'No Branch Selected', text: 'You must select branch first' })
        }
        else {
            setAllUsers(allUserBranches.filter(item => item.branchCode === bankedBranchCode && item.userName !== user?.username));
            setFilteredUsers(allUserBranches.filter(item => item.branchCode === bankedBranchCode && item.userName !== user?.username));
            setBankerModal(true);
        }

    }

    const selectManager = (row) => {
        setManager(row.userName);
        setUsersModal(false);
    }

    const selectBanker = (row) => {
        setBankedBy(row.userName);
        setBankerModal(false);
    }
    //called upon selected the receipts that are supposed to be handed over
    const selectReceiptRows = (row) => {
        setSelectedReceipts(row.selectedRows);
        let arr = row.selectedRows;
        if (arr.length > 0) {
            let sum = 0;

            for (var i = 0; i < arr.length; i++) {
                sum = sum + Number(arr[i].lcAmount);
            }

            setTotalAmount(sum);
        }
        else {
            setTotalAmount('');
        }
    }
    const handReceipts = () => {
        if (manager === '' || manager === null || manager === undefined) {
            failureHandler({ title: 'No Manager Selected', text: 'You must select the manager to hand the receipts over to.' })
        }
        else {
            //checking how many receipts are selected for handing over
            let lenSelected = selectedReceipts.length;
            //checking how many receipts we done for that brach for that particular selected date
            let lenDoneReceipts = allUserReceipts.length;
            //cheking if they do match
            if (lenDoneReceipts === lenSelected) {
                //if they match, go ahead and post
                postUnhandedReceipts();
            }
            else {
                //check how many are left out and warn the user
                let diff = lenDoneReceipts - lenSelected;

                Swal.fire({
                    title: "Less Receipts",
                    text: "Receipts done for this day were " + lenDoneReceipts + " and yet you have chose to only hand over " + lenSelected + " leaving out " + diff + ". Do you wish to proceed?",
                    type: "warning",
                    showCancelButton: true,
                    confirmButtonColor: "#917917",
                    confirmButtonText: "Yes, Proceed!",
                    cancelButtonText: "No, cancel!",
                    closeOnConfirm: false,
                    closeOnCancel: false

                }).then((result) => {
                    if (result.isConfirmed) {
                        postUnhandedReceipts();
                    }
                });
            }
        }
    }

    const postUnhandedReceipts = () => {
        var data = {
            cmpId: cmpId,
            docDate: new Date(receiptDate),
            branchCode: bankingBranchCode,
            totalAmount: totalAmount,
            approvedAmount: null,
            handedTo: manager,
            createdBy: user?.username,
            createdDate: new Date(),
            modifiedBy: user?.username,
            modifiedDate: new Date(),
            approvedBy: null,
            approvedDate: null,
            approvalComments: null
        };

        userService.postHandedReceipts(data)
            .then((res) => {
                let hdo_id = res.data.hdoId;
                let count = 0;
                selectedReceipts.map((item, index) => {
                    var data1 = {
                        hdoId: hdo_id,
                        cmpId: cmpId,
                        rhdId: item.rhdId,
                        accountCode: item.accountCode,
                        currencyCode: item.currencyCode,
                        fcAmount: item.fcAmount,
                        lcAmount: item.lcAmount,
                        createdBy: user?.username,
                        createdDate: new Date(),
                        modifiedBy: user?.username,
                        modifiedDate: new Date(),
                    }
                    userService.postHandedReceiptDetails(data1)
                        .then((response) => {
                            // setFillUserBranchReceipts(it=>it.rhdId!=item.rhdId);
                            count = count + 1;
                            let hdd_id = response.data.hddId;
                            userService.saveHeaderHdoId(item.rhdId, hdo_id)
                                .then((re) => {
                                    successHandler({ title: count, text: 'Submitted successfully' })
                                }).catch((e) => {
                                    failureHandler({ title: 'Error', text: e });
                                });
                        }).catch((e) => {
                            failureHandler({ title: 'Error', text: e });
                        });
                });
                ShowCompanyReceipts();
                setFillUserBranchReceipts([]);
                setAllUserReceipts([]);
                setHideDetails('hidden');
                setManager('');
                setTotalAmount('');
                setBankingBranchCode('');
                setBankingBranchName('');
                setReceiptDate('');

            }).catch((e) => {
                failureHandler({ title: 'Error', text: e });
            })
    };

    const defaultSelectedRows = useCallback((row, index) => {
        return row[0] === index;
    }, []);

    const preApproval = () => {
        if (selectedUnapproved?.totalAmount === '' || selectedUnapproved?.totalAmount === 0 || selectedUnapproved?.totalAmount === null || selectedUnapproved?.totalAmount === undefined) {
            failureHandler({ title: 'Receipts not Selected', text: 'No receipts selected for approval.' })
        }
        else if (approvalComments === '' || approvalComments === null || approvalComments === undefined) {
            failureHandler({ title: 'No Approval Comments', text: 'You must provide approval comments before you can proceed' })
        }
        else {
            Swal.fire({
                title: "Proceed",
                text: "Are you sure you want to proceed with the approval?",
                type: "warning",
                showCancelButton: true,
                confirmButtonColor: "#917917",
                confirmButtonText: "Yes, Proceed!",
                cancelButtonText: "No, cancel!",
                closeOnConfirm: false,
                closeOnCancel: false

            }).then((result) => {
                if (result.isConfirmed) {
                    putUnhandedReceipts();
                }
            });
        }
    }

    const putUnhandedReceipts = () => {
        var data = {
            cmpId: selectedUnapproved?.cmpId,
            docDate: new Date(selectedUnapproved?.docDate),
            branchCode: selectedUnapproved?.branchCode,
            totalAmount: selectedUnapproved?.totalAmount,
            approvedAmount: selectedUnapproved?.totalAmount,
            handedTo: selectedUnapproved?.handedTo,
            createdBy: selectedUnapproved?.createdBy,
            createdDate: new Date(selectedUnapproved?.createdDate),
            modifiedBy: user?.username,
            modifiedDate: new Date(),
            approvedBy: user?.username,
            approvedDate: new Date(),
            approvalComments: approvalComments
        };

        userService.putHandedReceipts(selectedUnapproved?.hdoId, data)
            .then((res) => {
                setSelectedUnapproved([]);
                setUnapprovedDetails([]);
                successHandler({ title: 'Approved', text: 'The handed receipts have been approved successfully' });
                fillUnapprovedHanded();
                setApprovalComments('');
            }).catch((e) => {
                failureHandler({ title: 'Error', text: e })
            });

    };

    const selectReceiptDates = (row) => {

        setFilteredReceipts([]);
        if (row.selectedRows.length > 0) {
            setBankingDate(row.selectedRows[0]?.receiptDate);



            userService.getAllocatedForBanking(user?.username, moment(new Date(row.selectedRows[0]?.receiptDate)).format('DD-MMM-YYYY'))
                .then((res) => {

                    let tot = 0;
                    let arr1 = assignedRecepts.filter((item) => moment(new Date(item.docDate)).format('DD/MM/YYYY') === moment(new Date(row.selectedRows[0]?.receiptDate)).format('DD/MM/YYYY'));
                    let issued = Number(res.data);

                    for (var i = 0; i < arr1.length; i++) {
                        tot = tot + Number(arr1[i]?.lcAmount)
                    }
                    let bal = tot - issued;

                    setTotalIssued(issued);
                    setTotalBalance(bal);

                    setTotalToBank(tot);
                }).catch((e) => {
                    failureHandler({ title: 'Error', text: e })
                });

            setFilteredReceipts(assignedRecepts.filter((item) => moment(new Date(item.docDate)).format('DD/MM/YYYY') === moment(new Date(row.selectedRows[0]?.receiptDate)).format('DD/MM/YYYY')));
        }
    };

    const selectforBanking = (row) => {
        setClearRows(false);
        if (row.selectedRows.length === 0) {
            setBankedAmount('');
            setSelectedFilteredReceipts([])
        }
        else {
            setSelectedFilteredReceipts(row.selectedRows);

            let arr = row.selectedRows;

            let sum = 0;

            for (var i = 0; i < arr.length; i++) {
                sum = sum + Number(arr[i].lcAmount);
            }

            setBankedAmount(sum);


        }
    }

    const showAccountCodesModal = () => {
        setSearchBankAccounts('');
        setBankingAccountsModal(true);
    };

    const setBankDetails = (row) => {
        setBankingAccountCode(row.accountcode);
        setBankingAccountName(row.accountname);
        //setTotalAmountBanked(0.00);
        setBankingAccountsModal(false);
    };

    useEffect(() => {
        const result = nonCollectionAccounts.filter((item) => {
            if (!searchBankAccounts.includes('\\')) {
                return (
                    (item.accountcode && item.accountcode.toString().toLowerCase().match(searchBankAccounts.toLowerCase())) ||
                    (item.accountname && item.accountname.toLowerCase().match(searchBankAccounts.toLowerCase()))
                );
            } else return '';
        });
        setFillBankAccounts(result);
    }, [searchBankAccounts, nonCollectionAccounts]);

    const validateBatch = (e) => {
        if (bankingAccountCode === '' || bankingAccountCode === null || bankingAccountCode === undefined) {
            failureHandler({ title: 'No Bank Selected', text: 'You must select bank' })
        }
        else if (bankedBranchCode === '' || bankedBranchCode === null || bankedBranchCode === undefined) {
            failureHandler({ title: 'No Shop Selected', text: 'You must select shop' })
        }
        else if (bankedBy === '' || bankedBy === null || bankedBy === undefined) {
            failureHandler({ title: 'No Person Selected', text: 'Select the person that will do the banking' })
        }
        else {
            Swal.fire({
                title: "Confirm",
                text: "You have chosen to hand " + bankedBy + " Ksh. " + bankedAmount + " to bank at " + bankingAccountName + ". Do you wish to proceed?",
                type: "warning",
                showCancelButton: true,
                confirmButtonColor: "#917917",
                confirmButtonText: "Yes, Proceed!",
                cancelButtonText: "No, cancel!",
                closeOnConfirm: false,
                closeOnCancel: false

            }).then((result) => {
                if (result.isConfirmed) {
                    postBankingReceipts(e);
                }
            });
        }
    };

    const postBankingReceipts = (e) => {
        e.preventDefault();
        var data = {
            tranCode: bankingTranCode,
            docDate: moment(bankingDate).format('DD-MMM-YYYY'),
            cmpId: cmpId
        };

        console.log(data);

        userService.getBankingDocNumber(data)
            .then((data) => {
                let doc_number = data.data;
                if (doc_number === '') {
                    failureHandler({ title: 'No Serial Numbers', type: 'danger', text: 'Document Serial Numbers have not been set for the company for transaction code ' + bankingTranCode + '. Please, liaise with the administrator' });
                }
                else {
                    setBankingDocNumber(doc_number);
                    var data1 = {
                        cmpId: cmpId,
                        fromAccountCode: selectedFilteredReceipts[0]?.accountCode,
                        toAccountCode: bankingAccountCode,
                        docDate: new Date(bankingDate),
                        tranCode: bankingTranCode,
                        docNumber: Number(doc_number),
                        branchCode: bankedBranchCode,
                        currencyCode: 'KSH',
                        totalLcAmount: bankedAmount,
                        createdBy: user?.username,
                        modifiedBy: user?.username,
                    }

                    userService.postReceiptBankHeader(data1)
                        .then((respose) => {
                            let rbh_id = respose.data.rbhId;
                            selectedFilteredReceipts.map((item, index) => {
                                var data2 = {
                                    rbhId: rbh_id,
                                    cmpId: cmpId,
                                    rhdId: item.rhdId,
                                    accountCode: item.accountCode,
                                    currencyCode: 'KSH',
                                    fcAmount: item.fcAmount,
                                    lcAmount: item.lcAmount,
                                    createdBy: user?.username,
                                    modifiedBy: user?.username
                                }
                                userService.postReceiptBankDetails(data2)
                                    .then((resp) => {
                                        var d3 = {
                                            hddId: item.hddId,
                                            cmpId: cmpId,
                                            bankedBy: bankedBy,
                                            bankBatchId: rbh_id
                                        }
                                        userService.updateHandedDetails(d3)
                                            .then((rs) => {

                                                successHandler({ title: 'Receipts Processed', type: 'success', text: 'Receipts processed successfully. Please search for batch ID ' + rbh_id + ' for further action' });
                                                ReceiptBankingHandOver();
                                                setBankedAmount('');
                                                setBankedBy('');
                                                setSelectedFilteredReceipts([]);

                                            }).catch((e) => {
                                                console.log(e)
                                            })



                                    }).catch((e) => {
                                        console.log(e);
                                    });
                            });

                            setClearRows(true);

                            getUnapprovedBatches();
                            getApprovedBatches();

                        }).catch((e) => {
                            failureHandler({ title: 'Error', type: 'danger', text: e });
                        });
                }
            }).catch((e) => {
                failureHandler({ title: 'Error', type: 'danger', text: e });
            });

    };

    const getUnapprovedBatches = () => {
        userService.getUnapprovedBatches(cmpId, user?.username)
            .then((res) => {
                setUnapprovedBatches(res.data);
                setFilterUnapprovedBatches(res.data);
            }).catch((e) => {
                console.log(e)
            })
    }

    const getApprovedBatches = () => {
        userService.getApprovedBatches(cmpId, user?.username)
            .then((res) => {
                setApprovedBatches(res.data);
                setFilterApprovedBatches(res.data);
            }).catch((e) => {
                console.log(e)
            })
    };

    const getVerifiedBatches = () => {
        userService.getApprovedBatches(cmpId, user?.username)
            .then((res) => {
                setApprovedBatches(res.data);
                setFilterApprovedBatches(res.data);
            }).catch((e) => {
                console.log(e)
            })
    };

    useEffect(() => {
        const result = unapprovedBatches.filter((item) => {
            if (!searchUnapprovedBatches.includes('\\')) {
                return (
                    item.rbhId && item.rbhId.toString().toLowerCase().match(searchUnapprovedBatches.toLowerCase())
                )
            } else return ''
        });
        setFilterUnapprovedBatches(result);
    }, [unapprovedBatches, searchUnapprovedBatches]);

    useEffect(() => {
        const result = approvedBatches.filter((item) => {
            if (!searchApprovedBatches.includes('\\')) {
                return (
                    (item.rbhId && item.rbhId.toString().toLowerCase().match(searchApprovedBatches.toLowerCase())) ||
                    (item.branchCode && item.branchCode.toString().toLowerCase().match(searchApprovedBatches.toLowerCase())) ||
                    (item.toAccountCode && item.toAccountCode.toString().toLowerCase().match(searchApprovedBatches.toLowerCase())) ||
                    (item.toAccountName && item.toAccountName.toString().toLowerCase().match(searchApprovedBatches.toLowerCase())) ||
                    (item.bankedBy && item.bankedBy.toLowerCase().match(searchApprovedBatches.toLowerCase()))
                )
            } else return ''
        });
        setFilterApprovedBatches(result);
    }, [approvedBatches, searchApprovedBatches]);

    const showBatchDetails = (row) => {
        setSelectedBatch(row.selectedRows);
        let arr = nonCollectionAccounts.filter(item => item.accountcode === row.selectedRows[0]?.toAccountCode);
        setBankedAt(arr[0]?.accountname);
        setTotalBanked(row.selectedRows[0]?.totalLcAmount);
        userService.getBankedReceipts(cmpId, row.selectedRows[0]?.rbhId)
            .then((re) => {
                setBankedReceipts(re.data);

            }).catch((e) => {

            });
    };

    const showApprovedBatchDetails = (row) => {
        setSelectedApprovedBatch(row.selectedRows);
        userService.getBankedReceipts(cmpId, row.selectedRows[0]?.rbhId)
            .then((re) => {
                setApprovedBankedReceipts(re.data);

            }).catch((e) => {

            });
    };

    const uploadAttachment = (e) => {
        setSavingImage(true);
        userService.uploadBankReceipt(e.target.files[0])
            .then((response) => {
                setReceiptUrl(response.data.fileName);
                setSavingImage(false);
            })
            .catch((e) => {
                console.log(e);
                setSavingImage(false);
                failureHandler({ title: 'Upload Failed', text: 'could not upload the document' });
            });
    };

    const validateApproval = (e) => {
        if (totalBanked === '' || totalBanked === null || totalBanked === undefined || totalBanked === 0) {
            failureHandler({ title: 'Error', text: 'Receipts not selected or wrong amounts specified as total banked' });
        }
        else if (receiptUrl === '' || receiptUrl === null || receiptUrl === undefined) {
            failureHandler({ title: 'No File', text: 'Attachement has not been selected' });
        }
        else {
            setComments('');
            setBankedApprovalModal(true);
        }
    }
    const continueApproval = (e) => {
        if (comments === '' || comments === null || comments === undefined) {
            failureHandler({ title: 'Comments Needed', text: 'You must provide approval comments' });
        }
        else {
            var data1 = {
                cmpId: selectedBatch[0]?.cmpId,
                fromAccountCode: selectedBatch[0]?.fromAccountCode,
                toAccountCode: selectedBatch[0]?.toAccountCode,
                docDate: new Date(selectedBatch[0]?.docDate),
                tranCode: selectedBatch[0]?.tranCode,
                docNumber: selectedBatch[0]?.docNumber,
                branchCode: selectedBatch[0]?.branchCode,
                currencyCode: selectedBatch[0]?.currencyCode,
                totalLcAmount: selectedBatch[0]?.totalLcAmount,
                createdBy: selectedBatch[0]?.createdBy,
                createdDate: new Date(selectedBatch[0]?.createdDate),
                modifiedBy: user?.username,
                approvedBy: user?.username,
                approvedDate: new Date(),
                approvalComments: comments,
                attachedDocument: receiptUrl
            }

            userService.putReceiptBankHeader(selectedBatch[0]?.rbhId, data1)
                .then((respose) => {
                    setComments('');
                    setReceiptUrl('')
                    setBankedAt('');
                    setTotalBanked('');
                    var d = {
                        rbhId: selectedBatch[0]?.rbhId,
                        docDate: moment(new Date(selectedBatch[0]?.docDate)).format('DD-MMM-YYYY'),
                        cmpId: selectedBatch[0]?.cmpId,
                        user: user?.username
                    }
                    console.log(d);
                    userService.postReceiptBanking(d)
                        .then((data) => {
                            successHandler({ title: 'Approved', text: 'The Batch has been approved and posted successfully' });
                            getUnapprovedBatches();
                            getApprovedBatches();
                            setBankedApprovalModal(false);
                        }).catch((e) => {
                            failureHandler({ title: 'Error', text: e });
                        });

                }).catch((e) => {
                    failureHandler({ title: 'Error', text: e });
                });
        }
    }

    const changeBankedAmount = (val) => {
        if (totalToBank===''||Number(totalToBank)<=0) {
         failureHandler({title:'Error', text:'Total amount to be banked cannot be null or less than or equal to 0'});
        } else {
          // let totalPayable=sums.reduce((accumulator, current) => accumulator + current.total_CASH_SALE_PRICE * current.cmp_ID, 0);
          if (val <= totalBalance) {
            setBankedAmount(val);
          }
        }
      };

    const companyReceiptsColumns = [
        {
            name: 'Payee',
            selector: (row) => row.payeeName,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Receipt Mode',
            selector: (row) => row.modeOfReceipt,
            sortable: true,
            width: '10rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Receipt Amount',
            selector: (row) => row.lcAmount,
            sortable: true,
            width: '10rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Receipt Date',
            selector: (row) => moment(row.docDate).format('DD/MM/YYYY'),
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Branch Code',
            selector: (row) => row.branchCode,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Cust Code',
            selector: (row) => row.custCode,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Customer Name',
            selector: (row) => row.custName,
            sortable: true,
            width: '12rem',
            style: { justifyContent: 'left' }
        },
    ];

    const bankingBranchCOlumns = [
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
                        onClick={() => SelectReceiptBranch(row)}
                    >
                        select Shop
                    </Button>
                </div>
            )
        }
    ];

    const bankedBranchCOlumns = [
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
                        onClick={() => SelectBankBranch(row)}
                    >
                        select Shop
                    </Button>
                </div>
            )
        }
    ];

    const usersColumns = [
        {
            name: 'User Name',
            selector: (row) => row.userName,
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
                        onClick={() => selectManager(row)}
                    >
                        select User
                    </Button>
                </div>
            )
        }
    ];

    const bankerColumns = [
        {
            name: 'User Name',
            selector: (row) => row.userName,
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
                        onClick={() => selectBanker(row)}
                    >
                        select User
                    </Button>
                </div>
            )
        }
    ];

    const handedReceiptsNotApproved = [
        {
            name: 'Handed By',
            selector: (row) => row.createdBy,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },

        {
            name: 'Date Handed',
            selector: (row) => moment(row.docDate).format('DD/MM/YYYY'),
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },

        {
            name: 'Branch Code',
            selector: (row) => row.branchCode,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },

        {
            name: 'Total Amount',
            selector: (row) => row.totalAmount,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        }
    ];

    const handedDetailsColums = [
        {
            name: 'Receipt Id',
            selector: (row) => row.rhdId,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },

        {
            name: 'Account Code',
            selector: (row) => row.accountCode,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },

        {
            name: 'Currency Code',
            selector: (row) => row.currencyCode,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },

        {
            name: 'Amount',
            selector: (row) => row.lcAmount,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        }
    ];

    const rctDatesColumns = [
        {
            name: 'Date',
            selector: (row) => moment(row.receiptDate).format('DD/MM/YYYY'),
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
    ];

    const filteredRctByDatesColumns = [
        {
            name: 'Receipt ID',
            selector: (row) => row.rhdId,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Amount',
            selector: (row) => row.lcAmount,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Submitted By',
            selector: (row) => row.createdBy,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
    ];

    const bankedReceiptsColumns = [
        {
            name: 'Receipt ID',
            selector: (row) => row.rhdId,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Amount',
            selector: (row) => row.lcAmount,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
    ];

    const bankingAccountsColumns = [
        {
            name: 'Code',
            selector: (row) => row.accountcode,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Name',
            selector: (row) => row.accountname,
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
                        onClick={() => setBankDetails(row)}
                    >
                        Select Bank
                    </Button>
                </div>
            )
        }
    ];

    const unApprovedBatchesColumns = [
        {
            name: 'Batch#',
            selector: (row) => row.rbhId,
            sortable: true,
            width: '4rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Doc Date',
            selector: (row) => moment(row.docDate).format('DD/MM/YYYY'),
            sortable: true,
            width: '6rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Total Amount',
            selector: (row) => row.totalLcAmount,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        }
    ];

    const approvedBatchesColumns = [
        {
            name: 'Batch#',
            selector: (row) => row.rbhId,
            sortable: true,
            width: '4rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Doc Date',
            selector: (row) => moment(row.docDate).format('DD/MM/YYYY'),
            sortable: true,
            width: '6rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Banked At',
            selector: (row) => row.toAccountName,
            sortable: true,
            width: '10rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Total Amount',
            selector: (row) => row.totalLcAmount,
            sortable: true,
            width: '7rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Tran Code',
            selector: (row) => row.tranCode,
            sortable: true,
            width: '6rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Doc Number',
            selector: (row) => row.docNumber,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Branch',
            selector: (row) => row.branchCode,
            sortable: true,
            width: '4rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Approved By',
            selector: (row) => row.approvedBy,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Approved Date',
            selector: (row) => moment(row.approvedDate).format('DD/MM/YYYY'),
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Approval Comments',
            selector: (row) => row.approvalComments,
            sortable: true,
            width: '14rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Banked By',
            selector: (row) => row.bankedBy,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },

    ];

    return (
        <React.Fragment>
            {currUser && currUser?.id ? (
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
                                                        <i className="mr-2 px-2"><GripHorizontal size={20} /></i>
                                                        Unhanded Receipts
                                                    </Link>
                                                </li>

                                                <li className="nav-item">
                                                    <Link
                                                        to="#"
                                                        className={`tab-fonts ${activeProfileTab === 'unbanked' ? profileTabActiveClass : profileTabClass}`}
                                                        onClick={() => {
                                                            setActiveProfileTab('unbanked');
                                                        }}
                                                        id="unbanked"
                                                    >
                                                        <i className="mr-2 px-2"><Bank size={20} /></i>
                                                        Unbanked Receipts
                                                    </Link>
                                                </li>
                                                <li className="nav-item">
                                                    <Link
                                                        to="#"
                                                        className={`tab-fonts ${activeProfileTab === 'banked' ? profileTabActiveClass : profileTabClass}`}
                                                        onClick={() => {
                                                            setActiveProfileTab('banked');
                                                        }}
                                                        id="banked"
                                                    >
                                                        <i className="mr-2 px-2"><Bank2 size={20} /></i>
                                                        Banked Collections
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
                                                <Col sm={12}>
                                                    <div className="fieldset">
                                                        <div className="legend text-dark" style={{ fontSize: '13px' }}>

                                                        </div>

                                                        <form autocomplete="off">

                                                            <Row>
                                                                <Col sm={2}>
                                                                    <div className="form-group pb-2 fill">
                                                                        <label className="lb-md small-fonts" htmlFor="branchName">
                                                                            Branch
                                                                        </label>
                                                                        <input
                                                                            type="text"
                                                                            className="form-ins-input-s input1 readonly"
                                                                            name="branchName"
                                                                            placeholder="Click to Search"
                                                                            value={bankingBranchCode}
                                                                            readOnly
                                                                            onClick={() => showBankingBranchModal()}
                                                                        />
                                                                    </div>
                                                                </Col>
                                                                <Col sm={2}>
                                                                    <div className="form-group pb-2 fill">
                                                                        <label className="lb-md" htmlFor="bankingAccountName" style={{ color: "white" }}>
                                                                            <small className="text-danger"> </small>  .
                                                                        </label>
                                                                        <input
                                                                            type="text"
                                                                            className="form-ins-input-s input1 readonly"
                                                                            name="bankingAccountName"
                                                                            value={bankingBranchName}
                                                                            readOnly


                                                                        />
                                                                    </div>
                                                                </Col>
                                                                <Col sm={2}>
                                                                    <div className="form-group fill pb-2">
                                                                        <Row>
                                                                            <Col sm={12}>
                                                                                <label className="lb-md" htmlFor="quoteDate">
                                                                                    Receipt Date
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
                                                                                    maxDate={maximumDate}
                                                                                    selected={receiptDate}
                                                                                    onChange={(date, e) => {
                                                                                        setReceiptDate(date);
                                                                                        FilterUserReceipts(date, 'D');
                                                                                    }}
                                                                                />
                                                                            </Col>
                                                                        </Row>

                                                                    </div>
                                                                </Col>
                                                                <Col sm={2} hidden={hideDetails}>
                                                                    <div className="form-group pb-2 fill">
                                                                        <label className="lb-md small-fonts" htmlFor="manager">
                                                                            Manager
                                                                        </label>
                                                                        <input
                                                                            type="text"
                                                                            className="form-ins-input-s input1 readonly"
                                                                            name="manager"
                                                                            placeholder="Select Manager"
                                                                            value={manager}
                                                                            readOnly
                                                                            onClick={() => showUsersModal()}
                                                                        />
                                                                    </div>
                                                                </Col>
                                                                <Col sm={2} hidden={hideDetails}>
                                                                    <div className="form-group pb-2 fill">
                                                                        <label className="lb-md small-fonts" htmlFor="totalAmount">
                                                                            Total Amount
                                                                        </label>
                                                                        <input
                                                                            type="number"
                                                                            className="form-ins-input-s input1 readonly"
                                                                            name="totalAmount"
                                                                            value={totalAmount}
                                                                            readOnly

                                                                        />
                                                                    </div>
                                                                </Col>
                                                                <Col sm={2} hidden={hideDetails}>
                                                                    <div className="form-group pb-2 fill">
                                                                        <label className="lb-md" htmlFor="OtherEMail ">
                                                                            <small className="text-danger"> </small>
                                                                        </label>
                                                                        <input
                                                                            style={{ backgroundColor: '#15a15b', color: 'white' }}
                                                                            type="button"
                                                                            className="form form-control form-control-sm btn-sm btn-round"
                                                                            id="Submit"
                                                                            name="Submit"
                                                                            value="Submit"
                                                                            disabled={selectedReceipts.length > 0 ? '' : true}
                                                                            onClick={() => handReceipts()}

                                                                        />
                                                                    </div>
                                                                </Col>
                                                            </Row>
                                                        </form>
                                                        <Row>
                                                            <Col sm={12}>
                                                                <DataTable
                                                                    columns={companyReceiptsColumns}
                                                                    data={fillUserBranchReceipts}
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

                                                                    selectableRows
                                                                    //selectableRowsSingle
                                                                    selectableRowsHighlight
                                                                    onSelectedRowsChange={selectReceiptRows}
                                                                    subHeaderComponent={

                                                                        <input
                                                                            type="text"
                                                                            className="form-control w-25"
                                                                            placeholder="Search..."
                                                                            autoFocus
                                                                            value={searchUserReceipts}
                                                                            onChange={(e) => setSearchUserReceipts(e.target.value)}
                                                                        />
                                                                    }
                                                                    customStyles={estilos}
                                                                ></DataTable>
                                                            </Col>
                                                        </Row>
                                                    </div>
                                                </Col>
                                            </Row>
                                            <Row className='mt-4'>
                                                <Col sm={6}>
                                                    <div className="fieldset">
                                                        <div className="legend text-dark" style={{ fontSize: '13px' }}>
                                                            Handed Receipts Awaiting Approval
                                                        </div>
                                                        <DataTable
                                                            columns={handedReceiptsNotApproved}
                                                            data={filterUnapprovedHanded}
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
                                                            selectableRows
                                                            selectableRowsSingle
                                                            selectableRowsHighlight
                                                            selectableRowSelected={defaultSelectedRows}
                                                            onSelectedRowsChange={showSelectedDetails}
                                                            subHeaderComponent={

                                                                <input
                                                                    type="text"
                                                                    className="form-control w-25"
                                                                    placeholder="Search..."
                                                                    autoFocus
                                                                    value={searchUserReceipts}
                                                                    onChange={(e) => setSearchUserReceipts(e.target.value)}
                                                                />
                                                            }
                                                            customStyles={estilos}
                                                        ></DataTable>
                                                    </div>
                                                </Col>
                                                <Col sm={6}>
                                                    <div className="fieldset">
                                                        <div className="legend text-dark" style={{ fontSize: '13px' }}>
                                                            Details
                                                        </div>
                                                        <DataTable
                                                            columns={handedDetailsColums}
                                                            data={unapprovedDetails}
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
                                                        <Row>
                                                            <Col sm={4} >
                                                                <div className="form-group pb-2 fill">
                                                                    <label className="lb-md small-fonts" htmlFor="totalAmount">
                                                                        Total Receipt Amount
                                                                    </label>
                                                                    <input
                                                                        type="number"
                                                                        className="form-ins-input-s input1 readonly"
                                                                        name="totalAmount"
                                                                        value={selectedUnapproved?.totalAmount}
                                                                        readOnly

                                                                    />
                                                                </div>
                                                            </Col>

                                                            <Col sm={6}>
                                                                <div className="form-group fill pb-2">
                                                                    <label className="lb-md small-fonts" htmlFor="approvalComments">
                                                                        <small className="text-danger"></small>Approval Comments
                                                                    </label>
                                                                    <textarea
                                                                        className="form-ins-input-s"
                                                                        id="approvalComments"
                                                                        name="approvalComments"
                                                                        rows="2"
                                                                        placeholder="Approval Comments"
                                                                        value={approvalComments}
                                                                        onChange={(e) => setApprovalComments(e.target.value)}
                                                                    />
                                                                </div>
                                                            </Col>
                                                        </Row>
                                                        <Row>
                                                            <Col sm={4}>
                                                                <div className="form-group pb-2 fill">
                                                                    <label className="lb-md" htmlFor="OtherEMail ">
                                                                        <small className="text-danger"> </small>
                                                                    </label>
                                                                    <input
                                                                        style={{ backgroundColor: '#15a15b', color: 'white' }}
                                                                        type="button"
                                                                        className="form form-control form-control-sm btn-sm btn-round"
                                                                        id="Approve"
                                                                        name="Approve"
                                                                        value="Approve"
                                                                        onClick={() => preApproval()}

                                                                    />
                                                                </div>
                                                            </Col>
                                                        </Row>
                                                    </div>
                                                </Col>

                                            </Row>
                                        </div>
                                    </div>
                                    <div className={activeProfileTab === 'unbanked' ? profilePanActiveClass : profilePanClass} id="unbanked">
                                        <div>
                                            <Row className='mt-4'>
                                                <Col sm={3}>
                                                    <div className="fieldset">
                                                        <div className="legend text-dark" style={{ fontSize: '13px' }}>
                                                            Receipt Dates
                                                        </div>
                                                        <DataTable
                                                            columns={rctDatesColumns}
                                                            data={receiptDates}
                                                            dense
                                                            fixedHeader

                                                            striped
                                                            highlightOnHover
                                                            bordered
                                                            size="sm"
                                                            selectableRows
                                                            selectableRowsSingle
                                                            selectableRowsHighlight
                                                            selectableRowSelected={defaultSelectedRows}
                                                            onSelectedRowsChange={selectReceiptDates}

                                                            customStyles={estilos}
                                                        ></DataTable>
                                                    </div>
                                                </Col>
                                                <Col sm={9}>
                                                    <div className="fieldset">
                                                        <div className="legend text-dark" style={{ fontSize: '13px' }}>
                                                            Receipts For Banking
                                                        </div>
                                                        <Row>
                                                            <Col sm={8}>
                                                                <Row>
                                                                    <DataTable
                                                                        columns={filteredRctByDatesColumns}
                                                                        data={filteredReceipts}
                                                                        dense
                                                                        fixedHeader
                                                                        pagination
                                                                        paginationPerPage={5}
                                                                        paginationRowsPerPageOptions={[5, 10, 15]}
                                                                        striped
                                                                        highlightOnHover
                                                                        bordered
                                                                        size="sm"
                                                                        //selectableRows
                                                                        //selectableRowsHighlight
                                                                        // onSelectedRowsChange={selectforBanking}
                                                                        customStyles={estilos}
                                                                       // clearSelectedRows={clearRows}

                                                                    ></DataTable>
                                                                </Row>
                                                                <Row>
                                                                    <Col sm={4}>
                                                                        <div className="form-group pb-2 fill">
                                                                            <label className="lb-md small-fonts" htmlFor="bankedAmount">
                                                                                Total Amount
                                                                            </label>
                                                                            <input
                                                                                type="number"
                                                                                className="form-ins-input-s input1 readonly"
                                                                                name="bankedAmount"
                                                                                value={totalToBank}
                                                                                readOnly

                                                                            />
                                                                        </div>
                                                                    </Col>
                                                                    <Col sm={4}>
                                                                        <div className="form-group pb-2 fill">
                                                                            <label className="lb-md small-fonts" htmlFor="bankedAmount">
                                                                                Total Issued
                                                                            </label>
                                                                            <input
                                                                                type="number"
                                                                                className="form-ins-input-s input1 readonly"
                                                                                name="bankedAmount"
                                                                                value={totalIssued}
                                                                                readOnly

                                                                            />
                                                                        </div>
                                                                    </Col>
                                                                    <Col sm={4}>
                                                                        <div className="form-group pb-2 fill">
                                                                            <label className="lb-md small-fonts" htmlFor="bankedAmount">
                                                                                Balance
                                                                            </label>
                                                                            <input
                                                                                type="number"
                                                                                className="form-ins-input-s input1 readonly"
                                                                                name="bankedAmount"
                                                                                value={totalBalance}
                                                                                readOnly

                                                                            />
                                                                        </div>
                                                                    </Col>
                                                                </Row>
                                                            </Col>
                                                            <Col sm={4}>
                                                                <Row>
                                                                    <Col sm={12}>
                                                                        <div className="form-group fill pb-2">
                                                                            <label className="lb-md small-fonts" htmlFor="bankAccount">
                                                                                Bank
                                                                            </label>
                                                                            <input
                                                                                type="text"
                                                                                className="form-ins-input-s input1 readonly"
                                                                                id="bankAccount"
                                                                                name="bankAccount"
                                                                                placeholder="Click to Search"
                                                                                value={bankingAccountName}
                                                                                onClick={() => showAccountCodesModal()}

                                                                            />
                                                                        </div>

                                                                    </Col>
                                                                </Row>
                                                                <Row>
                                                                    <Col sm={12}>
                                                                        <div className="form-group pb-2 fill">
                                                                            <label className="lb-md small-fonts" htmlFor="branchName">
                                                                                Shop
                                                                            </label>
                                                                            <input
                                                                                type="text"
                                                                                className="form-ins-input-s input1 readonly"
                                                                                name="branchName"
                                                                                placeholder="Click to Search"
                                                                                value={bankedBranchName}
                                                                                readOnly
                                                                                onClick={() => showBankedBranchModal()}
                                                                            />
                                                                        </div>
                                                                    </Col>
                                                                </Row>
                                                                <Row>
                                                                    <Col sm={12}>
                                                                        <div className="form-group pb-2 fill">
                                                                            <label className="lb-md small-fonts" htmlFor="bankedAmount">
                                                                                Amount
                                                                            </label>
                                                                            <input
                                                                                type="number"
                                                                                className="form-ins-input-s input1"
                                                                                name="bankedAmount"
                                                                                value={bankedAmount}
                                                                                onChange={(e)=>{changeBankedAmount(e.target.value)}}

                                                                            />
                                                                        </div>
                                                                    </Col>
                                                                </Row>
                                                                <Row>
                                                                    <Col sm={12}>
                                                                        <div className="form-group pb-2 fill">
                                                                            <label className="lb-md small-fonts" htmlFor="bankedBy">
                                                                                Banked By
                                                                            </label>
                                                                            <input
                                                                                type="text"
                                                                                className="form-ins-input-s input1 readonly"
                                                                                name="bankedBy"
                                                                                placeholder="Select"
                                                                                value={bankedBy}
                                                                                readOnly
                                                                                onClick={() => showBankerModal()}
                                                                            />
                                                                        </div>
                                                                    </Col>
                                                                </Row>
                                                                <Row>
                                                                    <Col sm={12}>
                                                                        <div className="form-group pb-2 fill">
                                                                            <label className="lb-md" htmlFor="OtherEMail ">
                                                                                <small className="text-danger"> </small>
                                                                            </label>
                                                                            <input
                                                                                style={{ backgroundColor: '#15a15b', color: 'white' }}
                                                                                type="button"
                                                                                className="form form-control form-control-sm btn-sm btn-round"
                                                                                id="generateBatch"
                                                                                name="generateBatch"
                                                                                value="Generate Batch"
                                                                                disabled={selectedFilteredReceipts.length > 0 ? '' : true}
                                                                                onClick={(e) => validateBatch(e)}

                                                                            />
                                                                        </div>
                                                                    </Col>
                                                                </Row>
                                                            </Col>
                                                        </Row>
                                                    </div>
                                                </Col>
                                            </Row>
                                            <hr />
                                            <Row className='mt-4'>
                                                <Col sm={5}>
                                                    <div className="fieldset">
                                                        <div className="legend text-dark" style={{ fontSize: '13px' }}>
                                                            Pending Batches
                                                        </div>
                                                        <DataTable
                                                            columns={unApprovedBatchesColumns}
                                                            data={filterUnapprovedBatches}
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
                                                            selectableRows
                                                            selectableRowsSingle
                                                            selectableRowsHighlight
                                                            selectableRowSelected={defaultSelectedRows}
                                                            onSelectedRowsChange={showBatchDetails}
                                                            subHeaderComponent={

                                                                <input
                                                                    type="text"
                                                                    className="form-control w-25"
                                                                    placeholder="Search..."
                                                                    autoFocus
                                                                    value={searchUnapprovedBatches}
                                                                    onChange={(e) => setSearchUnapprovedBatches(e.target.value)}
                                                                />
                                                            }
                                                            customStyles={estilos}
                                                        ></DataTable>
                                                    </div>
                                                </Col>
                                                <Col sm={7}>
                                                    <div className="fieldset">
                                                        <div className="legend text-dark" style={{ fontSize: '13px' }}>
                                                            Details
                                                        </div>
                                                        <Row>
                                                            <Col sm={8}>
                                                                <DataTable
                                                                    columns={bankedReceiptsColumns}
                                                                    data={bankedReceipts}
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
                                                            <Col sm={4}>
                                                                <Row>
                                                                    <Col sm={12}>
                                                                        <div className="form-group pb-2 fill">
                                                                            <label className="lb-md small-fonts" htmlFor="bankedAt">
                                                                                Banked At
                                                                            </label>
                                                                            <input
                                                                                type="text"
                                                                                className="form-ins-input-s input1 readonly"
                                                                                name="bankedAt"
                                                                                value={bankedAt}
                                                                                readOnly

                                                                            />
                                                                        </div>
                                                                    </Col>
                                                                </Row>
                                                                <Row>
                                                                    <Col sm={12}>
                                                                        <div className="form-group pb-2 fill">
                                                                            <label className="lb-md small-fonts" htmlFor="bankedBy">
                                                                                Banked By
                                                                            </label>
                                                                            <input
                                                                                type="text"
                                                                                className="form-ins-input-s input1 readonly"
                                                                                name="bankedBy"
                                                                                placeholder="Select"
                                                                                value={bankedReceipts[0]?.bankedBy}
                                                                                readOnly

                                                                            />
                                                                        </div>
                                                                    </Col>
                                                                </Row>
                                                                <Row>
                                                                    <Col sm={12}>
                                                                        <div className="form-group pb-2 fill">
                                                                            <label className="lb-md small-fonts" htmlFor="totalBanked">
                                                                                Total Banked
                                                                            </label>
                                                                            <input
                                                                                type="Number"
                                                                                className="form-ins-input-s input1 readonly"
                                                                                name="totalBanked"
                                                                                value={totalBanked}
                                                                                readOnly

                                                                            />
                                                                        </div>
                                                                    </Col>
                                                                </Row>
                                                                <Row>
                                                                    <Col sm={12}>
                                                                        <div className="form-group pb-2 fill">
                                                                            <label className="lb-md small-fonts" htmlFor="totalBanked">
                                                                                Upload Attachment
                                                                            </label>
                                                                            <input
                                                                                type="file"
                                                                                className="form-ins-input-s"
                                                                                id="consignmentNoteUrl"
                                                                                name="consignmentNoteUrl"
                                                                                onChange={(e) => { setSavingImage(true); uploadAttachment(e) }}
                                                                            />
                                                                        </div>


                                                                    </Col>
                                                                </Row>
                                                                <Row>
                                                                    <Row>
                                                                        {savingImage && <p style={{ color: '#1b50e3' }}>Saving...........</p>}
                                                                    </Row>
                                                                </Row>
                                                                <Row>
                                                                    <Col sm={12}>
                                                                        <div className="form-group pb-2 fill">
                                                                            <label className="lb-md" htmlFor="OtherEMail ">
                                                                                <small className="text-danger"> </small>
                                                                            </label>
                                                                            <input
                                                                                style={{ backgroundColor: '#15a15b', color: 'white' }}
                                                                                type="button"
                                                                                className="form form-control form-control-sm btn-sm btn-round"
                                                                                id="approveBatch"
                                                                                name="approveBatch"
                                                                                value="Approve Batch"

                                                                                onClick={(e) => validateApproval(e)}

                                                                            />
                                                                        </div>
                                                                    </Col>
                                                                </Row>
                                                            </Col>
                                                        </Row>
                                                    </div>
                                                </Col>
                                            </Row>
                                        </div>
                                    </div>
                                    <div className={activeProfileTab === 'banked' ? profilePanActiveClass : profilePanClass} id="banked">
                                        <div>
                                            <Row className='mt-4'>
                                                <Col sm={12}>
                                                    <div className="fieldset">
                                                        <div className="legend text-dark" style={{ fontSize: '13px' }}>
                                                            Verified Batches
                                                        </div>
                                                        <DataTable
                                                            columns={approvedBatchesColumns}
                                                            data={filterApprovedBatches}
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
                                                            selectableRows
                                                            selectableRowsSingle
                                                            selectableRowsHighlight
                                                            selectableRowSelected={defaultSelectedRows}
                                                            onSelectedRowsChange={showApprovedBatchDetails}
                                                            subHeaderComponent={

                                                                <input
                                                                    type="text"
                                                                    className="form-control w-25"
                                                                    placeholder="Search..."
                                                                    autoFocus
                                                                    value={searchApprovedBatches}
                                                                    onChange={(e) => setSearchApprovedBatches(e.target.value)}
                                                                />
                                                            }
                                                            customStyles={estilos}
                                                        ></DataTable>
                                                    </div>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col sm={6}>
                                                    <DataTable
                                                        columns={bankedReceiptsColumns}
                                                        data={approvedBankedReceipts}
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
                                                <Col sm={2}>
                                                    <div className="form-group pb-2 fill">
                                                        <label className="lb-md" htmlFor="OtherEMail ">
                                                            <small className="text-danger"> </small>
                                                        </label>
                                                        <input
                                                            style={{ backgroundColor: '#15a15b', color: 'white' }}
                                                            type="button"
                                                            className="form form-control form-control-sm btn-sm btn-round"
                                                            id="approveBatch"
                                                            name="approveBatch"
                                                            value="View Attachment"

                                                            onClick={() => window.open(API_URLU + `downloadReceipt/${selectedApprovedBatch[0]?.attachedDocument}`, '__blank')}

                                                        />
                                                    </div>
                                                </Col>
                                            </Row>
                                        </div>
                                    </div>


                                </div>


                            </Card.Body>
                        </Card>
                    </Row>

                    {bankingBranchModal === true ? (
                        <Modal
                            size="lg"
                            show={bankingBranchModal}
                            onHide={() => {
                                setBankingBranchModal(false);
                                // setCustomer(initialState);
                            }}
                            backdrop="static"
                        >
                            <Modal.Header closeButton>
                                <Modal.Title as="h6">Your Branch</Modal.Title>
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
                                                            columns={bankingBranchCOlumns}
                                                            data={fillSelectedFromShop}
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
                                                                    value={searchBankingBranchCode}
                                                                    onChange={(e) => setSearchBankingBranchCode(e.target.value)}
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

                    {bankedBranchModal === true ? (
                        <Modal
                            size="lg"
                            show={bankedBranchModal}
                            onHide={() => {
                                setBankedBranchModal(false);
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
                                                            columns={bankedBranchCOlumns}
                                                            data={fillSelectedFromShop}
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
                                                                    value={searchBankedBranchCode}
                                                                    onChange={(e) => setSearchBankedBranchCode(e.target.value)}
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


                    {usersModal === true ? (
                        <Modal
                            size="lg"
                            show={usersModal}
                            onHide={() => {
                                setUsersModal(false);
                                // setCustomer(initialState);
                            }}
                            backdrop="static"
                        >
                            <Modal.Header closeButton>
                                <Modal.Title as="h6">Attached Users</Modal.Title>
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
                                                            columns={usersColumns}
                                                            data={filteredUsers}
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
                                                                    value={searchUsers}
                                                                    onChange={(e) => setSearchUsers(e.target.value)}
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

                    {bankerModal === true ? (
                        <Modal
                            size="lg"
                            show={bankerModal}
                            onHide={() => {
                                setBankerModal(false);
                                // setCustomer(initialState);
                            }}
                            backdrop="static"
                        >
                            <Modal.Header closeButton>
                                <Modal.Title as="h6">Attached Users</Modal.Title>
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
                                                            columns={bankerColumns}
                                                            data={filteredUsers}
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
                                                                    value={searchUsers}
                                                                    onChange={(e) => setSearchUsers(e.target.value)}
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

                    {bankingAccountsModal === true ? (
                        <Modal
                            size="lg"
                            show={bankingAccountsModal}
                            onHide={() => {
                                setBankingAccountsModal(false);
                                // setCustomer(initialState);
                            }}
                            backdrop="static"
                        >
                            <Modal.Header closeButton>
                                <Modal.Title as="h6">Main Accounts</Modal.Title>
                            </Modal.Header>
                            <Modal.Body>
                                <div>
                                    <div className=" card p-3">
                                        <Card className="user-profile-list">
                                            <Card.Body className="p-2">
                                                <Row>
                                                    <Col sm={12}>
                                                        <DataTable
                                                            columns={bankingAccountsColumns}
                                                            data={fillBankAccounts}
                                                            dense
                                                            fixedHeader
                                                            pagination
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
                                                                    value={searchBankAccounts}
                                                                    onChange={(e) => setSearchBankAccounts(e.target.value)}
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

                    {bankedApprovalModal === true ? (
                        <Modal
                            size="lg"
                            show={bankedApprovalModal}
                            onHide={() => {
                                setBankedApprovalModal(false);
                                setComments('');
                            }}
                            backdrop="static"
                        >
                            <Modal.Header closeButton>
                                <Modal.Title as="h6">Approve Batch</Modal.Title>
                            </Modal.Header>
                            <Modal.Body>
                                <div>
                                    <div className=" card p-3">
                                        <Card className="user-profile-list">
                                            <Card.Body className="p-2">
                                                <Row>
                                                    <Col sm={12}>
                                                        <div className="form-group fill pb-2">
                                                            <label className="lb-md small-fonts" htmlFor="approvalComments">
                                                                <small className="text-danger"></small>Approval Comments
                                                            </label>
                                                            <textarea
                                                                className="form-ins-input-s"
                                                                id="approvalComments"
                                                                name="approvalComments"
                                                                rows="2"
                                                                placeholder="Approval Comments"
                                                                value={comments}
                                                                onChange={(e) => setComments(e.target.value)}
                                                            />
                                                        </div>
                                                    </Col>
                                                </Row>
                                                <Row>
                                                    <Col sm={9}></Col>
                                                    <Col sm={3}>
                                                        <div className="form-group pb-2 fill">
                                                            <label className="lb-md" htmlFor="OtherEMail ">
                                                                <small className="text-danger"> </small>
                                                            </label>
                                                            <input
                                                                style={{ backgroundColor: '#15a15b', color: 'white' }}
                                                                type="button"
                                                                className="form form-control form-control-sm btn-sm btn-round"
                                                                id="approveBatch"
                                                                name="approveBatch"
                                                                value="Approve"

                                                                onClick={(e) => continueApproval(e)}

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

export default ReceiptHandingOver;