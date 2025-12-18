import React, { useState, useEffect } from "react";
import { Row, Col, Card, Button, Modal, Form } from "react-bootstrap";
import { Link } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import "react-datepicker/dist/react-datepicker.css";
import "../../views/custom.scss";
import DatePicker from "react-datepicker";
import userService from "../../services/user-service";
import shopService from "../../services/shop-service";
import DataTable from "react-data-table-component";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import moment from "moment";
import {
  ArrowBarDown,
  ArrowBarRight,
  Hr,
  CloudArrowDownFill,
} from "react-bootstrap-icons";
import { estilos } from "../../components/Widgets/estilos";
import ReceiptReport from "../accounts/ReceiptReport";
import TemporaryReceipt from "./TemporaryReceipt";

const PettyCashTrSusp = () => {
  const cmpId = JSON.parse(localStorage.getItem("cmpId"));
  const { user, logout } = useAuth();

  const iniitialPettyCashTrSusp = {
    pooId: "",
    cmpId: cmpId,
    branchCode: "",
    custCode: "",
    custName: "",
    inOut: "I",
    type: "",
    description: "",
    amount: "",
    amountInWords: "",
    tempReceiptNumber: "",
    hpNumber: "",
    stockCode: "",
    stockDescription: "",
    payeeName: "",
    payeeAddress: "",
    employer: "",
    department: "",
    idNumber: "",
    occupation: "",
    mobileNo: "",
    createdBy: user?.username,
    createdDate: new Date(),
    modifiedBy: user?.username,
    modifiedDate: new Date(),
    status: "P",
    statusBy: "",
    statusDate: "",
    statusComments: "",
    branchName: "",
    saleSshId: "",
    receiptRhdId: "",
    expId: "",
    tempId: "",
    referenceNumber: "",
    oldReceiptDate: ""
  };

  const initialPettyCashOut = {
    pooId: "",
    cmpId: cmpId,
    branchCode: "",
    custCode: "",
    custName: "",
    inOut: "O",
    type: "",
    description: "",
    amount: "",
    amountInWords: "",
    tempReceiptNumber: "",
    hpNumber: "",
    stockCode: "",
    stockDescription: "",
    payeeName: "",
    payeeAddress: "",
    employer: "",
    department: "",
    idNumber: "",
    occupation: "",
    mobileNo: "",
    createdBy: user?.username,
    createdDate: new Date(),
    modifiedBy: user?.username,
    modifiedDate: new Date(),
    status: "P",
    statusBy: "",
    statusDate: "",
    statusComments: "",
    branchName: "",
    saleSshId: "",
    receiptRhdId: "",
    expId: "",
  };

  const initialTempOut = {
    pooId: "",
    cmpId: cmpId,
    branchCode: "",
    custCode: "",
    custName: "",
    inOut: "O",
    type: "",
    description: "",
    amount: "",
    amountInWords: "",
    tempReceiptNumber: "",
    hpNumber: "",
    stockCode: "",
    stockDescription: "",
    payeeName: "",
    payeeAddress: "",
    employer: "",
    department: "",
    idNumber: "",
    occupation: "",
    mobileNo: "",
    createdBy: user?.username,
    createdDate: new Date(),
    modifiedBy: user?.username,
    modifiedDate: new Date(),
    status: "P",
    statusBy: "",
    statusDate: "",
    statusComments: "",
    branchName: "",
    saleSshId: "",
    receiptRhdId: "",
    expId: "",
  };

  const initialBranchExpenses = {
    expId: "",
    cmpId: cmpId,
    branchCode: "",
    description: "",
    teaExpenses: "",
    postages: "",
    photocopies: "",
    stationary: "",
    collectionSafariExpenses: "",
    gas: "",
    shopCleaning: "",
    miscellaneousExpenses: "",
    totalExpenses: "",
    createdBy: user?.username,
    createdDate: new Date(),
    modifiedBy: user?.username,
    modifiedDate: new Date(),
    status: "P",
    statusBy: "",
    statusDate: "",
    statusComments: "",
    branchName: "",
    expenseDate: new Date(),
  };

  const initialCustTempOut = {
    tempId: "",
    cmpId: cmpId,
    branchCode: "",
    branchName: "",
    custCode: "",
    custName: "",
    description: "",
    amount: "",
    createdBy: user?.username,
    createdDate: new Date(),
    modifiedBy: user?.username,
    modifiedDate: new Date(),
    status: "P",
    statusBy: "",
    statusDate: "",
    statusComments: "",
  };

  const [activeProfileTab, setActiveProfileTab] = useState("home");
  const profileTabClass = "nav-link text-reset";
  const profileTabActiveClass = "nav-link text-reset active";
  const profilePanClass = "tab-pane fade";
  const profilePanActiveClass = "tab-pane fade show active";
  const [pettyCashModal, setPettyCashModal] = useState(false);
  const [pettyCash, setPettyCash] = useState(iniitialPettyCashTrSusp);
  const [customerModal, setCustomerModal] = useState(false);
  const [branchModal, setBranchModal] = useState(false);
  const [userBranches, setUserBranches] = useState([]);
  const [filteredUserBranches, setFilteredUserBranches] = useState([]);
  const [searchBranch, setSearchBranch] = useState("");
  const [amountToWords, setAmountToWords] = useState("");
  const [pendingPettyCash, setpendingPettyCash] = useState([]);
  const [temporaryDepositsModal, setTemporaryDepositsModal] = useState(false);
  const [tempCustHps, setTempCustHps] = useState([]);
  const [custHpsModal, setCustHpsModal] = useState(false);
  const [availableStocks, setAvailableStocks] = useState([]);
  const [filteredAvailableStocks, setFilteredAvailableStocks] = useState([]);
  const [searchAvailableStocks, setSearchAvailableStocks] = useState("");
  const [availableStocksModal, setAvailableStocksModal] = useState(false);
  const [customerData, setCustomerData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalRows, setTotalRows] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [suspenseModal, setSuspenseModal] = useState(false);
  const [receiptStartDate, setReceiptStartDate] = useState(new Date());
  const [receiptEndDate, setReceiptEndDate] = useState(new Date());
  const [searchApprovedPettyCash, setSearchApprovedPettyCash] = useState("");
  const [approvedPettyCash, setApprovedPettyCash] = useState([]);
  const [filteredApprovedPettyCash, setFilteredApprovedPettyCash] = useState(
    []
  );
  const [pendingExpenses, setpendingExpenses] = useState([]);
  const [expenseModal, setExpenseModal] = useState(false);
  const [pettyCashOut, setPettyCashOut] = useState(initialPettyCashOut);
  const [tempOut, setTempOut] = useState(initialTempOut);
  const [branchExpenses, setBranchExpenses] = useState(initialBranchExpenses);
  const [expenseDate, setExpenseDate] = useState(new Date());
  const [isDeposit, setIsDeposit] = useState(true);
  const [pettyCashBal, setPettyCashBal] = useState("");
  const [tempBal, setTempBal] = useState("");
  const [pendingBranchExpenses, setpendingBranchExpenses] = useState([]);
  const [expenseStartDate, setExpenseStartDate] = useState(new Date());
  const [expenseEndDate, setExpenseEndDate] = useState(new Date());
  const [searchExpenses, setSearchExpenses] = useState("");
  const [approvedExpenses, setApprovedExpenses] = useState([]);
  const [filteredApprovedExpenses, setFilteredApprovedExpenses] = useState([]);
  const [pettyCashExp, setPettyCashExp] = useState([]);
  const [reimburseModal, setReimburseModal] = useState(false);
  const [reimburseDue, setReimburseDue] = useState("");
  const [custTempOut, setCustTempOut] = useState(initialCustTempOut);
  const [custTempOutModal, setCustTempOutModal] = useState(false);
  const [pendingCustTempOut, setPendingCustTempOut] = useState([]);
  const [approvedCustTempOut, setApprovedCustTempOut] = useState([]);
  const [filteredApprovedCustTempOut, setFilteredApprovedCustTempOut] =
    useState([]);
  const [searchCustTempOut, setSearchCustTempOut] = useState("");
  const [pettyCashCustTemps, setPettyCashCustTemps] = useState([]);
  const [custTempStartDate, setCustTempStartDate] = useState(new Date());
  const [custTempEndDate, setCustTempEndDate] = useState(new Date());
  const [custTempBal, setCustTempBal] = useState("");
  const [tempReceiptData, setTempReceiptData] = useState([]);
  const [printTempReceiptModal, setPrintTempReceiptModal] = useState(false);
  const [receiptData, setReceiptData] = useState([]);
  const [printReceiptModal, setPrintReceiptModal] = useState(false);
  let maximumDate = new Date();

  const failureHandler = (alert) => {
    const MySwal = withReactContent(Swal);
    MySwal.fire({
      title: alert.title,
      text: alert.text,
      type: alert.type,
      icon: "error",
      confirmButtonColor: "#f26d74",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Ok!",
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
      confirmButtonColor: "#917917",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Ok!",
    });
  };

  const showPettyCashModal = () => {
    setIsDeposit(true);
    setPettyCashModal(true);
    setPettyCash({ ...pettyCash, type: "PETTY_CASH", inOut: "I" });
  };

  const showTemporaryDepositsModal = () => {
    setIsDeposit(true);
    setTemporaryDepositsModal(true);
    setPettyCash({ ...pettyCash, type: "TEMP", inOut: "I" });
  };

  const showSuspenseModal = () => {
    setIsDeposit(true);
    setSuspenseModal(true);
    setPettyCash({ ...pettyCash, type: "SUSP", inOut: "I" });
  };

  const showReEmbersementModal = () => {
    setIsDeposit(true);
    setReimburseModal(true);
    setPettyCash({ ...pettyCash, type: "REIMB", inOut: "I" });
  };
  const showExpenseModal = () => {
    setPettyCashBal("");
    setTempBal("");
    setIsDeposit(false);
    setExpenseModal(true);
  };
  const showCustTempModal = () => {
    setTempBal("");
    setCustTempBal("");
    setIsDeposit(undefined);
    setCustTempOutModal(true);
  };
  const showExpenseDetails = (row) => {
    setPettyCashExp([]);
    setPettyCashBal("");
    setTempBal("");
    getPettyBal(row.branchCode);
    getPendingBranchExpenses(row.branchCode, row.expId);
    setBranchExpenses(row);
    setIsDeposit(false);
    setExpenseModal(true);
    if (row.status === "A") {
      getPetthCashExp(row.expId);
    }
  };

  const getPetthCashExp = (expId) => {
    userService
      .getPettyCashByExpId(expId)
      .then((res) => {
        console.log(res.data);
        setPettyCashExp(res.data);
      })
      .catch((e) => {});
  };

  const selectCustomer = (row) => {
    let add =
      (row.postal_ADDRESS !== null ||
        row.postal_ADDRESS !== "" ||
        row.postal_ADDRESS !== undefined) &&
      row.postal_ADDRESS?.includes("box".toUpperCase())
        ? row.postal_ADDRESS?.toUpperCase().split("BOX")[1].trim()
        : row.postal_ADDRESS;
    let cd =
      row.postal_CODE === null ||
      row.postal_CODE === undefined ||
      row.postal_CODE === ""
        ? ""
        : "-" + row.postal_CODE;
    let twn =
      row.town === null || row.town === undefined || row.town === ""
        ? ""
        : "  " + row.town;
    let custAddress = add + cd + twn;
    let mob1 =
      row.mobile_NO === null ||
      row.mobile_NO === undefined ||
      row.mobile_NO === ""
        ? ""
        : row.mobile_NO;
    let mob2 =
      row.mobile_NO_2 === null ||
      row.mobile_NO_2 === undefined ||
      row.mobile_NO_2 === ""
        ? ""
        : row.mobile_NO_2;
    let mob3 =
      row.telephone_NO === null ||
      row.telephone_NO === undefined ||
      row.telephone_NO === ""
        ? ""
        : row.telephone_NO;
    let mob =
      mob1 !== "" && mob2 !== "" && mob3 !== ""
        ? mob1 + "/" + mob2 + "/" + mob3
        : mob1 !== "" && mob2 !== "" && mob3 === ""
        ? mob1 + "/" + mob2
        : mob1 !== "" && mob2 === "" && mob3 !== ""
        ? mob1 + "/" + mob3
        : mob1 !== "" && mob2 === "" && mob3 === ""
        ? mob1
        : mob1 === "" && mob2 !== "" && mob3 !== ""
        ? mob2 + "/" + mob3
        : mob1 === "" && mob2 !== "" && mob3 === ""
        ? mob2
        : mob1 === "" && mob2 === "" && mob3 !== ""
        ? mob3
        : "";
    let customerName =
      (row.first_NAME ? row.first_NAME : "") +
      " " +
      (row.middle_NAME ? row.middle_NAME : "") +
      " " +
      (row.last_NAME ? row.last_NAME : "");

    if (isDeposit === true) {
      setPettyCash({
        ...pettyCash,
        custCode: row.cust_CODE,
        custName: customerName,
        payeeName: customerName,
        payeeAddress: custAddress,
        employer: row.employer_NAME,
        department: "",
        idNumber: row.id_NUMBER,
        occupation: row.occup_DESCRIPTION,
        mobileNo: mob,
      });
      setCustomerModal(false);
    } else if (isDeposit === undefined) {
      userService
        .getCustTempBal(row.cust_CODE, cmpId, custTempOut?.branchCode)
        .then((resp) => {
          let cstBal = Number(resp.data);
          if (cstBal === 0) {
            failureHandler({
              title: "No Temp Balance",
              text: "The customer seems to have no money in their temporary deposit",
            });
          } else {
            setCustTempOut({
              ...custTempOut,
              custCode: row.cust_CODE,
              custName: customerName,
            });
            setCustTempBal(cstBal);
            setCustomerModal(false);
          }
        })
        .catch((e) => {
          failureHandler({ title: "Error", text: e });
        });
    }
  };

  const showBranchModal = () => {
    setBranchModal(true);
  };
  const selectBranch = (row) => {
    setPettyCashBal("");
    setTempBal("");
    setReimburseDue("");
    setCustTempBal("");
    if (isDeposit === true) {
      setPettyCash({
        ...pettyCash,
        branchCode: row.branch_CODE,
        branchName: row.branch_NAME,
      });
    } else if (isDeposit === false) {
      setBranchExpenses({
        ...branchExpenses,
        branchCode: row.branch_CODE,
        branchName: row.branch_NAME,
      });
      getPettyBal(row.branch_CODE);
    } else {
      setCustTempOut({
        ...custTempOut,
        branchCode: row.branch_CODE,
        branchName: row.branch_NAME,
        custCode: "",
        custName: "",
        amount: "",
      });
      getPettyBal(row.branch_CODE);
    }

    if (pettyCash?.type === "REIMB") {
      getReimbBal(row.branch_CODE);
    }

    setBranchModal(false);
  };

  const getReimbBal = (code) => {
    userService
      .getRecoverableAmounts(cmpId, code)
      .then((res) => {
        setReimburseDue(res.data);
      })
      .catch((e) => {});
  };

  const getPettyBal = (bran) => {
    userService
      .getPettyCashBal(cmpId, bran)
      .then((res) => {
        if (res.data.length > 0) {
          let petty = res.data.filter((item) => item.type === "PETTY_CASH");

          if (petty.length > 0) {
            setPettyCashBal(petty[0]?.balance);
          }

          let temp = res.data.filter((item) => item.type === "TEMP");

          if (temp.length > 0) {
            setTempBal(temp[0]?.balance);
          }
        }
      })
      .catch((e) => {});
  };
  const getUserShops = (id, id2) => {
    shopService
      .getReqShops(id, id2)
      .then((response) => {
        const shops = response.data.map((item, index) => {
          return {
            branch_CODE: item.branch_CODE,
            branch_NAME: item.branch_NAME,
          };
        });
        setUserBranches(shops);
        setFilteredUserBranches(shops);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  useEffect(() => {
    getUserShops(user?.id, cmpId);
  }, [cmpId, user?.id]);

  useEffect(() => {
    const result = userBranches.filter((item) => {
      if (!searchBranch.includes("\\")) {
        return (
          (item?.branch_CODE &&
            item?.branch_CODE
              .toLowerCase()
              .match(searchBranch.toLowerCase())) ||
          (item?.branch_NAME &&
            item?.branch_NAME.toLowerCase().match(searchBranch.toLowerCase()))
        );
      } else return "";
    });
    setFilteredUserBranches(result);
  }, [searchBranch, userBranches]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPettyCash({ ...pettyCash, [name]: value });
  };
  const handleExpenseChange = (e) => {
    const { name, value } = e.target;
    setBranchExpenses({ ...branchExpenses, [name]: value });
  };

  const handleCustTempChange = (e) => {
    const { name, value } = e.target;
    setCustTempOut({ ...custTempOut, [name]: value });
  };

  useEffect(() => {
    userService
      .getAmountToWords(pettyCash?.amount)
      .then((re) => {
        if (
          pettyCash?.amount === 0 ||
          pettyCash?.amount === "" ||
          pettyCash?.amount === null ||
          pettyCash?.amount === undefined
        ) {
          setAmountToWords("");
        } else {
          setAmountToWords(re.data);
          setPettyCash({ ...pettyCash, amountInWords: re.data });
        }
      })
      .catch((e) => {});
  }, []);

  const handleValueChange = (val) => {
    if (
      custTempOut?.custCode === "" ||
      custTempOut?.custCode === null ||
      custTempOut?.custCode === undefined
    ) {
      failureHandler({
        title: "No Customer Selected",
        text: "You must select a customer",
      });
    } else {
      if (val <= custTempBal) {
        setCustTempOut({ ...custTempOut, amount: val });
      }
    }
  };

  const submitCustTempOut = (e) => {
    e.preventDefault();
    if (
      custTempOut?.branchCode === "" ||
      custTempOut?.branchCode === null ||
      custTempOut?.branchCode === undefined
    ) {
      failureHandler({
        title: "Branch Needed",
        text: "You must select a branch before you proceed",
      });
      return;
    }
    if (
      custTempOut?.custCode === "" ||
      custTempOut?.custCode === null ||
      custTempOut?.custCode === undefined
    ) {
      failureHandler({
        title: "Customer Needed",
        text: "You must select a customer before you proceed",
      });
      return;
    }
    if (
      custTempOut?.amount === "" ||
      custTempOut?.amount === null ||
      custTempOut?.amount === undefined ||
      Number(custTempOut?.amount) <= 0
    ) {
      failureHandler({
        title: "Wrong amount",
        text: "Amount cannot be less than or equal to 0 or empty",
      });
      return;
    }

    if (
      custTempOut?.description === "" ||
      custTempOut?.description === null ||
      custTempOut?.description === undefined
    ) {
      failureHandler({
        title: "Description Needed",
        text: "You must select description before you proceed",
      });
      return;
    }
    if (Number(custTempOut?.amount) > Number(custTempBal)) {
      failureHandler({
        title: "Wrong Amount",
        text: "Amount specifed to move to suspense cannot be greater than the customer balance",
      });
      return;
    }
    userService
      .getPettyCashBal(cmpId, custTempOut?.branchCode)
      .then((res) => {
        if (res.data.length > 0) {
          let temp = res.data.filter((item) => item.type === "TEMP");

          if (temp.length > 0) {
            setTempBal(temp[0]?.balance);
            if (Number(temp[0]?.balance) <= 0) {
              failureHandler({
                title: "No Tempporary Deposit",
                text: "There is no temporary deposit available in this branch",
              });
            } else {
              if (Number(custTempOut?.amount) > Number(temp[0]?.balance)) {
                failureHandler({
                  title: "Insufficient Amount",
                  text: "Amount speficied for movement to suspense is greater than the amount available in temporary deposit at the branch",
                });
              } else {
                userService
                  .getCustTempBal(
                    custTempOut?.custCode,
                    cmpId,
                    custTempOut?.branchCode
                  )
                  .then((resp) => {
                    let cstBal = Number(resp.data);
                    if (cstBal === 0) {
                      failureHandler({
                        title: "No Temp Balance",
                        text: "The customer seems to have no money in their temporary deposit",
                      });
                    } else if (Number(custTempOut?.amount) > cstBal) {
                      failureHandler({
                        title: "Wrong amount",
                        text: "The amount specified to move to suspense cannot be greater than the amount available in the customer deposit balance",
                      });
                    } else {
                      userService
                        .postCustTempOuts(custTempOut)
                        .then((re) => {
                          successHandler({
                            title: "Submitted",
                            text: "Successfully submitted for approval",
                          });
                          setTempBal("");
                          setCustTempBal("");
                          setCustTempOut(initialCustTempOut);
                          getPendingCustTempOuts();
                          setCustTempOutModal(false);
                          setIsDeposit(true);
                        })
                        .catch((e) => {
                          failureHandler({ title: "Error", text: e });
                        });
                    }
                  })
                  .catch((e) => {
                    failureHandler({ title: "Error", text: e });
                  });
              }
            }
          } else {
            failureHandler({
              title: "No Tempporary Deposit",
              text: "There is no temporary deposit available in this branch",
            });
          }
        } else {
          failureHandler({
            title: "No Tempporary Deposit",
            text: "There is no temporary deposit available in this branch",
          });
        }
      })
      .catch((e) => {});
  };

  const updateCustTempOut = (e) => {
    e.preventDefault();
    if (
      custTempOut?.statusComments !== "" &&
      custTempOut?.statusComments !== null &&
      custTempOut?.statusComments !== undefined
    ) {
      failureHandler({
        title: "Comments Not Needed",
        text: "Comments are only needed when approving or cancelling a transaction. Please clear them",
      });
      return;
    }
    if (
      custTempOut?.branchCode === "" ||
      custTempOut?.branchCode === null ||
      custTempOut?.branchCode === undefined
    ) {
      failureHandler({
        title: "Branch Needed",
        text: "You must select a branch before you proceed",
      });
      return;
    }
    if (
      custTempOut?.custCode === "" ||
      custTempOut?.custCode === null ||
      custTempOut?.custCode === undefined
    ) {
      failureHandler({
        title: "Customer Needed",
        text: "You must select a customer before you proceed",
      });
      return;
    }
    if (
      custTempOut?.amount === "" ||
      custTempOut?.amount === null ||
      custTempOut?.amount === undefined ||
      Number(custTempOut?.amount) <= 0
    ) {
      failureHandler({
        title: "Wrong amount",
        text: "Amount cannot be less than or equal to 0 or empty",
      });
      return;
    }

    if (
      custTempOut?.description === "" ||
      custTempOut?.description === null ||
      custTempOut?.description === undefined
    ) {
      failureHandler({
        title: "Description Needed",
        text: "You must select description before you proceed",
      });
      return;
    }
    if (Number(custTempOut?.amount) > Number(custTempBal)) {
      failureHandler({
        title: "Wrong Amount",
        text: "Amount specifed to move to suspense cannot be greater than the customer balance",
      });
      return;
    }
    userService
      .getPettyCashBal(cmpId, custTempOut?.branchCode)
      .then((res) => {
        if (res.data.length > 0) {
          let temp = res.data.filter((item) => item.type === "TEMP");

          if (temp.length > 0) {
            setTempBal(temp[0]?.balance);
            if (Number(temp[0]?.balance) <= 0) {
              failureHandler({
                title: "No Tempporary Deposit",
                text: "There is no temporary deposit available in this branch",
              });
            } else {
              if (Number(custTempOut?.amount) > Number(temp[0]?.balance)) {
                failureHandler({
                  title: "Insufficient Amount",
                  text: "Amount speficied for movement to suspense is greater than the amount available in temporary deposit at the branch",
                });
              } else {
                userService
                  .getCustTempBal(
                    custTempOut?.custCode,
                    cmpId,
                    custTempOut?.branchCode
                  )
                  .then((resp) => {
                    let cstBal = Number(resp.data);
                    if (cstBal === 0) {
                      failureHandler({
                        title: "No Temp Balance",
                        text: "The customer seems to have no money in their temporary deposit",
                      });
                    } else if (Number(custTempOut?.amount) > cstBal) {
                      failureHandler({
                        title: "Wrong amount",
                        text: "The amount specified to move to suspense cannot be greater than the amount available in the customer deposit balance",
                      });
                    } else {
                      userService
                        .putCustTempOuts(custTempOut?.tempId, custTempOut)
                        .then((re) => {
                          successHandler({
                            title: "Changes Saved",
                            text: "Your changes have successfully been changed",
                          });
                          setTempBal("");
                          setCustTempBal("");
                          setCustTempOut(initialCustTempOut);
                          getPendingCustTempOuts();
                          setCustTempOutModal(false);
                          setIsDeposit(true);
                        })
                        .catch((e) => {
                          failureHandler({ title: "Error", text: e });
                        });
                    }
                  })
                  .catch((e) => {
                    failureHandler({ title: "Error", text: e });
                  });
              }
            }
          } else {
            failureHandler({
              title: "No Tempporary Deposit",
              text: "There is no temporary deposit available in this branch",
            });
          }
        } else {
          failureHandler({
            title: "No Tempporary Deposit",
            text: "There is no temporary deposit available in this branch",
          });
        }
      })
      .catch((e) => {});
  };

  const approveCancelCustTempOut = (e, pAction) => {
    e.preventDefault();
    if (
      custTempOut?.statusComments === "" ||
      custTempOut?.statusComments === null ||
      custTempOut?.statusComments === undefined
    ) {
      failureHandler({
        title: "Comments  Needed",
        text: "Comments are needed when approving or cancelling a transaction. Please provide.",
      });
      return;
    }

    if (pAction === "A") {
      if (
        custTempOut?.branchCode === "" ||
        custTempOut?.branchCode === null ||
        custTempOut?.branchCode === undefined
      ) {
        failureHandler({
          title: "Branch Needed",
          text: "You must select a branch before you proceed",
        });
        return;
      }
      if (
        custTempOut?.custCode === "" ||
        custTempOut?.custCode === null ||
        custTempOut?.custCode === undefined
      ) {
        failureHandler({
          title: "Customer Needed",
          text: "You must select a customer before you proceed",
        });
        return;
      }
      if (
        custTempOut?.amount === "" ||
        custTempOut?.amount === null ||
        custTempOut?.amount === undefined ||
        Number(custTempOut?.amount) <= 0
      ) {
        failureHandler({
          title: "Wrong amount",
          text: "Amount cannot be less than or equal to 0 or empty",
        });
        return;
      }

      if (
        custTempOut?.description === "" ||
        custTempOut?.description === null ||
        custTempOut?.description === undefined
      ) {
        failureHandler({
          title: "Description Needed",
          text: "You must select description before you proceed",
        });
        return;
      }
      if (Number(custTempOut?.amount) > Number(custTempBal)) {
        failureHandler({
          title: "Wrong Amount",
          text: "Amount specifed to move to suspense cannot be greater than the customer balance",
        });
        return;
      }
      userService
        .getPettyCashBal(cmpId, custTempOut?.branchCode)
        .then((res) => {
          if (res.data.length > 0) {
            let temp = res.data.filter((item) => item.type === "TEMP");

            if (temp.length > 0) {
              setTempBal(temp[0]?.balance);
              if (Number(temp[0]?.balance) <= 0) {
                failureHandler({
                  title: "No Tempporary Deposit",
                  text: "There is no temporary deposit available in this branch",
                });
              } else {
                if (Number(custTempOut?.amount) > Number(temp[0]?.balance)) {
                  failureHandler({
                    title: "Insufficient Amount",
                    text: "Amount speficied for movement to suspense is greater than the amount available in temporary deposit at the branch",
                  });
                } else {
                  userService
                    .getCustTempBal(
                      custTempOut?.custCode,
                      cmpId,
                      custTempOut?.branchCode
                    )
                    .then((resp) => {
                      let cstBal = Number(resp.data);
                      if (cstBal === 0) {
                        failureHandler({
                          title: "No Temp Balance",
                          text: "The customer seems to have no money in their temporary deposit",
                        });
                      } else if (Number(custTempOut?.amount) > cstBal) {
                        failureHandler({
                          title: "Wrong amount",
                          text: "The amount specified to move to suspense cannot be greater than the amount available in the customer deposit balance",
                        });
                      } else {
                        Swal.fire({
                          title: "Confirm",
                          text: "Are you sure you want to approve this transaction?",
                          type: "warning",
                          showCancelButton: true,
                          confirmButtonColor: "#917917",
                          confirmButtonText: "Yes, Proceed!",
                          cancelButtonText: "No, cancel!",
                          closeOnConfirm: false,
                          closeOnCancel: false,
                        }).then((result) => {
                          if (result.isConfirmed) {
                            var custTempOutData = {
                              cmpId: custTempOut?.cmpId,
                              branchCode: custTempOut?.branchCode,
                              custCode: custTempOut?.custCode,
                              custName: custTempOut?.custName,
                              description: custTempOut?.description,
                              amount: custTempOut?.amount,
                              createdBy: custTempOut?.createdBy,
                              createdDate: new Date(custTempOut?.createdDate),
                              modifiedBy: user?.username,
                              modifiedDate: new Date(),
                              status: pAction,
                              statusBy: user?.username,
                              statusDate: new Date(),
                              statusComments: custTempOut?.statusComments,
                            };
                            userService
                              .putCustTempOuts(
                                custTempOut?.tempId,
                                custTempOutData
                              )
                              .then((re) => {
                                var tempData = {
                                  cmpId: cmpId,
                                  branchCode: custTempOut?.branchCode,
                                  custCode: custTempOut?.custCode,
                                  custName: custTempOut?.custName,
                                  inOut: "O",
                                  type: "TEMP",
                                  description:
                                    "Customer amounts moved to suspense",
                                  amount: custTempOut?.amount,
                                  amountInWords: "",
                                  tempReceiptNumber: "",
                                  hpNumber: "",
                                  stockCode: "",
                                  stockDescription: "",
                                  payeeName: "",
                                  payeeAddress: "",
                                  employer: "",
                                  department: "",
                                  idNumber: "",
                                  occupation: "",
                                  mobileNo: "",
                                  createdBy: user?.username,
                                  createdDate: new Date(),
                                  modifiedBy: user?.username,
                                  modifiedDate: new Date(),
                                  status: "A",
                                  statusBy: user?.username,
                                  statusDate: new Date(),
                                  statusComments: custTempOut?.statusComments,
                                  branchName: "",
                                  saleSshId: "",
                                  receiptRhdId: "",
                                  tempId: custTempOut?.tempId,
                                };
                                userService
                                  .postPettyCashTrSusp(tempData)
                                  .then((res) => {})
                                  .catch((e) => {
                                    failureHandler({ title: "Error", text: e });
                                  });

                                var suspData = {
                                  cmpId: cmpId,
                                  branchCode: custTempOut?.branchCode,
                                  custCode: custTempOut?.custCode,
                                  custName: custTempOut?.custName,
                                  inOut: "I",
                                  type: "SUSP",
                                  description:
                                    "Deposit to suspense from customer's temporary deposits",
                                  amount: custTempOut?.amount,
                                  amountInWords: "",
                                  tempReceiptNumber: "",
                                  hpNumber: "",
                                  stockCode: "",
                                  stockDescription: "",
                                  payeeName: "",
                                  payeeAddress: "",
                                  employer: "",
                                  department: "",
                                  idNumber: "",
                                  occupation: "",
                                  mobileNo: "",
                                  createdBy: user?.username,
                                  createdDate: new Date(),
                                  modifiedBy: user?.username,
                                  modifiedDate: new Date(),
                                  status: "A",
                                  statusBy: user?.username,
                                  statusDate: new Date(),
                                  statusComments: custTempOut?.statusComments,
                                  branchName: "",
                                  saleSshId: "",
                                  receiptRhdId: "",
                                  tempId: custTempOut?.tempId,
                                };
                                userService
                                  .postPettyCashTrSusp(suspData)
                                  .then((respSusp) => {
                                    let pooId = respSusp.data.pooId;

                                    let date = new Date();
                                    var suspPositing = {
                                      cmpId: cmpId,
                                      accountYear: date.getFullYear(),
                                      saleType: "N/A",
                                      docDate: moment(date).format("DD-MMM-YYYY"),
                                      modeOfReceipt: "CASH",
                                      custcode: custTempOut?.custCode,
                                      custName: custTempOut?.custName,
                                      branchCode: custTempOut?.branchCode,
                                      currencyCode: "KES",
                                      amount: custTempOut?.amount, //row.hp_DEPOSIT,
                                      remarks:
                                        "Suspense amount from " +
                                        custTempOut?.custName,
                                      saleId: pooId,
                                      custRef: "",
                                      payeeName: custTempOut?.custName,
                                      createdBy: user?.username,
                                      policyRiskReference: custTempOut?.pooId,
                                      vatAmount: 0,
                                      totalCashAmount: 0,
                                      mpesaAmount: 0,
                                      suspenseAmount: custTempOut?.amount,
                                      balance: 0,
                                    };

                                    userService
                                      .generateSuspenseReceipt(suspPositing)
                                      .then((re) => {
                                        let rhdId = re.data;
                                        userService
                                          .finalPettyCashUpdate(pooId, rhdId)
                                          .then((rsp) => {})
                                          .catch((e) => {
                                            failureHandler({
                                              title: "Error",
                                              text: e,
                                            });
                                          });
                                      })
                                      .catch((e) => {
                                        failureHandler({
                                          title: "Error",
                                          text: e,
                                        });
                                      });
                                  })
                                  .catch((e) => {
                                    failureHandler({ title: "Error", text: e });
                                  });

                                successHandler({
                                  title: "Suspense Approved",
                                  text: "Your approval has gone throuth successfully",
                                });
                                setTempBal("");
                                setCustTempBal("");
                                setCustTempOut(initialCustTempOut);
                                getPendingCustTempOuts();
                                setCustTempOutModal(false);
                                setIsDeposit(true);
                              })
                              .catch((e) => {
                                failureHandler({ title: "Error", text: e });
                              });
                          }
                        });
                      }
                    })
                    .catch((e) => {
                      failureHandler({ title: "Error", text: e });
                    });
                }
              }
            } else {
              failureHandler({
                title: "No Tempporary Deposit",
                text: "There is no temporary deposit available in this branch",
              });
            }
          } else {
            failureHandler({
              title: "No Tempporary Deposit",
              text: "There is no temporary deposit available in this branch",
            });
          }
        })
        .catch((e) => {});
    } else {
      Swal.fire({
        title: "Confirm",
        text: "Are you sure you want to cancel this transaction?",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#917917",
        confirmButtonText: "Yes, Proceed!",
        cancelButtonText: "No, cancel!",
        closeOnConfirm: false,
        closeOnCancel: false,
      }).then((result) => {
        if (result.isConfirmed) {
          var custTempOutData = {
            cmpId: custTempOut?.cmpId,
            branchCode: custTempOut?.branchCode,
            custCode: custTempOut?.custCode,
            custName: custTempOut?.custName,
            description: custTempOut?.description,
            amount: custTempOut?.amount,
            createdBy: custTempOut?.createdBy,
            createdDate: new Date(custTempOut?.createdDate),
            modifiedBy: user?.username,
            modifiedDate: new Date(),
            status: pAction,
            statusBy: user?.username,
            statusDate: new Date(),
            statusComments: custTempOut?.statusComments,
          };

          userService
            .putCustTempOuts(custTempOut?.tempId, custTempOutData)
            .then((re) => {
              successHandler({
                title: "Suspense Cancelled",
                text: "Your cancellation has gone throuth successfully",
              });
              setTempBal("");
              setCustTempBal("");
              setCustTempOut(initialCustTempOut);
              getPendingCustTempOuts();
              setCustTempOutModal(false);
              setIsDeposit(true);
            })
            .catch((e) => {
              failureHandler({ title: "Error", text: e });
            });
        }
      });
    }
  };

  const submitPettyCash = (e) => {
    e.preventDefault();
    if (
      pettyCash?.type !== "PETTY_CASH" &&
      pettyCash?.type !== "REIMB" &&
      (pettyCash?.custCode === "" ||
        pettyCash?.custCode === null ||
        pettyCash?.custCode === undefined)
    ) {
      failureHandler({
        title: "Customer Needed",
        text: "You must select a customer.",
      });
      return;
    }
    if (
      pettyCash?.branchCode === "" ||
      pettyCash?.branchCode === null ||
      pettyCash?.branchCode === undefined
    ) {
      failureHandler({ title: "Shop Needed", text: "You must select a shop." });
      return;
    }
    if (pettyCash?.type === "TEMP") {
      if (
        pettyCash?.payeeName === "" ||
        pettyCash?.payeeName === null ||
        pettyCash?.payeeName === undefined
      ) {
        failureHandler({
          title: "No Payee",
          text: "You must provide the name of the payee",
        });
        return;
      }
      if (
        pettyCash?.idNumber === "" ||
        pettyCash?.idNumber === null ||
        pettyCash?.idNumber === undefined
      ) {
        failureHandler({
          title: "No ID Number",
          text: "The ID number of the customer has not been captured in the customer information. Please, ensure that these are provided and validated before you can proceed",
        });
        return;
      }
      if (
        pettyCash?.occupation === "" ||
        pettyCash?.occupation === null ||
        pettyCash?.occupation === undefined
      ) {
        failureHandler({
          title: "No Occupation",
          text: "The occupation information of the customer has not been captured in the customer information. Please, ensure that these are provided and validated before you can proceed",
        });
        return;
      }
      if (
        pettyCash?.mobileNo === "" ||
        pettyCash?.mobileNo === null ||
        pettyCash?.mobileNo === undefined
      ) {
        failureHandler({
          title: "No contanct information",
          text: "The contact information of the customer has not been captured in the customer information. Please, ensure that these are provided and validated before you can proceed",
        });
        return;
      }

      if (
        (pettyCash?.tempReceiptNumber === "" ||
          pettyCash?.tempReceiptNumber === null ||
          pettyCash?.tempReceiptNumber === undefined) &&
        (pettyCash?.hpNumber === "" ||
          pettyCash?.hpNumber === null ||
          pettyCash?.hpNumber === undefined)
      ) {
        var data = {
          cmpId: cmpId,
          transType: "TEMPR",
          branchCode: pettyCash?.branchCode,
          transDate: moment(new Date()).format("YYYY-MM-DD"),
        };
        userService
          .getPolNo(data)
          .then((res) => {
            let temprNumber = res.data;
            setPettyCash({
              ...pettyCash,
              tempReceiptNumber: temprNumber,
              hpNumber: temprNumber,
            });
            successHandler({
              title: "HP Number Generated",
              text: "HP Number was not proved and it has been generated successfully. Please, re-submit the temporary receipt",
            });
          })
          .catch((e) => {
            failureHandler({
              title: "No HP Number",
              text: "HP Number was not provided and an attempt to generate one has failed. Please contact the administrator",
            });
          });
        return;
      }

      if (
        (pettyCash?.tempReceiptNumber === "" ||
          pettyCash?.tempReceiptNumber === null ||
          pettyCash?.tempReceiptNumber === undefined) &&
        pettyCash?.hpNumber !== null
      ) {
        userService
          .getPolNo(data)
          .then((res) => {
            let temprNumber = res.data;
            setPettyCash({ ...pettyCash, tempReceiptNumber: temprNumber });
            successHandler({
              title: "Temp Receipt Number Generated",
              text: "Temporary receipt number has been generated successfully. Please, re-submit the temporary receipt",
            });
          })
          .catch((e) => {
            failureHandler({
              title: "Failure in Generating temporary receipt number",
              text: "Temporary receipt number was not provided and an attempt to generate one has failed. Please contact the administrator",
            });
          });
        return;
      }

      if (
        pettyCash?.stockCode === "" ||
        pettyCash?.stockCode === null ||
        pettyCash?.stockCode === undefined
      ) {
        failureHandler({
          title: "No Stock Item",
          text: "You must select stock item",
        });
        return;
      }
    }
    if (
      pettyCash?.amount === "" ||
      pettyCash?.amount === null ||
      pettyCash?.amount === undefined ||
      Number(pettyCash?.amount) <= 0
    ) {
      failureHandler({
        title: "Wrong amount",
        text: "Amount cannot be empty or less than 0",
      });
      return;
    }

    if (
      pettyCash?.description === "" ||
      pettyCash?.description === null ||
      pettyCash?.description === undefined
    ) {
      failureHandler({
        title: "Description Needed",
        text: "You must provide the description.",
      });
      return;
    }

    if (pettyCash?.type === "REIMB") {
      userService
        .getRecoverableAmounts(cmpId, pettyCash?.branchCode)
        .then((respose) => {
          let recoverable = Number(respose.data);
          if (
            recoverable === 0 ||
            recoverable === "" ||
            recoverable === null ||
            recoverable === undefined
          ) {
            failureHandler({
              title: "No Recoverable Amount",
              text: "There is no recoverable amount for this branch.",
            });
            return;
          } else if (Number(pettyCash?.amount) > recoverable) {
            failureHandler({
              title: "Wrong Amount",
              text: "You cannot recover more than what is recoverable",
            });
            setReimburseDue(recoverable);
            return;
          } else {
            setReimburseDue(recoverable);
            userService
              .postPettyCashTrSusp(pettyCash)
              .then((res) => {
                setPettyCash(iniitialPettyCashTrSusp);
                setReimburseModal(false);
                successHandler({
                  title: "Submitted",
                  text: "Re-embersement submitted successfully for approval",
                });

                getPendingPettyCash();
              })
              .catch((e) => {
                failureHandler({ title: "Error", text: e });
              });
          }
        })
        .catch((e) => {
          return;
        });
    } else {
      userService
        .postPettyCashTrSusp(pettyCash)
        .then((res) => {
          setPettyCash(iniitialPettyCashTrSusp);
          if (pettyCash?.type === "PETTY_CASH") {
            setPettyCashModal(false);
            successHandler({
              title: "Submitted",
              text: "Petty Cash Deposit submitted successfully for approval",
            });
          }
          if (pettyCash?.type === "TEMP") {
            setTemporaryDepositsModal(false);
            successHandler({
              title: "Submitted",
              text: "Temporary receipt submitted successfully for approval",
            });
          }
          if (pettyCash?.type === "SUSP") {
            setSuspenseModal(false);
            successHandler({
              title: "Submitted",
              text: "Suspense Deposit submitted successfully for approval",
            });
          }
          getPendingPettyCash();
        })
        .catch((e) => {
          failureHandler({ title: "Error", text: e });
        });
    }
  };

  const updatePettyCash = (e) => {
    e.preventDefault();
    if (
      pettyCash?.type !== "PETTY_CASH" &&
      pettyCash?.type !== "REIMB" &&
      (pettyCash?.custCode === "" ||
        pettyCash?.custCode === null ||
        pettyCash?.custCode === undefined)
    ) {
      failureHandler({
        title: "Customer Needed",
        text: "You must select a customer.",
      });
      return;
    }
    if (
      pettyCash?.branchCode === "" ||
      pettyCash?.branchCode === null ||
      pettyCash?.branchCode === undefined
    ) {
      failureHandler({ title: "Shop Needed", text: "You must select a shop." });
      return;
    }
    if (pettyCash?.type === "TEMP") {
      if (
        pettyCash?.payeeName === "" ||
        pettyCash?.payeeName === null ||
        pettyCash?.payeeName === undefined
      ) {
        failureHandler({
          title: "No Payee",
          text: "You must provide the name of the payee",
        });
        return;
      }
      if (
        pettyCash?.idNumber === "" ||
        pettyCash?.idNumber === null ||
        pettyCash?.idNumber === undefined
      ) {
        failureHandler({
          title: "No ID Number",
          text: "The ID number of the customer has not been captured in the customer information. Please, ensure that these are provided and validated before you can proceed",
        });
        return;
      }
      if (
        pettyCash?.occupation === "" ||
        pettyCash?.occupation === null ||
        pettyCash?.occupation === undefined
      ) {
        failureHandler({
          title: "No Occupation",
          text: "The occupation information of the customer has not been captured in the customer information. Please, ensure that these are provided and validated before you can proceed",
        });
        return;
      }
      if (
        pettyCash?.mobileNo === "" ||
        pettyCash?.mobileNo === null ||
        pettyCash?.mobileNo === undefined
      ) {
        failureHandler({
          title: "No contanct information",
          text: "The contact information of the customer has not been captured in the customer information. Please, ensure that these are provided and validated before you can proceed",
        });
        return;
      }

      if (
        pettyCash?.stockCode === "" ||
        pettyCash?.stockCode === null ||
        pettyCash?.stockCode === undefined
      ) {
        failureHandler({
          title: "No Stock Item",
          text: "You must select stock item",
        });
        return;
      }
    }
    if (
      pettyCash?.amount === "" ||
      pettyCash?.amount === null ||
      pettyCash?.amount === undefined ||
      Number(pettyCash?.amount) <= 0
    ) {
      failureHandler({
        title: "Wrong amount",
        text: "Amount cannot be empty or less than 0",
      });
      return;
    }

    if (
      pettyCash?.description === "" ||
      pettyCash?.description === null ||
      pettyCash?.description === undefined
    ) {
      failureHandler({
        title: "Description Needed",
        text: "You must provide the description.",
      });
      return;
    }

    if (
      pettyCash?.statusComments !== "" &&
      pettyCash?.statusComments !== null &&
      pettyCash?.statusComments !== undefined
    ) {
      failureHandler({
        title: "Comments Not Needed",
        text: "Comments are only applicable when approving or cencelling/rejecting the submission. Please clear comments before you can proceed with saving of the changes.",
      });
      return;
    }

    if (pettyCash?.type === "REIMB") {
      userService
        .getRecoverableAmounts(cmpId, pettyCash?.branchCode)
        .then((respose) => {
          let recoverable = Number(respose.data);
          if (
            recoverable === 0 ||
            recoverable === "" ||
            recoverable === null ||
            recoverable === undefined
          ) {
            failureHandler({
              title: "No Recoverable Amount",
              text: "There is no recoverable amount for this branch.",
            });
            return;
          } else if (Number(pettyCash?.amount) > recoverable) {
            failureHandler({
              title: "Wrong Amount",
              text: "You cannot recover more than what is recoverable",
            });
            setReimburseDue(recoverable);
            return;
          } else {
            setReimburseDue(recoverable);
            userService
              .putPettyCashTrSusp(pettyCash?.pooId, pettyCash)
              .then((res) => {
                setPettyCash(iniitialPettyCashTrSusp);

                setReimburseModal(false);
                successHandler({
                  title: "Changes Saved",
                  text: "Re-Embersement changes saved successfully.",
                });

                getPendingPettyCash();
              })
              .catch((e) => {
                failureHandler({ title: "Error", text: e });
              });
          }
        })
        .catch((e) => {
          return;
        });
    } else {
      userService
        .putPettyCashTrSusp(pettyCash?.pooId, pettyCash)
        .then((res) => {
          setPettyCash(iniitialPettyCashTrSusp);
          if (pettyCash?.type === "PETTY_CASH") {
            setPettyCashModal(false);
            successHandler({
              title: "Changes Saved",
              text: "Petty Cash changes saved successfully.",
            });
          }
          if (pettyCash?.type === "TEMP") {
            setTemporaryDepositsModal(false);
            successHandler({
              title: "Changes Saved",
              text: "Temporary receipt changes saved successfully.",
            });
          }
          if (pettyCash?.type === "SUSP") {
            setSuspenseModal(false);
            successHandler({
              title: "Changes Saved",
              text: "Suspense Deposit changes saved successfully.",
            });
          }
          getPendingPettyCash();
        })
        .catch((e) => {
          failureHandler({ title: "Error", text: e });
        });
    }
  };

  const getPendingPettyCash = () => {
    userService
      .getPettyCashTrSusp(cmpId, "P", "I")
      .then((resp) => {
        setpendingPettyCash(
          resp.data.filter((item) =>
            userBranches.some((item1) => item.branchCode === item1.branch_CODE)
          )
        );
      })
      .catch((e) => {});
  };

  useEffect(() => {
    getPendingPettyCash();
    getApprovedCancelledPettyCash();
    getPendingExpenses();
    getApprovedCancelledExpenses();
    getPendingCustTempOuts();
    getApprovedCancelledCustTempOuts();
  }, [userBranches]);

  const getShopName = (code) => {
    let sh = userBranches.filter((item) => item.branch_CODE === code);

    return sh[0]?.branch_NAME;
  };

  const viweCustHpModal = () => {
    setCustHpsModal(true);
  };

  const selectTempHp = (row) => {
    setPettyCash({
      ...pettyCash,
      hpNumber: row.hpNumber,
      stockCode: row.stockCode,
      stockDescription: row.stockName,
    });

    setCustHpsModal(false);
  };

  useEffect(() => {
    if (pettyCash?.branchCode && pettyCash?.custCode) {
      var d2 = {
        cmpId: cmpId,
        branchCode: pettyCash?.branchCode,
        custCode: pettyCash?.custCode,
      };
      userService
        .getTemCustHPs(d2)
        .then((re) => {
          setTempCustHps(re.data);
        })
        .catch((e) => {});
    } else {
      setTempCustHps([]);
    }
  }, [cmpId, pettyCash?.branchCode, pettyCash?.custCode]);

  const getAvailableStocks = () => {
    setAvailableStocksModal(true);
  };

  const selectAvailableStock = (row) => {
    setPettyCash({
      ...pettyCash,
      stockCode: row.stockcode,
      stockDescription: row.stockname,
    });

    setAvailableStocksModal(false);
  };

  useEffect(() => {
    var d3 = {
      cmpId: cmpId,
      branchCode: pettyCash?.branchCode,
    };
    userService
      .saleItems(d3)
      .then((re) => {
        setAvailableStocks(re.data);
        setFilteredAvailableStocks(re.data);
      })
      .catch((e) => {
        //failureHandler({ title: 'Error', text: e });
      });
  }, [cmpId, pettyCash?.branchCode]);

  useEffect(() => {
    const result = availableStocks.filter((item) => {
      if (!searchAvailableStocks.includes("\\")) {
        return (
          (item?.stockcode &&
            item?.stockcode
              .toString()
              .match(searchAvailableStocks.toLowerCase())) ||
          (item?.stockname &&
            item?.stockname
              .toString()
              .match(searchAvailableStocks.toLowerCase())) ||
          (item?.itemserialnumber &&
            item?.itemserialnumber
              .toLowerCase()
              .match(searchAvailableStocks.toLowerCase())) ||
          (item?.itemsystemserialno &&
            item?.itemsystemserialno
              .toString()
              .match(searchAvailableStocks.toLowerCase()))
        );
      } else return "";
    });
    setFilteredAvailableStocks(result);
  }, [searchAvailableStocks, availableStocks]);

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
    var data = {
      id: cmpId,
      nationalId: id.toUpperCase(),
      offset: 1,
      pageSize: 10,
    };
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

  const getApproveCancel = (e, pAction) => {
    e.preventDefault();
    let co = pAction === "A" ? "approval" : "cancellation";
    if (
      pettyCash?.statusComments === "" ||
      pettyCash?.statusComments === null ||
      pettyCash?.statusComments === undefined
    ) {
      failureHandler({
        title: "Comments Needed",
        text: "You must provide " + co + " comments",
      });
      return;
    }

    let type =
      pettyCash?.type === "PETTY_CASH"
        ? "Petty cash"
        : pettyCash?.type === "TEMP"
        ? "Temporary deposit"
        : pettyCash?.type === "REIMB"
        ? "Re-Embersement"
        : "Suspense deposit";
    let statement = "Are you sure you want to approve this " + type + "?";
    let statement2 = type + " approved successfully";

    if (pAction === "C") {
      statement = "Are you sure you want to cancel/reject this " + type + "?";
    }

    if (pAction === "C") {
      statement2 = type + " cancelled successfully";
    }

    Swal.fire({
      title: "Confirm",
      text: statement,
      type: "warning",
      showCancelButton: true,
      confirmButtonColor: "#917917",
      confirmButtonText: "Yes, Proceed!",
      cancelButtonText: "No, cancel!",
      closeOnConfirm: false,
      closeOnCancel: false,
    }).then((result) => {
      if (result.isConfirmed) {
        userService
          .updatePettyCash(
            pettyCash?.pooId,
            pAction,
            user?.username,
            pettyCash?.statusComments
          )
          .then((res) => {
            if (pAction === "A" && pettyCash?.type === "SUSP") {
              let date = new Date();
              var suspData = {
                cmpId: cmpId,
                accountYear: date.getFullYear(),
                saleType: "N/A",
                docDate: pettyCash?.oldReceiptDate ? moment(pettyCash?.oldReceiptDate).format("DD-MMM-YYYY") : moment(pettyCash?.date).format("DD-MMM-YYYY"),
                modeOfReceipt: "CASH",
                custcode: pettyCash?.custCode,
                custName: pettyCash?.custName,
                branchCode: pettyCash?.branchCode,
                currencyCode: "KES",
                amount: pettyCash?.amount, //row.hp_DEPOSIT,
                remarks: "Suspense amount from " + pettyCash?.custName,
                saleId: pettyCash?.pooId,
                custRef: "",
                payeeName: pettyCash?.custName,
                createdBy: user?.username,
                policyRiskReference: pettyCash?.pooId,
                vatAmount: 0,
                totalCashAmount: 0,
                mpesaAmount: 0,
                suspenseAmount: pettyCash?.amount,
                balance: 0,
                hpNumber: pettyCash?.hpNumber,
                referenceNumber: pettyCash?.referenceNumber,
              };

              userService
                .generateSuspenseReceipt(suspData)
                .then((re) => {
                  let rhdId = re.data;
                  userService
                    .finalPettyCashUpdate(pettyCash?.pooId, rhdId)
                    .then((rsp) => {
                      successHandler({ title: "Success", text: statement2 });
                      if (pettyCash?.type === "PETTY_CASH") {
                        setPettyCashModal(false);
                      }
                      if (pettyCash?.type === "TEMP") {
                        setTemporaryDepositsModal(false);
                      }
                      if (pettyCash?.type === "SUSP") {
                        setSuspenseModal(false);
                      }
                      if (pettyCash?.type === "REIMB") {
                        setReimburseModal(false);
                      }
                      getPendingPettyCash();
                      getApprovedCancelledPettyCash();
                      setPettyCash(iniitialPettyCashTrSusp);
                    })
                    .catch((e) => {
                      failureHandler({ title: "Error", text: e });
                    });
                })
                .catch((e) => {
                  failureHandler({ title: "Error", text: e });
                });
            } else {
              successHandler({ title: "Success", text: statement2 });
              if (pettyCash?.type === "PETTY_CASH") {
                setPettyCashModal(false);
              }
              if (pettyCash?.type === "TEMP") {
                setTemporaryDepositsModal(false);
              }
              if (pettyCash?.type === "SUSP") {
                setSuspenseModal(false);
              }
              if (pettyCash?.type === "REIMB") {
                setReimburseModal(false);
              }
              getPendingPettyCash();
              getApprovedCancelledPettyCash();
              setPettyCash(iniitialPettyCashTrSusp);
            }
          })
          .catch((e) => {
            failureHandler({ title: "Error", text: e });
          });
      }
    });
  };

  const approveCancelBranchExpenses = (e, pAction) => {
    e.preventDefault();

    if (
      branchExpenses?.statusComments === "" ||
      branchExpenses?.statusComments === null ||
      branchExpenses?.statusComments === undefined
    ) {
      failureHandler({
        title: "Comments Needed",
        text: "You must provide comments before proceeding",
      });
      return;
    }

    if (pAction === "A") {
      if (
        branchExpenses?.branchCode === "" ||
        branchExpenses?.branchCode === null ||
        branchExpenses?.branchCode === undefined
      ) {
        failureHandler({
          title: "Shop Needed",
          text: "You must select a shop.",
        });
        return;
      }
      if (
        branchExpenses?.description === "" ||
        branchExpenses?.description === null ||
        branchExpenses?.description === undefined
      ) {
        failureHandler({
          title: "Description Needed",
          text: "You must provide the description.",
        });
        return;
      }

      if (
        branchExpenses?.totalExpenses === "" ||
        branchExpenses?.totalExpenses === null ||
        branchExpenses?.totalExpenses === undefined ||
        Number(branchExpenses?.totalExpenses) <= 0
      ) {
        failureHandler({
          title: "Wrong amount",
          text: "Total expenses cannot be empty or less than 0",
        });
        return;
      }

      let totalBal = Number(pettyCashBal) + Number(tempBal);

      if (totalBal === 0 || totalBal === "") {
        failureHandler({
          title: "No Money",
          text: "There is no money in both petty cash account and temporary deposit account to complete processing of this expense",
        });
        return;
      }
    }

    userService
      .getPettyCashBal(cmpId, branchExpenses?.branchCode)
      .then((res) => {
        if (res.data.length > 0) {
          let petty = res.data.filter((item) => item.type === "PETTY_CASH");
          let pBal = 0;
          let tBal = 0;
          if (petty.length > 0) {
            setPettyCashBal(petty[0]?.balance);
            pBal = Number(petty[0]?.balance);
          }

          let temp = res.data.filter((item) => item.type === "TEMP");

          if (temp.length > 0) {
            setTempBal(temp[0]?.balance);
            tBal = Number(temp[0]?.balance);
          }

          let toBal = pBal + tBal;

          if (Number(branchExpenses?.totalExpenses) > toBal) {
            let diff = Number(branchExpenses?.totalExpenses) - toBal;

            failureHandler({
              title: "No Enough Money",
              text:
                "There is no enough money in both petty cash account and temporary deposit account to complete processing of this expense. You need an additional Ksh." +
                diff,
            });
            return;
          }
          var branchExpData = {
            cmpId: branchExpenses?.cmpId,
            branchCode: branchExpenses?.branchCode,
            description: branchExpenses?.description,
            teaExpenses: branchExpenses?.teaExpenses,
            postages: branchExpenses?.postages,
            photocopies: branchExpenses?.photocopies,
            stationary: branchExpenses?.stationary,
            collectionSafariExpenses: branchExpenses?.collectionSafariExpenses,
            gas: branchExpenses?.gas,
            shopCleaning: branchExpenses?.shopCleaning,
            miscellaneousExpenses: branchExpenses?.miscellaneousExpenses,
            totalExpenses: branchExpenses?.totalExpenses,
            createdBy: branchExpenses?.createdBy,
            createdDate: new Date(branchExpenses?.createdDate),
            modifiedBy: user?.username,
            modifiedDate: new Date(),
            status: pAction,
            statusBy: user?.username,
            statusDate: new Date(),
            statusComments: branchExpenses?.statusComments,
            expenseDate: new Date(branchExpenses?.expenseDate),
          };

          if (pBal >= Number(branchExpenses?.totalExpenses)) {
            userService
              .putPettyCashExpenses(branchExpenses?.expId, branchExpData)
              .then((res) => {
                let expense_Id = branchExpenses?.expId;
                if (pAction === "A") {
                  var pettyData = {
                    cmpId: cmpId,
                    branchCode: branchExpenses?.branchCode,
                    custCode: "",
                    custName: "",
                    inOut: "O",
                    type: "PETTY_CASH",
                    description: branchExpenses?.description,
                    amount: branchExpenses?.totalExpenses,
                    amountInWords: "",
                    tempReceiptNumber: "",
                    hpNumber: "",
                    stockCode: "",
                    stockDescription: "",
                    payeeName: "",
                    payeeAddress: "",
                    employer: "",
                    department: "",
                    idNumber: "",
                    occupation: "",
                    mobileNo: "",
                    createdBy: user?.username,
                    createdDate: new Date(),
                    modifiedBy: user?.username,
                    modifiedDate: new Date(),
                    status: "A",
                    statusBy: user?.username,
                    statusDate: new Date(),
                    statusComments: branchExpenses?.statusComments,
                    branchName: "",
                    saleSshId: "",
                    receiptRhdId: "",
                    expId: expense_Id,
                  };
                  userService
                    .postPettyCashTrSusp(pettyData)
                    .then((res) => {})
                    .catch((e) => {
                      failureHandler({ title: "Error", text: e });
                    });
                }

                setBranchExpenses(initialBranchExpenses);
                setExpenseModal(false);
                successHandler({
                  title: "Submitted",
                  text: "Expense has been submitted successfully for approval",
                });
                getPendingExpenses();
                getApprovedCancelledExpenses();
              })
              .catch((e) => {
                failureHandler({ title: "Error", text: e });
              });
          } else {
            let amountOver = Number(branchExpenses?.totalExpenses) - pBal;

            let statement =
              "Amount in petty cash cannot completely cover this expense. You will need to use " +
              amountOver +
              " from the temporary deposits. Do you wish to proceed?";

            Swal.fire({
              title: "Confirm",
              text: statement,
              type: "warning",
              showCancelButton: true,
              confirmButtonColor: "#917917",
              confirmButtonText: "Yes, Proceed!",
              cancelButtonText: "No, cancel!",
              closeOnConfirm: false,
              closeOnCancel: false,
            }).then((result) => {
              if (result.isConfirmed) {
                userService
                  .putPettyCashExpenses(branchExpenses?.expId, branchExpData)
                  .then((res) => {
                    let expense_Id = branchExpenses?.expId;
                    if (pAction === "A") {
                      if (
                        pBal !== 0 &&
                        pBal !== "" &&
                        pBal !== null &&
                        pBal !== undefined
                      ) {
                        var pettyData = {
                          cmpId: cmpId,
                          branchCode: branchExpenses?.branchCode,
                          custCode: "",
                          custName: "",
                          inOut: "O",
                          type: "PETTY_CASH",
                          description: branchExpenses?.description,
                          amount: pettyCashBal,
                          amountInWords: "",
                          tempReceiptNumber: "",
                          hpNumber: "",
                          stockCode: "",
                          stockDescription: "",
                          payeeName: "",
                          payeeAddress: "",
                          employer: "",
                          department: "",
                          idNumber: "",
                          occupation: "",
                          mobileNo: "",
                          createdBy: user?.username,
                          createdDate: new Date(),
                          modifiedBy: user?.username,
                          modifiedDate: new Date(),
                          status: "A",
                          statusBy: user?.username,
                          statusDate: new Date(),
                          statusComments: branchExpenses?.statusComments,
                          branchName: "",
                          saleSshId: "",
                          receiptRhdId: "",
                          expId: expense_Id,
                        };
                        userService
                          .postPettyCashTrSusp(pettyData)
                          .then((res) => {})
                          .catch((e) => {
                            failureHandler({ title: "Error", text: e });
                          });
                      }

                      var tempData = {
                        cmpId: cmpId,
                        branchCode: branchExpenses?.branchCode,
                        custCode: "",
                        custName: "",
                        inOut: "O",
                        type: "TEMP",
                        description: branchExpenses?.description,
                        amount: amountOver,
                        amountInWords: "",
                        tempReceiptNumber: "",
                        hpNumber: "",
                        stockCode: "",
                        stockDescription: "",
                        payeeName: "",
                        payeeAddress: "",
                        employer: "",
                        department: "",
                        idNumber: "",
                        occupation: "",
                        mobileNo: "",
                        createdBy: user?.username,
                        createdDate: new Date(),
                        modifiedBy: user?.username,
                        modifiedDate: new Date(),
                        status: "A",
                        statusBy: user?.username,
                        statusDate: new Date(),
                        statusComments: branchExpenses?.statusComments,
                        branchName: "",
                        saleSshId: "",
                        receiptRhdId: "",
                        expId: expense_Id,
                      };
                      userService
                        .postPettyCashTrSusp(tempData)
                        .then((res) => {})
                        .catch((e) => {
                          failureHandler({ title: "Error", text: e });
                        });
                    }

                    setBranchExpenses(initialBranchExpenses);
                    setExpenseModal(false);
                    successHandler({
                      title: "Submitted",
                      text: "Expense has been submitted successfully for approval",
                    });
                    getPendingExpenses();
                    getApprovedCancelledExpenses();
                  })
                  .catch((e) => {
                    failureHandler({ title: "Error", text: e });
                  });
              }
            });
          }
        }
      })
      .catch((e) => {});
  };

  const showPettyCashDetailsRow = (row) => {
    setPettyCash(row);
    let type = row.type;

    if (type === "PETTY_CASH") {
      setPettyCashModal(true);
    }

    if (type === "TEMP") {
      setTemporaryDepositsModal(true);
    }

    if (type === "SUSP") {
      setSuspenseModal(true);
    }

    if (type === "REIMB") {
      setReimburseModal(true);

      getReimbBal(row.branchCode);
    }
  };

  const rectifyReceiptDate = (date) => {
    if (date > receiptEndDate) {
      setReceiptEndDate(date);
    }
  };

  const rectifyExpenseDate = (date) => {
    if (date > expenseEndDate) {
      setExpenseEndDate(date);
    }
  };

  const searchReceiptedTemps = () => {
    getApprovedCancelledPettyCash();
  };

  const searchCustTemps = () => {
    getApprovedCancelledCustTempOuts();
  };

  const rectifyCustTempDate = (date) => {
    if (date > custTempEndDate) {
      setCustTempEndDate(date);
    }
  };

  const getApprovedCancelledPettyCash = () => {
    let date1 = moment(receiptStartDate).set({ hour: 0, minute: 0, second: 0 });
    let date2 = moment(receiptEndDate).set({ hour: 24, minute: 0, second: 0 });
    date1 = date1.format("DD-MMM-YYYY HH:mm:ss");
    date2 = date2.format("DD-MMM-YYYY HH:mm:ss");
    var data = {
      cmpId: cmpId,
      firstDate: date1,
      lastDate: date2,
    };
    userService
      .getApprovedCancelledPettyCash(data)
      .then((res) => {
        setApprovedPettyCash(
          res.data.filter((item) =>
            userBranches.some((item1) => item.branchCode === item1.branch_CODE)
          )
        );
        setFilteredApprovedPettyCash(
          res.data.filter((item) =>
            userBranches.some((item1) => item.branchCode === item1.branch_CODE)
          )
        );
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const searchApprovedCancelledExpenses = () => {
    getApprovedCancelledExpenses();
  };

  const getApprovedCancelledExpenses = () => {
    let date1 = moment(expenseStartDate).set({ hour: 0, minute: 0, second: 0 });
    let date2 = moment(expenseEndDate).set({ hour: 24, minute: 0, second: 0 });
    date1 = date1.format("DD-MMM-YYYY HH:mm:ss");
    date2 = date2.format("DD-MMM-YYYY HH:mm:ss");
    var data = {
      cmpId: cmpId,
      firstDate: date1,
      lastDate: date2,
    };
    userService
      .getApprovedCancelledExpenses(data)
      .then((res) => {
        setApprovedExpenses(
          res.data.filter((item) =>
            userBranches.some((item1) => item.branchCode === item1.branch_CODE)
          )
        );
        setFilteredApprovedExpenses(
          res.data.filter((item) =>
            userBranches.some((item1) => item.branchCode === item1.branch_CODE)
          )
        );
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const getApprovedCancelledCustTempOuts = () => {
    let date1 = moment(custTempStartDate).set({
      hour: 0,
      minute: 0,
      second: 0,
    });
    let date2 = moment(custTempEndDate).set({ hour: 24, minute: 0, second: 0 });
    date1 = date1.format("DD-MMM-YYYY HH:mm:ss");
    date2 = date2.format("DD-MMM-YYYY HH:mm:ss");

    userService
      .getApprovedCustTemps(cmpId, date1, date2)
      .then((res) => {
        setApprovedCustTempOut(
          res.data.filter((item) =>
            userBranches.some((item1) => item.branchCode === item1.branch_CODE)
          )
        );
        setFilteredApprovedCustTempOut(
          res.data.filter((item) =>
            userBranches.some((item1) => item.branchCode === item1.branch_CODE)
          )
        );
      })
      .catch((e) => {
        console.log(e);
      });
  };

  useEffect(() => {
    const result = approvedPettyCash.filter((item) => {
      if (!searchApprovedPettyCash.includes("\\")) {
        return (
          (item?.custCode &&
            item?.custCode
              .toLowerCase()
              .match(searchApprovedPettyCash.toLowerCase())) ||
          (item?.custName &&
            item?.custName
              .toLowerCase()
              .match(searchApprovedPettyCash.toLowerCase())) ||
          (item?.branchCode &&
            item?.branchCode
              .toString()
              .match(searchApprovedPettyCash.toLowerCase()))
        );
      } else return "";
    });
    setFilteredApprovedPettyCash(result);
  }, [searchApprovedPettyCash, approvedPettyCash]);

  useEffect(() => {
    const result = approvedExpenses.filter((item) => {
      if (!searchExpenses.includes("\\")) {
        return (
          (item?.branchCode &&
            item?.branchCode.toString().match(searchExpenses.toLowerCase())) ||
          (item?.description &&
            item?.description.toLowerCase().match(searchExpenses.toLowerCase()))
        );
      } else return "";
    });
    setFilteredApprovedExpenses(result);
  }, [searchExpenses, approvedExpenses]);

  useEffect(() => {
    const result = approvedCustTempOut.filter((item) => {
      if (!searchCustTempOut.includes("\\")) {
        return (
          (item?.branchCode &&
            item?.branchCode
              .toString()
              .match(searchCustTempOut.toLowerCase())) ||
          (item?.description &&
            item?.description
              .toLowerCase()
              .match(searchCustTempOut.toLowerCase())) ||
          (item?.custCode &&
            item?.custCode.toString().match(searchCustTempOut.toLowerCase())) ||
          (item?.custName &&
            item?.custName.toLowerCase().match(searchCustTempOut.toLowerCase()))
        );
      } else return "";
    });
    setFilteredApprovedCustTempOut(result);
  }, [searchCustTempOut, approvedCustTempOut]);

  const getPendingExpenses = () => {
    userService
      .getPendingExpenses(cmpId, "P")
      .then((resp) => {
        setpendingExpenses(
          resp.data.filter((item) =>
            userBranches.some((item1) => item.branchCode === item1.branch_CODE)
          )
        );
      })
      .catch((e) => {});
  };

  const getPendingCustTempOuts = () => {
    userService
      .getPendingCustTemps(cmpId)
      .then((resp) => {
        setPendingCustTempOut(
          resp.data.filter((item) =>
            userBranches.some((item1) => item.branchCode === item1.branch_CODE)
          )
        );
      })
      .catch((e) => {});
  };

  const getPendingBranchExpenses = (code, expenseId) => {
    userService
      .getPendingBranchExpenses(cmpId, "O")
      .then((resp) => {
        setpendingBranchExpenses(
          resp.data.filter(
            (item) => item.branchCode === code && item.expId === expenseId
          )
        );
      })
      .catch((e) => {});
  };

  useEffect(() => {
    let totExp =
      Number(branchExpenses?.teaExpenses) +
      Number(branchExpenses?.postages) +
      Number(branchExpenses?.photocopies) +
      Number(branchExpenses?.stationary) +
      Number(branchExpenses?.collectionSafariExpenses) +
      Number(branchExpenses?.gas) +
      Number(branchExpenses?.shopCleaning) +
      Number(branchExpenses?.miscellaneousExpenses);
    setBranchExpenses({ ...branchExpenses, totalExpenses: totExp });
  }, [
    branchExpenses?.teaExpenses,
    branchExpenses?.postages,
    branchExpenses?.photocopies,
    branchExpenses?.stationary,
    branchExpenses?.collectionSafariExpenses,
    branchExpenses?.gas,
    branchExpenses?.shopCleaning,
    branchExpenses?.miscellaneousExpenses,
  ]);

  useEffect(() => {
    setBranchExpenses({ ...branchExpenses, expenseDate: expenseDate });
  }, [expenseDate]);

  const submitExpenses = (e) => {
    e.preventDefault();

    if (
      branchExpenses?.branchCode === "" ||
      branchExpenses?.branchCode === null ||
      branchExpenses?.branchCode === undefined
    ) {
      failureHandler({ title: "Shop Needed", text: "You must select a shop." });
      return;
    }
    if (
      branchExpenses?.description === "" ||
      branchExpenses?.description === null ||
      branchExpenses?.description === undefined
    ) {
      failureHandler({
        title: "Description Needed",
        text: "You must provide the description.",
      });
      return;
    }

    if (
      branchExpenses?.totalExpenses === "" ||
      branchExpenses?.totalExpenses === null ||
      branchExpenses?.totalExpenses === undefined ||
      Number(branchExpenses?.totalExpenses) <= 0
    ) {
      failureHandler({
        title: "Wrong amount",
        text: "Total expenses cannot be empty or less than 0",
      });
      return;
    }

    let totalBal = Number(pettyCashBal) + Number(tempBal);

    if (totalBal === 0 || totalBal === "") {
      failureHandler({
        title: "No Money",
        text: "There is no money in both petty cash account and temporary deposit account to complete processing of this expense",
      });
      return;
    }

    userService
      .getPettyCashBal(cmpId, branchExpenses?.branchCode)
      .then((res) => {
        if (res.data.length > 0) {
          let petty = res.data.filter((item) => item.type === "PETTY_CASH");
          let pBal = 0;
          let tBal = 0;
          if (petty.length > 0) {
            setPettyCashBal(petty[0]?.balance);
            pBal = Number(petty[0]?.balance);
          }

          let temp = res.data.filter((item) => item.type === "TEMP");

          if (temp.length > 0) {
            setTempBal(temp[0]?.balance);
            tBal = Number(temp[0]?.balance);
          }

          let toBal = pBal + tBal;

          if (Number(branchExpenses?.totalExpenses) > toBal) {
            let diff = Number(branchExpenses?.totalExpenses) - toBal;

            failureHandler({
              title: "No Enough Money",
              text:
                "There is no enough money in both petty cash account and temporary deposit account to complete processing of this expense. You need an additional Ksh." +
                diff,
            });
            return;
          }

          if (pBal >= Number(branchExpenses?.totalExpenses)) {
            userService
              .postPettyCashExpenses(branchExpenses)
              .then((res) => {
                setBranchExpenses(initialBranchExpenses);
                setExpenseModal(false);
                successHandler({
                  title: "Submitted",
                  text: "Expense has been submitted successfully for approval",
                });
                getPendingExpenses();
              })
              .catch((e) => {
                failureHandler({ title: "Error", text: e });
              });
          } else {
            let amountOver = Number(branchExpenses?.totalExpenses) - pBal;

            let statement =
              "Amount in petty cash cannot completely cover this expense. You will need to use " +
              amountOver +
              " from the temporary deposits. Do you wish to proceed?";

            Swal.fire({
              title: "Confirm",
              text: statement,
              type: "warning",
              showCancelButton: true,
              confirmButtonColor: "#917917",
              confirmButtonText: "Yes, Proceed!",
              cancelButtonText: "No, cancel!",
              closeOnConfirm: false,
              closeOnCancel: false,
            }).then((result) => {
              if (result.isConfirmed) {
                userService
                  .postPettyCashExpenses(branchExpenses)
                  .then((res) => {
                    setBranchExpenses(initialBranchExpenses);
                    setExpenseModal(false);
                    successHandler({
                      title: "Submitted",
                      text: "Expense has been submitted successfully for approval",
                    });
                    getPendingExpenses();
                  })
                  .catch((e) => {
                    failureHandler({ title: "Error", text: e });
                  });
              }
            });
          }
        }
      })
      .catch((e) => {});
  };

  const updateExpenses = (e) => {
    e.preventDefault();

    if (
      branchExpenses?.branchCode === "" ||
      branchExpenses?.branchCode === null ||
      branchExpenses?.branchCode === undefined
    ) {
      failureHandler({ title: "Shop Needed", text: "You must select a shop." });
      return;
    }
    if (
      branchExpenses?.description === "" ||
      branchExpenses?.description === null ||
      branchExpenses?.description === undefined
    ) {
      failureHandler({
        title: "Description Needed",
        text: "You must provide the description.",
      });
      return;
    }

    if (
      branchExpenses?.totalExpenses === "" ||
      branchExpenses?.totalExpenses === null ||
      branchExpenses?.totalExpenses === undefined ||
      Number(branchExpenses?.totalExpenses) <= 0
    ) {
      failureHandler({
        title: "Wrong amount",
        text: "Total expenses cannot be empty or less than 0",
      });
      return;
    }

    let totalBal = Number(pettyCashBal) + Number(tempBal);

    if (totalBal === 0 || totalBal === "") {
      failureHandler({
        title: "No Money",
        text: "There is no money in both petty cash account and temporary deposit account to complete processing of this expense",
      });
      return;
    }

    if (
      branchExpenses?.statusComments !== "" &&
      branchExpenses?.statusComments !== null &&
      branchExpenses?.statusComments !== undefined
    ) {
      failureHandler({
        title: "Comments Not Needed",
        text: "Remove comments. Comments are only neeced when approving or cancelling transactions",
      });
      return;
    }

    userService
      .getPettyCashBal(cmpId, branchExpenses?.branchCode)
      .then((res) => {
        if (res.data.length > 0) {
          let petty = res.data.filter((item) => item.type === "PETTY_CASH");
          let pBal = 0;
          let tBal = 0;
          if (petty.length > 0) {
            setPettyCashBal(petty[0]?.balance);
            pBal = Number(petty[0]?.balance);
          }

          let temp = res.data.filter((item) => item.type === "TEMP");

          if (temp.length > 0) {
            setTempBal(temp[0]?.balance);
            tBal = Number(temp[0]?.balance);
          }

          let toBal = pBal + tBal;

          if (Number(branchExpenses?.totalExpenses) > toBal) {
            let diff = Number(branchExpenses?.totalExpenses) - toBal;

            failureHandler({
              title: "No Enough Money",
              text:
                "There is no enough money in both petty cash account and temporary deposit account to complete processing of this expense. You need an additional Ksh." +
                diff,
            });
            return;
          }

          if (pBal >= Number(branchExpenses?.totalExpenses)) {
            userService
              .putPettyCashExpenses(branchExpenses?.expId, branchExpenses)
              .then((res) => {
                setBranchExpenses(initialBranchExpenses);
                setExpenseModal(false);
                successHandler({
                  title: "Submitted",
                  text: "Expense has been submitted successfully for approval",
                });
                getPendingExpenses();
              })
              .catch((e) => {
                failureHandler({ title: "Error", text: e });
              });
          } else {
            let amountOver = Number(branchExpenses?.totalExpenses) - pBal;

            let statement =
              "Amount in petty cash cannot completely cover this expense. You will need to use " +
              amountOver +
              " from the temporary deposits. Do you wish to proceed?";

            Swal.fire({
              title: "Confirm",
              text: statement,
              type: "warning",
              showCancelButton: true,
              confirmButtonColor: "#917917",
              confirmButtonText: "Yes, Proceed!",
              cancelButtonText: "No, cancel!",
              closeOnConfirm: false,
              closeOnCancel: false,
            }).then((result) => {
              if (result.isConfirmed) {
                userService
                  .putPettyCashExpenses(branchExpenses?.expId, branchExpenses)
                  .then((res) => {
                    setBranchExpenses(initialBranchExpenses);
                    setExpenseModal(false);
                    successHandler({
                      title: "Submitted",
                      text: "Expense has been submitted successfully for approval",
                    });
                    getPendingExpenses();
                  })
                  .catch((e) => {
                    failureHandler({ title: "Error", text: e });
                  });
              }
            });
          }
        }
      })
      .catch((e) => {});
  };

  const showcustOudDetails = (row) => {
    setIsDeposit(undefined);
    setCustTempOut(row);
    setPettyCashCustTemps([]);
    userService
      .getCustTempBal(row.custCode, row.cmpId, row.branchCode)
      .then((resp) => {
        let cstBal = Number(resp.data);
        setCustTempBal(cstBal);
      })
      .catch((e) => {
        failureHandler({ title: "Error", text: e });
      });

    if (row.status === "A") {
      userService
        .getPettyCashCustTemps(row.tempId)
        .then((re) => {
          setPettyCashCustTemps(re.data);
        })
        .catch((e) => {});
    }

    getPettyBal(row.branchCode);
    setCustTempOutModal(true);
  };

  const printTempReceiptData = (row) => {
    var rctdata = {
      pooId: row.pooId,
      cmpId: row.cmpId,
      branchCode: row.branchCode,
    };

    setTempReceiptData(rctdata);
    setPrintTempReceiptModal(true);
  };

  const printReceipt = (id) => {
    var rctdata = {
      cmpId: cmpId,
      rhdId: id,
      type: "OTHER",
    };

    setReceiptData(rctdata);
    setPrintReceiptModal(true);
  };

  const branchColumns = [
    {
      name: "Shop No",
      selector: (row) => row.branch_CODE,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Shop  Name",
      selector: (row) => row.branch_NAME,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Action",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-primary"}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: "10px" }}
            onClick={() => selectBranch(row)}
          >
            select Shop
          </Button>
        </div>
      ),
    },
  ];

  const pendingPettyCashColumns = [
    {
      name: "Customer",
      selector: (row) => row.custName,
      sortable: true,
      width: "10rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Shop No",
      selector: (row) => row.branchCode,
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Shop  Name",
      selector: (row) => getShopName(row.branchCode),
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Type",
      selector: (row) =>
        row.type === "PETTY_CASH"
          ? "Petty Cash"
          : row.type === "TEMP"
          ? "Temporary Deposit"
          : row.type === "SUSP"
          ? "Suspense Deposit"
          : row.type === "REIMB"
          ? "Re-Embersement"
          : "Unknown",
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Description",
      selector: (row) => row.description,
      sortable: true,
      width: "12rem",
      style: { justifyContent: "left" },
    },

    {
      name: "In/Out",
      selector: (row) => (row.inOut === "I" ? "In" : "Out"),
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Amount",
      selector: (row) => row.amount,
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Created By",
      selector: (row) => row.createdBy,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Created Date",
      selector: (row) => moment(row.createdDate).format("DD/MM/YYYY"),
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Action",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-primary"}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: "10px" }}
            onClick={() => showPettyCashDetailsRow(row)}
          >
            Details
          </Button>
          {row.type === "TEMP" &&
            row.custCode !== "" &&
            row.custCode !== null &&
            row.custCode !== undefined &&
            row.inOut === "I" && (
              <Button
                variant={"outline-primary"}
                className="text-capitalize text-small mx-1"
                size="sm"
                style={{ fontSize: "10px" }}
                //  onClick={() => selectBranch(row)}
              >
                View Temporary Receipt
              </Button>
            )}
        </div>
      ),
    },
  ];

  const pettyCashCustTempsColumns = [
    {
      name: "Type",
      selector: (row) =>
        row.type === "PETTY_CASH"
          ? "Petty Cash"
          : row.type === "TEMP"
          ? "Temporary Deposit"
          : row.type === "SUSP"
          ? "Suspense Deposit"
          : row.type === "REIMB"
          ? "Re-Embersement"
          : "Unknown",
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },
    {
      name: "In/Out",
      selector: (row) => (row.inOut === "I" ? "In" : "Out"),
      sortable: true,
      width: "4rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Description",
      selector: (row) => row.description,
      sortable: true,
      width: "20rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Amount",
      selector: (row) => row.amount,
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },
  ];

  const approvedPettyCashColumns = [
    {
      name: "Customer",
      selector: (row) => row.custName,
      sortable: true,
      width: "10rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Shop No",
      selector: (row) => row.branchCode,
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Shop  Name",
      selector: (row) => getShopName(row.branchCode),
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Type",
      selector: (row) =>
        row.type === "PETTY_CASH"
          ? "Petty Cash"
          : row.type === "TEMP"
          ? "Temporary Deposit"
          : row.type === "SUSP"
          ? "Suspense Deposit"
          : row.type === "REIMB"
          ? "Re-Embersement"
          : "Unknown",
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Description",
      selector: (row) => row.description,
      sortable: true,
      width: "12rem",
      style: { justifyContent: "left" },
    },
    {
      name: "In/Out",
      selector: (row) => (row.inOut === "I" ? "In" : "Out"),
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Amount",
      selector: (row) => row.amount,
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Created By",
      selector: (row) => row.createdBy,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Created Date",
      selector: (row) => moment(row.createdDate).format("DD/MM/YYYY"),
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Status",
      selector: (row) =>
        row.status === "P" ? (
          <div style={{ color: "#fca503" }}>Pending</div>
        ) : row.status === "A" ? (
          <div style={{ color: "#0a731c" }}>Approved</div>
        ) : (
          <div style={{ color: "#c2140e" }}>Cancelled</div>
        ),
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Status By",
      selector: (row) => row.statusBy,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Status Date",
      selector: (row) => moment(row.statusDate).format("DD/MM/YYYY"),
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Action",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-primary"}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: "10px" }}
            onClick={() => showPettyCashDetailsRow(row)}
          >
            Details
          </Button>
          {row.type === "TEMP" &&
            row.custCode !== "" &&
            row.custCode !== null &&
            row.custCode !== undefined &&
            row.inOut === "I" && (
              <Button
                variant={"outline-primary"}
                className="text-capitalize text-small mx-1"
                size="sm"
                style={{ fontSize: "10px" }}
                onClick={() => {
                  printTempReceiptData(row);
                }}
              >
                View Temporary Receipt
              </Button>
            )}
          {row.receiptRhdId !== "" &&
            row.receiptRhdId !== null &&
            row.receiptRhdId !== undefined && (
              <Button
                variant={"outline-primary"}
                className="text-capitalize text-small mx-1"
                size="sm"
                style={{ fontSize: "10px" }}
                onClick={() => printReceipt(row.receiptRhdId)}
              >
                View Receipt
              </Button>
            )}
        </div>
      ),
    },
  ];

  const customerCol = [
    {
      name: "National Id#",
      selector: (row) => row.id_NUMBER,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Customer Code",
      selector: (row) => row.cust_CODE,
      sortable: true,
      width: "9rem",
    },
    {
      name: "Name",
      selector: (row) =>
        (row.first_NAME ? row.first_NAME : "") +
        " " +
        (row.middle_NAME ? row.middle_NAME : "") +
        " " +
        (row.last_NAME ? row.last_NAME : ""),
      sortable: true,
      width: "20rem",
    },
    {
      name: "Action",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-primary"}
            className="text-capitalize text-small"
            size="sm"
            style={{ fontSize: "10px" }}
            onClick={() => {
              selectCustomer(row);
            }}
          >
            Select Customer
          </Button>
        </div>
      ),
      sortable: true,
    },
  ];

  const custHpColumns = [
    {
      name: "HP ID",
      selector: (row) => row.hpNumber,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Stock Code",
      selector: (row) => row.stockCode,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Stock Name",
      selector: (row) => row.stockName,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Action",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-primary"}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: "10px" }}
            onClick={() => selectTempHp(row)}
          >
            select
          </Button>
        </div>
      ),
    },
  ];

  const availableStocksColumns = [
    {
      name: "Stock Code",
      selector: (row) => row.stockcode,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Stock Name",
      selector: (row) => row.stockname,
      sortable: true,
      width: "9rem",
    },
    {
      name: "Item Serial#",
      selector: (row) => row.itemserialnumber,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Item System Serial#",
      selector: (row) => row.itemsystemserialno,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Action",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-primary"}
            className="text-capitalize text-small"
            size="sm"
            style={{ fontSize: "10px" }}
            onClick={() => {
              selectAvailableStock(row);
            }}
          >
            Select Sale Item
          </Button>
        </div>
      ),
      sortable: true,
    },
  ];

  const pendingExpensesColumns = [
    {
      name: "Shop No",
      selector: (row) => row.branchCode,
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Shop  Name",
      selector: (row) => getShopName(row.branchCode),
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Description",
      selector: (row) => row.description,
      sortable: true,
      width: "14rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Total Expenses",
      selector: (row) => row.totalExpenses,
      sortable: true,
      width: "9rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Created By",
      selector: (row) => row.createdBy,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Created Date",
      selector: (row) => moment(row.createdDate).format("DD/MM/YYYY"),
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Action",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-primary"}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: "10px" }}
            onClick={() => showExpenseDetails(row)}
          >
            Details
          </Button>
        </div>
      ),
    },
  ];

  const approvedExpensesColumns = [
    {
      name: "Shop No",
      selector: (row) => row.branchCode,
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Shop  Name",
      selector: (row) => getShopName(row.branchCode),
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Description",
      selector: (row) => row.description,
      sortable: true,
      width: "14rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Total Expenses",
      selector: (row) => row.totalExpenses,
      sortable: true,
      width: "9rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Created By",
      selector: (row) => row.createdBy,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Created Date",
      selector: (row) => moment(row.createdDate).format("DD/MM/YYYY"),
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Status",
      selector: (row) =>
        row.status === "P" ? (
          <div style={{ color: "#fca503" }}>Pending</div>
        ) : row.status === "A" ? (
          <div style={{ color: "#0a731c" }}>Approved</div>
        ) : (
          <div style={{ color: "#c2140e" }}>Cancelled</div>
        ),
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Status By",
      selector: (row) => row.statusBy,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Status Date",
      selector: (row) => moment(row.statusDate).format("DD/MM/YYYY"),
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Action",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-primary"}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: "10px" }}
            onClick={() => showExpenseDetails(row)}
          >
            Details
          </Button>
        </div>
      ),
    },
  ];

  const pendingCustTempOutColumns = [
    {
      name: "Customer",
      selector: (row) => row.custName,
      sortable: true,
      width: "10rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Shop No",
      selector: (row) => row.branchCode,
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Shop  Name",
      selector: (row) => getShopName(row.branchCode),
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Description",
      selector: (row) => row.description,
      sortable: true,
      width: "12rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Amount",
      selector: (row) => row.amount,
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Created By",
      selector: (row) => row.createdBy,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Created Date",
      selector: (row) => moment(row.createdDate).format("DD/MM/YYYY"),
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Action",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-primary"}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: "10px" }}
            onClick={() => showcustOudDetails(row)}
          >
            Details
          </Button>
        </div>
      ),
    },
  ];

  const approvedCustTempOutColumns = [
    {
      name: "Customer",
      selector: (row) => row.custName,
      sortable: true,
      width: "10rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Shop No",
      selector: (row) => row.branchCode,
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Shop  Name",
      selector: (row) => getShopName(row.branchCode),
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Description",
      selector: (row) => row.description,
      sortable: true,
      width: "12rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Amount",
      selector: (row) => row.amount,
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Created By",
      selector: (row) => row.createdBy,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Created Date",
      selector: (row) => moment(row.createdDate).format("DD/MM/YYYY"),
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Status",
      selector: (row) =>
        row.status === "P" ? (
          <div style={{ color: "#fca503" }}>Pending</div>
        ) : row.status === "A" ? (
          <div style={{ color: "#0a731c" }}>Approved</div>
        ) : (
          <div style={{ color: "#c2140e" }}>Cancelled</div>
        ),
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Status By",
      selector: (row) => row.statusBy,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Status Date",
      selector: (row) => moment(row.statusDate).format("DD/MM/YYYY"),
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Action",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-primary"}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: "10px" }}
            onClick={() => showcustOudDetails(row)}
          >
            Details
          </Button>
        </div>
      ),
    },
  ];

  console.log(pettyCash);

  return (
    <React.Fragment>
      <>
        <Row style={{ backgroundColor: "white" }}>
          <Card className="user-profile-list small-fonts">
            <Card.Body className="p-0">
              <Row className="mt-2 mx-2">
                <card className="user-profile user-card mb-0 p-0 ">
                  <Col md={12} className="mt-md-0">
                    <ul
                      className="nav nav-tabs profile-tabs nav-fill mt-1"
                      id="myTab"
                      role="tablist"
                    >
                      <li className="nav-item">
                        <Link
                          to="#"
                          className={`tab-fonts ${
                            activeProfileTab === "home"
                              ? profileTabActiveClass
                              : profileTabClass
                          }`}
                          onClick={() => {
                            setActiveProfileTab("home");
                          }}
                          id="home-tab"
                        >
                          <i className="mr-2 px-2">
                            <ArrowBarDown size={20} />
                          </i>
                          New Deposits
                        </Link>
                      </li>

                      <li className="nav-item">
                        <Link
                          to="#"
                          className={`tab-fonts ${
                            activeProfileTab === "approvedCancelled"
                              ? profileTabActiveClass
                              : profileTabClass
                          }`}
                          onClick={() => {
                            setActiveProfileTab("approvedCancelled");
                          }}
                          id="approvedCancelled"
                        >
                          <i className="mr-2 px-2">
                            <CloudArrowDownFill size={20} />
                          </i>
                          Approved/Cancelled Deposits
                        </Link>
                      </li>

                      <li className="nav-item">
                        <Link
                          to="#"
                          className={`tab-fonts ${
                            activeProfileTab === "expenses"
                              ? profileTabActiveClass
                              : profileTabClass
                          }`}
                          onClick={() => {
                            setActiveProfileTab("expenses");
                          }}
                          id="expenses"
                        >
                          <i className="mr-2 px-2">
                            <ArrowBarRight size={20} />
                          </i>
                          New Expenses
                        </Link>
                      </li>

                      <li className="nav-item">
                        <Link
                          to="#"
                          className={`tab-fonts ${
                            activeProfileTab === "approvedExp"
                              ? profileTabActiveClass
                              : profileTabClass
                          }`}
                          onClick={() => {
                            setActiveProfileTab("approvedExp");
                          }}
                          id="approvedExp"
                        >
                          <i className="mr-2 px-2">
                            <ArrowBarRight size={20} />
                          </i>
                          Approved/Cancelled Expenses
                        </Link>
                      </li>

                      <li className="nav-item">
                        <Link
                          to="#"
                          className={`tab-fonts ${
                            activeProfileTab === "pendingCustTemps"
                              ? profileTabActiveClass
                              : profileTabClass
                          }`}
                          onClick={() => {
                            setActiveProfileTab("pendingCustTemps");
                          }}
                          id="pendingCustTemps"
                        >
                          <i className="mr-2 px-2">
                            <ArrowBarRight size={20} />
                          </i>
                          Customers Receipt Utilization
                        </Link>
                      </li>
                      <li className="nav-item">
                        <Link
                          to="#"
                          className={`tab-fonts ${
                            activeProfileTab === "approvedCustTemps"
                              ? profileTabActiveClass
                              : profileTabClass
                          }`}
                          onClick={() => {
                            setActiveProfileTab("approvedCustTemps");
                          }}
                          id="approvedCustTemps"
                        >
                          <i className="mr-2 px-2">
                            <ArrowBarRight size={20} />
                          </i>
                          Approved Receipt Utilization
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
          <div
            className={
              activeProfileTab === "home"
                ? profilePanActiveClass
                : profilePanClass
            }
            id="home"
          >
            <div>
              <Row>
                <Col sm={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="OtherEMail ">
                      <small className="text-danger"> </small>
                    </label>
                    <input
                      style={{ backgroundColor: "#17318f", color: "white" }}
                      type="button"
                      className="form form-control form-control-sm btn-sm btn-round"
                      id="searchToShopButton"
                      name="searchToShopButton"
                      value="Deposit Petty Cash"
                      onClick={() => showPettyCashModal()}
                    />
                  </div>
                </Col>

                <Col sm={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="OtherEMail ">
                      <small className="text-danger"> </small>
                    </label>
                    <input
                      style={{ backgroundColor: "#17818f", color: "white" }}
                      type="button"
                      className="form form-control form-control-sm btn-sm btn-round"
                      id="searchToShopButton"
                      name="searchToShopButton"
                      value="Deposit Temporary Receipt"
                      onClick={() => {
                        showTemporaryDepositsModal();
                      }}
                    />
                  </div>
                </Col>

                <Col sm={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="OtherEMail ">
                      <small className="text-danger"> </small>
                    </label>
                    <input
                      style={{ backgroundColor: "#b3870e", color: "white" }}
                      type="button"
                      className="form form-control form-control-sm btn-sm btn-round"
                      id="searchToShopButton"
                      name="searchToShopButton"
                      value="Deposit Suspense"
                      onClick={() => {
                        showSuspenseModal();
                      }}
                    />
                  </div>
                </Col>

                <Col sm={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="OtherEMail ">
                      <small className="text-danger"> </small>
                    </label>
                    <input
                      style={{ backgroundColor: "#b3870e", color: "white" }}
                      type="button"
                      className="form form-control form-control-sm btn-sm btn-round"
                      id="searchToShopButton"
                      name="searchToShopButton"
                      value="Re-Embersement"
                      onClick={() => {
                        showReEmbersementModal();
                      }}
                    />
                  </div>
                </Col>
              </Row>
              <hr />
              <Row>
                <Col sm={12}>
                  <div className="fieldset">
                    <div
                      className="legend text-dark"
                      style={{ fontSize: "13px" }}
                    >
                      Pending Petty Cash/TR/Suspense
                    </div>
                    <DataTable
                      columns={pendingPettyCashColumns}
                      data={pendingPettyCash}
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

          <div
            className={
              activeProfileTab === "approvedCancelled"
                ? profilePanActiveClass
                : profilePanClass
            }
            id="approvedCancelled"
          >
            <div>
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
                            setReceiptStartDate(date);
                            rectifyReceiptDate(date);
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
                          selected={
                            receiptStartDate > receiptEndDate
                              ? receiptStartDate
                              : receiptEndDate
                          }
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
                      style={{ backgroundColor: "#4634eb", color: "white" }}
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
              <hr />
              <Row>
                <Col sm={12}>
                  <div className="fieldset">
                    <div
                      className="legend text-dark"
                      style={{ fontSize: "13px" }}
                    >
                      Approved/Cancelled Deposits
                    </div>
                    <DataTable
                      columns={approvedPettyCashColumns}
                      data={filteredApprovedPettyCash}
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
                          value={searchApprovedPettyCash}
                          onChange={(e) =>
                            setSearchApprovedPettyCash(e.target.value)
                          }
                        />
                      }
                      customStyles={estilos}
                    ></DataTable>
                  </div>
                </Col>
              </Row>
            </div>
          </div>
          <div
            className={
              activeProfileTab === "expenses"
                ? profilePanActiveClass
                : profilePanClass
            }
            id="expenses"
          >
            <div>
              <Row>
                <Col sm={2}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="OtherEMail ">
                      <small className="text-danger"> </small>
                    </label>
                    <input
                      style={{ backgroundColor: "#17318f", color: "white" }}
                      type="button"
                      className="form form-control form-control-sm btn-sm btn-round"
                      id="searchToShopButton"
                      name="searchToShopButton"
                      value="Add Expense"
                      onClick={() => showExpenseModal()}
                    />
                  </div>
                </Col>
              </Row>
              <hr />
              <Row>
                <Col sm={12}>
                  <div className="fieldset">
                    <div
                      className="legend text-dark"
                      style={{ fontSize: "13px" }}
                    >
                      Pending Expenses
                    </div>
                    <DataTable
                      columns={pendingExpensesColumns}
                      data={pendingExpenses}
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

          <div
            className={
              activeProfileTab === "approvedExp"
                ? profilePanActiveClass
                : profilePanClass
            }
            id="approvedExp"
          >
            <div>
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
                          selected={expenseStartDate}
                          onChange={(date) => {
                            {
                              setExpenseStartDate(date);
                              rectifyExpenseDate(date);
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
                          minDate={expenseStartDate}
                          maxDate={maximumDate}
                          selected={
                            expenseStartDate > expenseEndDate
                              ? expenseStartDate
                              : expenseEndDate
                          }
                          onChange={(date) => {
                            setExpenseEndDate(date);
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
                      style={{ backgroundColor: "#4634eb", color: "white" }}
                      type="button"
                      className="form form-control form-control-sm btn-sm btn-round"
                      id="searchToShopButton"
                      name="searchToShopButton"
                      value="Search"
                      onClick={() => searchApprovedCancelledExpenses()}
                    />
                  </div>
                </Col>
              </Row>
              <hr />
              <Row>
                <Col sm={12}>
                  <div className="fieldset">
                    <div
                      className="legend text-dark"
                      style={{ fontSize: "13px" }}
                    >
                      Approved/Cancelled Expenses
                    </div>
                    <DataTable
                      columns={approvedExpensesColumns}
                      data={filteredApprovedExpenses}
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
                          value={searchExpenses}
                          onChange={(e) => setSearchExpenses(e.target.value)}
                        />
                      }
                      customStyles={estilos}
                    ></DataTable>
                  </div>
                </Col>
              </Row>
            </div>
          </div>

          <div
            className={
              activeProfileTab === "pendingCustTemps"
                ? profilePanActiveClass
                : profilePanClass
            }
            id="pendingCustTemps"
          >
            <div>
              <Row>
                <Col sm={2}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="OtherEMail ">
                      <small className="text-danger"> </small>
                    </label>
                    <input
                      style={{ backgroundColor: "#17318f", color: "white" }}
                      type="button"
                      className="form form-control form-control-sm btn-sm btn-round"
                      id="searchToShopButton"
                      name="searchToShopButton"
                      value="Add to Suspense"
                      onClick={() => showCustTempModal()}
                    />
                  </div>
                </Col>
              </Row>
              <hr />
              <Row>
                <Col sm={12}>
                  <div className="fieldset">
                    <div
                      className="legend text-dark"
                      style={{ fontSize: "13px" }}
                    >
                      Pending Utilization
                    </div>
                    <DataTable
                      columns={pendingCustTempOutColumns}
                      data={pendingCustTempOut}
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

          <div
            className={
              activeProfileTab === "approvedCustTemps"
                ? profilePanActiveClass
                : profilePanClass
            }
            id="approvedCustTemps"
          >
            <div>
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
                          selected={custTempStartDate}
                          onChange={(date) => {
                            setCustTempStartDate(date);
                            rectifyCustTempDate(date);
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
                          minDate={custTempStartDate}
                          maxDate={maximumDate}
                          selected={
                            custTempStartDate > custTempEndDate
                              ? custTempStartDate
                              : custTempEndDate
                          }
                          onChange={(date) => {
                            setCustTempEndDate(date);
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
                      style={{ backgroundColor: "#4634eb", color: "white" }}
                      type="button"
                      className="form form-control form-control-sm btn-sm btn-round"
                      id="searchToShopButton"
                      name="searchToShopButton"
                      value="Search"
                      onClick={() => searchCustTemps()}
                    />
                  </div>
                </Col>
              </Row>
              <hr />
              <Row>
                <Col sm={12}>
                  <div className="fieldset">
                    <div
                      className="legend text-dark"
                      style={{ fontSize: "13px" }}
                    >
                      Approved Receipt Utilization
                    </div>
                    <DataTable
                      columns={approvedCustTempOutColumns}
                      data={filteredApprovedCustTempOut}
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
                          value={searchCustTempOut}
                          onChange={(e) => setSearchCustTempOut(e.target.value)}
                        />
                      }
                      customStyles={estilos}
                    ></DataTable>
                  </div>
                </Col>
              </Row>
            </div>
          </div>
        </div>

        {pettyCashModal === true ? (
          <Modal
            size="lg"
            show={pettyCashModal}
            onHide={() => {
              setPettyCashModal(false);
              setPettyCash(iniitialPettyCashTrSusp);
            }}
            backdrop="static"
          >
            <Modal.Header>
              <Modal.Title as="h6">Petty Cash Deposit</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div>
                <div className=" card p-3">
                  <Card className="user-profile-list">
                    <Card.Body className="p-2">
                      <Row>
                        <Col sm={6}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="branchName"
                            >
                              Shop
                            </label>
                            <input
                              type="text"
                              className={`form-ins-input-s input1 ${
                                pettyCash?.status !== "P"
                                  ? "readonly"
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              name="branchName"
                              placeholder="Click to Search"
                              value={
                                pettyCash?.branchName
                                  ? pettyCash?.branchName
                                  : pettyCash?.pooId === ""
                                  ? ""
                                  : getShopName(pettyCash?.branchCode)
                              }
                              required
                              onClick={() => showBranchModal()}
                              disabled={
                                pettyCash?.status !== "P"
                                  ? true
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                        <Col sm={6}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="amount"
                            >
                              Amounts
                            </label>
                            <input
                              type="number"
                              className={`form-ins-input-s input1 ${
                                pettyCash?.status !== "P"
                                  ? "readonly"
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              name="amount"
                              placeholder="Enter amount ...."
                              value={pettyCash?.amount}
                              onChange={(e) => {
                                handleInputChange(e);
                              }}
                              readOnly={
                                pettyCash?.status !== "P"
                                  ? true
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                      </Row>
                      <Row>
                        <Col sm={6}>
                          <div className="form-group fill pb-2">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="approvalComments"
                            >
                              <small className="text-danger"></small>Description
                            </label>
                            <textarea
                              className={`form-ins-input-s input1 ${
                                pettyCash?.status !== "P"
                                  ? "readonly"
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              id="description"
                              name="description"
                              rows="2"
                              placeholder="description......"
                              value={pettyCash?.description}
                              onChange={(e) => handleInputChange(e)}
                              readOnly={
                                pettyCash?.status !== "P"
                                  ? true
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                        {pettyCash?.pooId !== "" && (
                          <Col sm={6}>
                            <div className="form-group fill pb-2">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="approvalComments"
                              >
                                <small className="text-danger"></small>Comments
                              </label>
                              <textarea
                                className={`form-ins-input-s input1 ${
                                  pettyCash?.status !== "P" ? "readonly" : ""
                                }`}
                                id="statusComments"
                                name="statusComments"
                                rows="2"
                                placeholder="comments......"
                                value={pettyCash?.statusComments}
                                onChange={(e) => handleInputChange(e)}
                                readOnly={
                                  pettyCash?.status !== "P" ? true : false
                                }
                              />
                            </div>
                          </Col>
                        )}
                      </Row>
                      <Row>
                        <Col sm={3}></Col>
                        {pettyCash?.pooId === "" && (
                          <Col sm={3}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="OtherEMail ">
                                <small className="text-danger"> </small>
                              </label>
                              <input
                                style={{
                                  backgroundColor: "#15a15b",
                                  color: "white",
                                }}
                                type="button"
                                className="form form-control form-control-sm btn-sm btn-round"
                                id="continue"
                                name="continue"
                                value="Submit"
                                onClick={(e) => submitPettyCash(e)}
                              />
                            </div>
                          </Col>
                        )}
                        {pettyCash?.status === "P" &&
                          pettyCash?.createdBy === user?.username &&
                          pettyCash?.pooId !== "" && (
                            <Col sm={3}>
                              <div className="form-group pb-2 fill">
                                <label className="lb-md" htmlFor="OtherEMail ">
                                  <small className="text-danger"> </small>
                                </label>
                                <input
                                  style={{
                                    backgroundColor: "#15a15b",
                                    color: "white",
                                  }}
                                  type="button"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="saveChanges"
                                  name="saveChanges"
                                  value="Save Changes"
                                  onClick={(e) => updatePettyCash(e)}
                                />
                              </div>
                            </Col>
                          )}
                        {pettyCash?.status === "P" &&
                          pettyCash?.createdBy !== user?.username &&
                          pettyCash?.pooId !== "" && (
                            <Col sm={3}>
                              <div className="form-group pb-2 fill">
                                <label className="lb-md" htmlFor="OtherEMail ">
                                  <small className="text-danger"> </small>
                                </label>
                                <input
                                  style={{
                                    backgroundColor: "#15a15b",
                                    color: "white",
                                  }}
                                  type="button"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="approveButton"
                                  name="approveButton"
                                  value="Approve"
                                  onClick={(e) => {
                                    getApproveCancel(e, "A");
                                  }}
                                />
                              </div>
                            </Col>
                          )}
                        {pettyCash?.status === "P" &&
                          pettyCash?.createdBy === user?.username &&
                          pettyCash?.pooId !== "" && (
                            <Col sm={3}>
                              <div className="form-group pb-2 fill">
                                <label className="lb-md" htmlFor="OtherEMail ">
                                  <small className="text-danger"> </small>
                                </label>
                                <input
                                  style={{
                                    backgroundColor: "#d41a17",
                                    color: "white",
                                  }}
                                  type="button"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="cancelTemp"
                                  name="cancelTemp"
                                  value="Cancel/Reject"
                                  onClick={(e) => {
                                    getApproveCancel(e, "C");
                                  }}
                                />
                              </div>
                            </Col>
                          )}
                        <Col sm={3}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md" htmlFor="OtherEMail ">
                              <small className="text-danger"> </small>
                            </label>
                            <input
                              style={{
                                backgroundColor: "#470a06",
                                color: "white",
                              }}
                              type="button"
                              className="form form-control form-control-sm btn-sm btn-round"
                              id="close"
                              name="close"
                              value="Close"
                              onClick={() => {
                                setPettyCash(iniitialPettyCashTrSusp);
                                setPettyCashModal(false);
                              }}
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
          ""
        )}

        {suspenseModal === true ? (
          <Modal
            size="lg"
            show={suspenseModal}
            onHide={() => {
              setSuspenseModal(false);
              setPettyCash(iniitialPettyCashTrSusp);
            }}
            backdrop="static"
          >
            <Modal.Header>
              <Modal.Title as="h6">Suspense Deposit</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div>
                <div className=" card p-3">
                  <Card className="user-profile-list">
                    <Card.Body className="p-2">
                      <Row>
                        <Col sm={6}>
                          <label
                            className="lb-md small-fonts"
                            htmlFor="customer"
                          ></label>
                          <Form.Select
                            className="form-ins-input-s capitalize"
                            name="customer"
                            onClick={() => setCustomerModal(true)}
                            placeholder={"Select Customer"}
                            disabled={
                              pettyCash?.status !== "P"
                                ? true
                                : pettyCash?.pooId !== "" &&
                                  pettyCash?.createdBy !== user?.username
                                ? true
                                : false
                            }
                          >
                            <option value={pettyCash?.custCode}>{`${
                              pettyCash?.custCode !== ""
                                ? pettyCash?.custName
                                : "Select Customer"
                            }`}</option>
                          </Form.Select>
                        </Col>
                        <Col sm={6}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="branchName"
                            >
                              Shop
                            </label>
                            <input
                              type="text"
                              className={`form-ins-input-s input1 ${
                                pettyCash?.status !== "P"
                                  ? "readonly"
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              name="branchName"
                              placeholder="Click to Search"
                              value={
                                pettyCash?.branchName
                                  ? pettyCash?.branchName
                                  : pettyCash?.pooId === ""
                                  ? ""
                                  : getShopName(pettyCash?.branchCode)
                              }
                              required
                              onClick={() => showBranchModal()}
                              disabled={
                                pettyCash?.status !== "P"
                                  ? true
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                      </Row>
                      <Row>
                        <Col sm={3}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="amount"
                            >
                              Amount
                            </label>
                            <input
                              type="number"
                              className={`form-ins-input-s input1 ${
                                pettyCash?.status !== "P"
                                  ? "readonly"
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              name="amount"
                              placeholder="Enter amount ...."
                              value={pettyCash?.amount}
                              onChange={(e) => {
                                handleInputChange(e);
                              }}
                              readOnly={
                                pettyCash?.status !== "P"
                                  ? true
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                        <Col sm={3}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="referenceNumber"
                            >
                              Reference Number
                            </label>
                            <input
                              type="text"
                              className={`form-ins-input-s input1 ${
                                pettyCash?.status !== "P"
                                  ? "readonly"
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              name="referenceNumber"
                              placeholder="Type ref...."
                              value={pettyCash?.referenceNumber}
                              onChange={(e) => {
                                handleInputChange(e);
                              }}
                              readOnly={
                                pettyCash?.status !== "P"
                                  ? true
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                        <Col sm={6}>
                          <div className="form-group fill pb-2">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="approvalComments"
                            >
                              <small className="text-danger"></small>Description
                            </label>
                            <textarea
                              className={`form-ins-input-s input1 ${
                                pettyCash?.status !== "P"
                                  ? "readonly"
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              id="description"
                              name="description"
                              rows="2"
                              placeholder="description......"
                              value={pettyCash?.description}
                              onChange={(e) => handleInputChange(e)}
                              readOnly={
                                pettyCash?.status !== "P"
                                  ? true
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                      </Row>
                      <Row>
                        <Col sm={3}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="referenceNumber"
                            >
                              Old Receipt Date
                            </label>
                            <input
                              type="date"
                              className={`form-ins-input-s input1 ${
                                pettyCash?.status !== "P"
                                  ? "readonly"
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              name="oldReceiptDate"
                              placeholder="Type ref...."
                              value={pettyCash?.oldReceiptDate ? moment(pettyCash?.oldReceiptDate).format("YYYY-MM-DD") : ''}
                              onChange={(e) => {
                                handleInputChange(e);
                              }}
                              readOnly={
                                pettyCash?.status !== "P"
                                  ? true
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                      </Row>
                      <Row>
                        {pettyCash?.pooId !== "" && (
                          <Col sm={6}>
                            <div className="form-group fill pb-2">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="approvalComments"
                              >
                                <small className="text-danger"></small>Comments
                              </label>
                              <textarea
                                className={`form-ins-input-s input1 ${
                                  pettyCash?.status !== "P" ? "readonly" : ""
                                }`}
                                id="statusComments"
                                name="statusComments"
                                rows="2"
                                placeholder="comments......"
                                value={pettyCash?.statusComments}
                                onChange={(e) => handleInputChange(e)}
                                readOnly={
                                  pettyCash?.status !== "P" ? true : false
                                }
                              />
                            </div>
                          </Col>
                        )}
                      </Row>
                      <Row>
                        <Col sm={3}></Col>
                        {pettyCash?.pooId === "" && (
                          <Col sm={3}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="OtherEMail ">
                                <small className="text-danger"> </small>
                              </label>
                              <input
                                style={{
                                  backgroundColor: "#15a15b",
                                  color: "white",
                                }}
                                type="button"
                                className="form form-control form-control-sm btn-sm btn-round"
                                id="continue"
                                name="continue"
                                value="Submit"
                                onClick={(e) => submitPettyCash(e)}
                              />
                            </div>
                          </Col>
                        )}
                        {pettyCash?.status === "P" &&
                          pettyCash?.createdBy === user?.username &&
                          pettyCash?.pooId !== "" && (
                            <Col sm={3}>
                              <div className="form-group pb-2 fill">
                                <label className="lb-md" htmlFor="OtherEMail ">
                                  <small className="text-danger"> </small>
                                </label>
                                <input
                                  style={{
                                    backgroundColor: "#15a15b",
                                    color: "white",
                                  }}
                                  type="button"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="saveChanges"
                                  name="saveChanges"
                                  value="Save Changes"
                                  onClick={(e) => updatePettyCash(e)}
                                />
                              </div>
                            </Col>
                          )}
                        {pettyCash?.status === "P" &&
                          pettyCash?.createdBy !== user?.username &&
                          pettyCash?.pooId !== "" && (
                            <Col sm={3}>
                              <div className="form-group pb-2 fill">
                                <label className="lb-md" htmlFor="OtherEMail ">
                                  <small className="text-danger"> </small>
                                </label>
                                <input
                                  style={{
                                    backgroundColor: "#15a15b",
                                    color: "white",
                                  }}
                                  type="button"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="approveButton"
                                  name="approveButton"
                                  value="Approve"
                                  onClick={(e) => {
                                    getApproveCancel(e, "A");
                                  }}
                                />
                              </div>
                            </Col>
                          )}
                        {pettyCash?.status === "P" &&
                          pettyCash?.createdBy === user?.username &&
                          pettyCash?.pooId !== "" && (
                            <Col sm={3}>
                              <div className="form-group pb-2 fill">
                                <label className="lb-md" htmlFor="OtherEMail ">
                                  <small className="text-danger"> </small>
                                </label>
                                <input
                                  style={{
                                    backgroundColor: "#d41a17",
                                    color: "white",
                                  }}
                                  type="button"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="cancelTemp"
                                  name="cancelTemp"
                                  value="Cancel/Reject"
                                  onClick={(e) => {
                                    getApproveCancel(e, "C");
                                  }}
                                />
                              </div>
                            </Col>
                          )}
                        <Col sm={3}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md" htmlFor="OtherEMail ">
                              <small className="text-danger"> </small>
                            </label>
                            <input
                              style={{
                                backgroundColor: "#470a06",
                                color: "white",
                              }}
                              type="button"
                              className="form form-control form-control-sm btn-sm btn-round"
                              id="close"
                              name="close"
                              value="Close"
                              onClick={() => {
                                setPettyCash(iniitialPettyCashTrSusp);
                                setSuspenseModal(false);
                              }}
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
          ""
        )}

        {temporaryDepositsModal === true ? (
          <Modal
            size="xl"
            show={temporaryDepositsModal}
            onHide={() => {
              setTemporaryDepositsModal(false);
              setPettyCash(iniitialPettyCashTrSusp);
            }}
            backdrop="static"
          >
            <Modal.Header>
              <Modal.Title as="h6">Temporary Receipt Deposit</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div>
                <div className=" card p-3">
                  <Card className="user-profile-list">
                    <Card.Body className="p-2">
                      <Row>
                        <Col sm={3}>
                          <label
                            className="lb-md small-fonts"
                            htmlFor="customer"
                          ></label>
                          <Form.Select
                            className="form-ins-input-s capitalize"
                            name="customer"
                            onClick={() => setCustomerModal(true)}
                            placeholder={"Select Customer"}
                            disabled={
                              pettyCash?.status !== "P"
                                ? true
                                : pettyCash?.pooId !== "" &&
                                  pettyCash?.createdBy !== user?.username
                                ? true
                                : false
                            }
                          >
                            <option value={pettyCash?.custCode}>{`${
                              pettyCash?.custCode !== ""
                                ? pettyCash?.custName
                                : "Select Customer"
                            }`}</option>
                          </Form.Select>
                        </Col>
                        <Col sm={2}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="branchName"
                            >
                              Shop
                            </label>
                            <input
                              type="text"
                              className={`form-ins-input-s input1 ${
                                pettyCash?.status !== "P"
                                  ? "readonly"
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              name="branchName"
                              placeholder="Click to Search"
                              value={
                                pettyCash?.branchName
                                  ? pettyCash?.branchName
                                  : pettyCash?.pooId === ""
                                  ? ""
                                  : getShopName(pettyCash?.branchCode)
                              }
                              required
                              onClick={() => showBranchModal()}
                              disabled={
                                pettyCash?.status !== "P"
                                  ? true
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                        <Col sm={3}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="payee"
                            >
                              Payee
                            </label>
                            <input
                              type="text"
                              className={`form-ins-input-s input1 ${
                                pettyCash?.status !== "P"
                                  ? "readonly"
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              name="payeeName"
                              placeholder="Enter Payee ...."
                              value={pettyCash?.payeeName}
                              onChange={(e) => {
                                handleInputChange(e);
                              }}
                              readOnly={
                                pettyCash?.status !== "P"
                                  ? true
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                        <Col sm={4}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="payeeAddress"
                            >
                              Address
                            </label>
                            <input
                              type="text"
                              className="form-ins-input-s input1 readonly"
                              name="payeeAddress"
                              value={pettyCash?.payeeAddress}
                            />
                          </div>
                        </Col>
                      </Row>
                      <Row>
                        <Col sm={3}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="employer"
                            >
                              Employer
                            </label>
                            <input
                              type="text"
                              className="form-ins-input-s input1 readonly"
                              name="employer"
                              value={pettyCash?.employer}
                            />
                          </div>
                        </Col>
                        <Col sm={3}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="department"
                            >
                              Department
                            </label>
                            <input
                              type="text"
                              className={`form-ins-input-s input1 ${
                                pettyCash?.status !== "P"
                                  ? "readonly"
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              name="department"
                              placeholder={
                                pettyCash?.status !== "P"
                                  ? ""
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? ""
                                  : "Enter Department ...."
                              }
                              value={pettyCash?.department}
                              onChange={(e) => {
                                handleInputChange(e);
                              }}
                              readOnly={
                                pettyCash?.status !== "P"
                                  ? true
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                        <Col sm={3}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="idNumber"
                            >
                              Id Number
                            </label>
                            <input
                              type="text"
                              className="form-ins-input-s input1 readonly"
                              name="idNumber"
                              value={pettyCash?.idNumber}
                            />
                          </div>
                        </Col>
                        <Col sm={3}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="occupation"
                            >
                              Occupation
                            </label>
                            <input
                              type="text"
                              className="form-ins-input-s input1 readonly"
                              name="occupation"
                              value={pettyCash?.occupation}
                            />
                          </div>
                        </Col>
                      </Row>
                      <Row>
                        <Col sm={4}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="mobileNo"
                            >
                              Contacts
                            </label>
                            <input
                              type="text"
                              className="form-ins-input-s input1 readonly"
                              name="mobileNo"
                              value={pettyCash?.mobileNo}
                            />
                          </div>
                        </Col>
                        <Col sm={2}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="amount"
                            >
                              Amount
                            </label>
                            <input
                              type="number"
                              className={`form-ins-input-s input1 ${
                                pettyCash?.status !== "P"
                                  ? "readonly"
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              name="amount"
                              placeholder="Enter Amount ...."
                              value={pettyCash?.amount}
                              onChange={(e) => {
                                handleInputChange(e);
                              }}
                              readOnly={
                                pettyCash?.status !== "P"
                                  ? true
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>

                        <Col sm={3}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="hpNumber"
                            >
                              HP Number
                            </label>
                            <input
                              type="hpNumber"
                              className="form-ins-input-s input1 readonly"
                              name="amount"
                              placeholder={
                                pettyCash?.status !== "P"
                                  ? ""
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? ""
                                  : "Click to Search"
                              }
                              value={pettyCash?.hpNumber}
                              onClick={viweCustHpModal}
                              disabled={
                                pettyCash?.status !== "P"
                                  ? true
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                        <Col sm={3}>
                          <div className="form-group fill pb-2">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="approvalComments"
                            >
                              <small className="text-danger"></small>Description
                            </label>
                            <textarea
                              className={`form-ins-input-s input1 ${
                                pettyCash?.status !== "P"
                                  ? "readonly"
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              id="description"
                              name="description"
                              rows="2"
                              placeholder="description......"
                              value={pettyCash?.description}
                              onChange={(e) => handleInputChange(e)}
                              readOnly={
                                pettyCash?.status !== "P"
                                  ? true
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                      </Row>
                      <Row>
                        <Col sm={4}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="stockName"
                            >
                              Stock Item
                            </label>
                            <input
                              type="stockName"
                              className="form-ins-input-s input1 readonly"
                              name="amount"
                              placeholder={
                                pettyCash?.status !== "P"
                                  ? ""
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? ""
                                  : "Click to Search"
                              }
                              value={pettyCash?.stockDescription}
                              onClick={() => getAvailableStocks()}
                              disabled={
                                pettyCash?.status !== "P"
                                  ? true
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                        {pettyCash?.tempReceiptNumber !== "" &&
                          pettyCash?.tempReceiptNumber !== null && (
                            <Col sm={4}>
                              <div className="form-group pb-2 fill">
                                <label
                                  className="lb-md small-fonts"
                                  htmlFor="stockName"
                                >
                                  Temporary Receipt Number
                                </label>
                                <input
                                  type="stockName"
                                  className="form-ins-input-s input1 readonly"
                                  name="amount"
                                  placeholder="Click to Search"
                                  value={pettyCash?.tempReceiptNumber}
                                  disabled={
                                    pettyCash?.status !== "P"
                                      ? true
                                      : pettyCash?.pooId !== "" &&
                                        pettyCash?.createdBy !== user?.username
                                      ? true
                                      : false
                                  }
                                />
                              </div>
                            </Col>
                          )}
                        {pettyCash?.pooId !== "" && (
                          <Col sm={4}>
                            <div className="form-group fill pb-2">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="approvalComments"
                              >
                                <small className="text-danger"></small>Comments
                              </label>
                              <textarea
                                className={`form-ins-input-s input1 ${
                                  pettyCash?.status !== "P" ? "readonly" : ""
                                }`}
                                id="statusComments"
                                name="statusComments"
                                rows="2"
                                placeholder="comments......"
                                value={pettyCash?.statusComments}
                                onChange={(e) => handleInputChange(e)}
                                readOnly={
                                  pettyCash?.status !== "P" ? true : false
                                }
                              />
                            </div>
                          </Col>
                        )}
                      </Row>

                      <Row>
                        <Col sm={3}></Col>
                        {pettyCash?.pooId === "" && (
                          <Col sm={3}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="OtherEMail ">
                                <small className="text-danger"> </small>
                              </label>
                              <input
                                style={{
                                  backgroundColor: "#15a15b",
                                  color: "white",
                                }}
                                type="button"
                                className="form form-control form-control-sm btn-sm btn-round"
                                id="continue"
                                name="continue"
                                value="Submit"
                                onClick={(e) => submitPettyCash(e)}
                              />
                            </div>
                          </Col>
                        )}
                        {pettyCash?.status === "P" &&
                          pettyCash?.createdBy === user?.username &&
                          pettyCash?.pooId !== "" && (
                            <Col sm={3}>
                              <div className="form-group pb-2 fill">
                                <label className="lb-md" htmlFor="OtherEMail ">
                                  <small className="text-danger"> </small>
                                </label>
                                <input
                                  style={{
                                    backgroundColor: "#15a15b",
                                    color: "white",
                                  }}
                                  type="button"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="saveChanges"
                                  name="saveChanges"
                                  value="Save Changes"
                                  onClick={(e) => updatePettyCash(e)}
                                />
                              </div>
                            </Col>
                          )}
                        {pettyCash?.status === "P" &&
                          pettyCash?.createdBy !== user?.username &&
                          pettyCash?.pooId !== "" && (
                            <Col sm={3}>
                              <div className="form-group pb-2 fill">
                                <label className="lb-md" htmlFor="OtherEMail ">
                                  <small className="text-danger"> </small>
                                </label>
                                <input
                                  style={{
                                    backgroundColor: "#15a15b",
                                    color: "white",
                                  }}
                                  type="button"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="approveButton"
                                  name="approveButton"
                                  value="Approve"
                                  onClick={(e) => {
                                    getApproveCancel(e, "A");
                                  }}
                                />
                              </div>
                            </Col>
                          )}
                        {pettyCash?.status === "P" &&
                          pettyCash?.createdBy === user?.username &&
                          pettyCash?.pooId !== "" && (
                            <Col sm={3}>
                              <div className="form-group pb-2 fill">
                                <label className="lb-md" htmlFor="OtherEMail ">
                                  <small className="text-danger"> </small>
                                </label>
                                <input
                                  style={{
                                    backgroundColor: "#d41a17",
                                    color: "white",
                                  }}
                                  type="button"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="cancelTemp"
                                  name="cancelTemp"
                                  value="Cancel/Reject"
                                  onClick={(e) => {
                                    getApproveCancel(e, "C");
                                  }}
                                />
                              </div>
                            </Col>
                          )}
                        <Col sm={3}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md" htmlFor="OtherEMail ">
                              <small className="text-danger"> </small>
                            </label>
                            <input
                              style={{
                                backgroundColor: "#470a06",
                                color: "white",
                              }}
                              type="button"
                              className="form form-control form-control-sm btn-sm btn-round"
                              id="close"
                              name="close"
                              value="Close"
                              onClick={() => {
                                setPettyCash(iniitialPettyCashTrSusp);
                                setTemporaryDepositsModal(false);
                              }}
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
          ""
        )}

        {reimburseModal === true ? (
          <Modal
            size="lg"
            show={reimburseModal}
            onHide={() => {
              setReimburseModal(false);
              setPettyCash(iniitialPettyCashTrSusp);
              setReimburseDue("");
            }}
            backdrop="static"
          >
            <Modal.Header>
              <Modal.Title as="h6">Re-Embersement</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div>
                <div className=" card p-3">
                  <Card className="user-profile-list">
                    <Card.Body className="p-2">
                      <Row>
                        <Col sm={6}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="branchName"
                            >
                              Shop
                            </label>
                            <input
                              type="text"
                              className={`form-ins-input-s input1 ${
                                pettyCash?.status !== "P"
                                  ? "readonly"
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              name="branchName"
                              placeholder="Click to Search"
                              value={
                                pettyCash?.branchName
                                  ? pettyCash?.branchName
                                  : pettyCash?.pooId === ""
                                  ? ""
                                  : getShopName(pettyCash?.branchCode)
                              }
                              required
                              onClick={() => showBranchModal()}
                              disabled={
                                pettyCash?.status !== "P"
                                  ? true
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                        <Col sm={6}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="amount"
                            >
                              Amounts
                            </label>
                            <input
                              type="number"
                              className={`form-ins-input-s input1 ${
                                pettyCash?.status !== "P"
                                  ? "readonly"
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              name="amount"
                              placeholder="Enter amount ...."
                              value={pettyCash?.amount}
                              onChange={(e) => {
                                handleInputChange(e);
                              }}
                              readOnly={
                                pettyCash?.status !== "P"
                                  ? true
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                      </Row>
                      <Row>
                        <Col sm={6}>
                          <div className="form-group fill pb-2">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="approvalComments"
                            >
                              <small className="text-danger"></small>Description
                            </label>
                            <textarea
                              className={`form-ins-input-s input1 ${
                                pettyCash?.status !== "P"
                                  ? "readonly"
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              id="description"
                              name="description"
                              rows="2"
                              placeholder="description......"
                              value={pettyCash?.description}
                              onChange={(e) => handleInputChange(e)}
                              readOnly={
                                pettyCash?.status !== "P"
                                  ? true
                                  : pettyCash?.pooId !== "" &&
                                    pettyCash?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                        {pettyCash?.pooId !== "" && (
                          <Col sm={6}>
                            <div className="form-group fill pb-2">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="approvalComments"
                              >
                                <small className="text-danger"></small>Comments
                              </label>
                              <textarea
                                className={`form-ins-input-s input1 ${
                                  pettyCash?.status !== "P" ? "readonly" : ""
                                }`}
                                id="statusComments"
                                name="statusComments"
                                rows="2"
                                placeholder="comments......"
                                value={pettyCash?.statusComments}
                                onChange={(e) => handleInputChange(e)}
                                readOnly={
                                  pettyCash?.status !== "P" ? true : false
                                }
                              />
                            </div>
                          </Col>
                        )}
                      </Row>
                      {pettyCash?.status === "P" && (
                        <Row>
                          <Col sm={6}>
                            <div className="form-group pb-2 fill">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="amount"
                              >
                                Amounts Due
                              </label>
                              <input
                                type="number"
                                className={`form-ins-input-s input1 readonly`}
                                name="reimbursementDue"
                                value={reimburseDue}
                                readOnly
                              />
                            </div>
                          </Col>
                        </Row>
                      )}
                      <Row>
                        <Col sm={3}></Col>
                        {pettyCash?.pooId === "" && (
                          <Col sm={3}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="OtherEMail ">
                                <small className="text-danger"> </small>
                              </label>
                              <input
                                style={{
                                  backgroundColor: "#15a15b",
                                  color: "white",
                                }}
                                type="button"
                                className="form form-control form-control-sm btn-sm btn-round"
                                id="continue"
                                name="continue"
                                value="Submit"
                                onClick={(e) => submitPettyCash(e)}
                              />
                            </div>
                          </Col>
                        )}
                        {pettyCash?.status === "P" &&
                          pettyCash?.createdBy === user?.username &&
                          pettyCash?.pooId !== "" && (
                            <Col sm={3}>
                              <div className="form-group pb-2 fill">
                                <label className="lb-md" htmlFor="OtherEMail ">
                                  <small className="text-danger"> </small>
                                </label>
                                <input
                                  style={{
                                    backgroundColor: "#15a15b",
                                    color: "white",
                                  }}
                                  type="button"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="saveChanges"
                                  name="saveChanges"
                                  value="Save Changes"
                                  onClick={(e) => updatePettyCash(e)}
                                />
                              </div>
                            </Col>
                          )}
                        {pettyCash?.status === "P" &&
                          pettyCash?.createdBy !== user?.username &&
                          pettyCash?.pooId !== "" && (
                            <Col sm={3}>
                              <div className="form-group pb-2 fill">
                                <label className="lb-md" htmlFor="OtherEMail ">
                                  <small className="text-danger"> </small>
                                </label>
                                <input
                                  style={{
                                    backgroundColor: "#15a15b",
                                    color: "white",
                                  }}
                                  type="button"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="approveButton"
                                  name="approveButton"
                                  value="Approve"
                                  onClick={(e) => {
                                    getApproveCancel(e, "A");
                                  }}
                                />
                              </div>
                            </Col>
                          )}
                        {pettyCash?.status === "P" &&
                          pettyCash?.createdBy === user?.username &&
                          pettyCash?.pooId !== "" && (
                            <Col sm={3}>
                              <div className="form-group pb-2 fill">
                                <label className="lb-md" htmlFor="OtherEMail ">
                                  <small className="text-danger"> </small>
                                </label>
                                <input
                                  style={{
                                    backgroundColor: "#d41a17",
                                    color: "white",
                                  }}
                                  type="button"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="cancelTemp"
                                  name="cancelTemp"
                                  value="Cancel/Reject"
                                  onClick={(e) => {
                                    getApproveCancel(e, "C");
                                  }}
                                />
                              </div>
                            </Col>
                          )}
                        <Col sm={3}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md" htmlFor="OtherEMail ">
                              <small className="text-danger"> </small>
                            </label>
                            <input
                              style={{
                                backgroundColor: "#470a06",
                                color: "white",
                              }}
                              type="button"
                              className="form form-control form-control-sm btn-sm btn-round"
                              id="close"
                              name="close"
                              value="Close"
                              onClick={() => {
                                setPettyCash(iniitialPettyCashTrSusp);
                                setReimburseModal(false);
                                setReimburseDue("");
                              }}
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
          ""
        )}

        {expenseModal === true ? (
          <Modal
            size="lg"
            show={expenseModal}
            onHide={() => {
              setExpenseModal(false);
              setBranchExpenses(initialBranchExpenses);
              setPettyCashOut(initialPettyCashOut);
              setTempOut(initialTempOut);
              setIsDeposit(true);
              setpendingBranchExpenses([]);
              setPettyCashExp([]);
            }}
            backdrop="static"
          >
            <Modal.Header>
              <Modal.Title as="h6">
                {branchExpenses?.status === "P"
                  ? "New Expense"
                  : "Expense Details"}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div>
                <div className=" card p-3">
                  <Card className="user-profile-list">
                    <Card.Body className="p-2">
                      <Row>
                        <Col sm={6}>
                          <div className="form-group fill pb-2">
                            <Row>
                              <Col sm={12}>
                                <label className="lb-md" htmlFor="startDate">
                                  Expense Date
                                </label>
                              </Col>
                            </Row>
                            <Row>
                              <Col sm={12}>
                                <DatePicker
                                  type="text"
                                  className={`form-ins-input-s input1 ${
                                    branchExpenses?.status !== "P"
                                      ? "readonly"
                                      : branchExpenses?.expId !== "" &&
                                        branchExpenses?.createdBy !==
                                          user?.username
                                      ? "readonly"
                                      : ""
                                  }`}
                                  name="expenseDate"
                                  id="expenseDate"
                                  showIcon
                                  dateFormat="dd/MM/yyyy"
                                  maxDate={maximumDate}
                                  selected={
                                    new Date(branchExpenses?.expenseDate)
                                  }
                                  onChange={(date) => {
                                    {
                                      setExpenseDate(date);
                                    }
                                  }}
                                  disabled={
                                    branchExpenses?.status !== "P"
                                      ? true
                                      : branchExpenses?.expId !== "" &&
                                        branchExpenses?.createdBy !==
                                          user?.username
                                      ? true
                                      : false
                                  }
                                />
                              </Col>
                            </Row>
                          </div>
                        </Col>
                      </Row>
                      <Row>
                        <Col sm={6}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="branchName"
                            >
                              Shop
                            </label>
                            <input
                              type="text"
                              className={`form-ins-input-s input1 ${
                                branchExpenses?.status !== "P"
                                  ? "readonly"
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              name="branchName"
                              placeholder="Click to Search"
                              value={
                                branchExpenses?.branchName
                                  ? branchExpenses?.branchName
                                  : branchExpenses?.expId === ""
                                  ? ""
                                  : getShopName(branchExpenses?.branchCode)
                              }
                              required
                              onClick={() => showBranchModal()}
                              disabled={
                                branchExpenses?.status !== "P"
                                  ? true
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                        <Col sm={6}>
                          <div className="form-group fill pb-2">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="approvalComments"
                            >
                              <small className="text-danger"></small>Description
                            </label>
                            <textarea
                              className={`form-ins-input-s input1 ${
                                branchExpenses?.status !== "P"
                                  ? "readonly"
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              id="description"
                              name="description"
                              rows="2"
                              placeholder="description......"
                              value={branchExpenses?.description}
                              onChange={(e) => handleExpenseChange(e)}
                              readOnly={
                                branchExpenses?.status !== "P"
                                  ? true
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                      </Row>
                      <Row>
                        <Col sm={6}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="teaExpenses"
                            >
                              Tea Expenses
                            </label>
                            <input
                              type="number"
                              className={`form-ins-input-s input1 ${
                                branchExpenses?.status !== "P"
                                  ? "readonly"
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              name="teaExpenses"
                              placeholder={
                                pettyCash?.status !== "P"
                                  ? ""
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? ""
                                  : "Enter Amount"
                              }
                              value={branchExpenses?.teaExpenses}
                              onChange={(e) => {
                                handleExpenseChange(e);
                              }}
                              readOnly={
                                branchExpenses?.status !== "P"
                                  ? true
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                        <Col sm={6}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="postages"
                            >
                              Postages
                            </label>
                            <input
                              type="number"
                              className={`form-ins-input-s input1 ${
                                branchExpenses?.status !== "P"
                                  ? "readonly"
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              name="postages"
                              placeholder={
                                pettyCash?.status !== "P"
                                  ? ""
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? ""
                                  : "Enter Amount"
                              }
                              value={branchExpenses?.postages}
                              onChange={(e) => {
                                handleExpenseChange(e);
                              }}
                              readOnly={
                                branchExpenses?.status !== "P"
                                  ? true
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                      </Row>
                      <Row>
                        <Col sm={6}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="photocopies"
                            >
                              Photocopies
                            </label>
                            <input
                              type="number"
                              className={`form-ins-input-s input1 ${
                                branchExpenses?.status !== "P"
                                  ? "readonly"
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              name="photocopies"
                              placeholder={
                                pettyCash?.status !== "P"
                                  ? ""
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? ""
                                  : "Enter Amount"
                              }
                              value={branchExpenses?.photocopies}
                              onChange={(e) => {
                                handleExpenseChange(e);
                              }}
                              readOnly={
                                branchExpenses?.status !== "P"
                                  ? true
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                        <Col sm={6}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="stationary"
                            >
                              Stationary
                            </label>
                            <input
                              type="number"
                              className={`form-ins-input-s input1 ${
                                branchExpenses?.status !== "P"
                                  ? "readonly"
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              name="stationary"
                              placeholder={
                                pettyCash?.status !== "P"
                                  ? ""
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? ""
                                  : "Enter Amount"
                              }
                              value={branchExpenses?.stationary}
                              onChange={(e) => {
                                handleExpenseChange(e);
                              }}
                              readOnly={
                                branchExpenses?.status !== "P"
                                  ? true
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                      </Row>
                      <Row>
                        <Col sm={6}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="collectionSafariExpenses"
                            >
                              Collection Safari Expenses
                            </label>
                            <input
                              type="number"
                              className={`form-ins-input-s input1 ${
                                branchExpenses?.status !== "P"
                                  ? "readonly"
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              name="collectionSafariExpenses"
                              placeholder={
                                pettyCash?.status !== "P"
                                  ? ""
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? ""
                                  : "Enter Amount"
                              }
                              value={branchExpenses?.collectionSafariExpenses}
                              onChange={(e) => {
                                handleExpenseChange(e);
                              }}
                              readOnly={
                                branchExpenses?.status !== "P"
                                  ? true
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                        <Col sm={6}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md small-fonts" htmlFor="gas">
                              Gas
                            </label>
                            <input
                              type="number"
                              className={`form-ins-input-s input1 ${
                                branchExpenses?.status !== "P"
                                  ? "readonly"
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              name="gas"
                              placeholder={
                                pettyCash?.status !== "P"
                                  ? ""
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? ""
                                  : "Enter Amount"
                              }
                              value={branchExpenses?.gas}
                              onChange={(e) => {
                                handleExpenseChange(e);
                              }}
                              readOnly={
                                branchExpenses?.status !== "P"
                                  ? true
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                      </Row>
                      <Row>
                        <Col sm={6}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="shopCleaning"
                            >
                              Shop Cleaning
                            </label>
                            <input
                              type="number"
                              className={`form-ins-input-s input1 ${
                                branchExpenses?.status !== "P"
                                  ? "readonly"
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              name="shopCleaning"
                              placeholder={
                                pettyCash?.status !== "P"
                                  ? ""
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? ""
                                  : "Enter Amount"
                              }
                              value={branchExpenses?.shopCleaning}
                              onChange={(e) => {
                                handleExpenseChange(e);
                              }}
                              readOnly={
                                branchExpenses?.status !== "P"
                                  ? true
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                        <Col sm={6}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="miscellaneousExpenses"
                            >
                              Miscellaneous Expenses
                            </label>
                            <input
                              type="number"
                              className={`form-ins-input-s input1 ${
                                branchExpenses?.status !== "P"
                                  ? "readonly"
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              name="miscellaneousExpenses"
                              placeholder={
                                pettyCash?.status !== "P"
                                  ? ""
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? ""
                                  : "Enter Amount"
                              }
                              value={branchExpenses?.miscellaneousExpenses}
                              onChange={(e) => {
                                handleExpenseChange(e);
                              }}
                              readOnly={
                                branchExpenses?.status !== "P"
                                  ? true
                                  : branchExpenses?.expId !== "" &&
                                    branchExpenses?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                      </Row>
                      <Row>
                        <Col sm={6}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="totalExpenses"
                            >
                              Total Expenses
                            </label>
                            <input
                              type="number"
                              className={`form-ins-input-s input1 readonly`}
                              name="totalExpenses"
                              value={branchExpenses?.totalExpenses}
                            />
                          </div>
                        </Col>
                        {branchExpenses?.expId !== "" && (
                          <Col sm={6}>
                            <div className="form-group fill pb-2">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="approvalComments"
                              >
                                <small className="text-danger"></small>Comments
                              </label>
                              <textarea
                                className={`form-ins-input-s input1 ${
                                  branchExpenses?.status !== "P"
                                    ? "readonly"
                                    : ""
                                }`}
                                id="statusComments"
                                name="statusComments"
                                rows="2"
                                placeholder="comments......"
                                value={branchExpenses?.statusComments}
                                onChange={(e) => handleExpenseChange(e)}
                                readOnly={
                                  branchExpenses?.status !== "P" ? true : false
                                }
                              />
                            </div>
                          </Col>
                        )}
                      </Row>
                      <hr />
                      {branchExpenses?.status === "P" && (
                        <Row>
                          <Col sm={6}>
                            <div className="form-group pb-2 fill">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="pettyCashBal"
                              >
                                Petty Cash Balance
                              </label>
                              <input
                                type="number"
                                className={`form-ins-input-s input1 readonly`}
                                name="pettyCashBal"
                                value={pettyCashBal}
                              />
                            </div>
                          </Col>
                          <Col sm={6}>
                            <div className="form-group pb-2 fill">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="tempBal"
                              >
                                Temporary Receipt Balance
                              </label>
                              <input
                                type="number"
                                className={`form-ins-input-s input1 readonly`}
                                name="tempBal"
                                value={tempBal}
                              />
                            </div>
                          </Col>
                        </Row>
                      )}
                      {pettyCashExp.length > 0 &&
                        pettyCashExp.map((item, index) => (
                          <Row>
                            <Col sm={6}>
                              <div className="form-group pb-2 fill">
                                <label
                                  className="lb-md small-fonts"
                                  htmlFor="tempBal"
                                >
                                  {item.type}
                                </label>
                                <input
                                  key={index}
                                  type="number"
                                  className={`form-ins-input-s input1 readonly`}
                                  name="tempBal"
                                  value={item.amount}
                                />
                              </div>
                            </Col>
                          </Row>
                        ))}
                      <Row>
                        <Col sm={3}></Col>
                        {branchExpenses?.expId === "" && (
                          <Col sm={3}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="OtherEMail ">
                                <small className="text-danger"> </small>
                              </label>
                              <input
                                style={{
                                  backgroundColor: "#15a15b",
                                  color: "white",
                                }}
                                type="button"
                                className="form form-control form-control-sm btn-sm btn-round"
                                id="continue"
                                name="continue"
                                value="Submit"
                                onClick={(e) => submitExpenses(e)}
                              />
                            </div>
                          </Col>
                        )}
                        {branchExpenses?.status === "P" &&
                          branchExpenses?.createdBy === user?.username &&
                          branchExpenses?.expId !== "" && (
                            <Col sm={3}>
                              <div className="form-group pb-2 fill">
                                <label className="lb-md" htmlFor="OtherEMail ">
                                  <small className="text-danger"> </small>
                                </label>
                                <input
                                  style={{
                                    backgroundColor: "#15a15b",
                                    color: "white",
                                  }}
                                  type="button"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="saveChanges"
                                  name="saveChanges"
                                  value="Save Changes"
                                  onClick={(e) => updateExpenses(e)}
                                />
                              </div>
                            </Col>
                          )}
                        {branchExpenses?.status === "P" &&
                          branchExpenses?.createdBy !== user?.username &&
                          branchExpenses?.exp !== "" && (
                            <Col sm={3}>
                              <div className="form-group pb-2 fill">
                                <label className="lb-md" htmlFor="OtherEMail ">
                                  <small className="text-danger"> </small>
                                </label>
                                <input
                                  style={{
                                    backgroundColor: "#15a15b",
                                    color: "white",
                                  }}
                                  type="button"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="approveButton"
                                  name="approveButton"
                                  value="Approve"
                                  onClick={(e) => {
                                    approveCancelBranchExpenses(e, "A");
                                  }}
                                />
                              </div>
                            </Col>
                          )}
                        {branchExpenses?.status === "P" &&
                          branchExpenses?.createdBy === user?.username &&
                          branchExpenses?.expId !== "" && (
                            <Col sm={3}>
                              <div className="form-group pb-2 fill">
                                <label className="lb-md" htmlFor="OtherEMail ">
                                  <small className="text-danger"> </small>
                                </label>
                                <input
                                  style={{
                                    backgroundColor: "#d41a17",
                                    color: "white",
                                  }}
                                  type="button"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="cancelTemp"
                                  name="cancelTemp"
                                  value="Cancel/Reject"
                                  onClick={(e) => {
                                    approveCancelBranchExpenses(e, "C");
                                  }}
                                />
                              </div>
                            </Col>
                          )}
                        <Col sm={3}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md" htmlFor="OtherEMail ">
                              <small className="text-danger"> </small>
                            </label>
                            <input
                              style={{
                                backgroundColor: "#470a06",
                                color: "white",
                              }}
                              type="button"
                              className="form form-control form-control-sm btn-sm btn-round"
                              id="close"
                              name="close"
                              value="Close"
                              onClick={() => {
                                setExpenseModal(false);
                                setBranchExpenses(initialBranchExpenses);
                                setPettyCashOut(initialPettyCashOut);
                                setTempOut(initialTempOut);
                                setIsDeposit(true);
                                setpendingBranchExpenses([]);
                                setPettyCashExp([]);
                              }}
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
          ""
        )}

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
                                onChange={(e) =>
                                  setSearchBranch(e.target.value)
                                }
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
          ""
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
          ""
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
          ""
        )}

        {availableStocksModal === true ? (
          <Modal
            size="lg"
            show={availableStocksModal}
            onHide={() => {
              setAvailableStocksModal(false);
              setSearchAvailableStocks("");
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
          ""
        )}
        {custTempOutModal === true ? (
          <Modal
            size="lg"
            show={custTempOutModal}
            onHide={() => {
              setCustTempOutModal(false);
              setCustTempOut(initialCustTempOut);
              setIsDeposit(true);
            }}
            backdrop="static"
          >
            <Modal.Header>
              <Modal.Title as="h6">Move to Suspense</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div>
                <div className=" card p-3">
                  <Card className="user-profile-list">
                    <Card.Body className="p-2">
                      <Row>
                        <Col sm={6}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="branchName"
                            >
                              Shop
                            </label>
                            <input
                              type="text"
                              className={`form-ins-input-s input1 ${
                                custTempOut?.status !== "P"
                                  ? "readonly"
                                  : custTempOut?.tempId !== "" &&
                                    custTempOut?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              name="branchName"
                              placeholder="Click to Search"
                              value={
                                custTempOut?.branchName
                                  ? custTempOut?.branchName
                                  : custTempOut?.tempId === ""
                                  ? ""
                                  : getShopName(custTempOut?.branchCode)
                              }
                              required
                              onClick={() => showBranchModal()}
                              disabled={
                                custTempOut?.status !== "P"
                                  ? true
                                  : custTempOut?.tempId !== "" &&
                                    custTempOut?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                        <Col sm={6}>
                          <label
                            className="lb-md small-fonts"
                            htmlFor="customer"
                          ></label>
                          <Form.Select
                            className="form-ins-input-s capitalize"
                            name="customer"
                            onClick={() => {
                              isDeposit === undefined &&
                              custTempOut?.branchCode === ""
                                ? failureHandler({
                                    title: "Branch Needed",
                                    text: "You must select branch first",
                                  })
                                : setCustomerModal(true);
                            }}
                            placeholder={"Select Customer"}
                            disabled={
                              custTempOut?.status !== "P"
                                ? true
                                : custTempOut?.tempId !== "" &&
                                  custTempOut?.createdBy !== user?.username
                                ? true
                                : false
                            }
                          >
                            <option value={custTempOut?.custCode}>{`${
                              custTempOut?.custCode !== ""
                                ? custTempOut?.custName
                                : "Select Customer"
                            }`}</option>
                          </Form.Select>
                        </Col>
                      </Row>
                      <Row>
                        <Col sm={6}>
                          <div className="form-group pb-2 fill">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="amount"
                            >
                              Amount
                            </label>
                            <input
                              type="number"
                              className={`form-ins-input-s input1 ${
                                custTempOut?.status !== "P"
                                  ? "readonly"
                                  : custTempOut?.tempId !== "" &&
                                    custTempOut?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              name="amount"
                              placeholder="Enter amount ...."
                              value={custTempOut?.amount}
                              onChange={(e) => {
                                handleValueChange(e.target.value);
                              }}
                              readOnly={
                                custTempOut?.status !== "P"
                                  ? true
                                  : custTempOut?.tempId !== "" &&
                                    custTempOut?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>

                        <Col sm={6}>
                          <div className="form-group fill pb-2">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="approvalComments"
                            >
                              <small className="text-danger"></small>Description
                            </label>
                            <textarea
                              className={`form-ins-input-s input1 ${
                                custTempOut?.status !== "P"
                                  ? "readonly"
                                  : custTempOut?.tempId !== "" &&
                                    custTempOut?.createdBy !== user?.username
                                  ? "readonly"
                                  : ""
                              }`}
                              id="description"
                              name="description"
                              rows="2"
                              placeholder="description......"
                              value={custTempOut?.description}
                              onChange={(e) => handleCustTempChange(e)}
                              readOnly={
                                custTempOut?.status !== "P"
                                  ? true
                                  : custTempOut?.tempId !== "" &&
                                    custTempOut?.createdBy !== user?.username
                                  ? true
                                  : false
                              }
                            />
                          </div>
                        </Col>
                      </Row>
                      <Row>
                        {custTempOut?.tempId !== "" && (
                          <Col sm={6}>
                            <div className="form-group fill pb-2">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="approvalComments"
                              >
                                <small className="text-danger"></small>Comments
                              </label>
                              <textarea
                                className={`form-ins-input-s input1 ${
                                  custTempOut?.status !== "P" ? "readonly" : ""
                                }`}
                                id="statusComments"
                                name="statusComments"
                                rows="2"
                                placeholder="comments......"
                                value={custTempOut?.statusComments}
                                onChange={(e) => handleCustTempChange(e)}
                                readOnly={
                                  custTempOut?.status !== "P" ? true : false
                                }
                              />
                            </div>
                          </Col>
                        )}
                      </Row>
                      {custTempOut?.status === "P" && (
                        <Row>
                          <Col sm={6}>
                            <div className="form-group pb-2 fill">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="amount"
                              >
                                Customer Temp Bal
                              </label>
                              <input
                                type="number"
                                className={`form-ins-input-s input1 readonly`}
                                name="amount"
                                value={custTempBal}
                                readOnly
                              />
                            </div>
                          </Col>
                          <Col sm={6}>
                            <div className="form-group pb-2 fill">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="amount"
                              >
                                Total Branch Temp Bal
                              </label>
                              <input
                                type="number"
                                className={`form-ins-input-s input1 readonly`}
                                name="amount"
                                value={tempBal}
                                readOnly
                              />
                            </div>
                          </Col>
                        </Row>
                      )}
                      {custTempOut?.status === "A" && (
                        <Row>
                          <Col sm={12}>
                            <div className="fieldset">
                              <div
                                className="legend text-dark"
                                style={{ fontSize: "13px" }}
                              ></div>
                              <DataTable
                                columns={pettyCashCustTempsColumns}
                                data={pettyCashCustTemps}
                                dense
                                fixedHeader
                                striped
                                highlightOnHover
                                bordered
                                size="sm"
                                customStyles={estilos}
                              ></DataTable>
                            </div>
                          </Col>
                        </Row>
                      )}
                      <Row>
                        <Col sm={3}></Col>
                        {custTempOut?.tempId === "" && (
                          <Col sm={3}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="OtherEMail ">
                                <small className="text-danger"> </small>
                              </label>
                              <input
                                style={{
                                  backgroundColor: "#15a15b",
                                  color: "white",
                                }}
                                type="button"
                                className="form form-control form-control-sm btn-sm btn-round"
                                id="continue"
                                name="continue"
                                value="Submit"
                                onClick={(e) => submitCustTempOut(e)}
                              />
                            </div>
                          </Col>
                        )}
                        {custTempOut?.status === "P" &&
                          custTempOut?.createdBy === user?.username &&
                          custTempOut?.tempId !== "" && (
                            <Col sm={3}>
                              <div className="form-group pb-2 fill">
                                <label className="lb-md" htmlFor="OtherEMail ">
                                  <small className="text-danger"> </small>
                                </label>
                                <input
                                  style={{
                                    backgroundColor: "#15a15b",
                                    color: "white",
                                  }}
                                  type="button"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="saveChanges"
                                  name="saveChanges"
                                  value="Save Changes"
                                  onClick={(e) => updateCustTempOut(e)}
                                />
                              </div>
                            </Col>
                          )}
                        {custTempOut?.status === "P" &&
                          custTempOut?.createdBy !== user?.username &&
                          custTempOut?.tempId !== "" && (
                            <Col sm={3}>
                              <div className="form-group pb-2 fill">
                                <label className="lb-md" htmlFor="OtherEMail ">
                                  <small className="text-danger"> </small>
                                </label>
                                <input
                                  style={{
                                    backgroundColor: "#15a15b",
                                    color: "white",
                                  }}
                                  type="button"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="approveButton"
                                  name="approveButton"
                                  value="Approve"
                                  onClick={(e) => {
                                    approveCancelCustTempOut(e, "A");
                                  }}
                                />
                              </div>
                            </Col>
                          )}
                        {custTempOut?.status === "P" &&
                          custTempOut?.createdBy === user?.username &&
                          custTempOut?.tempId !== "" && (
                            <Col sm={3}>
                              <div className="form-group pb-2 fill">
                                <label className="lb-md" htmlFor="OtherEMail ">
                                  <small className="text-danger"> </small>
                                </label>
                                <input
                                  style={{
                                    backgroundColor: "#d41a17",
                                    color: "white",
                                  }}
                                  type="button"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="cancelTemp"
                                  name="cancelTemp"
                                  value="Cancel/Reject"
                                  onClick={(e) => {
                                    approveCancelCustTempOut(e, "C");
                                  }}
                                />
                              </div>
                            </Col>
                          )}
                        <Col sm={3}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md" htmlFor="OtherEMail ">
                              <small className="text-danger"> </small>
                            </label>
                            <input
                              style={{
                                backgroundColor: "#470a06",
                                color: "white",
                              }}
                              type="button"
                              className="form form-control form-control-sm btn-sm btn-round"
                              id="close"
                              name="close"
                              value="Close"
                              onClick={() => {
                                setCustTempOut(initialCustTempOut);
                                setCustTempOutModal(false);
                                setIsDeposit(true);
                              }}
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
          ""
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
          ""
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
          ""
        )}
      </>
    </React.Fragment>
  );
};

export default PettyCashTrSusp;
