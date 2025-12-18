import React, { useState, useEffect, useCallback } from 'react';
import { Row, Col, Card, Button, Modal, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import 'react-datepicker/dist/react-datepicker.css';
import '../../views/custom.scss';
import DatePicker from 'react-datepicker';
import userService from '../../services/user-service';
import shopService from '../../services/shop-service';
import DataTable from 'react-data-table-component';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import moment from 'moment';
import { ArrowBarDown, ArrowBarRight, Hr } from 'react-bootstrap-icons';
import { estilos } from '../../components/Widgets/estilos';
import ReceiptReport from '../accounts/ReceiptReport';
import TemporaryReceipt from './TemporaryReceipt';

const ViewPartDeposits = () => {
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
    movedToSuspenseYn: '',
    suspTrhId: '',
    receiptRhdId: ''
  };

  const initialRctDetails = {
    trhId: '',
    tempReceiptNumber: '',
    custCode: '',
    cmpId: '',
    branchCode: '',
    description: '',
    debitCreditFlag: '',
    amount: '',
    createdBy: '',
    createdDate: new Date(),
    modifiedBy: '',
    forSuspenseYn: '',
    utilizedYn: ''
  };

  const [activeProfileTab, setActiveProfileTab] = useState('home');
  const profileTabClass = 'nav-link text-reset';
  const profileTabActiveClass = 'nav-link text-reset active';
  const profilePanClass = 'tab-pane fade';
  const profilePanActiveClass = 'tab-pane fade show active';
  const [filteredTemps, setFilteredTemps] = useState([]);
  const [userBranches, setUserBranches] = useState([]);
  const [filteredUserBranches, setFilteredUserBranches] = useState([]);
  const [searchBranch, setSearchBranch] = useState('');
  const [branchModal, setBranchModal] = useState(false);
  const [detailsModal, setDetailsModal] = useState(false);
  const [tempReceipts, setTempReceipts] = useState(initialTemporaryReceipts);
  const [amountToWords, setAmountToWords] = useState('');
  const [tempCustHps, setTempCustHps] = useState([]);
  const [custHpsModal, setCustHpsModal] = useState(false);
  const [availableStocks, setAvailableStocks] = useState([]);
  const [filteredAvailableStocks, setFilteredAvailableStocks] = useState([]);
  const [searchAvailableStocks, setSearchAvailableStocks] = useState('');
  const [availableStocksModal, setAvailableStocksModal] = useState(false);
  const [isCreator, setIsCreator] = useState(false);
  const [branchName, setBranchName] = useState('');
  const [tempReceiptDetails, setTempReceiptDetails] = useState([]);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [approvedBranchName, setApprovedBranchName] = useState('');
  const [approvedBranchCode, setApprovedBranchCode] = useState('');
  const [approvedPartDeposits, setApprovedPartDeposts] = useState([]);
  const [filteredApprovedPartDeposits, setFilteredApprovedPartDeposts] = useState([]);
  const [searchApprovedPartDeposits, setSearchApprovedPartDeposits] = useState('');
  const [approvedBranchModal, setApprovedBranchModal] = useState(false);
  const [detailsList, setDetailsList] = useState([]);
  const [listModal, setListModal] = useState(false);
  const [initialAmount, setInitialAmount] = useState('');
  const [balanceAmount, setBalanceAmount] = useState('');
  const [rctDetailsModal, setRctDetailsModal] = useState(false);
  const [rctDetails, setRctDetails] = useState(initialRctDetails);
  const [utilizationDetails, setUtilizationDetails] = useState([]);
  const [selectedUtilization, setSelectedUtilization] = useState();
  const [utilizationModal, setUtilizationModal] = useState(false);
  const [approvedUtlization, setApprovedUtilization] = useState([]);
  const [filteredApprovedUtilizatio, setFilteredApprovedUtilization] = useState([]);
  const [searchUtilization, setSearchUtilization] = useState('');
  const [approvalStartDate, setApprovalStartDate] = useState(new Date());
  const [approvalEndDate, setApprovalEndDate] = useState(new Date());
  const [rctDetailsRecoveryModal, setRctDetailsRecoveryModal] = useState(false);
  const [rctDetailsSuspenseModal, setRctDetailsSuspenseModal] = useState(false);
  const [receitedTemps, setReceiptedTemps] = useState([]);
  const [filteredReceiptedTemps, setFilteredReceiptedTemps] = useState([]);
  const [SearchReceiptedTemps, setSearchReceiptedTemps] = useState('');
  const [receiptStartDate, setReceiptStartDate] = useState(new Date());
  const [receiptEndDate, setReceiptEndDate] = useState(new Date());
  const [receiptedModal, setReceiptedModal] = useState(false);
  const [selectedReceited, setSelectedReceipted] = useState([]);
  const [receiptData, setReceiptData] = useState([]);
  const [printReceiptModal, setPrintReceiptModal] = useState(false);
  const [tempReceiptData, setTempReceiptData] = useState([]);
  const [printTempReceiptModal, setPrintTempReceiptModal] = useState(false);
  const [saleOrSusp, setSaleOrSusp] = useState('');

  //This is for displaying the error messages
  const failureHandler = (alert) => {
    const MySwal = withReactContent(Swal);
    MySwal.fire({
      title: alert.title,
      text: alert.text,
      type: alert.type,
      icon: 'error',
      confirmButtonColor: '#f26d74',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Ok!'
    });
  };
  //this is for displaying the success messages
  const successHandler = (alert) => {
    const MySwal = withReactContent(Swal);
    MySwal.fire({
      title: alert.title,
      text: alert.text,
      type: alert.type,
      icon: 'success',
      confirmButtonColor: '#917917',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Ok!'
    });
  };
  let maximumDate = new Date();

  const getUserShops = () => {
    //let isAdmin = approve === false ? 'N' : 'Y';

    shopService
      .getReqShops(user?.id, cmpId)
      .then((response) => {
        const shops = response.data.map((item, index) => {
          return {
            branch_CODE: item.branch_CODE,
            branch_NAME: item.branch_NAME
          };
        });
        setUserBranches(shops);
        setFilteredUserBranches(shops);
        getInitialApprovedTempReceipts(response.data[0]?.branch_CODE, response.data[0]?.branch_CODE + '- ' + response.data[0]?.branch_NAME);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  useEffect(() => {
    getUserShops();
    getUtilizationDetails();
    getApprovedUtilizationDetails();
    getReceipted();
    //  getInitialApprovedTempReceipts(userBranches[0]?.branch_CODE , userBranches[0]?.branch_NAME)
  }, []);

  const getReceipted = () => {
    var data = {
      cmpId: cmpId,
      usrId: user?.id,
      firstDate: moment(receiptStartDate).format('DD-MMM-YYYY'),
      lastDate: moment(receiptEndDate).format('DD-MMM-YYYY')
    };
    userService
      .getReceiptedTempReceipts(data)
      .then((res) => {
        setReceiptedTemps(res.data);
        setFilteredReceiptedTemps(res.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  useEffect(() => {
    const result = receitedTemps.filter((item) => {
      if (!SearchReceiptedTemps.includes('\\')) {
        return (
          (item && item?.custCode.toLowerCase().match(SearchReceiptedTemps.toLowerCase())) ||
          (item && item?.custName.toLowerCase().match(SearchReceiptedTemps.toLowerCase())) ||
          (item && item?.tempReceiptNumber.toLowerCase().match(SearchReceiptedTemps.toLowerCase())) ||
          (item && item?.branchCode.toString().match(SearchReceiptedTemps.toLowerCase())) ||
          (item && item?.branchName.toLowerCase().match(SearchReceiptedTemps.toLowerCase()))
        );
      } else return '';
    });
    setFilteredReceiptedTemps(result);
  }, [SearchReceiptedTemps, receitedTemps]);

  const getUtilizationDetails = () => {
    userService
      .getPendingUtilization(cmpId, user?.id)
      .then((res) => {
        setUtilizationDetails(res.data);
      })
      .catch((e) => {});
  };

  const getApprovedUtilizationDetails = () => {
    var data = {
      cmpId: cmpId,
      userId: user?.id,
      startDate: moment(approvalStartDate).format('DD-MMM-YYYY'),
      endDate: moment(approvalEndDate).format('DD-MMM-YYYY')
    };
    userService
      .getApprovedUtilization(data)
      .then((res) => {
        setApprovedUtilization(res.data);
        setFilteredApprovedUtilization(res.data);
      })
      .catch((e) => {});
  };

  useEffect(() => {
    const result = approvedUtlization.filter((item) => {
      if (!searchUtilization.includes('\\')) {
        return (
          (item && item?.custCode.toLowerCase().match(searchUtilization.toLowerCase())) ||
          (item && item?.custName.toLowerCase().match(searchUtilization.toLowerCase())) ||
          (item && item?.tempReceiptNumber.toLowerCase().match(searchUtilization.toLowerCase())) ||
          (item && item?.branchCode.toString().match(searchUtilization.toLowerCase())) ||
          (item && item?.branchName.toLowerCase().match(searchUtilization.toLowerCase()))
        );
      } else return '';
    });
    setFilteredApprovedUtilization(result);
  }, [searchUtilization, approvedUtlization]);

  const getInitialApprovedTempReceipts = async (branchCode, branchName) => {
    setApprovedBranchName(branchName);
    let date1 = moment(startDate).set({ hour: 0, minute: 0, second: 0 });
    let date2 = moment(endDate).set({ hour: 24, minute: 0, second: 0 });
    date1 = date1.format('DD-MMM-YYYY HH:mm:ss');
    date2 = date2.format('DD-MMM-YYYY HH:mm:ss');
    var data = {
      cmpId: cmpId,
      branchCode: branchCode,
      startDate: date1,
      endDate: date2
    };

    await userService
      .getApprovedTempReceipts(data)
      .then((re) => {
        setApprovedPartDeposts(re.data);
        setFilteredApprovedPartDeposts(re.data);
      })
      .catch((e) => {
        failureHandler({ title: 'Error', text: e });
      });
  };

  useEffect(() => {
    const result = approvedPartDeposits.filter((item) => {
      if (!searchApprovedPartDeposits.includes('\\')) {
        return (
          (item && item?.custCode.toString().match(searchApprovedPartDeposits.toLowerCase())) ||
          (item && item.payeeName.toLowerCase().match(searchApprovedPartDeposits.toLowerCase()))
        );
      } else return '';
    });
    setFilteredApprovedPartDeposts(result);
  }, [approvedPartDeposits, searchApprovedPartDeposits]);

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

  const showApprovedBranchModal = () => {
    setApprovedBranchModal(true);
  };

  const selectBranch = (row) => {
    setBranchName('');
    var data = {
      cmpId: cmpId,
      branchCode: row.branch_CODE
    };
    userService
      .getPendingTempReceipts(data)
      .then((res) => {
        setBranchName(row.branch_CODE + ' - ' + row.branch_NAME);
        setFilteredTemps(res.data);
      })
      .catch((e) => {
        failureHandler({ title: 'Error', text: e });
      });

    setBranchModal(false);
  };

  const selectApprovedBranch = (row) => {
    setApprovedBranchName(row.branch_CODE + '- ' + row.branch_NAME);
    setApprovedBranchCode(row.branch_CODE);
    setApprovedPartDeposts([]);
    setFilteredApprovedPartDeposts([]);

    setApprovedBranchModal(false);
  };

  const searchReceipts = () => {
    getInitialApprovedTempReceipts(approvedBranchCode, approvedBranchName);
  };
  const searchReceiptedTemps = () => {
    getReceipted();
  };
  const searchApprovedReceipts = () => {
    getApprovedUtilizationDetails();
  };
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setTempReceipts({ ...tempReceipts, [name]: value, modifiedBy: user?.username });
  };

  const viweCustHpModal = () => {
    setCustHpsModal(true);
  };

  const changeTempReceipts = (row) => {
    setTempCustHps([]);
    setTempReceiptDetails([]);
    setTempReceipts(row);
    row.createdBy === user?.username ? setIsCreator(true) : setIsCreator(false);

    var d2 = {
      cmpId: cmpId,
      branchCode: row.branchCode,
      custCode: row.custCode
    };
    userService
      .getTemCustHPs(d2)
      .then((re) => {
        setTempCustHps(re.data);
      })
      .catch((e) => {});

    var d3 = {
      cmpId: cmpId,
      branchCode: row.branchCode
    };

    userService
      .saleItems(d3)
      .then((rep) => {
        setAvailableStocks(rep.data);
        setFilteredAvailableStocks(rep.data);
      })
      .catch((e) => {
        //failureHandler({ title: 'Error', text: e });
      });

    var d4 = {
      trhId: row.trhId,
      cmpId: cmpId,
      branchCode: row.branchCode
    };
    userService
      .getTempRctDetails(d4)
      .then((response) => {
        setTempReceiptDetails(response.data);
      })
      .catch((e) => {});
  };

  const changeReceipted = (row) => {
    setTempReceipts(row);
  };

  const selectTempHp = (row) => {
    setTempReceipts({
      ...tempReceipts,
      hpNumber: row.hpNumber,
      stockCode: row.stockCode,
      stockName: row.stockCode + '-' + row.stockName
    });

    setCustHpsModal(false);
  };

  const getAvailableStocks = () => {
    setAvailableStocksModal(true);
  };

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

  const selectAvailableStock = (row) => {
    setTempReceipts({
      ...tempReceipts,
      sshId: '',
      stockCode: row.stockcode,
      stockName: row.stockcode + ' - ' + row.stockname
    });

    setAvailableStocksModal(false);
  };

  useEffect(() => {
    userService
      .getAmountToWords(tempReceipts?.amount)
      .then((re) => {
        if (
          tempReceipts?.amount === 0 ||
          tempReceipts?.amount === '' ||
          tempReceipts?.amount === null ||
          tempReceipts.amount === undefined
        ) {
          setTempReceipts({ ...tempReceipts, amountInWords: '' });
        } else {
          setTempReceipts({ ...tempReceipts, amountInWords: re.data });
        }
      })
      .catch((e) => {});
  }, [tempReceipts?.amount]);

  const submitTemporaryReceipt = async (e) => {
    e.preventDefault();
    if (
      tempReceipts?.amount === '' ||
      tempReceipts?.amount === null ||
      tempReceipts?.amount === undefined ||
      tempReceipts?.amount === 0 ||
      Number(tempReceipts?.amount) <= 0
    ) {
      failureHandler({ title: 'Wrong amount', text: 'Amount cannot be empty or less than or equal to 0' });
      return;
    }
    if (
      tempReceipts?.depositTo === 'TEMPR' &&
      (tempReceipts?.stockCode === '' || tempReceipts?.stockCode === null || tempReceipts?.stockCode === undefined)
    ) {
      failureHandler({ title: 'No Stocke Code', text: 'You must select a stock code' });
      return;
    }
    await userService
      .putTempReceiptHeaders(tempReceipts?.trhId, tempReceipts)
      .then((res) => {
        successHandler({ title: 'Details Saved', text: 'Temporary Receipt Details updated successfully' });
        var data2 = {
          cmpId: cmpId,
          branchCode: tempReceipts?.branchCode
        };
        userService
          .getPendingTempReceipts(data2)
          .then((res1) => {
            setFilteredTemps(res1.data);
          })
          .catch((e) => {
            failureHandler({ title: 'Error', text: e });
          });
      })
      .catch((e) => {
        failureHandler({ title: 'Error', text: e });
      });
  };

  const getApproveCancel = (pAction) => {
    if (tempReceipts?.approvalComments === '' || tempReceipts?.approvalComments === null || tempReceipts?.approvalComments === undefined) {
      failureHandler({ title: 'Comments', text: 'You must provide approval comments' });
      return;
    }

    var data = {
      trhId: tempReceipts?.trhId,
      cmpId: cmpId,
      branchCode: tempReceipts?.branchCode,
      action: pAction,
      user: user?.username,
      comments: tempReceipts?.approvalComments
    };

    let statement = 'Are you sure you want to approve this temporary receipt?';
    let statement2 = 'Temporary receipt approved successfully';

    if (pAction === 'C') {
      statement = 'Are you sure you want to cancel/reject this temporary receipt?';
    }

    if (pAction === 'C') {
      statement2 = 'Temporary receipt cancelled successfully';
    }

    Swal.fire({
      title: 'Confirm',
      text: statement,
      type: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#917917',
      confirmButtonText: 'Yes, Proceed!',
      cancelButtonText: 'No, cancel!',
      closeOnConfirm: false,
      closeOnCancel: false
    }).then((result) => {
      if (result.isConfirmed) {
        userService
          .approveCancelTempReceipt(data)
          .then((res) => {
            if (pAction === 'Y' && tempReceipts?.depositTo === 'SUSP') {
              let date = new Date();
              var suspData = {
                cmpId: cmpId,
                accountYear: date.getFullYear(),
                saleType: 'N/A',
                docDate: moment(date).format('DD-MMM-YYYY'),
                modeOfReceipt: 'CASH',
                custcode: tempReceipts?.custCode,
                custName: tempReceipts?.custName,
                branchCode: tempReceipts?.branchCode,
                currencyCode: 'KES',
                amount: tempReceipts?.amount, //row.hp_DEPOSIT,
                remarks: 'Suspense amount from temporary receipt ' + tempReceipts?.tempReceiptNumber,
                saleId: tempReceipts?.trhId,
                custRef: '',
                payeeName: tempReceipts?.custName,
                createdBy: user?.username,
                policyRiskReference: tempReceipts?.tempReceiptNumber,
                vatAmount: 0,
                totalCashAmount: 0,
                mpesaAmount: 0,
                suspenseAmount: tempReceipts?.amount,
                balance: 0
              };

              userService
                .generateSuspenseReceipt(suspData)
                .then((re) => {
                  let rhdId = re.data;
                  var dr = {
                    trhId: tempReceipts?.trhId,
                    rhdId: rhdId,
                    cmpId: tempReceipts?.cmpId,
                    branchCode: tempReceipts?.branchCode
                  };
                  userService
                    .finalSuspenseReceiptUpdate(dr)
                    .then((rsp) => {
                      var data2 = {
                        cmpId: cmpId,
                        branchCode: tempReceipts?.branchCode
                      };
                      userService
                        .getPendingTempReceipts(data2)
                        .then((res1) => {
                          setFilteredTemps(res1.data);
                          setDetailsModal(false);
                          setTempCustHps([]);
                          successHandler({ title: 'Success', text: statement2 });
                        })
                        .catch((e) => {
                          failureHandler({ title: 'Error', text: e });
                        });
                    })
                    .catch((e) => {
                      failureHandler({ title: 'Error', text: e });
                    });
                })
                .catch((e) => {
                  failureHandler({ title: 'Error', text: e });
                });
            } else {
              var data2 = {
                cmpId: cmpId,
                branchCode: tempReceipts?.branchCode
              };
              userService
                .getPendingTempReceipts(data2)
                .then((res1) => {
                  setFilteredTemps(res1.data);
                  setDetailsModal(false);
                  setTempCustHps([]);
                  successHandler({ title: 'Success', text: statement2 });
                })
                .catch((e) => {
                  failureHandler({ title: 'Error', text: e });
                });
            }
          })
          .catch((e) => {
            failureHandler({ title: 'Error', text: e });
          });
      }
    });
  };

  const rectifyDate = (date) => {
    if (date > endDate) {
      setEndDate(date);
    }
  };

  const rectifyReceiptDate = (date) => {
    if (date > receiptEndDate) {
      setReceiptEndDate(date);
    }
  };

  const rectifyApprovalDate = (date) => {
    if (date > approvalEndDate) {
      setApprovalEndDate(date);
    }
  };

  const viewTransactionDetails = (row) => {
    setDetailsList([]);
    var data = {
      trhId: row.trhId,
      cmpId: cmpId,
      branchCode: approvedBranchCode
    };
    userService
      .getTempRctDetails(data)
      .then((res) => {
        setDetailsList(res.data);
        let debitAmount = 0;
        let creditAmount = 0;
        let detailDebit = res.data.filter((item) => item.debitCreditFlag === 'D' && item.approvedYn !== 'C');
        let detailCredit = res.data.filter((item) => item.debitCreditFlag === 'C' && item.approvedYn !== 'C');

        if (detailDebit.length > 0) {
          for (var i = 0; i < detailDebit.length; i++) {
            debitAmount = Number(debitAmount) + Number(detailDebit[i]?.amount);
          }
        }
        if (detailCredit.length > 0) {
          for (var j = 0; j < detailCredit.length; j++) {
            creditAmount = Number(creditAmount) + Number(detailCredit[j]?.amount);
          }
        }

        let diff = Number(row.amount) - (Number(creditAmount) - Number(debitAmount));
        setInitialAmount(row.amount);
        setBalanceAmount(diff);
        setListModal(true);
      })
      .catch((e) => {
        failureHandler({ title: 'Error', text: e });
      });
  };

  const newReceiptUtilization = (row) => {
    userService
      .getTemporaryReceiptBalances(row.trhId, row.cmpId, row.branchCode)
      .then((res) => {
        setInitialAmount(res.data);
      })
      .catch((e) => {});

    setRctDetails({
      ...rctDetails,
      trhId: row.trhId,
      tempReceiptNumber: row.tempReceiptNumber,
      custCode: row.custCode,
      cmpId: row.cmpId,
      branchCode: row.branchCode,
      debitCreditFlag: 'C',
      createdBy: user?.username,
      createdDate: new Date(),
      modifiedBy: user?.username,
      forSuspenseYn: ''
    });
    setRctDetailsModal(true);
  };

  const newAmountRecovery = (row) => {
    userService
      .getTemporaryReceiptBalances(row.trhId, row.cmpId, row.branchCode)
      .then((res) => {
        let utilized = Number(res.data);
        let recoverable = Number(row.amount) - utilized;
        setInitialAmount(recoverable);
        if (recoverable <= 0) {
          Swal.fire({
            title: 'No Recoverable Amount',
            text: 'There seems to be no amount utilized from this temporary receipt that is recoverable. Please view transactions to confirm',
            type: 'warning',
            confirmButtonColor: '#917917',
            confirmButtonText: 'OK',
            closeOnConfirm: false,
            closeOnCancel: false
          }).then((result) => {
            if (result.isConfirmed) {
            }
          });
        } else {
          let pending = utilizationDetails.filter(
            (item) => item.trhId === row.trhId && item.branchCode === row.branchCode && item.cmpId === row.cmpId
          );

          if (pending.length > 0) {
            Swal.fire({
              title: 'Unapproved Utilization Requests',
              text: 'There are some utilization requests that have not been approved or cancelled. Take action on them before you can proceed recovery',
              type: 'warning',
              confirmButtonColor: '#917917',
              confirmButtonText: 'OK',
              closeOnConfirm: false,
              closeOnCancel: false
            }).then((result) => {
              if (result.isConfirmed) {
              }
            });
          } else {
            setRctDetails({
              ...rctDetails,
              trhId: row.trhId,
              tempReceiptNumber: row.tempReceiptNumber,
              custCode: row.custCode,
              cmpId: row.cmpId,
              branchCode: row.branchCode,
              debitCreditFlag: 'D',
              createdBy: user?.username,
              createdDate: new Date(),
              modifiedBy: user?.username,
              forSuspenseYn: ''
            });
            setRctDetailsRecoveryModal(true);
          }
        }
      })
      .catch((e) => {});
  };

  const newSuspenseMovement = (row, type) => {
    setSaleOrSusp(type);
    userService
      .getTemporaryReceiptBalances(row.trhId, row.cmpId, row.branchCode)
      .then((res) => {
        let utilized = Number(res.data);
        let recoverable = Number(row.amount) - utilized;
        setInitialAmount(Number(row.amount));
        if (recoverable != 0) {
          Swal.fire({
            title: 'Pending Recoverables',
            text: 'There are recoverable amounts that have not been recovered. Cannot proceed',
            type: 'warning',
            confirmButtonColor: '#917917',
            confirmButtonText: 'OK',
            closeOnConfirm: false,
            closeOnCancel: false
          }).then((result) => {
            if (result.isConfirmed) {
            }
          });
        } else {
          let pending = utilizationDetails.filter(
            (item) => item.trhId === row.trhId && item.branchCode === row.branchCode && item.cmpId === row.cmpId
          );

          if (pending.length > 0) {
            Swal.fire({
              title: 'Unapproved Utilization Requests',
              text: 'There are some utilization requests that have not been approved or cancelled. Take action on them before you can proceed recovery',
              type: 'warning',
              confirmButtonColor: '#917917',
              confirmButtonText: 'OK',
              closeOnConfirm: false,
              closeOnCancel: false
            }).then((result) => {
              if (result.isConfirmed) {
              }
            });
          } else {
            setRctDetails({
              ...rctDetails,
              trhId: row.trhId,
              tempReceiptNumber: row.tempReceiptNumber,
              custCode: row.custCode,
              cmpId: row.cmpId,
              branchCode: row.branchCode,
              debitCreditFlag: 'C',
              createdBy: user?.username,
              createdDate: new Date(),
              modifiedBy: user?.username,
              forSuspenseYn: type === 'SUSP' ? 'Y' : '',
              utilizedYn: type === 'SALE' ? 'Y' : '',
              amount: row.amount
            });
            setRctDetailsSuspenseModal(true);
          }
        }
      })
      .catch((e) => {});
  };

  const showUtilizationModal = (row) => {
    console.log(row);
    setSelectedUtilization(row);
    setUtilizationModal(true);
  };

  const handleAmountChange = (val) => {
    if (rctDetails.amount === '') {
      setRctDetails({ ...rctDetails, amount: val });
    } else {
      if (Number(val) <= Number(initialAmount)) {
        setRctDetails({ ...rctDetails, amount: val });
      }
    }
  };

  const handleDetailsChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setRctDetails({ ...rctDetails, [name]: value });
  };

  const submitReceiptDetails = (e) => {
    e.preventDefault();
    if (rctDetails?.amount === '') {
      failureHandler({ title: 'No Amount', text: 'You must specify the amount to be utilized' });
      return;
    }
    if (rctDetails?.description === '') {
      failureHandler({ title: 'No Description', text: 'You must provide description' });
      return;
    }
    userService
      .postTempReceiptDetails(rctDetails)
      .then((re) => {
        setRctDetailsModal(false);
        getInitialApprovedTempReceipts(approvedBranchCode, approvedBranchName);
        setRctDetails(initialRctDetails);
        setInitialAmount('');
        successHandler({ title: 'Submitted', text: 'The amount has been submitted successfully' });
      })
      .catch((e) => {
        failureHandler({ title: 'Error', text: e });
      });
  };

  const submitReceiptRecovDetails = (e) => {
    e.preventDefault();
    if (rctDetails?.amount === '') {
      failureHandler({ title: 'No Amount', text: 'You must specify the amount to be recovered' });
      return;
    }
    if (rctDetails?.description === '') {
      failureHandler({ title: 'No Description', text: 'You must provide description' });
      return;
    }
    userService
      .postTempReceiptDetails(rctDetails)
      .then((re) => {
        setRctDetailsRecoveryModal(false);
        getInitialApprovedTempReceipts(approvedBranchCode, approvedBranchName);
        setRctDetails(initialRctDetails);
        setInitialAmount('');
        successHandler({ title: 'Submitted', text: 'The amount has been submitted successfully' });
      })
      .catch((e) => {
        failureHandler({ title: 'Error', text: e });
      });
  };

  const submitReceiptSuspDetails = (e) => {
    e.preventDefault();
    if (rctDetails?.amount === '') {
      failureHandler({ title: 'No Amount', text: 'You must specify the amount to be moved' });
      return;
    }
    if (rctDetails?.description === '') {
      failureHandler({ title: 'No Description', text: 'You must provide description' });
      return;
    }
    userService
      .postTempReceiptDetails(rctDetails)
      .then((re) => {
        setRctDetailsSuspenseModal(false);
        getInitialApprovedTempReceipts(approvedBranchCode, approvedBranchName);
        setRctDetails(initialRctDetails);
        setInitialAmount('');
        successHandler({ title: 'Submitted', text: 'The amount has been submitted successfully' });
      })
      .catch((e) => {
        failureHandler({ title: 'Error', text: e });
      });
  };

  const handleApprovalChange = (val) => {
    if (val === '') {
      setSelectedUtilization({
        ...selectedUtilization,
        modifiedBy: user?.username,
        approvedYn: '',
        approvedBy: '',
        approvalComments: '',
        approvedDate: null
      });
    } else {
      setSelectedUtilization({ ...selectedUtilization, modifiedBy: user?.username, approvalComments: val, approvedDate: new Date() });
    }
  };

  const updateTempReceiptDetais = (e) => {
    e.preventDefault();
    if (selectedUtilization?.description === '' || selectedUtilization?.description === null) {
      failureHandler({ title: 'No Description', text: 'You must provide the description' });
      return;
    }

    userService
      .putTempReceiptDetails(selectedUtilization?.trdId, selectedUtilization)
      .then((re) => {
        setUtilizationModal(false);
        getUtilizationDetails();
        setSelectedUtilization([]);
        successHandler({ title: 'Submitted', text: 'The Details have been saved successfully' });
      })
      .catch((e) => {
        failureHandler({ title: 'Error', text: e });
      });
  };

  const approveTempReceiptDetais = (e, app) => {
    e.preventDefault();
    if (selectedUtilization?.description === '' || selectedUtilization?.description === null) {
      failureHandler({ title: 'No Description', text: 'You must provide the description' });
      return;
    }

    if (selectedUtilization?.approvalComments === '' || selectedUtilization?.approvalComments === null) {
      failureHandler({ title: 'No comments', text: 'You must provide comments' });
      return;
    }
    var da = {
      trhId: selectedUtilization?.trhId,
      tempReceiptNumber: selectedUtilization?.tempReceiptNumber,
      custCode: selectedUtilization?.custCode,
      cmpId: selectedUtilization?.cmpId,
      branchCode: selectedUtilization?.branchCode,
      description: selectedUtilization?.description,
      debitCreditFlag: selectedUtilization?.debitCreditFlag,
      createdBy: selectedUtilization?.createdBy,
      createdDate: selectedUtilization?.createdDate,
      modifiedBy: user?.username,
      approvedDate: new Date(),
      approvalComments: selectedUtilization?.approvalComments,
      approvedBy: user?.username,
      approvedYn: app,
      amount: selectedUtilization?.amount,
      forSuspenseYn: selectedUtilization?.forSuspenseYn,
      utilizedYn: selectedUtilization?.utilizedYn
    };

    userService
      .putTempReceiptDetails(selectedUtilization?.trdId, da)
      .then((re) => {
        if (app === 'Y' && selectedUtilization?.forSuspenseYn === 'Y') {
          let date = new Date(selectedUtilization?.approvedDate);
          var suspData = {
            cmpId: cmpId,
            accountYear: date.getFullYear(),
            saleType: 'N/A',
            docDate: moment(date).format('DD-MMM-YYYY'),
            modeOfReceipt: 'CASH',
            custcode: selectedUtilization?.custCode,
            custName: selectedUtilization?.custName,
            branchCode: selectedUtilization?.branchCode,
            currencyCode: 'KES',
            amount: selectedUtilization?.amount, //row.hp_DEPOSIT,
            remarks: 'Suspense amount from temporary receipt ' + selectedUtilization?.tempReceiptNumber,
            saleId: selectedUtilization?.trhId,
            custRef: '',
            payeeName: selectedUtilization?.custName,
            createdBy: user?.username,
            policyRiskReference: selectedUtilization?.tempReceiptNumber,
            vatAmount: 0,
            totalCashAmount: 0,
            mpesaAmount: 0,
            suspenseAmount: selectedUtilization?.amount,
            balance: 0
          };

          userService
            .generateSuspenseReceipt(suspData)
            .then((re) => {
              let rhdId = re.data;
              var dr = {
                trhId: selectedUtilization?.trhId,
                rhdId: rhdId,
                cmpId: selectedUtilization?.cmpId,
                branchCode: selectedUtilization?.branchCode
              };
              userService
                .finalSuspenseReceiptUpdate(dr)
                .then((rsp) => {
                  setUtilizationModal(false);
                  getUtilizationDetails();
                  setSelectedUtilization([]);
                  successHandler({ title: 'Submitted', text: 'The Details have been saved successfully' });
                })
                .catch((e) => {
                  failureHandler({ title: 'Error', text: e });
                });
            })
            .catch((e) => {
              failureHandler({ title: 'Error', text: e });
            });
        } else if (app === 'Y' && selectedUtilization?.utilizedYn === 'Y') {
          var ds = {
            trhId: selectedUtilization?.trhId,
            cmpId: selectedUtilization?.cmpId,
            branchCode: selectedUtilization?.branchCode
          };
          userService
            .finalTempReceiptUtilization(ds)
            .then((rp) => {
              setUtilizationModal(false);
              getUtilizationDetails();
              setSelectedUtilization([]);
              successHandler({ title: 'Submitted', text: 'The Details have been saved successfully' });
            })
            .catch((e) => {
              failureHandler({ title: 'Error', text: e });
            });
        } else {
          setUtilizationModal(false);
          getUtilizationDetails();
          setSelectedUtilization([]);
          successHandler({ title: 'Submitted', text: 'The Details have been saved successfully' });
        }
      })
      .catch((e) => {
        failureHandler({ title: 'Error', text: e });
      });
  };
  const printReceipt = (id) => {
    var rctdata = {
      cmpId: cmpId,
      rhdId: id,
      type: 'OTHER'
    };

    setReceiptData(rctdata);
    setPrintReceiptModal(true);
  };

  const printTempReceiptData = (row) => {
    var rctdata = {
      trhId: row.trhId,
      cmpId: row.cmpId,
      branchCode: row.branchCode
    };

    setTempReceiptData(rctdata);
    setPrintTempReceiptModal(true);
  };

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

  const approvedBranchColumns = [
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
            onClick={() => selectApprovedBranch(row)}
          >
            select Shop
          </Button>
        </div>
      )
    }
  ];

  const tempReceiptColumnms = [
    {
      name: 'Customer Code',
      selector: (row) => row.custCode,
      sortable: true,
      width: '7rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Customer  Name',
      selector: (row) => row.payeeName,
      sortable: true,
      width: '9rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Type',
      selector: (row) => (row.depositTo === 'TEMPR' ? 'TEMPORARY RECEIPT' : 'SUSPENSE'),
      sortable: true,
      width: '9rem',
      style: { justifyContent: 'left' }
    },

    {
      name: 'Receipt#',
      selector: (row) => row.tempReceiptNumber,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Amount',
      selector: (row) => row.amount,
      sortable: true,
      width: '5rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Created By',
      selector: (row) => row.createdBy,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Created Date',
      selector: (row) => moment(row.tempReceiptDate).format('DD/MM/YYYY'),
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Payee Address',
      selector: (row) => row.payeeAddress,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Action',
      selector: (row) => (
        <div>
          {row.approvedYn !== 'Y' &&
          (row.movedToSuspenseYn === '' || row.movedToSuspenseYn === null) &&
          (row.receiptRhdId === '' || row.receiptRhdId === null) &&
          (row.utilizedYn === '' || row.utilizedYn === null) ? (
            <Button
              variant={'outline-primary'}
              className="text-capitalize text-small mx-1"
              size="sm"
              style={{ fontSize: '10px' }}
              onClick={() => {
                changeTempReceipts(row);
                setDetailsModal(true);
              }}
            >
              View Details
            </Button>
          ) : (
            ''
          )}
          {row.approvedYn === 'Y' &&
          (row.movedToSuspenseYn !== undefined ||
            row.movedToSuspenseYn !== '' ||
            row.movedToSuspenseYn !== null ||
            row.receiptRhdId !== '' ||
            row.receiptRhdId !== null ||
            row.receiptRhdId !== undefined) ? (
            <Button
              variant={'outline-primary'}
              className="text-capitalize text-small mx-1"
              size="sm"
              style={{ fontSize: '10px' }}
              onClick={() => {
                changeReceipted(row);
                setReceiptedModal(true);
              }}
            >
              View Details
            </Button>
          ) : (
            ''
          )}
          {row.approvedYn === 'Y' &&
          (row.movedToSuspenseYn === '' || row.movedToSuspenseYn === null) &&
          (row.receiptRhdId === '' || row.receiptRhdId === null) &&
          (row.utilizedYn === '' || row.utilizedYn === null) ? (
            <Button
              variant={'outline-success'}
              className="text-capitalize text-small mx-1"
              size="sm"
              style={{ fontSize: '10px', color: 'white', backgroundColor: '#0ba10e' }}
              onClick={() => {
                newReceiptUtilization(row);
              }}
            >
              Utilize
            </Button>
          ) : (
            ''
          )}
          {row.approvedYn === 'Y' &&
          (row.movedToSuspenseYn === '' || row.movedToSuspenseYn === null) &&
          (row.receiptRhdId === '' || row.receiptRhdId === null) &&
          (row.utilizedYn === '' || row.utilizedYn === null) ? (
            <Button
              variant={'outline-success'}
              className="text-capitalize text-small mx-1"
              size="sm"
              style={{ fontSize: '10px', color: 'white', backgroundColor: '#0ba10e' }}
              onClick={() => {
                newAmountRecovery(row);
              }}
            >
              Recover Amounts
            </Button>
          ) : (
            ''
          )}
          ,
          {row.approvedYn === 'Y' &&
          (row.movedToSuspenseYn === '' || row.movedToSuspenseYn === null) &&
          (row.receiptRhdId === '' || row.receiptRhdId === null) &&
          (row.utilizedYn === '' || row.utilizedYn === null) ? (
            <Button
              variant={'outline-success'}
              className="text-capitalize text-small mx-1"
              size="sm"
              style={{ fontSize: '10px', color: 'white', backgroundColor: '#0ba10e' }}
              onClick={() => {
                newSuspenseMovement(row, 'SALE');
              }}
            >
              Utilize in Sales
            </Button>
          ) : (
            ''
          )}
          ,
          {row.approvedYn === 'Y' &&
          (row.movedToSuspenseYn === '' || row.movedToSuspenseYn === null) &&
          (row.receiptRhdId === '' || row.receiptRhdId === null) &&
          (row.utilizedYn === '' || row.utilizedYn === null) ? (
            <Button
              variant={'outline-success'}
              className="text-capitalize text-small mx-1"
              size="sm"
              style={{ fontSize: '10px', color: 'white', backgroundColor: '#0ba10e' }}
              onClick={() => {
                newSuspenseMovement(row, 'SUSP');
              }}
            >
              Move to Suspense
            </Button>
          ) : (
            ''
          )}
          {row.approvedYn === 'Y' ? (
            <Button
              variant={'outline-primary'}
              className="text-capitalize text-small mx-1"
              size="sm"
              style={{ fontSize: '10px', color: 'white', backgroundColor: '#94560a' }}
              onClick={() => {
                viewTransactionDetails(row);
              }}
            >
              View Transactions
            </Button>
          ) : (
            ''
          )}
          ,
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: '#2dce89', color: 'white' }}
            onClick={() => {
              printTempReceiptData(row);
            }}
          >
            View Temporary Receipt
          </Button>
          {row.approvedYn === 'Y' && row.receiptRhdId !== '' && row.receiptRhdId !== null ? (
            <Button
              variant={'outline-primary'}
              className={`text-capitalize text-small mx-1`}
              size="sm"
              style={{ fontSize: '10px', backgroundColor: '#2dce89', color: 'white' }}
              onClick={() => {
                printReceipt(row.receiptRhdId);
              }}
            >
              View Receipt
            </Button>
          ) : (
            ''
          )}
        </div>
      )
    }
  ];

  const listDetailsColumns = [
    {
      name: 'Description',
      selector: (row) => row.description,
      sortable: true,
      width: '17rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Debit/Credit',
      selector: (row) => (row.debitCreditFlag === 'D' ? 'DEBIT' : 'CREDIT'),
      sortable: true,
      width: '6rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Amount',
      selector: (row) => row.amount,
      sortable: true,
      width: '5rem',
      style: { justifyContent: 'left' }
    },

    {
      name: 'Approval Status',
      selector: (row) => (row.approvedYn === 'Y' ? 'APPROVED' : row.approvedYn === 'C' ? 'CANCELLED' : 'PENDING'),
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'center' }
    },

    {
      name: 'Created By',
      selector: (row) => row.createdBy,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Created Date',
      selector: (row) => moment(row.tempReceiptDate).format('DD/MM/YYYY'),
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Approval Comments',
      selector: (row) => row.approvalComments,
      sortable: true,
      width: '12rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Approved By',
      selector: (row) => row.approvedBy,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Approved Date',
      selector: (row) => (row.approvedDate === null ? '' : moment(row.approvedDate).format('DD/MM/YYYY')),
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    }
  ];

  const utilizationColumns = [
    {
      name: 'Code',
      selector: (row) => row.custCode,
      sortable: true,
      width: '8em'
    },
    {
      name: 'Name',
      selector: (row) => row.custName,
      sortable: true,
      width: '14em'
    },
    {
      name: 'Debit/Credit',
      selector: (row) => (row.debitCreditFlag === 'D' ? 'DEBIT' : 'CREDIT'),
      sortable: true,
      width: '6rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'Amount',
      selector: (row) => row.amount,
      sortable: true,
      width: '5rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'Approval Status',
      selector: (row) => (row.approvedYn === 'Y' ? 'APPROVED' : row.approvedYn === 'C' ? 'CANCELLED' : 'PENDING'),
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'center' }
    },
    {
      name: 'Created By',
      selector: (row) => row.createdBy,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'Created Date',
      selector: (row) => moment(row.createdDate).format('DD/MM/YYYY'),
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'Approved By',
      selector: (row) => row.approvedBy,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Approved Date',
      selector: (row) => (row.approvedDate === null ? '' : moment(row.approvedDate).format('DD/MM/YYYY')),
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
            onClick={() => {
              showUtilizationModal(row);
            }}
          >
            View Details
          </Button>
        </div>
      )
    }
  ];

  const approvedUtilizationColumns = [
    {
      name: 'Code',
      selector: (row) => row.custCode,
      sortable: true,
      width: '8em'
    },
    {
      name: 'Name',
      selector: (row) => row.custName,
      sortable: true,
      width: '14em'
    },
    {
      name: 'Debit/Credit',
      selector: (row) => (row.debitCreditFlag === 'D' ? 'DEBIT' : 'CREDIT'),
      sortable: true,
      width: '6rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'Amount',
      selector: (row) => row.amount,
      sortable: true,
      width: '5rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'Approval Status',
      selector: (row) => (row.approvedYn === 'Y' ? 'APPROVED' : row.approvedYn === 'C' ? 'CANCELLED' : 'PENDING'),
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'center' }
    },
    {
      name: 'Created By',
      selector: (row) => row.createdBy,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'Created Date',
      selector: (row) => moment(row.createdDate).format('DD/MM/YYYY'),
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'Approved By',
      selector: (row) => row.approvedBy,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'center' }
    },
    {
      name: 'Approved Date',
      selector: (row) => (row.approvedDate === null ? '' : moment(row.approvedDate).format('DD/MM/YYYY')),
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'center' }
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
            onClick={() => {
              showUtilizationModal(row);
            }}
          >
            View Details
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
              selectAvailableStock(row);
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
                          <i className="mr-2 px-2">
                            <ArrowBarDown size={20} />
                          </i>
                          Pending part Deposits
                        </Link>
                      </li>

                      <li className="nav-item">
                        <Link
                          to="#"
                          className={`tab-fonts ${activeProfileTab === 'approved' ? profileTabActiveClass : profileTabClass}`}
                          onClick={() => {
                            setActiveProfileTab('approved');
                          }}
                          id="approved"
                        >
                          <i className="mr-2 px-2">
                            <ArrowBarRight size={20} />
                          </i>
                          Approved Part Deposits
                        </Link>
                      </li>
                      <li className="nav-item">
                        <Link
                          to="#"
                          className={`tab-fonts ${activeProfileTab === 'utilization' ? profileTabActiveClass : profileTabClass}`}
                          onClick={() => {
                            setActiveProfileTab('utilization');
                          }}
                          id="utilization"
                        >
                          <i className="mr-2 px-2">
                            <ArrowBarRight size={20} />
                          </i>
                          Deposits Utilization
                        </Link>
                      </li>
                    </ul>
                  </Col>
                </card>
              </Row>
            </Card.Body>
          </Card>
        </Row>

        <div className="tab-content">
          <div className={activeProfileTab === 'home' ? profilePanActiveClass : profilePanClass} id="home">
            <div>
              <Row>
                <Col sm={2}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="OtherEMail ">
                      <small className="text-danger"> </small>
                    </label>
                    <input
                      style={{ backgroundColor: '#17318f', color: 'white' }}
                      type="button"
                      className="form form-control form-control-sm btn-sm btn-round"
                      id="searchToShopButton"
                      name="searchToShopButton"
                      value="Search Branch"
                      onClick={() => showBranchModal()}
                    />
                  </div>
                </Col>
                {branchName !== '' && (
                  <Col sm={2}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md" htmlFor="OtherEMail ">
                        <small className="text-danger"> </small>
                      </label>
                      <input
                        style={{ backgroundColor: '#17818f', color: 'white' }}
                        type="button"
                        className="form form-control form-control-sm btn-sm btn-round"
                        id="searchToShopButton"
                        name="searchToShopButton"
                        value={branchName === '' ? 'No Branch Selected' : branchName}
                      />
                    </div>
                  </Col>
                )}
              </Row>
              <hr />
              <Row>
                <Col sm={12}>
                  <div className="fieldset">
                    <div className="legend text-dark" style={{ fontSize: '13px' }}>
                      Pending Temporary Receipts
                    </div>
                    <DataTable
                      columns={tempReceiptColumnms}
                      data={filteredTemps}
                      dense
                      fixedHeader
                      pagination
                      striped
                      highlightOnHover
                      bordered
                      size="sm"
                      customStyles={estilos}
                    ></DataTable>
                  </div>
                </Col>
              </Row>
            </div>
          </div>
          <div className={activeProfileTab === 'approved' ? profilePanActiveClass : profilePanClass} id="approved">
            <div>
              <Row>
                <Col sm={2}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="OtherEMail ">
                      <small className="text-danger"> </small>
                    </label>
                    <input
                      style={{ backgroundColor: '#17318f', color: 'white' }}
                      type="button"
                      className="form form-control form-control-sm btn-sm btn-round"
                      id="searchToShopButton"
                      name="searchToShopButton"
                      value="Search Branch"
                      onClick={() => showApprovedBranchModal()}
                    />
                  </div>
                </Col>

                <Col sm={2}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="OtherEMail ">
                      <small className="text-danger"> </small>
                    </label>
                    <input
                      style={{ backgroundColor: '#17818f', color: 'white' }}
                      type="button"
                      className="form form-control form-control-sm btn-sm btn-round"
                      id="searchToShopButton"
                      name="searchToShopButton"
                      value={approvedBranchName === '' ? 'No Branch Selected' : approvedBranchName}
                    />
                  </div>
                </Col>

                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <Row>
                      <Col sm={12}>
                        <label className="lb-md" htmlFor="startDate">
                          Start Date
                        </label>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={12}>
                        <DatePicker
                          type="text"
                          className="form-control form-control-sm"
                          name="endDate"
                          id="endDate"
                          showIcon
                          dateFormat="dd/MM/yyyy"
                          maxDate={maximumDate}
                          selected={startDate}
                          onChange={(date) => {
                            {
                              setStartDate(date);
                              rectifyDate(date);
                            }
                          }}
                        />
                      </Col>
                    </Row>
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <Row>
                      <Col sm={12}>
                        <label className="lb-md" htmlFor="endDate">
                          End Date
                        </label>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={12}>
                        <DatePicker
                          type="text"
                          className="form-control form-control-sm"
                          name="startDate"
                          id="startDate"
                          showIcon
                          dateFormat="dd/MM/yyyy"
                          minDate={startDate}
                          maxDate={maximumDate}
                          selected={startDate > endDate ? startDate : endDate}
                          onChange={(date) => {
                            setEndDate(date);
                          }}
                        />
                      </Col>
                    </Row>
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="OtherEMail ">
                      <small className="text-danger"> </small>
                    </label>
                    <input
                      style={{ backgroundColor: '#4634eb', color: 'white' }}
                      type="button"
                      className="form form-control form-control-sm btn-sm btn-round"
                      id="searchToShopButton"
                      name="searchToShopButton"
                      value="Search"
                      onClick={() => searchReceipts()}
                    />
                  </div>
                </Col>
              </Row>
              <hr />
              <Row>
                <Col sm={12}>
                  <div className="fieldset">
                    <div className="legend text-dark" style={{ fontSize: '13px' }}>
                      Approved Part Deposits (Unreceipted)
                    </div>
                    <DataTable
                      columns={tempReceiptColumnms}
                      data={filteredApprovedPartDeposits}
                      dense
                      fixedHeader
                      pagination
                      striped
                      highlightOnHover
                      bordered
                      size="sm"
                      paginationPerPage={5}
                      paginationRowsPerPageOptions={[5, 10, 15]}
                      customStyles={estilos}
                    ></DataTable>
                  </div>
                </Col>
              </Row>

              <Row className="mt-4">
                <Col sm={12}>
                  <div className="fieldset">
                    <div className="legend text-dark" style={{ fontSize: '13px' }}>
                      Approved Part Deposits (Receipted)
                    </div>
                    <Row>
                      <Col sm={2}>
                        <div className="form-group fill pb-2">
                          <Row>
                            <Col sm={12}>
                              <label className="lb-md" htmlFor="startDate">
                                Start Date
                              </label>
                            </Col>
                          </Row>
                          <Row>
                            <Col sm={12}>
                              <DatePicker
                                type="text"
                                className="form-control form-control-sm"
                                name="endDate"
                                id="endDate"
                                showIcon
                                dateFormat="dd/MM/yyyy"
                                maxDate={maximumDate}
                                selected={receiptStartDate}
                                onChange={(date) => {
                                  {
                                    setReceiptStartDate(date);
                                    rectifyReceiptDate(date);
                                  }
                                }}
                              />
                            </Col>
                          </Row>
                        </div>
                      </Col>
                      <Col sm={2}>
                        <div className="form-group fill pb-2">
                          <Row>
                            <Col sm={12}>
                              <label className="lb-md" htmlFor="endDate">
                                End Date
                              </label>
                            </Col>
                          </Row>
                          <Row>
                            <Col sm={12}>
                              <DatePicker
                                type="text"
                                className="form-control form-control-sm"
                                name="startDate"
                                id="startDate"
                                showIcon
                                dateFormat="dd/MM/yyyy"
                                minDate={receiptStartDate}
                                maxDate={maximumDate}
                                selected={receiptStartDate > receiptEndDate ? receiptStartDate : receiptEndDate}
                                onChange={(date) => {
                                  setReceiptEndDate(date);
                                }}
                              />
                            </Col>
                          </Row>
                        </div>
                      </Col>
                      <Col sm={2}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md" htmlFor="OtherEMail ">
                            <small className="text-danger"> </small>
                          </label>
                          <input
                            style={{ backgroundColor: '#4634eb', color: 'white' }}
                            type="button"
                            className="form form-control form-control-sm btn-sm btn-round"
                            id="searchToShopButton"
                            name="searchToShopButton"
                            value="Search"
                            onClick={() => searchReceiptedTemps()}
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <DataTable
                        columns={tempReceiptColumnms}
                        data={filteredReceiptedTemps}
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
                            value={SearchReceiptedTemps}
                            onChange={(e) => setSearchReceiptedTemps(e.target.value)}
                          />
                        }
                        customStyles={estilos}
                      ></DataTable>
                    </Row>
                  </div>
                </Col>
              </Row>
            </div>
          </div>
          <div className={activeProfileTab === 'utilization' ? profilePanActiveClass : profilePanClass} id="utilization">
            <div>
              <Row>
                <Col sm={12}>
                  <div className="fieldset">
                    <div className="legend text-dark" style={{ fontSize: '13px' }}>
                      Pending Utilization
                    </div>
                    <DataTable
                      columns={utilizationColumns}
                      data={utilizationDetails}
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
                  </div>
                </Col>
              </Row>

              <Row className="mt-4">
                <Col sm={12}>
                  <div className="fieldset">
                    <div className="legend text-dark" style={{ fontSize: '13px' }}>
                      Approved Utilization
                    </div>

                    <Row>
                      <Col sm={2}>
                        <div className="form-group fill pb-2">
                          <Row>
                            <Col sm={12}>
                              <label className="lb-md" htmlFor="startDate">
                                Start Date
                              </label>
                            </Col>
                          </Row>
                          <Row>
                            <Col sm={12}>
                              <DatePicker
                                type="text"
                                className="form-control form-control-sm"
                                name="endDate"
                                id="endDate"
                                showIcon
                                dateFormat="dd/MM/yyyy"
                                maxDate={maximumDate}
                                selected={approvalStartDate}
                                onChange={(date) => {
                                  {
                                    setApprovalStartDate(date);
                                    rectifyApprovalDate(date);
                                  }
                                }}
                              />
                            </Col>
                          </Row>
                        </div>
                      </Col>
                      <Col sm={2}>
                        <div className="form-group fill pb-2">
                          <Row>
                            <Col sm={12}>
                              <label className="lb-md" htmlFor="endDate">
                                End Date
                              </label>
                            </Col>
                          </Row>
                          <Row>
                            <Col sm={12}>
                              <DatePicker
                                type="text"
                                className="form-control form-control-sm"
                                name="startDate"
                                id="startDate"
                                showIcon
                                dateFormat="dd/MM/yyyy"
                                minDate={approvalStartDate}
                                maxDate={maximumDate}
                                selected={approvalStartDate > approvalEndDate ? approvalStartDate : approvalEndDate}
                                onChange={(date) => {
                                  setApprovalEndDate(date);
                                }}
                              />
                            </Col>
                          </Row>
                        </div>
                      </Col>
                      <Col sm={2}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md" htmlFor="OtherEMail ">
                            <small className="text-danger"> </small>
                          </label>
                          <input
                            style={{ backgroundColor: '#4634eb', color: 'white' }}
                            type="button"
                            className="form form-control form-control-sm btn-sm btn-round"
                            id="searchToShopButton"
                            name="searchToShopButton"
                            value="Search"
                            onClick={() => searchApprovedReceipts()}
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={12}>
                        <DataTable
                          columns={approvedUtilizationColumns}
                          data={filteredApprovedUtilizatio}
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
                              value={searchUtilization}
                              onChange={(e) => setSearchUtilization(e.target.value)}
                            />
                          }
                          customStyles={estilos}
                        ></DataTable>
                      </Col>
                    </Row>
                  </div>
                </Col>
              </Row>
            </div>
          </div>
        </div>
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

        {approvedBranchModal === true ? (
          <Modal
            size="lg"
            show={approvedBranchModal}
            onHide={() => {
              setApprovedBranchModal(false);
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
                            columns={approvedBranchColumns}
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

        {detailsModal === true ? (
          <Modal
            size="xl"
            show={detailsModal}
            onHide={() => {
              setDetailsModal(false);
              // setCustomer(initialState);
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6">Temporary Receipt Details</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div>
                <div className=" card p-3">
                  <Card className="user-profile-list">
                    <Card.Body className="p-2">
                      <Row>
                        <Col sm={3}>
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
                            <label className="lb-md small-fonts" htmlFor="custName">
                              Customer Name
                            </label>
                            <input
                              type="text"
                              className="form-ins-input-s input1 readonly"
                              name="custName"
                              value={tempReceipts?.payeeName}
                            />
                          </div>
                        </Col>
                        <Col sm={3}>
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
                      </Row>
                      <Row>
                        <Col sm={3}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md small-fonts" htmlFor="department">
                              Department
                            </label>
                            <input
                              type="text"
                              className={`form-ins-input-s input1 ${
                                tempReceipts?.approvedYn === 'Y' ? 'readonly' : isCreator ? '' : 'readonly'
                              }`}
                              name="department"
                              placeholder={isCreator ? 'Enter Department ....' : ''}
                              value={tempReceipts?.department}
                              readOnly={tempReceipts?.approvedYn === 'Y' ? true : !isCreator}
                              onChange={(e) => {
                                handleInputChange(e);
                              }}
                            />
                          </div>
                        </Col>
                        <Col sm={3}>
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
                        <Col sm={3}>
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
                        <Col sm={3}>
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
                      </Row>
                      <Row>
                        <Col sm={2}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md small-fonts" htmlFor="amount">
                              Amount
                            </label>
                            <input
                              type="number"
                              className={`form-ins-input-s input1 ${
                                tempReceipts?.approvedYn === 'Y' ? 'readonly' : isCreator ? '' : 'readonly'
                              }`}
                              name="amount"
                              placeholder="Enter Amount ...."
                              value={tempReceipts?.amount}
                              readOnly={tempReceipts?.approvedYn === 'Y' ? true : !isCreator}
                              onChange={(e) => {
                                handleInputChange(e);
                              }}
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
                              disabled={!isCreator}
                            />
                          </div>
                        </Col>
                        <Col sm={3}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md small-fonts" htmlFor="stockName">
                              Stock Item
                            </label>
                            <input
                              type="stockName"
                              className="form-ins-input-s input1 readonly"
                              name="amount"
                              placeholder="Click to Search"
                              value={
                                tempReceipts?.stockCode !== null
                                  ? tempReceipts?.stockCode +
                                    ' - ' +
                                    availableStocks.filter((item) => item.stockcode === tempReceipts?.stockCode)[0]?.stockname
                                  : ''
                              }
                              onClick={() => getAvailableStocks()}
                              disabled={!isCreator}
                            />
                          </div>
                        </Col>
                        <Col sm={4}>
                          <div className="form-group fill pb-2">
                            <label className="lb-md small-fonts" htmlFor="approvalComments">
                              <small className="text-danger"></small>Commentss
                            </label>
                            <textarea
                              className={`form-ins-input-s ${tempReceipts?.approvedYn === 'Y' ? 'readonly' : ''}`}
                              id="approvalComments"
                              name="approvalComments"
                              rows="2"
                              placeholder="Comments......"
                              value={tempReceipts?.approvalComments}
                              onChange={(e) => handleInputChange(e)}
                              readOnly={tempReceipts?.approvedYn === 'Y' ? true : false}
                            />
                          </div>
                        </Col>
                      </Row>
                      <Row>
                        <Col sm={7}></Col>
                        {tempReceipts?.approvedYn !== 'Y' && isCreator && (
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
                                value="Save Changes"
                                onClick={(e) => submitTemporaryReceipt(e)}
                              />
                            </div>
                          </Col>
                        )}
                        {tempReceipts?.approvedYn !== 'Y' && !isCreator && tempReceipts?.depositTo === 'TEMPR' && (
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
                                value="Approve"
                                onClick={() => {
                                  getApproveCancel('Y');
                                }}
                              />
                            </div>
                          </Col>
                        )}
                        {tempReceipts?.approvedYn !== 'Y' && !isCreator && tempReceipts?.depositTo === 'SUSP' && (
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
                                value="Approve Suspense"
                                onClick={() => {
                                  getApproveCancel('Y');
                                }}
                              />
                            </div>
                          </Col>
                        )}
                        {tempReceipts?.approvedYn !== 'Y' && isCreator && (
                          <Col sm={2}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="OtherEMail ">
                                <small className="text-danger"> </small>
                              </label>
                              <input
                                style={{ backgroundColor: '#d41a17', color: 'white' }}
                                type="button"
                                className="form form-control form-control-sm btn-sm btn-round"
                                id="cancelTemp"
                                name="cancelTemp"
                                value="Cancel/Reject"
                                onClick={() => {
                                  getApproveCancel('C');
                                }}
                              />
                            </div>
                          </Col>
                        )}
                        <Col sm={1}>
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
                              value="Close"
                              onClick={() => {
                                setDetailsModal(false);
                                setTempCustHps([]);
                              }}
                            />
                          </div>
                        </Col>
                      </Row>
                    </Card.Body>
                  </Card>
                </div>
              </div>
            </Modal.Body>
          </Modal>
        ) : (
          ''
        )}

        {receiptedModal === true ? (
          <Modal
            size="xl"
            show={receiptedModal}
            onHide={() => {
              setReceiptedModal(false);
              // setCustomer(initialState);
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
                      <Row>
                        <Col sm={3}>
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
                        <Col sm={3}>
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
                      </Row>
                      <Row>
                        <Col sm={3}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md small-fonts" htmlFor="department">
                              Department
                            </label>
                            <input
                              type="text"
                              className={`form-ins-input-s input1 ${
                                tempReceipts?.approvedYn === 'Y' ? 'readonly' : isCreator ? '' : 'readonly'
                              }`}
                              name="department"
                              placeholder={isCreator ? 'Enter Department ....' : ''}
                              value={tempReceipts?.department}
                              readOnly={tempReceipts?.approvedYn === 'Y' ? true : !isCreator}
                              onChange={(e) => {
                                handleInputChange(e);
                              }}
                            />
                          </div>
                        </Col>
                        <Col sm={3}>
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
                        <Col sm={3}>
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
                        <Col sm={3}>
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
                      </Row>
                      <Row>
                        <Col sm={2}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md small-fonts" htmlFor="amount">
                              Amount
                            </label>
                            <input
                              type="number"
                              className={`form-ins-input-s input1 ${
                                tempReceipts?.approvedYn === 'Y' ? 'readonly' : isCreator ? '' : 'readonly'
                              }`}
                              name="amount"
                              placeholder="Enter Amount ...."
                              value={tempReceipts?.amount}
                              readOnly={tempReceipts?.approvedYn === 'Y' ? true : !isCreator}
                              onChange={(e) => {
                                handleInputChange(e);
                              }}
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
                        <Col sm={3}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md small-fonts" htmlFor="stockName">
                              Stock Item
                            </label>
                            <input
                              type="stockName"
                              className="form-ins-input-s input1 readonly"
                              name="amount"
                              placeholder="Click to Search"
                              value={
                                tempReceipts?.stockCode +
                                ' - ' +
                                availableStocks.filter((item) => item.stockcode === tempReceipts?.stockCode)[0]?.stockname
                              }
                              onClick={() => getAvailableStocks()}
                            />
                          </div>
                        </Col>
                        <Col sm={4}>
                          <div className="form-group fill pb-2">
                            <label className="lb-md small-fonts" htmlFor="approvalComments">
                              <small className="text-danger"></small>Comments
                            </label>
                            <textarea
                              className={`form-ins-input-s ${tempReceipts?.approvedYn === 'Y' ? 'readonly' : ''}`}
                              id="approvalComments"
                              name="approvalComments"
                              rows="2"
                              placeholder="Comments......"
                              value={tempReceipts?.approvalComments}
                              onChange={(e) => handleInputChange(e)}
                              readOnly={tempReceipts?.approvedYn === 'Y' ? true : isCreator ? true : false}
                            />
                          </div>
                        </Col>
                      </Row>
                      <Row>
                        <Col sm={7}></Col>
                        {tempReceipts?.approvedYn !== 'Y' && isCreator && (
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
                                value="Save Changes"
                                onClick={(e) => submitTemporaryReceipt(e)}
                              />
                            </div>
                          </Col>
                        )}
                        {tempReceipts?.approvedYn !== 'Y' && !isCreator && (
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
                                value="Approve"
                                onClick={() => {
                                  getApproveCancel('Y');
                                }}
                              />
                            </div>
                          </Col>
                        )}
                        {tempReceipts?.approvedYn !== 'Y' && isCreator && (
                          <Col sm={2}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="OtherEMail ">
                                <small className="text-danger"> </small>
                              </label>
                              <input
                                style={{ backgroundColor: '#d41a17', color: 'white' }}
                                type="button"
                                className="form form-control form-control-sm btn-sm btn-round"
                                id="cancelTemp"
                                name="cancelTemp"
                                value="Cancel/Reject"
                                onClick={() => {
                                  getApproveCancel('C');
                                }}
                              />
                            </div>
                          </Col>
                        )}
                        <Col sm={1}>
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
                              value="Close"
                              onClick={() => {
                                setReceiptedModal(false);
                              }}
                            />
                          </div>
                        </Col>
                      </Row>
                    </Card.Body>
                  </Card>
                </div>
              </div>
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
        )}

        {listModal === true ? (
          <Modal
            size="xl"
            show={listModal}
            onHide={() => {
              setListModal(false);
              setDetailsList([]);
              setInitialAmount('');
              setBalanceAmount('');
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6">Transactions</Modal.Title>
            </Modal.Header>
            <Modal.Body className="pagelblue">
              <div className="fieldset-frame-g2">
                <Row>
                  <DataTable
                    columns={listDetailsColumns}
                    data={detailsList}
                    dense
                    fixedHeader
                    striped
                    bordered
                    highlightOnHover
                    size="sm"
                    customStyles={estilos}
                  ></DataTable>
                </Row>
                <Row>
                  <Col sm={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md small-fonts" htmlFor="intialAmount">
                        Initial Amount
                      </label>
                      <input
                        type="number"
                        className={`form-ins-input-s input1 readonly`}
                        name="intialAmount"
                        value={initialAmount}
                        readOnly
                      />
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md small-fonts" htmlFor="balance">
                        Balance
                      </label>
                      <input type="number" className={`form-ins-input-s input1 readonly`} name="balance" value={balanceAmount} readOnly />
                    </div>
                  </Col>
                </Row>
              </div>
            </Modal.Body>
          </Modal>
        ) : (
          ''
        )}

        {rctDetailsModal === true ? (
          <Modal
            size="md"
            show={rctDetailsModal}
            onHide={() => {
              setRctDetailsModal(false);
              setRctDetails(initialRctDetails);
              setInitialAmount('');
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6">Receipt Utilization</Modal.Title>
            </Modal.Header>
            <Modal.Body className="pagelblue">
              <div className="fieldset-frame-g2">
                <Row>
                  <Col sm={6}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md small-fonts" htmlFor="custCode">
                        Cust Code
                      </label>
                      <input
                        type="text"
                        className={`form-ins-input-s input1 readonly`}
                        name="custCode"
                        value={rctDetails?.custCode}
                        readOnly
                      />
                    </div>
                  </Col>
                  <Col sm={6}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md small-fonts" htmlFor="tempReceiptNumber">
                        Temporary Receipt#
                      </label>
                      <input
                        type="text"
                        className={`form-ins-input-s input1 readonly`}
                        name="tempReceiptNumber"
                        value={rctDetails?.tempReceiptNumber}
                        readOnly
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={6}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md small-fonts" htmlFor="initialAmount">
                        Total Amount
                      </label>
                      <input
                        type="number"
                        className={`form-ins-input-s input1 readonly`}
                        name="initialAmount"
                        value={initialAmount}
                        readOnly
                      />
                    </div>
                  </Col>
                  <Col sm={6}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md small-fonts" htmlFor="amount">
                        Utilized Amount
                      </label>
                      <input
                        type="number"
                        className={`form-ins-input-s input1`}
                        name="amount"
                        value={rctDetails?.amount}
                        onChange={(e) => handleAmountChange(e.target.value)}
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={6}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md small-fonts" htmlFor="description">
                        <small className="text-danger"></small>Description
                      </label>
                      <textarea
                        className="form-ins-input-s"
                        id="description"
                        name="description"
                        rows="2"
                        placeholder="Description"
                        value={rctDetails?.description}
                        onChange={(e) => handleDetailsChange(e)}
                      />
                    </div>
                  </Col>
                  {/* <Col sm={6}>
                                        <div className="form-group fill pb-2">
                                            <label className="lb-md small-fonts" htmlFor="approvalComments">
                                                <small className="text-danger"></small>Approval Comments
                                            </label>
                                            <textarea
                                                className="form-ins-input-s"
                                                id="approvalComments"
                                                name="approvalComments"
                                                rows="2"
                                                placeholder="Comments"
                                                value={rctDetails?.approvalComments}
                                                onChange={(e) => handleDetailsChange(e)}
                                            />
                                        </div>
                                    </Col> */}
                </Row>
                <Row>
                  <Col sm={4}></Col>
                  <Col sm={4}>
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
                        onClick={(e) => submitReceiptDetails(e)}
                      />
                    </div>
                  </Col>
                  <Col sm={4}>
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
                        onClick={() => {
                          setRctDetailsModal(false);
                          setRctDetails(initialRctDetails);
                          setInitialAmount('');
                        }}
                      />
                    </div>
                  </Col>
                </Row>
              </div>
            </Modal.Body>
          </Modal>
        ) : (
          ''
        )}

        {utilizationModal === true ? (
          <Modal
            size="lg"
            show={utilizationModal}
            onHide={() => {
              setSelectedUtilization([]);
              setUtilizationModal(false);
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6">Details</Modal.Title>
            </Modal.Header>
            <Modal.Body className="pagelblue">
              <div className="fieldset-frame-g2">
                <Row>
                  <Col sm={2}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md small-fonts" htmlFor="custCode">
                        Cust Code
                      </label>
                      <input
                        type="text"
                        className={`form-ins-input-s input1 readonly`}
                        name="custCode"
                        value={selectedUtilization?.custCode}
                        readOnly
                      />
                    </div>
                  </Col>
                  <Col sm={5}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md small-fonts" htmlFor="custName">
                        Customer Name
                      </label>
                      <input
                        type="text"
                        className={`form-ins-input-s input1 readonly`}
                        name="custName"
                        value={selectedUtilization?.custName}
                        readOnly
                      />
                    </div>
                  </Col>
                  <Col sm={2}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md small-fonts" htmlFor="branchCode">
                        Shop#
                      </label>
                      <input
                        type="text"
                        className={`form-ins-input-s input1 readonly`}
                        name="branchCode"
                        value={selectedUtilization?.branchCode}
                        readOnly
                      />
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md small-fonts" htmlFor="branchName">
                        Shop Name
                      </label>
                      <input
                        type="text"
                        className={`form-ins-input-s input1 readonly`}
                        name="branchName"
                        value={selectedUtilization?.branchName}
                        readOnly
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md small-fonts" htmlFor="tempReceiptNumber">
                        Temporary Receipt#
                      </label>
                      <input
                        type="text"
                        className={`form-ins-input-s input1 readonly`}
                        name="tempReceiptNumber"
                        value={selectedUtilization?.tempReceiptNumber}
                        readOnly
                      />
                    </div>
                  </Col>
                  <Col sm={2}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md small-fonts" htmlFor="amount">
                        Utilized Amount
                      </label>
                      <input
                        type="number"
                        className={`form-ins-input-s input1 readonly`}
                        name="amount"
                        value={selectedUtilization?.amount}
                        readOnly
                      />
                    </div>
                  </Col>
                  <Col sm={7}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md small-fonts" htmlFor="description">
                        <small className="text-danger"></small>Description
                      </label>
                      <textarea
                        className={`form-ins-input-s ${
                          selectedUtilization?.approvedYn === 'Y'
                            ? 'readonly'
                            : selectedUtilization?.createdBy === user?.username
                            ? ''
                            : 'readonly'
                        }`}
                        id="description"
                        name="description"
                        rows="2"
                        placeholder="Description"
                        value={selectedUtilization?.description}
                        onChange={(e) => {
                          setSelectedUtilization({
                            ...selectedUtilization,
                            description: e.target.value,
                            modifiedBy: user?.username,
                            approvedYn: '',
                            approvedBy: '',
                            approvalComments: '',
                            approvedDate: ''
                          });
                        }}
                        readOnly={
                          selectedUtilization?.approvedYn === 'Y' ? true : selectedUtilization?.createdBy === user?.username ? false : true
                        }
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={6}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md small-fonts" htmlFor="approvalComments">
                        <small className="text-danger"></small>Comments
                      </label>
                      <textarea
                        className={`form-ins-input-s ${selectedUtilization?.approvedYn === 'Y' ? 'readonly' : ''}`}
                        id="approvalComments"
                        name="approvalComments"
                        rows="2"
                        placeholder={selectedUtilization?.approvedYn === 'Y' ? '' : 'Comments'}
                        value={selectedUtilization?.approvalComments}
                        onChange={(e) => {
                          handleApprovalChange(e.target.value);
                        }}
                        readOnly={selectedUtilization?.approvedYn === 'Y' ? true : false}
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={5}></Col>
                  {selectedUtilization?.approvedYn !== 'Y' && selectedUtilization?.createdBy === user?.username && (
                    <Col sm={3}>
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
                          value="Save Changes"
                          onClick={(e) => updateTempReceiptDetais(e)}
                          disabled={
                            selectedUtilization?.approvalComments === '' || selectedUtilization?.approvalComments === null ? false : true
                          }
                        />
                      </div>
                    </Col>
                  )}
                  {selectedUtilization?.approvedYn !== 'Y' && selectedUtilization?.createdBy !== user?.username && (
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
                          value="Approve"
                          onClick={(e) => approveTempReceiptDetais(e, 'Y')}
                        />
                      </div>
                    </Col>
                  )}
                  {selectedUtilization?.approvedYn !== 'Y' && selectedUtilization?.createdBy === user?.username && (
                    <Col sm={2}>
                      <div className="form-group pb-2 fill">
                        <label className="lb-md" htmlFor="OtherEMail ">
                          <small className="text-danger"> </small>
                        </label>
                        <input
                          style={{ backgroundColor: '#eb0920', color: 'white' }}
                          type="button"
                          className="form form-control form-control-sm btn-sm btn-round"
                          id="submitTemp"
                          name="submitTemp"
                          value="Cancel"
                          onClick={(e) => approveTempReceiptDetais(e, 'C')}
                        />
                      </div>
                    </Col>
                  )}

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
                        value="Close"
                        onClick={() => {
                          setSelectedUtilization([]);
                          setUtilizationModal(false);
                        }}
                      />
                    </div>
                  </Col>
                </Row>
              </div>
            </Modal.Body>
          </Modal>
        ) : (
          ''
        )}

        {rctDetailsRecoveryModal === true ? (
          <Modal
            size="md"
            show={rctDetailsRecoveryModal}
            onHide={() => {
              setRctDetailsRecoveryModal(false);
              setRctDetails(initialRctDetails);
              setInitialAmount('');
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6">Amount Recovery</Modal.Title>
            </Modal.Header>
            <Modal.Body className="pagelblue">
              <div className="fieldset-frame-g2">
                <Row>
                  <Col sm={6}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md small-fonts" htmlFor="custCode">
                        Cust Code
                      </label>
                      <input
                        type="text"
                        className={`form-ins-input-s input1 readonly`}
                        name="custCode"
                        value={rctDetails?.custCode}
                        readOnly
                      />
                    </div>
                  </Col>
                  <Col sm={6}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md small-fonts" htmlFor="tempReceiptNumber">
                        Temporary Receipt#
                      </label>
                      <input
                        type="text"
                        className={`form-ins-input-s input1 readonly`}
                        name="tempReceiptNumber"
                        value={rctDetails?.tempReceiptNumber}
                        readOnly
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={6}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md small-fonts" htmlFor="initialAmount">
                        Total Utilized
                      </label>
                      <input
                        type="number"
                        className={`form-ins-input-s input1 readonly`}
                        name="initialAmount"
                        value={initialAmount}
                        readOnly
                      />
                    </div>
                  </Col>
                  <Col sm={6}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md small-fonts" htmlFor="amount">
                        Recovery Amount
                      </label>
                      <input
                        type="number"
                        className={`form-ins-input-s input1`}
                        name="amount"
                        value={rctDetails?.amount}
                        onChange={(e) => handleDetailsChange(e)}
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={6}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md small-fonts" htmlFor="description">
                        <small className="text-danger"></small>Description
                      </label>
                      <textarea
                        className="form-ins-input-s"
                        id="description"
                        name="description"
                        rows="2"
                        placeholder="Description"
                        value={rctDetails?.description}
                        onChange={(e) => handleDetailsChange(e)}
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={4}></Col>
                  <Col sm={4}>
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
                        onClick={(e) => submitReceiptRecovDetails(e)}
                      />
                    </div>
                  </Col>
                  <Col sm={4}>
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
                        onClick={() => {
                          setRctDetailsRecoveryModal(false);
                          setRctDetails(initialRctDetails);
                          setInitialAmount('');
                        }}
                      />
                    </div>
                  </Col>
                </Row>
              </div>
            </Modal.Body>
          </Modal>
        ) : (
          ''
        )}
        {rctDetailsSuspenseModal === true ? (
          <Modal
            size="md"
            show={rctDetailsSuspenseModal}
            onHide={() => {
              setRctDetailsSuspenseModal(false);
              setRctDetails(initialRctDetails);
              setInitialAmount('');
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6">{saleOrSusp === 'SALE' ? 'Move to Sale' : 'Move to Suspense'}</Modal.Title>
            </Modal.Header>
            <Modal.Body className="pagelblue">
              <div className="fieldset-frame-g2">
                <Row>
                  <Col sm={6}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md small-fonts" htmlFor="custCode">
                        Cust Code
                      </label>
                      <input
                        type="text"
                        className={`form-ins-input-s input1 readonly`}
                        name="custCode"
                        value={rctDetails?.custCode}
                        readOnly
                      />
                    </div>
                  </Col>
                  <Col sm={6}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md small-fonts" htmlFor="tempReceiptNumber">
                        Temporary Receipt#
                      </label>
                      <input
                        type="text"
                        className={`form-ins-input-s input1 readonly`}
                        name="tempReceiptNumber"
                        value={rctDetails?.tempReceiptNumber}
                        readOnly
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={6}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md small-fonts" htmlFor="initialAmount">
                        Total Amount
                      </label>
                      <input
                        type="number"
                        className={`form-ins-input-s input1 readonly`}
                        name="initialAmount"
                        value={initialAmount}
                        readOnly
                      />
                    </div>
                  </Col>
                  <Col sm={6}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md small-fonts" htmlFor="amount">
                        {saleOrSusp === 'SALE' ? 'Amount to Sale' : 'Amount to Suspense'}
                      </label>
                      <input
                        type="number"
                        className={`form-ins-input-s input1 readonly`}
                        name="amount"
                        value={rctDetails?.amount}
                        readOnly
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={6}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md small-fonts" htmlFor="description">
                        <small className="text-danger"></small>Description
                      </label>
                      <textarea
                        className="form-ins-input-s"
                        id="description"
                        name="description"
                        rows="2"
                        placeholder="Description"
                        value={rctDetails?.description}
                        onChange={(e) => handleDetailsChange(e)}
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={4}></Col>
                  <Col sm={4}>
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
                        onClick={(e) => submitReceiptSuspDetails(e)}
                      />
                    </div>
                  </Col>
                  <Col sm={4}>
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
                        onClick={() => {
                          setRctDetailsSuspenseModal(false);
                          setRctDetails(initialRctDetails);
                          setInitialAmount('');
                        }}
                      />
                    </div>
                  </Col>
                </Row>
              </div>
            </Modal.Body>
          </Modal>
        ) : (
          ''
        )}

        {printReceiptModal === true ? (
          <Modal
            size="sm"
            show={printReceiptModal}
            onHide={() => {
              setPrintReceiptModal(false);
              // setCustomer(initialState);
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6">Print Receipt</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div>
                <div className=" card p-3">
                  <Card className="user-profile-list">
                    <Card.Body className="p-2">
                      <Row>
                        <ReceiptReport data={receiptData} />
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

        {printTempReceiptModal === true ? (
          <Modal
            size="sm"
            show={printTempReceiptModal}
            onHide={() => {
              setPrintTempReceiptModal(false);
              // setCustomer(initialState);
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6">Print Temporary Receipt</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div>
                <div className=" card p-3">
                  <Card className="user-profile-list">
                    <Card.Body className="p-2">
                      <Row>
                        <TemporaryReceipt data={tempReceiptData} />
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
    </React.Fragment>
  );
};

export default ViewPartDeposits;
