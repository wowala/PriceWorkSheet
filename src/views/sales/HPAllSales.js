import React, { useState, useEffect, useCallback } from "react";
import { Row, Col, Button, Card, Modal, Form } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import moment from "moment";
import axios from "axios";
import filesaver from "file-saver";
import DatePicker from "react-datepicker";
import "../../views/custom.scss";
import DataTable from "react-data-table-component";

import { estilos } from "../../components/Widgets/estilos";
import { API_URLU } from "../../config/constant";

import UserService from "../../services/user-service";
import useAuth from "../../hooks/useAuth";
import HpSale from "./HpSale";
import ReceiptReport from "../accounts/ReceiptReport";
import withReactContent from "sweetalert2-react-content";
import CustmerList from "../customers/CustomerList";
import HpStatementReport from "../accounts/HpStatementReport";
import userService from "../../services/user-service";
import Session from "../../components/Widgets/Session";

const HPAllSales = () => {
  const navigate = useNavigate();
  const [activeProfileTab, setActiveProfileTab] = useState("home");
  const profileTabClass = "nav-link text-reset";
  const profileTabActiveClass = "nav-link text-reset active";
  const profilePanClass = "tab-pane fade";
  const profilePanActiveClass = "tab-pane fade show active";
  const cmpId = JSON.parse(localStorage.getItem("cmpId"));
  const { user } = useAuth();
  const [filSalesData1, setFilSalesData1] = useState([]);
  const [filSalesData2, setFilSalesData2] = useState([]);
  const [filSalesData3, setFilSalesData3] = useState([]);
  const [finTrans, setFinTrans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loading2, setLoading2] = useState(false);
  const [pending, setPending] = useState(false);
  const [open, setOpen] = useState(false);
  const [openC, setOpenC] = useState(false);
  const [openD, setOpenD] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [openx, setOpenx] = useState(false);
  const [collapseDiv, setDiv] = useState(true);
  const [collapseDiv1, setDiv1] = useState(false);
  const [collapseDiv2, setDiv2] = useState(false);
  const [collapseDiv3, setDiv3] = useState(false);
  const [branchName, setBranchName] = useState("");
  const [branchCode, setBranchCode] = useState("");
  const [totalRows, setTotalRows] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [guarantor, setGuarantor] = useState([]);
  const [currHpDetails, setCurrHpDetails] = useState({});
  const [currCustmer, setCurrCustomer] = useState([]);
  const [currGuarantors, setCurrGuarantors] = useState([]);
  const [allAttchments, setAllAttchments] = useState();
  const [customer, setCustomer] = useState([]);
  const [customerData, setCustomerData] = useState([]);
  const [branch, setBranch] = useState([]);
  const [activeProfileTab2, setActiveProfileTab2] = useState("identity");
  const [hpSchedule, setHpSchedule] = useState([]);
  const [cnUrl, setCnUrl] = useState("");
  const [receiptData, setReceiptData] = useState([]);
  const [printReceiptModal, setPrintReceiptModal] = useState(false);
  const [approveHpSaleModal, setApproveHpSaleModal] = useState(false);
  const [suspBal, setSuspBal] = useState("");
  const [suspValue, setSuspValue] = useState("");
  const [cashValue, setCashValue] = useState("");
  const [mpesaValue, setMpesaValue] = useState("");
  const [totalValue, setTotalValue] = useState(0);
  const [hideSuspense, setHideSuspense] = useState("hidden");
  const [hideCash, setHideCash] = useState("hidden");
  const [hideMpesa, setHideMpesa] = useState("hidden");
  const [balance, setBalance] = useState(0);
  const [hpData, setHpData] = useState({});
  const [receiptRhdId, setReceiptRhdId] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [hpReceipts, sethpReceipts] = useState([]);
  const [statementData, setStatementData] = useState([]);
  const [statementDataModal, setStatementDataModal] = useState(false);
  const [activeHPs, setHps] = useState([]);
  const [customerGuarantors, setCustomerGuarantors] = useState([]);
  const [gMoreDetails, setGMoreDetails] = useState(false);
  const [oldAgreementNo, setOldAgreementNo] = useState("");
  const [oldReceiptVal, setOldReceiptVal] = useState("");
  const [oldReceiptDate, setOldReceiptDate] = useState(new Date());
  const [hpBalance, setHpBalance] = useState(0);
  const [daysCovered, setDaysCovered] = useState(0);
  const [hpDiscounts, setHpDiscounts] = useState([]);
  const [hpDiscountAmount, setHpDiscountAmount] = useState(0);
  const [hpStartDate, setHpStartDate] = useState(
    new Date(new Date().setMonth(new Date().getMonth() - 1))
  );
  const [hpEndDate, setHpEndDate] = useState(new Date());
  const [hpDetails, setHpDetails] = useState([]);
  const [currRow, setCurrRow] = useState({});
  const [unutilizedMpesa, setUnUtilizedMpesa] = useState([]);
  const [totalUnUtilized, setTotalUnUtilized] = useState([]);
  const [unutilizedModal, setUnutilizedModal] = useState(false);
  const [tempBal, setTempBal] = useState("");
  const [custTempBal, setCustTempBal] = useState("");
  const [hideTemp, setHideTemp] = useState("hidden");
  const [isTempUsed, setIsTempUsed] = useState("");
  const [discountAmount, setDiscountAmount] = useState("");
  const [stockParticulars, setStockParticulars] = useState([]);
  const [selectedSale, setSelectedSale] = useState([]);
  const [approvalModal, setApprovalModal] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [tobeutilizedMpesa, setTobeUtilizedMpesa] = useState([]);
  const [iframeurl, setIframeurl] = useState("");

  const failureHandler = (alert) => {
    const MySwal = withReactContent(Swal);
    MySwal.fire({
      title: alert.title,
      text: alert.text,
      icon: "error",
      confirmButtonColor: "#f26d74",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Ok!",
    });
  };

  const successHandler = (alert) => {
    const MySwal = withReactContent(Swal);
    MySwal.fire({
      title: alert.title,
      text: alert.text,
      icon: "success",
      confirmButtonColor: "#917917",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Ok!",
    });
  };

  const resetvalues = () => {
    setSuspBal("");
    setSuspValue("");
    setCashValue("");
    setMpesaValue("");
    setTotalValue(0);
  };

  const saleCol = [
    {
      name: "Serial No#",
      selector: (row) => row.hp_ID,
      sortable: true,
      width: "8rem",
    },
    {
      name: "HP Number",
      selector: (row) => row.hp_NUMBER,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Shop No.",
      selector: (row) => row.branch_CODE,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Shop Name",
      selector: (row) => row.branch_NAME,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Cust Code.",
      selector: (row) => row.cust_CODE,
      sortable: true,
      width: "7rem",
    },
    {
      name: "Customer Name",
      selector: (row) => row.cust_NAMES,
      sortable: true,
      width: "10rem",
    },
    {
      name: "National Id.",
      selector: (row) => row.cust_NATIONAL_ID,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Sale Id#",
      selector: (row) => row.ssh_ID,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Agreement Date",
      selector: (row) =>
        row.sale_DATE ? moment(row.sale_DATE).format("DD-MM-YYYY") : "",
      sortable: true,
      width: "8rem",
    },
    {
      name: "Duration",
      selector: (row) => row.hp_LEASE_MONTHS,
      sortable: true,
      width: "5rem",
    },
    {
      name: "HP Deposit",
      selector: (row) =>
        row.hp_DEPOSIT
          ? row.hp_DEPOSIT.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "6rem",
      style: { justifyContent: "right", paddingRight: "30px" },
    },
    {
      name: "Total HP",
      selector: (row) =>
        row.total_HP_AMOUNT
          ? row.total_HP_AMOUNT.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "6rem",
      style: { justifyContent: "right", paddingRight: "30px" },
    },
    {
      name: "Status",
      selector: (row) => (
        <div
          className={`${
            row.approval_STATUS === "A" && row.active_YN === "Y"
              ? "text-success"
              : row.approval_STATUS === "A" && row.active_YN === "C"
              ? "text-danger"
              : row.approval_STATUS === "D" || row.account_STATUS === "D"
              ? "text-danger"
              : "text-warning"
          }`}
        >
          {row.approval_STATUS === "A" && row.active_YN === "Y"
            ? "ACTIVE"
            : row.approval_STATUS === "A" && row.active_YN === "C"
            ? "CLOSED"
            : row.account_STATUS === "D"
            ? "DECLINED"
            : "PENDING"}
        </div>
      ),
      sortable: true,
      width: "5rem",
    },
    {
      name: "created By.",
      selector: (row) => row.created_BY,
      sortable: true,
      width: "10rem",
    },
    {
      name: "created on.",
      selector: (row) =>
        row.created_DATE ? moment(row.created_DATE).format("DD-MM-YYYY") : "",
      sortable: true,
      width: "6rem",
    },
    {
      name: "Action",
      selector: (row) => (
        <div>
          {row.ssh_ID && !row.file_URL ? (
            <>
              <Button
                variant={"outline-primary"}
                className={`text-capitalize text-small mx-1 ${
                  !row.ssh_ID ? "disabled" : ""
                }`}
                size="sm"
                style={{
                  fontSize: "10px",
                  backgroundColor: "#9c48eb ",
                  color: "white",
                }}
                onClick={(e) => {
                  viewCertv2(e, row, row.hp_TYPE);
                }}
              >
                Download Documents
              </Button>
              <Button
                variant={"outline-primary"}
                className={`text-capitalize text-small mx-1`}
                size="sm"
                style={{
                  fontSize: "10px",
                  backgroundColor: "#9c48eb ",
                  color: "white",
                }}
                onClick={(e) => {
                  uploadDoc(row);
                }}
              >
                Upload Documents
              </Button>
            </>
          ) : row.ssh_ID && row.file_URL ? (
            <Button
              variant={"outline-primary"}
              className={`text-capitalize text-small mx-1`}
              size="sm"
              style={{
                fontSize: "10px",
                backgroundColor: "#1a6deb",
                color: "white",
                minWidth: "103px",
              }}
              onClick={(e) => {
                // window.open(row?.file_URL, "__blank");
                viewCert(e, row);
              }}
            >
              View Agreement
            </Button>
          ) : (
            <Button
              variant={"outline-primary"}
              className={`text-capitalize text-small mx-1 ${
                row.account_STATUS === "D" ? "disabled" : ""
              }`}
              size="sm"
              style={{
                fontSize: "10px",
                backgroundColor: "#2dce89",
                color: "white",
                minWidth: "103px",
              }}
              onClick={(e) => {
                viewCert(e, row);
              }}
            >
              New Agreement
            </Button>
          )}
          {row.approval_STATUS === "A" ? (
            <>
              <Button
                variant={"outline-primary"}
                className={`text-capitalize text-small mx-1 ${
                  !row.file_URL ? "" : ""
                }`}
                size="sm"
                style={{
                  fontSize: "10px",
                  backgroundColor: "#c2970c",
                  color: "white",
                }}
                onClick={() => {
                  getOrinalSaleReceipt(row);
                }}
              >
                View Statement
              </Button>

              <Button
                variant={"outline-primary"}
                className={`text-capitalize text-small mx-1 ${
                  !row.file_URL ? "" : ""
                }`}
                size="sm"
                style={{
                  fontSize: "10px",
                  backgroundColor:
                    row.approvalStatus === "A" ? "#d3e3fd" : "#a8327f",
                  color: "white",
                }}
                onClick={(e) => {
                  clearHpVals();
                  fetchHpBalance(cmpId, row, e);
                  // getSuspenseBalance(
                  //   row.cust_CODE,
                  //   row.branch_CODE,
                  //   row.hp_NUMBER
                  // );
                  //getMpesaThatIsUnutilized(searchParam);
                  // getBranchTempBal(row.cmp_ID, row.branch_CODE);
                }}
              >
                Make Installment
              </Button>
              <Button
                variant={"outline-primary"}
                className={`text-capitalize text-small mx-1 ${
                  !row.file_URL ? "" : ""
                }`}
                size="sm"
                style={{
                  fontSize: "10px",
                  backgroundColor: "#1a6deb",
                  color: "white",
                }}
                onClick={(e) => {
                  getHpSafariReportData(e, row);
                  runHpSafariReport(e, row);
                }}
              >
                View Hp Safari
              </Button>
            </>
          ) : row.approval_STATUS === "P" ? (
            <>
              <Button
                variant={"outline-primary"}
                className={`text-capitalize text-small mx-1 ${
                  !row.file_URL ? "disabled" : ""
                }`}
                size="sm"
                style={{
                  fontSize: "10px",
                  backgroundColor: "#4287f5",
                  color: "white",
                }}
                onClick={(e) => {
                  ApprovePendingSale(row);
                }}
              >
                Post Sale Approval
              </Button>
            </>
          ) : (
            <Button
              variant={"outline-primary"}
              className={`text-capitalize text-small mx-1 ${
                !row.file_URL ? "disabled" : ""
              }`}
              size="sm"
              style={{
                fontSize: "10px",
                backgroundColor:
                  row.approvalStatus === "A" ? "#d3e3fd" : "#2dce89",
                color: "white",
              }}
              onClick={(e) => {
                clearHpVals();
                launchApprovalModal(row, e);
              }}
            >
              {row.approvalStatus === "A" ? "Approved" : "Approve"}
            </Button>
          )}
          {row.approval_STATUS !== "A" ? (
            <Button
              variant={"outline-primary"}
              className={`text-capitalize text-small mx-1 ${
                row.account_STATUS === "D" ? "disabled" : ""
              }`}
              size="sm"
              style={{
                fontSize: "10px",
                backgroundColor: "#f00c0c ",
                color: "white",
              }}
              onClick={(e) => {
                sweetAlertHandler(
                  e,
                  "Click ok to archive this HP process",
                  "DC",
                  row
                );
              }}
            >
              {row.account_STATUS === "D" ? "HP Declined" : "Remove HP"}
            </Button>
          ) : (
            <></>
          )}
        </div>
      ),
      // width: '10rem'
    },
  ];

  const finTransCol = [
    // {
    //   name: 'Customer',
    //   selector: (row) => row.custName,
    //   sortable: true,
    //   width: '10rem'
    // },
    // {
    //   name: 'Branch Code',
    //   selector: (row) => row.branch_CODE,
    //   sortable: true,
    //   width: '6rem'
    // },
    {
      name: "Tran Code",
      selector: (row) => row.tran_CODE,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Doc No#",
      selector: (row) => row.doc_NUMBER,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Doc Date",
      selector: (row) =>
        row.doc_DATE ? moment(row.doc_DATE).format("DD-MM-YYYY") : "",
      sortable: true,
      width: "6rem",
    },
    {
      name: "Account Code",
      selector: (row) => row.account_CODE,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Account Name",
      selector: (row) => row.account_NAME,
      sortable: true,
      width: "8rem",
    },
    {
      name: "DRCR",
      selector: (row) => (row.drcr_FLAG === "D" ? "DEBIT" : "CREDIT"),
      sortable: true,
      width: "5rem",
    },
    {
      name: "Dr. Amount",
      selector: (row) =>
        row.drcr_FLAG === "D"
          ? row.lc_AMOUNT.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "6rem",
      style: { justifyContent: "right", paddingRight: "24px" },
    },
    {
      name: "Cr. Amount",
      selector: (row) =>
        row.drcr_FLAG === "C"
          ? row.lc_AMOUNT.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "6rem",
      style: { justifyContent: "right", paddingRight: "24px" },
    },
    {
      name: "Account Category",
      selector: (row) => row.account_CATEGORY,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Posted By",
      selector: (row) => row.posted_BY,
      sortable: true,
      width: "10rem",
    },
    {
      name: "Posted On",
      selector: (row) =>
        row.posted_DATE ? moment(row.posted_DATE).format("DD-MM-YYYY") : "",
      sortable: true,
      width: "6rem",
    },
  ];

  const hpReceiptsColumns = [
    {
      name: "Payee Name",
      selector: (row) => row.payee,
      sortable: true,
      width: "15rem",
    },
    {
      name: "Receipt Type",
      selector: (row) => row.receiptType,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Receipt Number",
      selector: (row) => row.receiptNumber,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Amount",
      selector: (row) =>
        row.totalReceiptAmount
          ? row.totalReceiptAmount.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "5rem",
    },
    {
      name: "Receipt Date",
      selector: (row) => moment(new Date(row.receiptDate)).format("DD/MM/YYYY"),
      sortable: true,
      width: "6rem",
    },
    {
      name: "Action",
      selector: (row) => (
        <div>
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
              printHpReceipt(row.rhdId, row.receiptType);
            }}
          >
            View Receipt
          </Button>
        </div>
      ),
      // width: '10rem'
    },
  ];

  const saleHpSchedule = [
    {
      name: "HPID#",
      selector: (row) => row.hp_ID,
      sortable: true,
    },
    {
      name: "Instal Month",
      selector: (row) => row.instal_NO,
      sortable: true,
    },
    {
      name: "Due Date",
      selector: (row) =>
        row.instal_DATE ? moment(row.instal_DATE).format("DD-MM-YYYY") : "",
      sortable: true,
    },
    {
      name: "Instalment",
      selector: (row) => row.instal_AMOUNT,
      sortable: true,
    },
  ];

  const searchCustomerCol = [
    {
      name: "National Id#",
      selector: (row) => row.id_NUMBER,
      sortable: true,
      width: "10rem",
    },
    {
      name: "Full Names",
      selector: (row) =>
        (row.first_NAME ? row.first_NAME : "") +
        " " +
        (row.middle_NAME ? row.middle_NAME : "") +
        " " +
        (row.last_NAME ? row.last_NAME : ""),
      sortable: true,
      width: "24rem",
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
              attachCustomer(row);
              setOpenC(false);
            }}
          >
            Select
          </Button>
        </div>
      ),
      sortable: true,
    },
  ];

  const searchGuarantorCol = [
    {
      name: "National Id#",
      selector: (row) => row.id_NUMBER,
      sortable: true,
      width: "10rem",
    },
    {
      name: "Full Names",
      selector: (row) =>
        (row.first_NAME ? row.first_NAME : "") +
        " " +
        (row.middle_NAME ? row.middle_NAME : "") +
        " " +
        (row.last_NAME ? row.last_NAME : ""),
      sortable: true,
      width: "24rem",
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
              attachGuarantor(row);
            }}
          >
            Select here
          </Button>
        </div>
      ),
      sortable: true,
    },
  ];

  const HpAttCol = [
    {
      name: "Doc No#",
      selector: (row) => row.docId,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Doc Name",
      selector: (row) => row.narration,
      sortable: true,
      width: "15rem",
    },
  ];

  const sweetAlertHandler = (e, T, func, row) => {
    Swal.fire({
      text: T,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "OK",
    }).then((result) => {
      if (result.isConfirmed) {
        if (func === "AP") {
          if (row.hp_DEPOSIT > 0) {
            postHpReceiptDetails(row);
            updateSaleApproval(row, "A");
          } else updateSaleApproval(row, "A");
        } else if (func === "DC") {
          removeSaleAccount(row, "D");
        } else return;
      }
    });
  };

  const getOrinalSaleReceipt = (row) => {
    userService
      .getStockDescription(row.ssh_ID, cmpId)
      .then((re) => {
        let description = re.data;
        var rctdata = {
          cmpId: cmpId,
          branchName: row.branch_NAME,
          clientName: row.cust_NAMES,
          hpNumber: row.hp_NUMBER,
          sshId: row.ssh_ID,
          custCode: row.cust_CODE,
          hpId: row.hp_ID,
          agreementDate: row.sale_DATE,
          stockDescription: description,
        };

        getOurHpDetails(row.hp_ID);
        setStatementData(rctdata);
        setStatementDataModal(true);
      })
      .catch((e) => {});
  };

  const printHpReceipt = (id, rctType) => {
    var rctdata = {
      cmpId: cmpId,
      rhdId: id,
      type:
        rctType === "100100"
          ? "C"
          : rctType === "100200"
          ? "HD"
          : rctType === "100300"
          ? "HI"
          : "OTHER",
    };

    setReceiptData(rctdata);
    setPrintReceiptModal(true);
  };

  const launchApprovalModal = (row, e) => {
    e.preventDefault();
    if (
      row.created_BY?.replaceAll(" ", "") ===
        user?.username.replaceAll(" ", "") &&
      row.approval_STATUS !== "A"
    ) {
      customAlert("You can not Approve the record you created", "warning");
    } else {
      setHpData(row);
      fetchGetHPSchedule("", row);
      getSuspenseBalance(row.cust_CODE, row.branch_CODE, row.hp_NUMBER);
      getBranchTempBal(row.cmp_ID, row.branch_CODE);
      getCustomerTemporaryBalance(row.cust_CODE, row.cmp_ID, row.branch_CODE);
      setApproveHpSaleModal(true);
      setHpData((prevState) => ({ ...prevState, oldReceiptShop: row.branch_CODE }));
    }
  };

  const fetchSalesNew = async (id, id2, id3) => {
    setLoading(true);
    var data = { id: id, firstDate: id2, secondDate: id3 };
    await UserService.getHPSalesHeaderNew(data)
      .then((response) => {
        setFilSalesData1(response.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const fillHpSalesNew = async (search) => {
    setLoading(true);
    var data = {
      id: cmpId,
      searchParam: search.toString().toUpperCase(),
      offset: 1,
      pageSize: perPage,
    };
    if (!search) {
      fetchSalesNew(cmpId);
    }
    await UserService.getHPSalesHeaderSearchNew(data)
      .then((response) => {
        setFilSalesData1(response.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const fetchSales = async (id) => {
    setLoading(true);
    var data = { id: id, firstDate: hpStartDate, secondDate: hpEndDate };
    await UserService.getHPSalesHeader(data)
      .then((response) => {
        setFilSalesData2(response.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const fillHpSales = async (search) => {
    setLoading(true);
    var data = {
      id: cmpId,
      searchParam: search.toString().toUpperCase(),
    };
    if (!search) {
      fetchSales(cmpId);
    }
    await UserService.getHPSalesHeaderSearch(data)
      .then((response) => {
        setFilSalesData2(response.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const fetchSaleClosed = async (id) => {
    setLoading(true);
    var data = { id: id, firstDate: hpStartDate, secondDate: hpEndDate };
    await UserService.getHPSalesHeaderClosed(data)
      .then((response) => {
        setFilSalesData3(response.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const fillHpSaleClosed = async (search) => {
    setLoading(true);
    var data = {
      id: cmpId,
      searchParam: search.toString().toUpperCase(),
      offset: 1,
      pageSize: perPage,
    };
    if (!search) {
      fetchSaleClosed(cmpId);
    }
    await UserService.getHPSalesHeaderSearchClosed(data)
      .then((response) => {
        setFilSalesData3(response.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const fetchSaleFinTrans = async ({ selectedRows }) => {
    setFinTrans([]);
    if (selectedRows.length) {
      var data = { sshId: selectedRows[0]?.ssh_ID, cmpId: cmpId };
      await UserService.getSaleFinTrans(data)
        .then((response) => {
          setFinTrans(response.data);
        })
        .catch((e) => {
          console.log(e);
        });
    } else return;
  };

  const fetchHpReceits = async ({ selectedRows }) => {
    sethpReceipts([]);
    if (selectedRows.length) {
      await UserService.getHpReceipts(cmpId, selectedRows[0]?.ssh_ID)
        .then((response) => {
          sethpReceipts(response.data);
        })
        .catch((e) => {
          console.log(e);
        });
    } else return;
  };

  const generateSaleFinTrans = async (row) => {
    var data = {
      sshId: row.ssh_ID,
      cmpId: cmpId,
      saleDate: moment(row.sale_DATE).format("YYYY-MM-DD"),
      username: user?.username,
    };
    await UserService.genSaleFinTrans(data)
      .then((res) => {
        postGLSaleFin(row);
      })
      .catch((e) => {
        console.log(e);
        customAlert(
          "Hp approved but financial statement could not be generated",
          "error"
        );
      });
  };
  const postGLSaleFin = async (row) => {
    var data = {
      sshId: row.ssh_ID,
      username: user?.username,
      hpNumber: row.hp_NUMBER,
    };
    await UserService.postSaleFinGL(data)
      .then((res) => {
        fetchSalesNew(cmpId);
        customAlert(
          "HP approved and financial transactions generated successsfully",
          "success"
        );
      })
      .catch((e) => {
        console.log(e);
        customAlert("Hp approved but GL could not be generated", "error");
      });
  };

  const fetchSalesDetailsBySshId = async ({ selectedRows }) => {
    if (selectedRows.length) {
      await UserService.getSalesDetailsBySshId(selectedRows[0]?.ssh_ID)
        .then((response) => {})
        .catch((e) => {
          console.log(e);
        });
    } else return;
  };

  const customAlert = (v, w) => {
    Swal.fire({
      text: v,
      icon: w,
    });
  };

  const defaultSelectedRows = useCallback((row, index) => {
    return row[0] === index;
  }, []);

  useEffect(() => {
    fetchSalesNew(cmpId, hpStartDate, hpEndDate);
    loadIframe(currHpDetails?.file_URL);
  }, [cmpId, currHpDetails?.file_URL, hpEndDate, hpStartDate]);

  const loadIframe = async (ulr) => {
    return setIframeurl(
      `https://docs.google.com/gview?url=${ulr}&embedded=true`
    );
  };

  useEffect(() => {
    fetchCustomers(cmpId, currentPage, perPage);
    fetchUserBranches(cmpId, user?.id);
    fetchHpAllAttachments();
    fetchHpAccGuarantorsByCustCode(cmpId);
  }, [cmpId, currentPage, perPage, user?.id]);

  const fetchCustomerDetails = (id1, id2) => {
    var data = { cmpId: id1, custCode: id2 };
    UserService.getCustomerById(data)
      .then((response) => {
        setCurrCustomer(response.data[0]);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchHpAccGuarantorsByHpId = (id, id1) => {
    var data = { cmpId: id, hpId: id1 };
    UserService.getHpAccGuarantors(data)
      .then((res) => {
        fetchGuarantorFromCustomers(res.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchGuarantorFromCustomers = (resData) => {
    resData.map(async (g) => {
      var data = { cmpId: cmpId, custCode: g.custCode };
      await UserService.getCustomerById(data)
        .then((response) => {
          Array.prototype.push.apply(currGuarantors, response.data);
          setCurrGuarantors(currGuarantors);
          fetchHpAllAttachments();
        })
        .catch((e) => {
          console.log(e);
        });
    });
  };

  const fetchHpsByCustCode = async (id1, id2) => {
    var data = { cmpId: id1, custCode: id2 };
    await UserService.getHpAccByCustCode(data)
      .then((response) => {})
      .catch((e) => {
        console.log(e);
      });
  };
  const fetchHps = async (id) => {
    await UserService.getHpAccByCmpId(id)
      .then((response) => {})
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchUserBranches = (id, id2) => {
    UserService.getUserBranches(id, id2)
      .then((response) => {
        setBranch(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const handleInputChange = (event) => {
    event.preventDefault();
    const { name, value } = event.target;
    setCustomer({ ...customer, [name]: value });
  };

  const fetchCustomers = async (id, id1, id2) => {
    var data = { id: id, offset: id1, pageSize: id2 };
    await UserService.getCustomerByCmpId(data)
      .then((response) => {
        setCustomerData(response.data);
        setTotalRows(response.data[0]?.total);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fillCustomers = async (id) => {
    var data = {
      id: cmpId,
      nationalId: id.toUpperCase(),
      offset: 1,
      pageSize: 10,
    };
    if (!id) {
      fetchCustomers(cmpId, 1, 10);
    }
    await UserService.getCustomerByCmpIdAndId(data)
      .then((response) => {
        setCustomerData(response.data);
        setTotalRows(response.data[0]?.total);
      })
      .catch((e) => {
        console.log(e);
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

  const postHpReceiptDetails = (row) => {
    // let date = new Date(row.sale_DATE);
    let date1 = new Date(oldReceiptDate);
    let appStatus = "A";

    if (isTempUsed === "Y" && Number(custTempBal) > Number(tempBal)) {
      appStatus = "P";
    }
    let desc =
      row.approval_STATUS === "A" ? "CASH HP INSTALLMENT" : "CASH HP DEPOSIT";
    if (appStatus === "A") {
      var hpData = {
        cmpId: cmpId,
        accountYear: date1.getFullYear(),
        saleType: "HP_SALE",
        docDate: moment(date1).format("DD-MMM-YYYY"),
        modeOfReceipt: paymentMethod === "" ? "OTHERS" : paymentMethod,
        custcode: row.cust_CODE,
        custName: row.cust_NAMES,
        branchCode: row.oldReceiptShop ? row.oldReceiptShop : row.branch_CODE,
        currencyCode: "KES",
        amount: totalValue, //row.hp_DEPOSIT,
        remarks:
          desc +
          " FOR HP Number " +
          row.hp_NUMBER +
          " - " +
          row.stock_NAME +
          "- SERIAL NUMBER: " +
          row.stock_CODE,
        saleId: row.ssh_ID,
        custRef: "",
        payeeName: row.cust_NAMES,
        createdBy: user?.username,
        policyRiskReference: row.hp_NUMBER,
        vatAmount: 0,
        totalCashAmount: Number(cashValue) + isTempUsed==="Y" ? Number(custTempBal):0,
        mpesaAmount: mpesaValue,
        suspenseAmount: suspValue,
        balance: 0,
        oldReceiptNo: oldReceiptVal,
        receiptType: row.approval_STATUS === "A" ? "INSTALLMENT" : "DEPOSIT",
        dicountAmont: hpDiscountAmount,
        payableAmount: totalValue - hpDiscountAmount - Number(suspValue),
        hpNumber: row.hp_NUMBER,
      };
      oldReceiptVal
        ? UserService.autoGenerateReceipt(hpData)
            .then((re) => {
              let cashBal =
                Number(cashValue === "" ? 0 : cashValue) +
                isTempUsed==="Y" ? Number(custTempBal):0;
              if (cashBal > 0) {
                var cashData = {
                  description: "CASH AMOUNT",
                  amount: cashBal,
                  rhdId: re.data,
                  createdBy: user?.username,
                  sshId: row.ssh_ID,
                };
                UserService.postReceiptSaleInfo(cashData)
                  .then((csdata) => {
                    fetchSales(cmpId);
                    fetchSalesNew(cmpId, hpStartDate, hpEndDate);
                    setReceiptRhdId(0);
                    setReceiptData([]);
                    setHpData({});
                    setApproveHpSaleModal(false);
                  })
                  .catch((e) => {});
              }

              if (mpesaValue > 0) {
                var mpesaData = {
                  description: "M-PESA AMOUNT",
                  amount: mpesaValue,
                  rhdId: re.data,
                  createdBy: user?.username,
                  sshId: row.ssh_ID,
                };
                UserService.postReceiptSaleInfo(mpesaData)
                  .then((mpdata) => {
                    let utilizedMpesa = totalUnUtilized.filter(
                      (item) =>
                        !unutilizedMpesa.some(
                          (item1) => item.oprId === item1.oprId
                        )
                    );

                    if (utilizedMpesa.length > 0) {
                      utilizedMpesa.map(async (item, index) => {
                        userService
                          .updateOnlinePreReceipts(
                            item.oprId,
                            row.ssh_ID,
                            user?.username
                          )
                          .then((resp1) => {})
                          .catch((e) => {});
                        setUnUtilizedMpesa([]);
                        setTotalUnUtilized([]);
                        fetchSales(cmpId);
                        fetchSalesNew(cmpId, hpStartDate, hpEndDate);
                        setReceiptRhdId(0);
                        setReceiptData([]);
                        setHpData({});
                        setApproveHpSaleModal(false);
                      });
                    }
                  })
                  .catch((e) => {});
              }

              if (suspValue > 0) {
                var suspenseData = {
                  description: "SUSPENSE AMOUNT",
                  amount: suspValue,
                  rhdId: re.data,
                  createdBy: user?.username,
                  sshId: row.ssh_ID,
                };
                UserService.postReceiptSaleInfo(suspenseData)
                  .then((suspdata) => {
                    fetchSales(cmpId);
                    fetchSalesNew(cmpId, hpStartDate, hpEndDate);
                    setReceiptRhdId(0);
                    setReceiptData([]);
                    setHpData({});
                    setApproveHpSaleModal(false);
                  })
                  .catch((e) => {});
              }

              if (hpDiscountAmount > 0) {
                var discData = {
                  description: "DICOUNT AMOUNT",
                  amount: hpDiscountAmount,
                  rhdId: re.data,
                  createdBy: user?.username,
                  sshId: row.ssh_ID,
                };
                UserService.postReceiptSaleInfo(discData)
                  .then((csdata) => {
                    fetchSales(cmpId);
                    fetchSalesNew(cmpId, hpStartDate, hpEndDate);
                    setReceiptRhdId(0);
                    setReceiptData([]);
                    setHpData({});
                    setApproveHpSaleModal(false);
                  })
                  .catch((e) => {});
              }

              if (isTempUsed === "Y") {
                var initialTempOut = {
                  cmpId: row.cmp_ID,
                  branchCode: row.branch_CODE,
                  custCode: row.cust_CODE,
                  custName: row.cust_NAMES,
                  inOut: "O",
                  type: "TEMP",
                  description:
                    "Temporary deposit used to complete HP sale ID " +
                    row.ssh_ID,
                  amount: custTempBal,
                  amountInWords: "",
                  tempReceiptNumber: "",
                  hpNumber: "",
                  stockCode: row.stock_CODE,
                  stockDescription: row.stock_NAME,
                  payeeName: row.cust_NAMES,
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
                  statusComments:
                    "Temporary deposit used to complete HP Sale ID" +
                    row.ssh_ID,
                  branchName: "",
                  saleSshId: row.ssh_ID,
                  receiptRhdId: re.data,
                  expId: "",
                  tempId: "",
                };

                userService
                  .postPettyCashTrSusp(initialTempOut)
                  .then((re) => {
                    setTempBal("");
                    setCustTempBal("");
                    setIsTempUsed("");
                  })
                  .catch((e) => {});
              }

              if (tobeutilizedMpesa.length > 0) {
                tobeutilizedMpesa.map(async (t) => {
                  var uti = {
                    pprOprId: t.oprId,
                    sshId: row.ssh_ID,
                    cmpId: cmpId,
                    customerCode: row.cust_CODE,
                    tranAmount: t.receivedAmount,
                    utilizedAmount: t.utilizeAmount,
                    balance: Number(t.receivedAmount) - Number(t.utilizeAmount),
                    dateTimeReceive: t.dateTimeReceived,
                    onlinePayRefNumber: t.onlinePayRefNumber.trim(),
                    createdBy: user?.username,
                  };
                  await userService
                    .postOnlineReceiptTrans(uti)
                    .then((res) => {})
                    .catch((e) => {
                      console.log(e);
                      customAlert(
                        "Could not post mpesa trans particulars",
                        "error"
                      );
                    });
                });
              }

              setReceiptRhdId(re.data);
              var rctdata = {
                cmpId: cmpId,
                rhdId: re.data,
                type: hpData?.approval_STATUS === "A" ? "HI" : "HD",
              };
              setReceiptData(rctdata);

              var data = {
                hpId: currRow.hp_ID,
                cmpId: cmpId,
                sshId: currRow.ssh_ID,
              };
              userService
                .hpBalance(data)
                .then((re) => {
                  if (re.data <= 0) {
                    //closeHpAcc(re.data, currRow);
                    setHpBalance(re.data);
                  } else {
                    customAlert("HP payment received successfully", "success");
                  }
                })
                .catch((e) => {
                  console.log(e);
                });
            })
            .catch((e) => {
              console.log(e);
            })
        : customAlert("please input old receipt number");
      resetvalues();
    } else if (appStatus === "P") {
      let cashBal =
        Number(cashValue === "" ? 0 : cashValue) +
       isTempUsed==="Y" ? Number(custTempBal):0;
      if (cashBal > 0) {
        var cashData = {
          description: "CASH AMOUNT",
          amount: cashBal,
          rhdId: "",
          createdBy: user?.username,
          sshId: row.ssh_ID,
        };
        UserService.postReceiptSaleInfo(cashData)
          .then((csdata) => {
            fetchSales(cmpId);
            fetchSalesNew(cmpId, hpStartDate, hpEndDate);
            setReceiptRhdId(0);
            setReceiptData([]);
            setHpData({});
            setApproveHpSaleModal(false);
          })
          .catch((e) => {});
      }

      if (mpesaValue > 0) {
        var mpesaData = {
          description: "M-PESA AMOUNT",
          amount: mpesaValue,
          rhdId: "",
          createdBy: user?.username,
          sshId: row.ssh_ID,
        };
        UserService.postReceiptSaleInfo(mpesaData)
          .then((mpdata) => {
            let utilizedMpesa = totalUnUtilized.filter(
              (item) =>
                !unutilizedMpesa.some((item1) => item.oprId === item1.oprId)
            );

            if (utilizedMpesa.length > 0) {
              utilizedMpesa.map(async (item, index) => {
                userService
                  .updateOnlinePreReceipts(
                    item.oprId,
                    row.ssh_ID,
                    user?.username
                  )
                  .then((resp1) => {})
                  .catch((e) => {});
                setUnUtilizedMpesa([]);
                setTotalUnUtilized([]);
                fetchSales(cmpId);
                fetchSalesNew(cmpId, hpStartDate, hpEndDate);
                setReceiptRhdId(0);
                setReceiptData([]);
                setHpData({});
                setApproveHpSaleModal(false);
              });
            }
          })
          .catch((e) => {});
      }

      if (suspValue > 0) {
        var suspenseData = {
          description: "SUSPENSE AMOUNT",
          amount: suspValue,
          rhdId: "",
          createdBy: user?.username,
          sshId: row.ssh_ID,
        };
        UserService.postReceiptSaleInfo(suspenseData)
          .then((suspdata) => {
            fetchSales(cmpId);
            fetchSalesNew(cmpId, hpStartDate, hpEndDate);
            setReceiptRhdId(0);
            setReceiptData([]);
            setHpData({});
            setApproveHpSaleModal(false);
          })
          .catch((e) => {});
      }

      if (hpDiscountAmount > 0) {
        var discData = {
          description: "DICOUNT AMOUNT",
          amount: hpDiscountAmount,
          rhdId: "",
          createdBy: user?.username,
          sshId: row.ssh_ID,
        };
        UserService.postReceiptSaleInfo(discData)
          .then((csdata) => {
            fetchSales(cmpId);
            fetchSalesNew(cmpId, hpStartDate, hpEndDate);
            setReceiptRhdId(0);
            setReceiptData([]);
            setHpData({});
            setApproveHpSaleModal(false);
          })
          .catch((e) => {});
      }

      if (isTempUsed === "Y") {
        var initialTempOut = {
          cmpId: row.cmp_ID,
          branchCode: row.branch_CODE,
          custCode: row.cust_CODE,
          custName: row.cust_NAMES,
          inOut: "O",
          type: "TEMP",
          description:
            "Temporary deposit used to complete HP sale ID " + row.ssh_ID,
          amount: custTempBal,
          amountInWords: "",
          tempReceiptNumber: "",
          hpNumber: "",
          stockCode: row.stock_CODE,
          stockDescription: row.stock_NAME,
          payeeName: row.cust_NAMES,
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
          statusBy: user?.username,
          statusDate: new Date(),
          statusComments:
            "Temporary deposit used to complete HP Sale ID" + row.ssh_ID,
          branchName: "",
          saleSshId: row.ssh_ID,
          receiptRhdId: "",
          expId: "",
          tempId: "",
        };

        userService
          .postPettyCashTrSusp(initialTempOut)
          .then((re) => {
            setTempBal("");
            setCustTempBal("");
            setIsTempUsed("");
          })
          .catch((e) => {});
      }
      if (tobeutilizedMpesa.length > 0) {
        tobeutilizedMpesa.map(async (t) => {
          var uti = {
            pprOprId: t.oprId,
            sshId: row.ssh_ID,
            cmpId: cmpId,
            customerCode: row.cust_CODE,
            tranAmount: t.receivedAmount,
            utilizedAmount: t.utilizeAmount,
            balance: Number(t.receivedAmount) - Number(t.utilizeAmount),
            dateTimeReceive: t.dateTimeReceived,
            onlinePayRefNumber: t.onlinePayRefNumber.trim(),
            createdBy: user?.username,
          };
          await userService
            .postOnlineReceiptTrans(uti)
            .then((res) => {})
            .catch((e) => {
              console.log(e);
              customAlert("Could not post mpesa trans particulars", "error");
            });
        });
      }
    } else return;
  };

  // const closeHpAcc = (bal, row) => {
  //   var data = { hpId: row.hp_ID, cmpId: cmpId, username: user?.username };
  //   userService
  //     .closeHPAccount(data)
  //     .then((res) => {
  //       if (bal === 0) {
  //         customAlert("HP fully settled and the Account Closed", "success");
  //       } else {
  //         postAccOverpayment(bal, row);
  //       }
  //     })
  //     .catch((e) => {
  //       console.log(e);
  //     });
  // };

  // const postAccOverpayment = (bal, row) => {
  //   var data = {
  //     hpId: row.hp_ID,
  //     cmpId: cmpId,
  //     hpNumber: row.hp_NUMBER,
  //     branchCode: row.branch_CODE,
  //     branchName: row.branch_NAME,
  //     custCode: row.cust_CODE,
  //     custNames: row.cust_NAMES,
  //     custNationalId: row.cust_NATIONAL_ID,
  //     amount: bal * -1,
  //     inout: "I",
  //     createdBy: user?.username,
  //   };
  //   userService
  //     .postHpAccountOverpayment(data)
  //     .then((res) => {
  //       let msg2 = `HP fully paid and the overpayment of Kshs. ${
  //         bal * -1
  //       } has been moved and recorded for later allocation`;
  //       customAlert(msg2, "success");
  //     })
  //     .catch((e) => {
  //       console.log(e);
  //       customAlert(e, "warning");
  //     });
  // };

  const genHPNo = (e) => {
    e.preventDefault();
    var data = {
      cmpId: cmpId,
      transType: "HPNO",
      branchCode: !branchName
        ? branch[0]?.branch_CODE.trim()
        : branchCode.trim(),
      transDate: moment(new Date()).format("YYYY-MM-DD"),
    };
    UserService.getPolNo(data)
      .then((res) => {
        createHPAccount(e, res.data);
      })
      .catch((e) => {
        console.log(e);
        customAlert("Could not generate HP Number", "error");
      });
  };

  const createHPAccount = (e, hpNo) => {
    e.preventDefault();
    if (!branchName) {
      createHP(
        branch[0]?.branch_CODE.trim(),
        branch[0]?.branch_NAME.trim(),
        hpNo
      );
    } else {
      createHP(branchCode.trim(), branchName.trim(), hpNo);
    }
  };

  const createHP = (brnCode, brn, hpNo) => {
    setLoading(true);
    if (customer.cust_CODE === undefined) {
      customAlert("Client not selected, please select customer", "warning");
      setLoading(false);
    } else if (guarantor.length === 0) {
      customAlert(
        "No guarantor, please attach atleast one guarantor",
        "warning"
      );
      setLoading(false);
      // } else if (
      //   activeHPs.filter((h) => h.custCode === customer.cust_CODE).length >= 2
      // ) {
      //   customAlert("Client already has two active accounts", "warning");
      //   setLoading(false);
      // } else if (
      //   activeHPs.filter((h) =>
      //     guarantor.some((item1) => h.custCode === item1.cust_CODE)
      //   ).length >= 2
      // ) {
      //   customAlert("Guarantor already has two active accounts", "warning");
      //   setLoading(false);
    } else {
      var data = {
        hpNumber: hpNo,
        cmpId: cmpId,
        branchCode: brnCode,
        branchName: brn,
        custCode: customer.cust_CODE,
        custNames:
          (customer.first_NAME ? customer.first_NAME : "") +
          " " +
          (customer.middle_NAME ? customer.middle_NAME : "") +
          " " +
          (customer.last_NAME ? customer.last_NAME : ""),
        createdBy: user?.username,
        custNationalId: customer.id_NUMBER,
        activeYn: "Y",
        oldAgreementNumber: oldAgreementNo,
      };
      // if (
      //   activeHPs.filter((h) => h.custCode === customer.cust_CODE).length < 2
      // ) {
      UserService.postHpAccount(data)
        .then((res) => {
          createHPGuarantors(res.data);
        })
        .catch((e) => {
          setLoading(false);
          console.log(e);
          customAlert("HP Account could not be posted", "error");
        });
      // } else return;
    }
  };

  const createHPGuarantors = (id) => {
    let brnCode = customer?.branchCode
      ? customer?.branchCode
      : branch[0]?.branch_CODE;
    let brn = branchName ? branchName : branch[0]?.branch_NAME;
    guarantor.map(async (g, index, row) => {
      var data = {
        hpId: id.hpId,
        hpNumber: id.hpNumber,
        cmpId: cmpId,
        branchCode: brnCode,
        branchName: brn,
        custCode: g.cust_CODE,
        createdBy: user?.username,
      };
      await UserService.postHpAccountGuarantor(data)
        .then((res) => {
          if (index + 1 === row.length) {
            setOpen(false);
            setCurrGuarantors([]);
            setGuarantor([]);
            setCustomer([]);
            fetchSalesNew(cmpId, hpStartDate, hpEndDate);
            setBranchName("");
            setBranchCode("");
            setLoading(false);
            customAlert("HP Account created successfully", "success");
          }
        })
        .catch((e) => {
          setLoading(false);
          console.log(e);
          customAlert("HP Account guarantors could not be posted", "error");
        });
    });
  };

  const genHpAccountHist = () => {
    var data = {
      custCode: currHpDetails.cust_CODE,
      hpId: currHpDetails.hp_ID,
      cmpId: cmpId,
    };
    UserService.getHpAccountHist(data)
      .then((res) => {
        genHpAccountGuarantorHist(currHpDetails.hp_ID);
      })
      .catch((e) => {
        console.log(e);
        customAlert("HP Account Hist could not be posted", "error");
      });
  };

  const genHpAccountGuarantorHist = (id) => {
    currGuarantors.map(async (g, index, row) => {
      var data = { custCode: g.custCode, hpId: id, cmpId: cmpId };
      UserService.getHpAccountGuarantorHist(data)
        .then((res) => {
          if (index + 1 === row.length) {
            fetchSalesNew(cmpId, hpStartDate, hpEndDate);
            setOpen(false);
            customAlert("HP Agreement Generated Successfully", "success");
          }
        })
        .catch((e) => {
          console.log(e);
          customAlert("HP Account Guarantor Hist could not be posted", "error");
        });
    });
  };

  const attachCustomer = (row) => {
    setCustomer(row);
    fetchCustActiveHP(row);
  };

  const attachGuarantor = (row) => {
    if (row.cust_CODE === customer.cust_CODE) {
      customAlert("Self guarantor not allowed", "warning");
    } else if (
      guarantor.filter((g) => g.cust_CODE === row.cust_CODE).length > 0
    ) {
      customAlert("Guarantor already selected", "warning");
    } else Array.prototype.push.apply(guarantor, [row]);
    setGuarantor(guarantor);
    setIsOpen(false);
  };

  const viewCertv2 = async (e, row, name) => {
    e.preventDefault();
    if (row.hp_ID) {
      await UserService.getHPSchedule(row.hp_ID)
        .then(async (res) => {
          var data = {
            reportFormat: "pdf",
            repName:
              name === "CHECKOFF" ? "Identity_Cert_withcs" : "Identity_Cert",
            cmpId: cmpId,
            custCode: row.cust_CODE,
            hpId: row.hp_ID,
            hpNumber: row.hp_NUMBER,
            currDate: moment(new Date(row.sale_DATE)).format(
              "dddd, MMMM Do YYYY, h:mm:ss a"
            ),
            dueDate: res.data
              ? moment(res.data[0]?.instal_DATE).format("DD-MMM-YYYY")
              : "",
            username: user?.longName,
          };
          await UserService.getCertReport(data)
            .then(async (response) => {
              if (response.data) {
                e.preventDefault();
                data.reportFormat === "xlsx"
                  ? await axios
                      .get(API_URLU + `downloadpdf/${data.repName}.xlsx`, {
                        responseType: "arraybuffer",
                      })
                      .then((response) => {
                        var blob = new Blob([response.data], {
                          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                        });
                        filesaver.saveAs(blob, `${data.repName}.xlsx`);
                        customAlert(
                          "Your report has been generated successfully",
                          "success"
                        );
                      })
                  : window.open(
                      API_URLU + `downloadpdf/${data.repName}.pdf`,
                      "__blank"
                    );
              } else return;
            })
            .catch((e) => {
              customAlert("Failed to download the required report", "error");
            });
        })
        .catch((e) => {
          customAlert(
            "Failed to retrieve HP schedule for the required report",
            "error"
          );
        });
    } else return;
  };

  const viewCert = async (e, row) => {
    e.preventDefault();
    console.warn(row);
    loadIframe(row?.file_URL);
    setCurrHpDetails(row);
    fetchCustomerDetails(cmpId, row.cust_CODE);
    fetchHpAccGuarantorsByHpId(cmpId, row.hp_ID);
    setOpenx(true);
  };

  const uploadDoc = (row) => {
    setCurrHpDetails(row);
    setOpenD(true);
  };

  const fetchHpCustDetails = async (id1, id2) => {
    var data = { custCode: id1, hpNumber: id2 };
    await UserService.getHpAccByHpNo(data)
      .then((response) => {
        setCurrCustomer(response.data[0]);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchHpGuarantorHistDetails = async (hpNo) => {
    var data = { hpNumber: hpNo };
    await UserService.getHpGuarantorsHistByHpNo(data)
      .then((response) => {
        setGuarantor(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchHpAllAttachments = async () => {
    await UserService.getHpAllAttachments()
      .then((response) => {
        setAllAttchments(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchGetHPSchedule = async ({ selectedRows }, row) => {
    getUploadedAttachment(
      selectedRows?.length ? selectedRows[0]?.hp_ID : row.hp_ID
    );
    await UserService.getHPSchedule(
      selectedRows?.length ? selectedRows[0]?.hp_ID : row.hp_ID
    )
      .then((response) => {
        setHpSchedule(response.data);
        let arr = response.data;
        let fDate = arr[0];
        // let lDate = arr[0];
        for (let i = 0; i < arr.length; i++) {
          if (fDate < arr[i]) {
            fDate = arr[i];
          } else {
            // lDate = arr[i];
          }
        }

        // const diffTime = Math.abs(new Date(lDate.instal_DATE) - new Date(fDate.instal_DATE));
        // const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        const covered = Math.abs(new Date() - new Date(fDate.instal_DATE));
        const daysSinceInception = Math.floor(covered / (1000 * 60 * 60 * 24));
        const agrDate = Math.abs(new Date() - new Date(row.sale_DATE));
        const hpPeriod = Math.floor(agrDate / (1000 * 60 * 60 * 24));
        let result =
          new Date(fDate.instal_DATE) > new Date()
            ? daysSinceInception * -1
            : daysSinceInception;
        setDaysCovered(hpPeriod);
        fetchHpDiscounts(hpPeriod);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const uploadAttachment = (e, s) => {
    UserService.uploadFile(e.target.files[0])
      .then((response) => {
        s(response.data);
        // s(response.data.fileDownloadUri);
      })
      .catch((e) => {
        console.log(e);
        customAlert("could not upload the document", "warning");
      });
  };

  const PostUploadedAttachment = (e, oldurl) => {
    e.preventDefault();
    var data = {
      hpId: currHpDetails?.hp_ID,
      fileName: cnUrl.fileName,
      fileUrl: cnUrl.fileDownloadUri,
      description: oldurl,
      uploadedBy: user?.username,
      dateUploaded: moment(new Date()).format("YYYY-MM-DD"),
    };
    if (cnUrl.fileDownloadUri) {
      UserService.postHpDocs(data)
        .then((response) => {
          fetchSalesNew(cmpId, hpStartDate, hpEndDate);
          setOpenD(false);
          customAlert("Document uploaded successfully", "success");
        })
        .catch((e) => {
          console.log(e);
          setOpenD(false);
          customAlert("could not upload the document", "warning");
        });
    }
    customAlert("document url not found, try again", "warning");
    return;
  };

  const getUploadedAttachment = (id) => {
    setPending(true);
    if (id) {
      UserService.getHpDocs(id)
        .then((res) => {
          console.log(res.data);
          setPending(false);
        })
        .catch((e) => {
          console.log(e);
          setPending(false);
          customAlert("could not fetch the document", "warning");
        });
    }
    return;
  };

  const updateUploadedAttachment = (e, id) => {
    e.preventDefault();
    UserService.getHpDocs(id)
      .then((res) => {
        console.log(res.data);
        updateAttachment(e, res.data[0]);
        setPending(false);
      })
      .catch((e) => {
        console.log(e);
        setPending(false);
        customAlert("could not fetch the document", "warning");
      });
  };

  const updateAttachment = (e, oldurl) => {
    e.preventDefault();
    var data = {
      docId: oldurl.docId,
      hpId: oldurl.hpId,
      fileName: cnUrl.fileName,
      fileUrl: cnUrl.fileDownloadUri,
      description: oldurl.fileUrl,
      uploadedBy: oldurl.uploadedBy,
      dateUploaded: oldurl.dateUploaded,
      modifiedBy: user?.username,
      modifiedDate: moment(new Date()).format("YYYY-MM-DD"),
    };
    if (cnUrl.fileDownloadUri) {
      cnUrl.fileDownloadUri && UserService.updateHpDocs(data)
        .then((re) => {
          console.log(re.data)
          fetchSalesNew(cmpId, hpStartDate, hpEndDate);
          setOpenD(false);
          customAlert("Document updated successfully", "success");
        })
        .catch((e) => {
          console.log(e);
          setOpenD(false);
          customAlert("could not update the document", "warning");
        });
    }
    customAlert("document url not found, try again", "warning");
    return;
  };

  const updateSaleApproval = (row, s) => {
    if (isTempUsed === "Y" && Number(custTempBal) > Number(tempBal)) {
      s = "P";
    }
    var data = {
      cmpId: row.cmp_ID,
      sshId: row.ssh_ID,
      hpId: row.hp_ID,
      hpNumber: row.hp_NUMBER,
      username: user?.username,
      status: s,
    };
    UserService.approveAndGenHpFin(data)
      .then((res) => {
        generateSaleFinTrans(row);
      })
      .catch((e) => {
        console.log(e);
        customAlert("could not approve the transaction", "error");
      });
  };

  const removeSaleAccount = (row) => {
    var data = {
      cmpId: row.cmp_ID,
      hpId: row.hp_ID,
      hpNumber: row.hp_NUMBER,
      username: user?.username,
    };
    UserService.removeunapprovedHp(data)
      .then((res) => {
        fetchSalesNew(cmpId, hpStartDate, hpEndDate);
        customAlert(res.data, "success");
      })
      .catch((e) => {
        console.log(e);
        customAlert("could not Remove the transaction", "error");
      });
  };

  const updateSaleDecline = (row, s) => {
    var data = {
      cmpId: row.cmp_ID,
      sshId: row.ssh_ID === null ? 0 : row.ssh_ID,
      hpId: row.hp_ID,
      hpNumber: row.hp_NUMBER,
      username: user?.username,
      status: s,
    };
    UserService.approveAndGenHpFin(data)
      .then((res) => {
        customAlert("Process declined successfully", "success");
      })
      .catch((e) => {
        console.log(e);
        customAlert("could not Decline the transaction", "error");
      });
  };

  const changePaymentMethod = (val) => {
    setPaymentMethod(val);
    setHideCash("hidden");
    setHideMpesa("hidden");
    setCashValue("");
    setMpesaValue("");
    setTotalValue(suspValue);
    if (val === "CASH") {
      setHideCash("");
    } else if (val === "MPESA") {
      setHideMpesa("");
    } else if (val === "BOTH") {
      setHideCash("");
      setHideMpesa("");
    }
  };

  const handleValueChange = (val) => {
    // let totalPayable=sums.reduce((accumulator, current) => accumulator + current.total_CASH_SALE_PRICE * current.quantity, 0);
    if (val <= suspBal) {
      setSuspValue(val);
    }
  };

  const getSuspenseBalance = (code, bran, hpNo) => {
    setSuspBal("");
    setSuspValue("");
    setHideSuspense("hidden");
    if (
      code !== null &&
      code !== undefined &&
      code !== "" &&
      bran !== null &&
      bran !== undefined &&
      bran !== ""
    ) {
      let data = {
        custCode: code,
        cmpId: cmpId,
        branchCode: bran,
      };
      UserService.getSuspBal(data)
        .then((re) => {
          if (Number(re.data > 0)) {
            setHideSuspense("");
          }
          setSuspBal(re.data);
          setTotalValue(Number(cashValue) + Number(mpesaValue));
        })
        .catch((e) => {});
    }
  };

  useEffect(() => {
    let totalPayable = Number(hpData.hp_DEPOSIT);
    let bal = Number(totalValue) - totalPayable;
    let finalBal = hpBalance - totalValue;
    if (finalBal <= 0) {
      if (parseFloat(hpDiscounts?.discountPerc) >= 0) {
        let it = (parseFloat(hpDiscounts?.discountPerc) / 100) * hpBalance;
        setHpDiscountAmount(it);
      } else if (finalBal > 0) {
        setHpDiscountAmount(0);
      } else return;
    }
    if (bal > 0) {
      setBalance(bal);
    } else {
      setBalance(0);
    }
  }, [hpBalance, hpData.hp_DEPOSIT, hpDiscounts?.discountPerc, totalValue]);

  useEffect(() => {
    let tempVal = 0;
    if (isTempUsed === "Y") {
      tempVal = Number(custTempBal);
    }
    let totalAmount =
      Number(suspValue) + Number(mpesaValue) + Number(cashValue) + tempVal;
    setTotalValue(totalAmount);
  }, [suspValue, cashValue, mpesaValue, isTempUsed, custTempBal]);

  const postHpSale = (e) => {
    let payableAmount = Number(hpData.hp_DEPOSIT);
    let totamount = Number(totalValue);
    if (payableAmount > 0) {
      if (totalValue === "" || totalValue === 0) {
        failureHandler({
          title: "Wrong amount",
          text: "You must have a valid total amount",
        });
      } else if (totamount < payableAmount) {
        failureHandler({
          title: "Wrong amount",
          text: "Total amount payable must add up to the hp deposit amount",
        });
      } else if (receiptRhdId !== 0) {
        failureHandler({
          title: "Already Posted",
          text: "The hp sale has already been approved",
        });
      } else
        sweetAlertHandler(
          e,
          "Click ok to proceed with the approval",
          "AP",
          hpData
        );
    }
  };

  const makeInstallemnt = (e) => {
    e.preventDefault();

    if (totalValue === "" || totalValue === 0) {
      failureHandler({
        title: "Wrong amount",
        text: "You must have a valid total amount",
      });
    } else if (receiptRhdId !== 0) {
      failureHandler({
        title: "Already Submitted",
        text: "Installment amount already submitted",
      });
    } else {
      postHpReceiptDetails(hpData);
    }
  };

  const fetchCustActiveHP = async (row) => {
    //const data = { cmpId: cmpId, custCode: row.cust_CODE, custNationalId: row.id_NUMBER };
    await UserService.getHpAccByCmpId(cmpId)
      .then((response) => {
        setHps(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const removeG = (code) => {
    const updatedGuarantors = guarantor.filter((i) => i.cust_CODE !== code);
    setGuarantor(updatedGuarantors);
  };

  const fetchHpAccGuarantorsByCustCode = async (cmpId) => {
    await UserService.getHpAccGuarantorsByCustCode(cmpId)
      .then((response) => {
        setCustomerGuarantors(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchHpBalance = (id, row, e) => {
    e.preventDefault();
    setCurrRow(row);
    var data = { hpId: row.hp_ID, cmpId: id, sshId: row.ssh_ID };
    userService
      .hpBalance(data)
      .then((re) => {
        // if (re.data > 0) {
        setHpBalance(re.data);
        launchApprovalModal(row, e);

        // } else {
        //   customAlert("This HP has been fully paid", "warning");
        // }
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const onInputChangeHp = (e) => {
    const { value } = e.target;
    if (value <= 0) {
      setHpDiscountAmount(0);
    } else return;
  };

  const fetchHpDiscounts = (hpp) => {
    userService
      .getHpDiscounts()
      .then((response) => {
        parseFloat(hpp || 0) >= 0
          ? setHpDiscounts(
              response.data.filter(
                (d) =>
                  parseFloat(d.minDays) <= parseFloat(hpp) &&
                  parseFloat(d.maxDays) >= parseFloat(hpp)
              )[0]
            )
          : setHpDiscounts([]);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const getHpSafariReportData = (e, row) => {
    e.preventDefault();
    var data = {
      cmpId: cmpId,
      hpNumber: row.hp_NUMBER,
    };
    UserService.getHpSafariReport(data)
      .then((response) => {})
      .catch((e) => {
        customAlert(e, "warning");
      });
  };

  const runHpSafariReport = async (e, row) => {
    e.preventDefault();
    var data = {
      reportFormat: "pdf",
      repName: "HpSafariReport",
      cmpId: cmpId,
      hpNumber: row.hp_NUMBER,
    };
    await UserService.runHpSafariReport(data)
      .then(async (response) => {
        if (response.data) {
          e.preventDefault();
          data.reportFormat === "xlsx"
            ? await axios
                .get(API_URLU + `downloadpdf/${data.repName}.xlsx`, {
                  responseType: "arraybuffer",
                })
                .then((response) => {
                  var blob = new Blob([response.data], {
                    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                  });
                  filesaver.saveAs(blob, `${data.repName}.xlsx`);
                  customAlert(
                    "Your report has been generated successfully",
                    "success"
                  );
                })
            : window.open(
                API_URLU + `downloadpdf/${data.repName}.pdf`,
                "__blank"
              );
        } else return;
      })
      .catch((e) => {
        customAlert("Failed to download the required report", "error");
      });
  };

  const rectifyHpDate = (date) => {
    if (date > hpEndDate) {
      setHpEndDate(date);
    }
  };

  const getOurHpDetails = async (id) => {
    await userService
      .getHPDetails(id)
      .then((res) => {
        setHpDetails(res.data[0]);
      })
      .catch((e) => {
        console.log(e);
        //failureHandler({title:'Error', text:e});
      });
  };

  const showUnUtilizedModal = () => {
    setMpesaValue("");
    setUnUtilizedMpesa(totalUnUtilized);
    setUnutilizedModal(true);
  };

  const unutilizedMpesaColumns = [
    {
      name: "Ref#",
      selector: (row) => row.onlinePayRefNumber,
      sortable: true,
      width: "9rem",
    },
    {
      name: "Amount",
      selector: (row) => row.receivedAmount,
      sortable: true,
      width: "8rem",
    },

    {
      name: "Date Received",
      selector: (row) =>
        moment(row.dateTimeReceived).format("DD/MM/YYYY HH:mm:ss"),
      sortable: true,
      width: "8rem",
    },
  ];

  const unutilizedMpesaColumns2 = [
    {
      name: "Ref#",
      selector: (row) => row.onlinePayRefNumber,
      sortable: true,
      width: "7rem",
    },
    {
      name: "Amount Received",
      selector: (row) => row.receivedAmount,
      sortable: true,
      width: "8rem",
    },

    {
      name: "Utilize Amount",
      selector: (row, index) => (
        <div>
          <input
            type="number"
            className="form-control form-control-sm"
            style={{ border: "1px", borderColor: "#436396" }}
            name="utilizeAmount"
            Value={row.utilizeAmount}
            onChange={(e) => {
              handleDetailsInputChange(e, row, index);
            }}
            onBlur={sumUtilizeAmount}
            placeholder="Enter Amount"
          />
        </div>
      ),
      sortable: true,
      width: "8rem",
    },

    {
      name: "Date Received",
      selector: (row) =>
        row.dateTimeReceived
          ? moment(row.dateTimeReceived).format("DD/MM/YYYY HH:mm:ss")
          : "",
      sortable: true,
      width: "8rem",
    },
    {
      name: "Action",
      selector: (row, index) => (
        <Button
          variant={"outline-danger"}
          className="text-capitalize text-small mx-2"
          size="sm"
          style={{ fontSize: "10px" }}
          disabled={false}
          onClick={() => {
            removeDetail(index);
          }}
        >
          Delete
        </Button>
      ),
      width: "5rem",
    },
  ];

  const selectUnUtilized = ({ selectedRows }) => {
    var newArray = tobeutilizedMpesa.concat(selectedRows);
    setTobeUtilizedMpesa(newArray);

    setUnUtilizedMpesa(
      unutilizedMpesa.filter((item) => item.oprId !== selectedRows[0]?.oprId)
    );
    // setMpesaValue(
    //   Number(mpesaValue) + Number(row.selectedRows[0]?.receivedAmount)
    // );
  };

  // const getMpesaThatIsUnutilized = (code) => {
  //   setLoading2(true);
  //   //setHideMpesa("hidden");
  //   setMpesaValue("");
  //   userService
  //     .getUnutilizedMpesa(code)
  //     .then((res) => {
  //       if (res.data.length > 0) {
  //         setHideMpesa("");
  //       }
  //       setUnUtilizedMpesa(res.data);
  //       setTotalUnUtilized(res.data);
  //       setTotalValue(Number(cashValue));
  //       setLoading2(false);
  //     })
  //     .catch((e) => {
  //       setLoading2(false);
  //     });
  // };

  const getMpesaThatIsUnutilized = (searchParam) => {
    if (searchParam.trim().length >= 3) {
      setLoading2(true);
      userService
        .getUnutilizedMpesa(searchParam.trim())
        .then((res) => {
          if (res.data.length > 0) {
            setHideMpesa("");
          }
          setUnUtilizedMpesa(res.data);
          setTotalUnUtilized(res.data);
          setTotalValue(Number(cashValue));
          setLoading2(false);
        })
        .catch((e) => {
          setLoading2(false);
        });
    } else setUnUtilizedMpesa([]);
    setTotalUnUtilized([]);
  };

  const handleFreeze = (e) => {
    if (e.target.checked === true) {
      setIsTempUsed("Y");

      setTotalValue(Number(totalValue) + Number(custTempBal));
    } else {
      setIsTempUsed("");
      let val = Number(totalValue) - Number(custTempBal);
      if (val < 0) {
        val = 0;
      }
      setTotalValue(val);
    }
  };

  const getBranchTempBal = (cmp, code) => {
    userService
      .getPettyCashBal(cmp, code)
      .then((res) => {
        if (res.data.length > 0) {
          let temp = res.data.filter((item) => item.type === "TEMP");

          if (temp.length > 0) {
            setTempBal(temp[0]?.balance);
          }
        }
      })
      .catch((e) => {});
  };
  const getCustomerTemporaryBalance = (code, cmp, bran) => {
    setCustTempBal("");
    setHideTemp("hidden");
    userService
      .getCustTempBal(code, cmp, bran)
      .then((resp) => {
        let cstBal = Number(resp.data);
        if (
          cstBal !== null &&
          cstBal !== undefined &&
          cstBal !== "" &&
          cstBal > 0
        ) {
          setCustTempBal(cstBal);
          setHideTemp("");
        }
      })
      .catch((e) => {});
  };
  const clearHpVals = () => {
    setHpBalance(0);
    setReceiptRhdId(0);
    setUnUtilizedMpesa([]);
    setTotalUnUtilized([]);
    setSuspBal("");
    setSuspValue("");
    setCashValue("");
    setMpesaValue("");
    setCustTempBal("");
    setIsTempUsed("");
    setHideSuspense("hidden");
    setHideMpesa("hidden");
    setHideTemp("hidden");
    setReceiptData([]);
    setOldReceiptDate(new Date());
    setOldReceiptVal("");
  };
  const ApprovePendingSale = (row) => {
    setSuspValue("");
    setCashValue("");
    setMpesaValue("");
    setCustTempBal("");
    setDiscountAmount("");
    setTotalValue(0);
    setTempBal("");
    setStockParticulars([]);
    setSelectedSale(row);

    userService
      .getPendingSaleParticulars(row.ssh_ID)
      .then((data) => {
        setStockParticulars(data.data);
      })
      .catch((e) => {});

    userService
      .getPettyCashBal(row.cmp_ID, row.branch_CODE)
      .then((res) => {
        if (res.data.length > 0) {
          let temp = res.data.filter((item) => item.type === "TEMP");

          if (temp.length > 0) {
            setTempBal(temp[0]?.balance);
          }
        }
      })
      .catch((e) => {});

    userService
      .getPendingInfoSale(row.ssh_ID)
      .then((re) => {
        let cashA = re.data.filter(
          (item) => item.description === "CASH AMOUNT"
        );
        let mpesaA = re.data.filter(
          (item) => item.description === "M-PESA AMOUNT"
        );
        let suspenseA = re.data.filter(
          (item) => item.description === "SUSPENSE AMOUNT"
        );
        let discountA = re.data.filter(
          (item) => item.description === "DISCOUNT AMOUNT"
        );
        if (cashA.length > 0) {
          setCashValue(cashA[0]?.amount);
        }
        if (mpesaA.length > 0) {
          setMpesaValue(mpesaA[0]?.amount);
        }
        if (suspenseA.length > 0) {
          setSuspValue(suspenseA[0]?.amount);
        }
        if (discountA.length > 0) {
          setDiscountAmount(Number(discountA[0]?.amount) * -1);
        }
      })
      .catch((e) => {});
    userService
      .getPendingSaleOut(row.ssh_ID)
      .then((response) => {
        setCustTempBal(response.data[0]?.amount);
      })
      .catch((e) => {});

    setApprovalModal(true);
  };

  const clearVals = () => {
    setSuspValue("");
    setCashValue("");
    setMpesaValue("");
    setCustTempBal("");
    setDiscountAmount("");
    setTotalValue(0);
    setTempBal("");
  };

  const getShopName = (code) => {
    let sh = branch.filter((item) => item.branch_CODE === code);

    return sh[0]?.branch_NAME;
  };

  const approvePendingSale = (e) => {
    e.preventDefault();
    if (Number(tempBal) < Number(custTempBal)) {
      failureHandler({
        title: "Not enough balance",
        text: "The money available at the moment in temporary deposit cannot completely cover the customer amount to enable approval of this sale.",
      });
      return;
    }
    postReceiptDetails();
  };

  const postReceiptDetails = () => {
    let date = new Date();
    var receiptData = {
      cmpId: selectedSale?.cmp_ID,
      accountYear: date.getFullYear(),
      saleType: "HP_SALE",
      docDate: moment(new Date()).format("DD-MMM-YYYY"),
      modeOfReceipt: "OTHERS",
      custcode: selectedSale?.cust_CODE,
      custName: selectedSale?.cust_NAMES,
      branchCode: hpData?.oldReceiptShop ? hpData?.oldReceiptShop : selectedSale?.branch_CODE,
      currencyCode: "KES",
      amount: totalValue,
      remarks:
        "HP SALE FOR STOCK CODE " +
        stockParticulars[0]?.stockCode +
        " - " +
        stockParticulars[0]?.stockDescription +
        " SERIAL NUMBER: " +
        stockParticulars[0]?.itemSerialNumber,
      saleId: selectedSale?.ssh_ID,
      custRef: "",
      payeeName: selectedSale?.cust_NAMES,
      createdBy: user?.username,
      policyRiskReference: "",
      vatAmount: selectedSale?.vat_AMOUNT,
      totalCashAmount: Number(cashValue),
      mpesaAmount: mpesaValue,
      suspenseAmount: suspValue,
      balance: 0,
      oldReceiptNo: null,
      receiptType: "DEPOSIT",
      dicountAmont: discountAmount,
      payableAmount: totalValue - Number(discountAmount) - Number(suspValue),
      hpNumber: selectedSale?.hp_NUMBER,
    };
    userService
      .autoGenerateReceipt(receiptData)
      .then((re) => {
        userService
          .completePendingCashSale(
            selectedSale?.ssh_ID,
            re.data,
            user?.username
          )
          .then((response) => {
            successHandler({
              title: "Approved",
              text: "Pending sale has been approved successfully",
            });
            setApprovalModal(false);
            clearVals();
            setStockParticulars([]);
            fetchSalesNew(cmpId, hpStartDate, hpEndDate);
            setReceiptRhdId(0);
          })
          .catch((e) => {
            failureHandler({ title: "Error", text: e });
          });
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const handleDetailsInputChange = (e, row, index) => {
    const { name, value } = e.target;
    if (name === "utilizeAmount") {
      let parsedAmount = parseFloat(value) || 0;
      let rowAmount = parseFloat(row.receivedAmount) || 0;
      if (parsedAmount > rowAmount) {
        setTobeUtilizedMpesa((prevDetails) =>
          prevDetails.map((detail, idx) =>
            idx === index
              ? {
                  ...detail,
                  utilizeAmount: rowAmount,
                }
              : detail
          )
        );
        customAlert(
          "Utilize amount is greater than transaction amount, system will automatically use transaction amount",
          "warning"
        );
      } else {
        setTobeUtilizedMpesa((prevDetails) =>
          prevDetails.map((detail, idx) =>
            idx === index
              ? {
                  ...detail,
                  utilizeAmount: parsedAmount,
                }
              : detail
          )
        );
      }
    }
  };

  const sumUtilizeAmount = () => {
    setMpesaValue(
      tobeutilizedMpesa.reduce(
        (sum, detail) => sum + parseFloat(detail.utilizeAmount || 0),
        0
      )
    );
  };

  const removeDetail = (index) => {
    const updatedPaymentDetails = tobeutilizedMpesa.filter(
      (_, i) => i !== index
    );
    setTobeUtilizedMpesa(updatedPaymentDetails);
    sumUtilizeAmount();
  };

  return (
    <React.Fragment>
      <Session />
      <Card className="user-profile user-card mb-2">
        <Card.Body>
          <div className="user-about-block m-0">
            <Row>
              <Col
                className={`legend text-secondary mt-3 p-2 mx-3 ${
                  collapseDiv3 ? "ins-capsule-g1" : "ins-capsule-g2"
                }`}
                style={{ cursor: "pointer" }}
                onClick={() => {
                  setDiv(false);
                  setDiv1(false);
                  setDiv2(false);
                  setDiv3(true);
                  setActiveProfileTab("home");
                  setHpSchedule([]);
                  sethpReceipts([]);
                }}
              >
                Customer OnBoarding
              </Col>
              <Col
                className={`legend text-secondary mt-3 p-2 mx-3 ${
                  collapseDiv ? "ins-capsule-g1" : "ins-capsule-g2"
                }`}
                style={{ cursor: "pointer" }}
                onClick={() => {
                  setDiv1(false);
                  setDiv2(false);
                  setDiv3(false);
                  setDiv(true);
                  fetchSalesNew(cmpId, hpStartDate, hpEndDate);
                  setFilSalesData2([]);
                  setFilSalesData3([]);
                  setHpSchedule([]);
                  sethpReceipts([]);
                }}
              >
                New HPs
              </Col>
              <Col
                className={`legend text-secondary mt-3 p-2 mx-3 ${
                  collapseDiv1 ? "ins-capsule-g1" : "ins-capsule-g2"
                }`}
                style={{ cursor: "pointer" }}
                onClick={() => {
                  setDiv(false);
                  setDiv2(false);
                  setDiv3(false);
                  setDiv1(true);
                  fetchSales(cmpId);
                  setFilSalesData1([]);
                  setFilSalesData3([]);
                  setHpSchedule([]);
                  sethpReceipts([]);
                }}
              >
                Active HPs
              </Col>
              <Col
                className={`legend text-secondary mt-3 p-2 mx-3 ${
                  collapseDiv2 ? "ins-capsule-g1" : "ins-capsule-g2"
                }`}
                style={{ cursor: "pointer" }}
                onClick={() => {
                  setDiv(false);
                  setDiv1(false);
                  setDiv3(false);
                  setDiv2(true);
                  fetchSaleClosed(cmpId);
                  setFilSalesData1([]);
                  setFilSalesData2([]);
                  setHpSchedule([]);
                  sethpReceipts([]);
                }}
              >
                Closed HPs
              </Col>
            </Row>

            <div className="fieldset-frame-g2" hidden={collapseDiv3}>
              <div hidden={!collapseDiv}>
                <Row className=" mt-1">
                  <Col md={3}>
                    <Row>
                      <Col md={4}>
                        <label className="lb-md mt-2">Start Date</label>
                      </Col>
                      <Col className="headerwrap">
                        <DatePicker
                          type="text"
                          className="form-control form-control-sm"
                          name="startDate"
                          id="startDate"
                          showIcon
                          dateFormat="dd/MM/yyyy"
                          maxDate={new Date()}
                          selected={hpStartDate}
                          onChange={(date) => {
                            setHpStartDate(date);
                            rectifyHpDate(date);
                          }}
                        />
                      </Col>
                    </Row>
                  </Col>

                  <Col md={3}>
                    <Row>
                      <Col md={4}>
                        <label className="lb-md mt-2">End Date</label>
                      </Col>
                      <Col className="headerwrap">
                        <DatePicker
                          type="text"
                          className="form-control form-control-sm"
                          name="endDate"
                          id="endDate"
                          showIcon
                          dateFormat="dd/MM/yyyy"
                          maxDate={new Date()}
                          minDate={hpStartDate}
                          selected={
                            hpStartDate > hpEndDate ? hpStartDate : hpEndDate
                          }
                          onChange={(date) => {
                            setHpEndDate(date);
                          }}
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={2}>
                    <Button
                      className="ins-btn-main-blue-lt2"
                      onClick={() =>
                        fetchSalesNew(cmpId, hpStartDate, hpEndDate)
                      }
                    >
                      <i
                        className="feather icon-filter"
                        style={{ marginRight: 3 }}
                      />{" "}
                      Filter By Date
                    </Button>
                  </Col>
                  <Col md={2}>
                    <Button
                      className="ins-btn-main-blue-lt"
                      onClick={() => setOpen(true)}
                    >
                      <i
                        className="feather icon-plus"
                        style={{ marginRight: 3 }}
                      />{" "}
                      New HP
                    </Button>
                  </Col>
                  <Col md={2}>
                    <input
                      type="text"
                      className="form-control form-control-sm mt-1"
                      placeholder="Search hpno/national id#..."
                      autoFocus
                      onChange={(e) => fillHpSalesNew(e.target.value)}
                    />
                  </Col>
                </Row>
                <DataTable
                  columns={saleCol}
                  data={filSalesData1}
                  progressPending={loading}
                  dense
                  fixedHeader
                  pagination
                  onChangeRowsPerPage={handlePerRowsChange}
                  onChangePage={handlePageChange}
                  striped
                  bordered
                  selectableRows
                  selectableRowsSingle
                  selectableRowsHighlight
                  selectableRowSelected={defaultSelectedRows}
                  onSelectedRowsChange={(row) => {
                    fetchSalesDetailsBySshId(row);
                    fetchGetHPSchedule(row, "");
                    fetchSaleFinTrans(row);
                  }}
                  highlightOnHover
                  size="sm"
                  customStyles={estilos}
                ></DataTable>
              </div>

              <div hidden={!collapseDiv1}>
                <Row className=" mt-1">
                  <Col md={3}>
                    <Row>
                      <Col md={4}>
                        <label className="lb-md mt-2">Start Date</label>
                      </Col>
                      <Col className="headerwrap">
                        <DatePicker
                          type="text"
                          className="form-control form-control-sm"
                          name="startDate"
                          id="startDate"
                          showIcon
                          dateFormat="dd/MM/yyyy"
                          maxDate={new Date()}
                          selected={hpStartDate}
                          onChange={(date) => {
                            setHpStartDate(date);
                            rectifyHpDate(date);
                          }}
                        />
                      </Col>
                    </Row>
                  </Col>

                  <Col md={3}>
                    <Row>
                      <Col md={4}>
                        <label className="lb-md mt-2">End Date</label>
                      </Col>
                      <Col className="headerwrap">
                        <DatePicker
                          type="text"
                          className="form-control form-control-sm"
                          name="endDate"
                          id="endDate"
                          showIcon
                          dateFormat="dd/MM/yyyy"
                          maxDate={new Date()}
                          minDate={hpStartDate}
                          selected={
                            hpStartDate > hpEndDate ? hpStartDate : hpEndDate
                          }
                          onChange={(date) => {
                            setHpEndDate(date);
                          }}
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={2}>
                    <Button
                      className="ins-btn-main-blue-lt2"
                      onClick={() => fetchSales(cmpId)}
                    >
                      <i
                        className="feather icon-filter"
                        style={{ marginRight: 3 }}
                      />{" "}
                      Filter By Date
                    </Button>
                  </Col>
                  <Col md={2}>
                    <Button
                      className="ins-btn-main-blue-lt"
                      onClick={() => setOpen(true)}
                    >
                      <i
                        className="feather icon-plus"
                        style={{ marginRight: 3 }}
                      />{" "}
                      New HP
                    </Button>
                  </Col>
                  <Col md={2}>
                    <input
                      type="text"
                      className="form-control form-control-sm mt-1"
                      placeholder="Search hpno/national id#..."
                      autoFocus
                      onChange={(e) => fillHpSales(e.target.value)}
                    />
                  </Col>
                </Row>
                <DataTable
                  columns={saleCol}
                  data={filSalesData2}
                  progressPending={loading}
                  dense
                  fixedHeader
                  pagination
                  onChangeRowsPerPage={handlePerRowsChange}
                  onChangePage={handlePageChange}
                  striped
                  bordered
                  selectableRows
                  selectableRowsSingle
                  selectableRowsHighlight
                  selectableRowSelected={defaultSelectedRows}
                  onSelectedRowsChange={(row) => {
                    fetchSalesDetailsBySshId(row);
                    fetchGetHPSchedule(row, "");
                    fetchSaleFinTrans(row);
                    fetchHpReceits(row);
                  }}
                  highlightOnHover
                  size="sm"
                  customStyles={estilos}
                ></DataTable>
              </div>

              <div hidden={!collapseDiv2}>
                <Row className=" mt-1">
                  <Col md={3}>
                    <Row>
                      <Col md={4}>
                        <label className="lb-md mt-2">Start Date</label>
                      </Col>
                      <Col className="headerwrap">
                        <DatePicker
                          type="text"
                          className="form-control form-control-sm"
                          name="startDate"
                          id="startDate"
                          showIcon
                          dateFormat="dd/MM/yyyy"
                          maxDate={new Date()}
                          selected={hpStartDate}
                          onChange={(date) => {
                            setHpStartDate(date);
                            rectifyHpDate(date);
                          }}
                        />
                      </Col>
                    </Row>
                  </Col>

                  <Col md={3}>
                    <Row>
                      <Col md={4}>
                        <label className="lb-md mt-2">End Date</label>
                      </Col>
                      <Col className="headerwrap">
                        <DatePicker
                          type="text"
                          className="form-control form-control-sm"
                          name="endDate"
                          id="endDate"
                          showIcon
                          dateFormat="dd/MM/yyyy"
                          maxDate={new Date()}
                          minDate={hpStartDate}
                          selected={
                            hpStartDate > hpEndDate ? hpStartDate : hpEndDate
                          }
                          onChange={(date) => {
                            setHpEndDate(date);
                          }}
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={2}>
                    <Button
                      className="ins-btn-main-blue-lt2"
                      onClick={() => fetchSaleClosed(cmpId)}
                    >
                      <i
                        className="feather icon-filter"
                        style={{ marginRight: 3 }}
                      />{" "}
                      Filter By Date
                    </Button>
                  </Col>
                  <Col md={2}>
                    <Button
                      className="ins-btn-main-blue-lt"
                      onClick={() => setOpen(true)}
                    >
                      <i
                        className="feather icon-plus"
                        style={{ marginRight: 3 }}
                      />{" "}
                      New HP
                    </Button>
                  </Col>
                  <Col md={2}>
                    <input
                      type="text"
                      className="form-control form-control-sm mt-1"
                      placeholder="Search hpno/national id#..."
                      autoFocus
                      onChange={(e) => fillHpSaleClosed(e.target.value)}
                    />
                  </Col>
                </Row>
                <DataTable
                  columns={saleCol}
                  data={filSalesData3}
                  progressPending={loading}
                  dense
                  fixedHeader
                  pagination
                  onChangeRowsPerPage={handlePerRowsChange}
                  onChangePage={handlePageChange}
                  striped
                  bordered
                  selectableRows
                  selectableRowsSingle
                  selectableRowsHighlight
                  selectableRowSelected={defaultSelectedRows}
                  onSelectedRowsChange={(row) => {
                    fetchSalesDetailsBySshId(row);
                    fetchGetHPSchedule(row, "");
                    fetchSaleFinTrans(row);
                    fetchHpReceits(row);
                  }}
                  highlightOnHover
                  size="sm"
                  customStyles={estilos}
                ></DataTable>
              </div>
            </div>
          </div>
          <Row hidden={collapseDiv3}>
            <ul
              className="nav nav-tabs profile-tabs nav-fill mt-1"
              id="myTab"
              role="tablist"
            >
              <li className="nav-item">
                <Link
                  to="#"
                  className={
                    activeProfileTab === "home"
                      ? profileTabActiveClass
                      : profileTabClass
                  }
                  onClick={() => {
                    setActiveProfileTab("home");
                  }}
                  id="home-tab"
                >
                  <i className="feather icon-file mr-2 px-2" />
                  Sale Details
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  to="#"
                  className={
                    activeProfileTab === "financial"
                      ? profileTabActiveClass
                      : profileTabClass
                  }
                  onClick={() => {
                    setActiveProfileTab("financial");
                  }}
                  id="financial-tab"
                >
                  <i className="feather icon-file mr-2 px-2" />
                  Financial Transactions
                </Link>
              </li>
            </ul>
          </Row>
        </Card.Body>
      </Card>
      <div className="tab-content mt-3" hidden={collapseDiv3}>
        <div
          className={
            activeProfileTab === "home"
              ? profilePanActiveClass
              : profilePanClass
          }
          id="home"
        >
          <div className="fieldset">
            <Row>
              <Col md={8}>
                <h6 className="mt-2">HP More Details</h6>
                <hr className="my-2" />
                <Row>
                  <Col md={12}>
                    <div className="fieldset">
                      <div
                        className="legend text-secondary"
                        style={{ fontSize: "10px" }}
                      >
                        Attached Receipts
                      </div>

                      <DataTable
                        columns={hpReceiptsColumns}
                        data={hpReceipts}
                        progressPending={loading}
                        dense
                        fixedHeader
                        striped
                        bordered
                        selectableRowsHighlight
                        highlightOnHover
                        size="sm"
                        customStyles={estilos}
                      ></DataTable>
                    </div>
                  </Col>
                </Row>
              </Col>
              <Col md={4}>
                <h6 className="mt-2">HP Schedule</h6>
                <hr className="my-2" />
                <DataTable
                  columns={saleHpSchedule}
                  data={hpSchedule}
                  progressPending={loading}
                  dense
                  fixedHeader
                  striped
                  bordered
                  selectableRowsHighlight
                  highlightOnHover
                  size="sm"
                  customStyles={estilos}
                ></DataTable>
              </Col>
            </Row>
          </div>
        </div>
        <div
          className={
            activeProfileTab === "financial"
              ? profilePanActiveClass
              : profilePanClass
          }
          id="financial"
        >
          <div className="fieldset">
            <div className="legend text-secondary" style={{ fontSize: "10px" }}>
              FINANCIAL TRANSACTIONS
            </div>

            <DataTable
              columns={finTransCol}
              data={finTrans}
              progressPending={loading}
              dense
              fixedHeader
              striped
              bordered
              selectableRowsHighlight
              highlightOnHover
              size="sm"
              paginationPerPage={10}
              paginationRowsPerPageOptions={[10, 15, 20]}
              subHeader
              subHeaderComponent={
                !finTrans[0]?.posted_DATE ? (
                  <Button
                    variant={"outline-primary"}
                    className={`text-capitalize text-small mx-1}`}
                    size="sm"
                    style={{
                      fontSize: "10px",
                      backgroundColor: "#2dce89",
                      color: "white",
                    }}
                    // onClick={() => {
                    //   queryPoInfo(row, 'APR');
                    // }}
                  >
                    Post
                  </Button>
                ) : (
                  <></>
                )
              }
              customStyles={estilos}
            ></DataTable>
          </div>
        </div>
      </div>
      <div className="tab-content" hidden={!collapseDiv3}>
        <CustmerList />
      </div>
      {/* create new HP Acc*/}
      <Modal
        size="lg"
        show={open}
        backdrop="static"
        onHide={() => {
          setOpen(false);
          setGuarantor([]);
          setCustomer([]);
          setBranchName("");
          setBranchCode("");
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Create New HP Account</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <form
            onSubmit={(e) =>
              oldAgreementNo ? createHPAccount(e, oldAgreementNo) : genHPNo(e)
            }
          >
            <Row>
              <Col md={5}>
                <Row className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Shop
                  </label>
                  <Col md={4}>
                    <div className="form-group pb-2 fill">
                      <Form.Select
                        className="form-ins-input-s"
                        id="branchCode"
                        name="branchCode"
                        required
                        onChange={(e) => {
                          setBranchCode(e.target.value);
                          setBranchName(
                            branch.filter(
                              (b) => b.branch_CODE === e.target.value
                            )[0]?.branch_NAME
                          );
                        }}
                      >
                        <option value={branch[0]?.branch_CODE}>
                          {branch[0]?.branch_CODE}
                          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                          {branch[0]?.branch_NAME}
                        </option>
                        {branch.map((s) => (
                          <option value={s.branch_CODE}>
                            {s.branch_CODE}
                            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                            {s.branch_NAME}
                          </option>
                        ))}
                      </Form.Select>
                    </div>
                  </Col>
                  <Col md={8}>
                    <input
                      className="form-ins-input-s"
                      id="branchNAME"
                      name="branchNAME"
                      value={branchName ? branchName : branch[0]?.branch_NAME}
                      readOnly
                    />
                  </Col>
                  <Col>
                    <div className="form-group fill pb-2">
                      <label className="lb-md-blue">Old Agreement Number</label>
                      <input
                        type="text"
                        className="form-control form-ins-input-s"
                        id="oldAgreementNumber"
                        name="oldAgreementNumber"
                        onChange={(e) => setOldAgreementNo(e.target.value)}
                      />
                    </div>
                  </Col>
                  <Col></Col>
                </Row>
                <Row>
                  <div className="sticky-top py-md-2 pt-xl-4 text-primary">
                    <i
                      className="feather icon-plus"
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        setIsOpen(true);
                      }}
                    >
                      {" "}
                      <span className="txt">Add Guarantor</span>
                    </i>
                  </div>
                </Row>
              </Col>
              <Col md={7}>
                <Row className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Hirer
                  </label>
                  <Col>
                    <Form.Select
                      className="form-ins-input-s capitalize"
                      name="customer"
                      onClick={() => setOpenC(true)}
                      onChange={handleInputChange}
                      placeholder={"Select Customer"}
                      required
                    >
                      <option value={customer.cust_CODE}>{`${
                        customer.cust_CODE
                          ? (customer.first_NAME ? customer.first_NAME : "") +
                            " " +
                            (customer.middle_NAME ? customer.middle_NAME : "") +
                            " " +
                            (customer.last_NAME ? customer.last_NAME : "")
                          : "Select Customer"
                      }`}</option>
                    </Form.Select>
                  </Col>
                </Row>
                <Row>
                  {customer.cust_CODE ? (
                    <>
                      <div>
                        <figcaption class="blockquote-footer mt-1">
                          This customer has{" "}
                          {
                            activeHPs.filter(
                              (h) => h.custCode === customer.cust_CODE
                            ).length
                          }{" "}
                          active HP(s)
                        </figcaption>
                      </div>
                      <div>
                        <figcaption class="blockquote-footer">
                          This customer is a guarantor in{" "}
                          {
                            customerGuarantors.filter(
                              (h) => h.custCode === customer.cust_CODE
                            ).length
                          }{" "}
                          active HP(s)
                        </figcaption>
                      </div>
                    </>
                  ) : (
                    ""
                  )}
                </Row>
                <hr className="my-2" />
              </Col>
            </Row>

            <Row>
              <Col md={5}>
                <Row></Row>
              </Col>
              <Col md={7}>
                {guarantor[0]?.cust_CODE ? (
                  guarantor.map((g, index) => (
                    <>
                      <Row className="form-group pb-2 fill">
                        <label className="lb-md">
                          <small className="text-danger">* </small>
                          {`Guarantor ${index + 1}`}
                        </label>
                        <Col md={4}>
                          <div className="form-group pb-2 fill">
                            <input
                              className="form-ins-input-s"
                              id="custCode"
                              name="custCode"
                              value={g.cust_CODE}
                              readOnly
                            />
                          </div>
                        </Col>
                        <Col md={8}>
                          <input
                            className="form-ins-input-s"
                            id="names"
                            name="names"
                            value={`${g.first_NAME ? g.first_NAME : ""}  ${
                              g.middle_NAME ? g.middle_NAME : ""
                            }  ${g.last_NAME ? g.last_NAME : ""}`}
                            readOnly
                          />
                        </Col>
                      </Row>
                      <Row>
                        <Col md={9}>
                          <div>
                            <figcaption class="blockquote-footer mt-1">
                              This Client has{" "}
                              {
                                activeHPs.filter(
                                  (h) => h.custCode === g.cust_CODE
                                ).length
                              }{" "}
                              active HP(s)
                            </figcaption>
                          </div>
                          <div>
                            <figcaption class="blockquote-footer mt-1">
                              This Client is a guarantor in{" "}
                              {
                                customerGuarantors.filter(
                                  (h) => h.custCode === g.cust_CODE
                                ).length
                              }{" "}
                              active HP(s)
                            </figcaption>
                          </div>
                        </Col>
                        <Col md={3}>
                          <Button
                            variant={"outline-danger"}
                            className="text-capitalize text-small"
                            size="sm"
                            style={{ fontSize: "8px" }}
                            onClick={() => {
                              removeG(g.cust_CODE);
                            }}
                          >
                            Remove Guarantor
                          </Button>

                          <div class="form-check form-switch col-md-6">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              role="switch"
                              id={index + 1}
                              name="website"
                              checked={index + 1 === 1}
                              // onChange={(e) => handleCheckChange1(e, index)}
                            />
                            <label className="form-check-label">Main?</label>
                          </div>
                        </Col>
                      </Row>
                    </>
                  ))
                ) : (
                  <></>
                )}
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
                  {loading ? "Creating Account..." : "Create HP Account"}
                </Button>
              </Col>
            </Row>
          </form>
        </Modal.Body>
      </Modal>

      {/* select customer */}
      <Modal
        size="lg"
        show={openC}
        onHide={() => {
          setOpenC(false);
          setHps([]);
        }}
        backdrop="static"
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Customer Onboarding</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <div className="fieldset-frame-g2">
            <DataTable
              columns={searchCustomerCol}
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
              subHeader
              subHeaderComponent={
                <Row>
                  <Col>
                    <Button
                      variant={"outline-primary"}
                      className={`text-capitalize text-small mx-1 mt-1`}
                      style={{
                        fontSize: "10px",
                        backgroundColor: "#2dce89",
                        color: "white",
                      }}
                      onClick={(e) => {
                        navigate("/customers/customer-list");
                      }}
                    >
                      <i className="feather icon-check-circle mr-1" />
                      Create New Customer
                    </Button>
                  </Col>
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
            ></DataTable>
          </div>
        </Modal.Body>
      </Modal>

      {/* select guarantor */}
      <Modal
        size="lg"
        show={isOpen}
        onHide={() => {
          setIsOpen(false);
        }}
        backdrop="static"
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Customer Onboarding</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <div className="fieldset-frame-g2">
            <DataTable
              columns={searchGuarantorCol}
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
              subHeader
              subHeaderComponent={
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
                      onClick={(e) => {}}
                    >
                      <i className="feather icon-check-circle mr-1" />
                      Create New Customer
                    </Button>
                  </Col>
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
            ></DataTable>
          </div>
        </Modal.Body>
      </Modal>

      {/*hp details*/}
      <Modal
        size="xl"
        show={openx}
        backdrop="static"
        onHide={() => {
          setOpenx(false);
          setGuarantor([]);
          setCurrGuarantors([]);
          setActiveProfileTab2("identity");
        }}
      >
        <Modal.Header closeButton></Modal.Header>
        <Modal.Body className="pagelblue">
          <div className="user-profile">
            <ul
              className="nav nav-tabs profile-tabs nav-fill mt-0"
              id="myTab"
              role="tablist"
            >
              <li className="nav-item">
                <Link
                  to="#"
                  className={
                    activeProfileTab2 === "identity"
                      ? profileTabActiveClass
                      : profileTabClass
                  }
                  onClick={() => {
                    setActiveProfileTab2("identity");
                  }}
                  id="identity-tab"
                >
                  <i className="feather icon-user mr-2 px-2" />
                  Customer Details
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  to="#"
                  className={
                    activeProfileTab2 === "Guarantoridentity"
                      ? profileTabActiveClass
                      : profileTabClass
                  }
                  onClick={() => {
                    setActiveProfileTab2("Guarantoridentity");
                  }}
                  id="Guarantoridentity-tab"
                >
                  <i className="feather icon-user mr-2 px-2" />
                  Guarantor Details
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  to="#"
                  className={
                    activeProfileTab2 === "agreement"
                      ? profileTabActiveClass
                      : profileTabClass
                  }
                  onClick={() => {
                    setActiveProfileTab2("agreement");
                  }}
                  id="agreement-tab"
                >
                  <i className="feather icon-file mr-2 px-2" />
                  HP Agreement
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  to="#"
                  className={
                    activeProfileTab2 === "hpAttachments"
                      ? profileTabActiveClass
                      : profileTabClass
                  }
                  onClick={() => {
                    setActiveProfileTab2("hpAttachments");
                  }}
                  id="hpAttachments-tab"
                >
                  <i className="feather icon-file mr-2 px-2" />
                  Required HP Attachments
                </Link>
              </li>
            </ul>
          </div>
          <Row>
            <Col md={12} className="order-md-2">
              <div className="tab-content">
                <div
                  className={
                    activeProfileTab2 === "identity"
                      ? profilePanActiveClass
                      : profilePanClass
                  }
                  id="identity"
                >
                  <div className="fieldset-frame-g2 mt-2">
                    <h6 className="mt-2">Customer</h6>
                    <hr className="my-2" />
                    <Row>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            <small className="text-danger">* </small>National Id
                            Number
                          </label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="idNumber"
                            name="idNumber"
                            value={currCustmer?.idNumber}
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            <small className="text-danger">* </small>First Name
                          </label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="firstName"
                            name="firstName"
                            value={currCustmer?.firstName}
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">Middle Name</label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="middleName"
                            name="middleName"
                            value={currCustmer?.middleName}
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            Last Name/Surname
                          </label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="lastName"
                            name="lastName"
                            value={currCustmer?.lastName}
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            <small className="text-danger">* </small>D.O.B
                          </label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="dob"
                            name="dob"
                            value={
                              currCustmer?.dob
                                ? moment(currCustmer?.dob).format(
                                    "DD-MMMM-YYYY"
                                  )
                                : ""
                            }
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">Gender</label>
                          <Form.Select
                            className="form-ins-input-s"
                            name="gender"
                          >
                            <option value={currCustmer?.gender}>
                              {currCustmer?.gender}
                            </option>
                            <option value="M">Male</option>
                            <option value="F">Female</option>
                          </Form.Select>
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            <small className="text-danger">* </small>Pin Number
                          </label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="pinNumber"
                            name="pinNumber"
                            value={currCustmer?.pinNumber}
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            <small className="text-danger">* </small>Email
                          </label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="email"
                            name="email"
                            value={currCustmer?.email}
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">Telephone Number</label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="telephoneNo"
                            name="telephoneNo"
                            value={currCustmer?.telephoneNo}
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            <small className="text-danger">* </small>Mobile
                            Number
                          </label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="mobileNo"
                            name="mobileNo"
                            value={currCustmer?.mobileNo}
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            Second Mobile Number
                          </label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="mobileNo2"
                            name="mobileNo2"
                            value={currCustmer?.mobileNo2}
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            Alternate Contact Number
                          </label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="alternateNo"
                            name="alternateNo"
                            value={currCustmer?.alternateNo}
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">Nationality</label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="nationality"
                            name="nationality"
                            value={currCustmer?.nationality}
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">Website</label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="website"
                            name="website"
                            value={currCustmer?.website}
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">Employer</label>
                          <Form.Select
                            className="form-ins-input-s"
                            name="employerCode"
                          >
                            <option value={currCustmer?.employerCode}>
                              {currCustmer?.employerCode}
                            </option>
                            <option value="emp1">Employer 1</option>
                            <option value="emp2">Employer 2</option>
                          </Form.Select>
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">Job Status</label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="jobStatus"
                            name="jobStatus"
                            value={currCustmer?.jobStatus}
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">Home Address</label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="homeAddress"
                            name="homeAddress"
                            value={currCustmer?.homeAddress}
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">Father's Name</label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="fatherName"
                            name="fatherName"
                            value={currCustmer?.fatherName}
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <hr className="my-2" />
                    </Row>
                    <Row>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">Postal Address</label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="postalAddress"
                            name="postalAddress"
                            value={currCustmer?.postalAddress}
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">Postal Code</label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="postalCode"
                            name="postalCode"
                            value={currCustmer?.postalCode}
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            <small className="text-danger">* </small>Country
                          </label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="country"
                            name="country"
                            value={currCustmer?.country}
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            <small className="text-danger">* </small>County
                          </label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="county"
                            name="county"
                            value={currCustmer?.county}
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            <small className="text-danger">* </small>Sub County
                          </label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="subCounty"
                            name="subCounty"
                            value={currCustmer?.subCounty}
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            <small className="text-danger">* </small>Town
                          </label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="town"
                            name="town"
                            value={currCustmer?.town}
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            <small className="text-danger">* </small>
                            Location/Ward
                          </label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="location"
                            name="location"
                            value={currCustmer?.location}
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            <small className="text-danger">* </small>Chief Name
                          </label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="chiefName"
                            name="chiefName"
                            value={currCustmer?.chiefName}
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">Sub Location</label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="subLocation"
                            name="subLocation"
                            value={currCustmer?.subLocation}
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">Village</label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="village"
                            name="village"
                            value={currCustmer?.village}
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            Present Residence
                          </label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="presentAddress"
                            name="presentAddress"
                            value={currCustmer?.presentAddress}
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">Nearest Church</label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="nearestChurch"
                            name="nearestChurch"
                            value={currCustmer?.nearestChurch}
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">Nearest School</label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="nearestSchool"
                            name="nearestSchool"
                            value={currCustmer?.nearestSchool}
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            Nearest Shopping Center
                          </label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="nearestShopping"
                            name="nearestShopping"
                            value={currCustmer?.nearestShopping}
                          />
                        </div>
                      </Col>
                      <Col md={3}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md" htmlFor="applicationDate">
                            How did you hear about us?
                          </label>
                          <Form.Select
                            className="form-ins-input-s"
                            name="hearus"
                          >
                            <option value={currCustmer?.hearus}>
                              {currCustmer?.hearus}
                            </option>
                            <option value={"Social Media"}>Social Media</option>
                            <option value={"Online ads"}>Online ads</option>
                            <option value={"Blogs"}>Blogs or articles</option>
                            <option value={"TV or radio"}>
                              TV or radio advertisements
                            </option>
                            <option value={"Referral by friend"}>
                              Referral by friend
                            </option>
                            <option value={"Previously a customer"}>
                              Previously a customer
                            </option>
                          </Form.Select>
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <hr className="my-2" />
                    </Row>
                  </div>
                </div>
                <div
                  className={
                    activeProfileTab2 === "Guarantoridentity"
                      ? profilePanActiveClass
                      : profilePanClass
                  }
                  id="Guarantoridentity"
                >
                  <div className="fieldset-frame-g2 mt-2">
                    {currGuarantors.map((g, index) =>
                      !gMoreDetails ? (
                        <>
                          <h6 className="mt-2">{`Guarantor ${index + 1}`}</h6>
                          <hr className="my-2" />
                          <Row>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  <small className="text-danger">* </small>
                                  National Id Number
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="idNumber"
                                  name="idNumber"
                                  value={g?.idNumber}
                                  onChange={handleInputChange}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  <small className="text-danger">* </small>First
                                  Name
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="firstName"
                                  name="firstName"
                                  value={g?.firstName}
                                  onChange={handleInputChange}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  Middle Name
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="middleName"
                                  name="middleName"
                                  value={g?.middleName}
                                  onChange={handleInputChange}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  Last Name/Surname
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="lastName"
                                  name="lastName"
                                  value={g?.lastName}
                                  onChange={handleInputChange}
                                />
                              </div>
                            </Col>
                          </Row>
                          <Row>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  <small className="text-danger">* </small>D.O.B
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="dob"
                                  name="dob"
                                  value={
                                    g?.dob
                                      ? moment(g?.dob).format("DD-MM-YYYY")
                                      : ""
                                  }
                                  onChange={handleInputChange}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  <small className="text-danger">* </small>Pin
                                  Number
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="pinNumber"
                                  name="pinNumber"
                                  value={g?.pinNumber}
                                  onChange={handleInputChange}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  <small className="text-danger">* </small>
                                  Mobile Number
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="mobileNo"
                                  name="mobileNo"
                                  value={g?.mobileNo}
                                  onChange={handleInputChange}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  <small className="text-danger">* </small>Email
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="email"
                                  name="email"
                                  value={g?.email}
                                  onChange={handleInputChange}
                                />
                              </div>
                            </Col>
                          </Row>
                        </>
                      ) : (
                        <>
                          <h6 className="mt-2">{`Guarantor ${index + 1}`}</h6>
                          <hr className="my-2" />
                          <Row>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  <small className="text-danger">* </small>
                                  National Id Number
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="idNumber"
                                  name="idNumber"
                                  value={g?.idNumber}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  <small className="text-danger">* </small>First
                                  Name
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="firstName"
                                  name="firstName"
                                  value={g?.firstName}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  Middle Name
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="middleName"
                                  name="middleName"
                                  value={g?.middleName}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  Last Name/Surname
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="lastName"
                                  name="lastName"
                                  value={g?.lastName}
                                />
                              </div>
                            </Col>
                          </Row>
                          <Row>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  <small className="text-danger">* </small>D.O.B
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="dob"
                                  name="dob"
                                  value={
                                    g?.dob
                                      ? moment(g?.dob).format("DD-MM-YYYY")
                                      : ""
                                  }
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">Gender</label>
                                <Form.Select
                                  className="form-ins-input-s"
                                  name="gender"
                                >
                                  <option value={g?.gender}>{g?.gender}</option>
                                  <option value="M">Male</option>
                                  <option value="F">Female</option>
                                </Form.Select>
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  <small className="text-danger">* </small>Pin
                                  Number
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="pinNumber"
                                  name="pinNumber"
                                  value={g?.pinNumber}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  <small className="text-danger">* </small>Email
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="email"
                                  name="email"
                                  value={currCustmer?.email}
                                />
                              </div>
                            </Col>
                          </Row>
                          <Row>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  Telephone Number
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="telephoneNo"
                                  name="telephoneNo"
                                  value={g?.telephoneNo}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  <small className="text-danger">* </small>
                                  Mobile Number
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="mobileNo"
                                  name="mobileNo"
                                  value={g?.mobileNo}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  Second Mobile Number
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="mobileNo2"
                                  name="mobileNo2"
                                  value={g?.mobileNo2}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  Alternate Contact Number
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="alternateNo"
                                  name="alternateNo"
                                  value={g?.alternateNo}
                                />
                              </div>
                            </Col>
                          </Row>
                          <Row>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  Nationality
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="nationality"
                                  name="nationality"
                                  value={g?.nationality}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">Website</label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="website"
                                  name="website"
                                  value={g?.website}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">Employer</label>
                                <Form.Select
                                  className="form-ins-input-s"
                                  name="employerCode"
                                >
                                  <option value={g?.employerCode}>
                                    {g?.employerCode}
                                  </option>
                                  <option value="emp1">Employer 1</option>
                                  <option value="emp2">Employer 2</option>
                                </Form.Select>
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">Job Status</label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="jobStatus"
                                  name="jobStatus"
                                  value={g?.jobStatus}
                                />
                              </div>
                            </Col>
                          </Row>
                          <Row>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  Home Address
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="homeAddress"
                                  name="homeAddress"
                                  value={g?.homeAddress}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  Father's Name
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="fatherName"
                                  name="fatherName"
                                  value={g?.fatherName}
                                />
                              </div>
                            </Col>
                          </Row>
                          <Row>
                            <hr className="my-2" />
                          </Row>
                          <Row>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  Postal Address
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="postalAddress"
                                  name="postalAddress"
                                  value={g?.postalAddress}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  Postal Code
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="postalCode"
                                  name="postalCode"
                                  value={g?.postalCode}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  <small className="text-danger">* </small>
                                  Country
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="country"
                                  name="country"
                                  value={g?.country}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  <small className="text-danger">* </small>
                                  County
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="county"
                                  name="county"
                                  value={g?.county}
                                />
                              </div>
                            </Col>
                          </Row>
                          <Row>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  <small className="text-danger">* </small>Sub
                                  County
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="subCounty"
                                  name="subCounty"
                                  value={g?.subCounty}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  <small className="text-danger">* </small>Town
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="town"
                                  name="town"
                                  value={g?.town}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  <small className="text-danger">* </small>
                                  Location/Ward
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="location"
                                  name="location"
                                  value={g?.location}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  <small className="text-danger">* </small>Chief
                                  Name
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="chiefName"
                                  name="chiefName"
                                  value={g?.chiefName}
                                />
                              </div>
                            </Col>
                          </Row>
                          <Row>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  Sub Location
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="subLocation"
                                  name="subLocation"
                                  value={g?.subLocation}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">Village</label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="village"
                                  name="village"
                                  value={g?.village}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  Present Residence
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="presentAddress"
                                  name="presentAddress"
                                  value={g?.presentAddress}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  Nearest Church
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="nearestChurch"
                                  name="nearestChurch"
                                  value={g?.nearestChurch}
                                />
                              </div>
                            </Col>
                          </Row>
                          <Row>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  Nearest School
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="nearestSchool"
                                  name="nearestSchool"
                                  value={g?.nearestSchool}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                  Nearest Shopping Center
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-ins-input-s"
                                  id="nearestShopping"
                                  name="nearestShopping"
                                  value={g?.nearestShopping}
                                />
                              </div>
                            </Col>
                            <Col md={3}>
                              <div className="form-group pb-2 fill">
                                <label
                                  className="lb-md"
                                  htmlFor="applicationDate"
                                >
                                  How did you hear about us?
                                </label>
                                <Form.Select
                                  className="form-ins-input-s"
                                  name="hearus"
                                >
                                  <option value={g?.hearus}>{g?.hearus}</option>
                                  <option value={"Social Media"}>
                                    Social Media
                                  </option>
                                  <option value={"Online ads"}>
                                    Online ads
                                  </option>
                                  <option value={"Blogs"}>
                                    Blogs or articles
                                  </option>
                                  <option value={"TV or radio"}>
                                    TV or radio advertisements
                                  </option>
                                  <option value={"Referral by friend"}>
                                    Referral by friend
                                  </option>
                                  <option value={"Previously a customer"}>
                                    Previously a customer
                                  </option>
                                </Form.Select>
                              </div>
                            </Col>
                          </Row>
                          <Row>
                            <hr className="my-2" />
                          </Row>
                        </>
                      )
                    )}
                    <Row>
                      <Col md={8}></Col>
                      <Col className="text-end">
                        <div className="sticky-top text-primary">
                          <i
                            className="feather icon-arrow"
                            style={{ cursor: "pointer" }}
                            onClick={() => {
                              setGMoreDetails(!gMoreDetails);
                            }}
                          >
                            {" "}
                            <span className="txt">
                              {!gMoreDetails
                                ? "View More Details..."
                                : "View Less Details..."}
                            </span>
                          </i>
                        </div>
                      </Col>
                    </Row>
                  </div>
                </div>
                <div
                  className={
                    activeProfileTab2 === "hpAttachments"
                      ? profilePanActiveClass
                      : profilePanClass
                  }
                  id="hpAttachments"
                >
                  <Row className="mt-2">
                    <div className="fieldset-frame-g2">
                      <DataTable
                        columns={HpAttCol}
                        data={allAttchments}
                        progressPending={loading}
                        dense
                        fixedHeader
                        pagination
                        striped
                        bordered
                        highlightOnHover
                        size="sm"
                        // paginationPerPage={5}
                        // paginationRowsPerPageOptions={[5, 10, 15]}
                        customStyles={estilos}
                      ></DataTable>
                    </div>
                  </Row>
                </div>

                <div
                  className={
                    activeProfileTab2 === "agreement"
                      ? profilePanActiveClass
                      : profilePanClass
                  }
                  id="agreement"
                >
                  <Row className="mt-2">
                    <div className="fieldset-frame-g2">
                      {!currHpDetails?.file_URL ? (
                        <HpSale
                          custDetails={currHpDetails}
                          cust={currCustmer}
                          genHpAccountHist={() => genHpAccountHist()}
                        />
                      ) : (
                        <Row>
                          <Col md={10}>
                            {pending ? (
                              <div>Loading...</div>
                            ) : (
                              <iframe
                                title={iframeurl}
                                src={iframeurl}
                                style={{ width: "100%", height: 600 }}
                                frameborder="0"
                                allowFullScreen
                                alt={"Reference"}
                              ></iframe>
                            )}
                          </Col>
                          <Col md={2}>
                            <Button
                              className="ins-btn-main-blue-lt2 mt-3"
                              onClick={() =>
                                window.open(currHpDetails?.file_URL, "__blank")
                              }
                            >
                              <i
                                className="feather icon-printer"
                                style={{ marginRight: 3 }}
                              />{" "}
                              Click to print
                            </Button>
                            <Button
                              className="ins-btn-main-blue-lt3 mt-3"
                              onClick={() => setOpenD(true)}
                            >
                              <i
                                className="feather icon-edit"
                                style={{ marginRight: 3 }}
                              />{" "}
                              Edit Doc Upload
                            </Button>
                            {/* <Button
                              className="ins-btn-main-blue-lt mt-3"
                              onClick={() => loadIframe(iframeurl)}
                            >
                              <i
                                className="feather icon-refresh-cw"
                                style={{ marginRight: 3 }}
                              />{" "}
                              Refresh Document
                            </Button> */}
                          </Col>
                        </Row>
                      )}
                    </div>
                  </Row>
                </div>
              </div>
            </Col>
          </Row>
        </Modal.Body>
      </Modal>

      {/* upload */}
      <Modal
        size="md"
        show={openD}
        backdrop="static"
        onHide={() => {
          setOpenD(false);
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Upload HP Documents</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <form
            onSubmit={(e) =>
              currHpDetails?.file_URL
                ? updateUploadedAttachment(e, currHpDetails?.hp_ID)
                : PostUploadedAttachment(e, "")
            }
          >
            <Row className="form-group pb-2 fill">
              <label className="lb-md">
                <small className="text-danger">* </small>Shop
              </label>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <Form.Select
                    className="form-ins-input-s"
                    id="branchCode"
                    name="branchCode"
                  >
                    <option value={currHpDetails?.branch_CODE}>
                      {currHpDetails?.branch_CODE}
                    </option>
                  </Form.Select>
                </div>
              </Col>
              <Col md={9}>
                <input
                  className="form-ins-input-s"
                  id="branchNAME"
                  name="branchNAME"
                  value={currHpDetails?.branch_NAME}
                  readOnly
                />
              </Col>
            </Row>

            <Row className="form-group pb-2 fill">
              <label className="lb-md">
                <small className="text-danger">* </small>Customer
              </label>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <Form.Select
                    className="form-ins-input-s"
                    id="branchCode"
                    name="branchCode"
                  >
                    <option value={currHpDetails?.cust_CODE}>
                      {currHpDetails?.cust_CODE}
                    </option>
                  </Form.Select>
                </div>
              </Col>
              <Col md={9}>
                <input
                  className="form-ins-input-s"
                  id="branchNAME"
                  name="branchNAME"
                  value={currHpDetails?.cust_NAMES}
                  readOnly
                />
              </Col>
            </Row>
            <Row>
              <div className="form-group fill pb-2">
                <label className="lb-md">Attach Documents here...</label>
                <input
                  type="file"
                  className="form-ins-input-s"
                  id="consignmentNoteUrl"
                  name="consignmentNoteUrl"
                  onChange={(e) => uploadAttachment(e, setCnUrl)}
                />
              </div>
            </Row>
            <hr className="my-2" />
            <Row className="mb-2"></Row>
            <Row>
              <Col md={4}></Col>
              <Col md={4}>
                <Button
                  type="submit"
                  className="ins-btn-main-blue-lt"
                  disabled={loading}
                >
                  Upload
                </Button>
              </Col>
              <Col md={3}></Col>
            </Row>
          </form>
        </Modal.Body>
      </Modal>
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

      {statementDataModal === true ? (
        <Modal
          size="sm"
          show={statementDataModal}
          onHide={() => {
            setStatementDataModal(false);
            setHpDetails([]);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">Print Statement</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div>
              <div className=" card p-3">
                <Card className="user-profile-list">
                  <Card.Body className="p-2">
                    <Row>
                      <HpStatementReport
                        data={statementData}
                        hpDetails={hpDetails}
                      />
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

      {approveHpSaleModal === true ? (
        <Modal
          size="xl"
          show={approveHpSaleModal}
          onHide={() => {
            setApproveHpSaleModal(false);
            clearHpVals();
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">
              {hpData?.approval_STATUS === "A"
                ? "Make Installment"
                : "Approve HP Sale"}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div>
              <div className=" card p-3">
                <Card className="user-profile-list">
                  <Card.Body className="p-2">
                    <Row>
                      <Col sm={2}>
                        <div className="form-group fill pb-2">
                          <label
                            className="lb-md small-fonts"
                            htmlFor="modeOfReceipt"
                          >
                            Customer No
                          </label>
                          <input
                            type="text"
                            className="form-ins-input-s readonly"
                            id="custCode"
                            name="custCode"
                            value={hpData.cust_CODE}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={4}>
                        <div className="form-group fill pb-2">
                          <label
                            className="lb-md small-fonts"
                            htmlFor="modeOfReceipt"
                          >
                            Customer Name
                          </label>
                          <input
                            type="text"
                            className="form-ins-input-s readonly"
                            id="custName"
                            name="custName"
                            value={hpData.cust_NAMES}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={2}>
                        <div className="form-group fill pb-2">
                          <label
                            className="lb-md small-fonts"
                            htmlFor="modeOfReceipt"
                          >
                            Shop No
                          </label>
                          <input
                            type="text"
                            className="form-ins-input-s readonly"
                            id="shopNo"
                            name="shopNo"
                            value={hpData.branch_CODE}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={4}>
                        <div className="form-group fill pb-2">
                          <label
                            className="lb-md small-fonts"
                            htmlFor="modeOfReceipt"
                          >
                            Shop Name
                          </label>
                          <input
                            type="text"
                            className="form-ins-input-s readonly"
                            id="shopName"
                            name="shopName"
                            value={hpData.branch_NAME}
                            readOnly
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={2}>
                        <div className="form-group fill pb-2">
                          <label
                            className="lb-md small-fonts"
                            htmlFor="modeOfReceipt"
                          >
                            Stock Code
                          </label>
                          <input
                            type="text"
                            className="form-ins-input-s readonly"
                            id="stockCode"
                            name="stockCode"
                            value={hpData.stock_CODE}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={4}>
                        <div className="form-group fill pb-2">
                          <label
                            className="lb-md small-fonts"
                            htmlFor="modeOfReceipt"
                          >
                            Stock Name
                          </label>
                          <input
                            type="text"
                            className="form-ins-input-s readonly"
                            id="stockName"
                            name="stockName"
                            value={hpData.stock_NAME}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label
                            className="lb-md small-fonts"
                            htmlFor="modeOfReceipt"
                          >
                            Total Hp Amount
                          </label>
                          <input
                            type="text"
                            className="form-ins-input-s readonly"
                            id="totalHpAmount"
                            name="totalHpAmount"
                            value={hpData.total_HP_AMOUNT.toLocaleString(
                              undefined,
                              {
                                maximumFractionDigits: 2,
                                minimumFractionDigits: 2,
                              }
                            )}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label
                            className="lb-md small-fonts"
                            htmlFor="modeOfReceipt"
                          >
                            {hpData?.approval_STATUS === "A"
                              ? "Installment Amount"
                              : "Deposit Amount"}
                          </label>
                          <input
                            type="text"
                            className="form-ins-input-s readonly"
                            id="depositAmount"
                            name="depositAmount"
                            value={
                              hpData?.approval_STATUS === "A"
                                ? hpData?.hp_INSTALLMENT.toLocaleString(
                                    undefined,
                                    {
                                      maximumFractionDigits: 2,
                                      minimumFractionDigits: 2,
                                    }
                                  )
                                : hpData?.hp_DEPOSIT.toLocaleString(undefined, {
                                    maximumFractionDigits: 2,
                                    minimumFractionDigits: 2,
                                  })
                            }
                            readOnly
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label
                            className="lb-md small-fonts"
                            htmlFor="modeOfReceipt"
                          >
                            Discount Applicable
                          </label>
                          <input
                            type="text"
                            className="form-ins-input-s readonly"
                            id="depositAmount"
                            name="depositAmount"
                            value={
                              hpDiscountAmount
                                ? hpDiscountAmount.toFixed(2)
                                : ""
                            }
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md small-fonts">
                            Days elapsed
                          </label>
                          <input
                            type="text"
                            className="form-ins-input-s readonly"
                            id="daysCovered"
                            name="daysCovered"
                            value={daysCovered ? daysCovered : ""}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label
                            className="lb-md small-fonts"
                            htmlFor="modeOfReceipt"
                          >
                            Payable Amount
                          </label>
                          <input
                            type="text"
                            className="form-ins-input-s readonly"
                            id="payableAmount"
                            name="payableAmount"
                            value={
                              totalValue - hpDiscountAmount > 0
                                ? (totalValue - hpDiscountAmount).toFixed(2)
                                : ""
                            }
                            readOnly
                          />
                        </div>
                      </Col>
                      {hpData.approval_STATUS !== "A" && (
                        <Col sm={3}>
                          <div className="form-group fill pb-2">
                            <label className="lb-md-blue">
                              <small className="text-danger"> </small>Branch
                              Temp Balance
                            </label>
                            <input
                              type="number"
                              className="form-control form-ins-input-s readonly"
                              id="tempBal"
                              name="tempBal"
                              value={tempBal}
                              readOnly
                            />
                          </div>
                        </Col>
                      )}
                    </Row>
                  </Card.Body>
                </Card>
                <Card className="user-profile-list">
                  <Card.Body className="p-2">
                    <Row hidden={hideSuspense}>
                      <Col sm={4}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            <small className="text-danger"> </small>Suspense
                            Balance
                          </label>
                          <input
                            type="number"
                            className="form-control form-ins-input-s readonly"
                            id="suspAmount"
                            name="suspAmount"
                            value={suspBal}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={4}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            <small className="text-danger"> </small>Suspense
                            Amount
                          </label>
                          <input
                            type="number"
                            className="form-control form-ins-input-s"
                            id="amountUtilized"
                            name="amountUtilized"
                            max={suspBal}
                            placeholder="Enter Suspense Amount"
                            value={suspValue}
                            onChange={(e) => {
                              handleValueChange(e.target.value);
                              onInputChangeHp(e);
                            }}
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={4}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            <small className="text-danger"> </small>Cash Amount
                          </label>
                          <input
                            type="number"
                            className="form-control form-ins-input-s"
                            id="cashAmount"
                            name="cashAmout"
                            value={cashValue}
                            onChange={(e) => {
                              setCashValue(e.target.value);
                              onInputChangeHp(e);
                            }}
                          />
                        </div>
                      </Col>
                    </Row>
                    {/* hidden={hideMpesa} */}
                    <Row>
                      <Col sm={4}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md" htmlFor="utulizeMpesa ">
                            <small className="text-danger"> </small>
                          </label>
                          <input
                            style={{
                              backgroundColor: "#15a15b",
                              color: "white",
                            }}
                            type="button"
                            className="form form-control form-control-sm btn-sm btn-round"
                            id="utulizeMpesa"
                            name="utulizeMpesa"
                            value="Utilize M-Pesa Amounts"
                            onClick={(e) => showUnUtilizedModal()}
                          />
                        </div>
                      </Col>
                      <Col sm={4}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            <small className="text-danger"> </small>M-Pesa
                            Amount
                          </label>
                          <input
                            type="number"
                            className="form-control form-ins-input-s readonly"
                            id="mobileAmount"
                            name="mobileAmount"
                            value={mpesaValue}
                            onChange={(e) => setMpesaValue(e.target.value)}
                            readOnly
                          />
                        </div>
                      </Col>
                    </Row>
                    {hpData?.approval_STATUS !== "A" && (
                      <Row hidden={hideTemp}>
                        <Col sm={4}>
                          <div className="form-group fill pb-2">
                            <label className="lb-md-blue">
                              <small className="text-danger"> </small>Temp
                              Receipt Balance
                            </label>
                            <input
                              type="number"
                              className="form-control form-ins-input-s readonly"
                              id="custTempBal"
                              name="custTempBal"
                              value={custTempBal}
                              readOnly
                            />
                          </div>
                        </Col>
                        <Col sm={4}>
                          <div className="form-group fill pb-2">
                            <label
                              className="lb-md"
                              htmlFor="frozen"
                              style={{ color: "white" }}
                            >
                              .
                            </label>
                            <br></br>
                            <label className="lb-md" htmlFor="frozen">
                              Use Temp Bal?
                            </label>
                            <input
                              type="checkbox"
                              className="input1 mx-2"
                              id="frozen"
                              name="frozen"
                              defaultChecked={isTempUsed === "Y" ? true : false}
                              onChange={(e) => {
                                handleFreeze(e);
                              }}
                            />
                          </div>
                        </Col>
                      </Row>
                    )}
                    <Row>
                      <Col sm={4}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            <small className="text-danger"> </small>Total Amount
                          </label>
                          <input
                            type="number"
                            className="form-control form-ins-input-s readonly"
                            id="totalAmount"
                            name="totalAmount"
                            value={totalValue}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={4}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            <small className="text-danger"> </small>Balance
                          </label>
                          <input
                            type="number"
                            className="form-control form-ins-input-s readonly"
                            id="balance"
                            name="balance"
                            value={
                              hpBalance
                                ? (hpBalance - totalValue).toFixed(2)
                                : hpData?.hp_DEPOSIT - totalValue
                            }
                            readOnly
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={4}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            <small className="text-danger"> </small>Old Receipt
                            Date
                          </label>
                          <input
                            type="date"
                            className="form-control form-ins-input-s"
                            id="docDate"
                            name="docDate"
                            value={moment(oldReceiptDate).format("YYYY-MM-DD")}
                            max={moment(new Date()).format("YYYY-MM-DD")}
                            onChange={(e) => setOldReceiptDate(e.target.value)}
                          />
                        </div>
                      </Col>
                      <Col sm={2}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            <small className="text-danger"> </small>Old Receipt
                            Number
                          </label>
                          <input
                            type="text"
                            className="form-control form-ins-input-s"
                            id="oldReceiptNo"
                            name="oldReceiptNo"
                            value={oldReceiptVal}
                            onChange={(e) => setOldReceiptVal(e.target.value)}
                          />
                        </div>
                      </Col>
                      <Col sm={2}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md-blue">
                            <small className="text-danger"> </small> Receipt Shop
                          </label>
                          <input
                            type="number"
                            className="form-control form-ins-input-s"
                            id="oldReceiptShop"
                            name="oldReceiptShop"
                            value={hpData?.oldReceiptShop}
                            onChange={(e) => setHpData((prevState) => ({ ...prevState, oldReceiptShop: e.target.value }))}
                          />
                        </div>
                      </Col>
                      {hpData?.approval_STATUS !== "A" && (
                        <Col sm={4} className="mt-3">
                          <input
                            style={{
                              fontSize: "14px",
                              backgroundColor: "#2dce89",
                              color: "white",
                              minWidth: "150px",
                            }}
                            variant={"outline-primary"}
                            type="button"
                            className={`text-capitalize text-small ${
                              loading ? "disabled" : ""
                            }`}
                            id="searchToShopButton"
                            name="searchToShopButton"
                            value={loading ? "Posting..." : "Approve Sale"}
                            onClick={(e) => {
                              postHpSale(e);
                            }}
                          />
                        </Col>
                      )}
                      {hpData?.approval_STATUS === "A" && (
                        <Col sm={4} className="mt-3">
                          <input
                            style={{
                              fontSize: "14px",
                              backgroundColor: "#2dce89",
                              color: "white",
                              minWidth: "150px",
                            }}
                            variant={"outline-primary"}
                            type="button"
                            className={`text-capitalize text-small ${
                              loading ? "disabled" : ""
                            }`}
                            id="searchToShopButton"
                            name="searchToShopButton"
                            value={loading ? "Sending..." : "Make Payment"}
                            onClick={(e) => {
                              makeInstallemnt(e);
                            }}
                          />
                        </Col>
                      )}
                      <Col sm={4} className="mt-3">
                        {receiptRhdId !== 0 ? (
                          <ReceiptReport data={receiptData} />
                        ) : (
                          ""
                        )}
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
      {unutilizedModal === true ? (
        <Modal
          size="xl"
          show={unutilizedModal}
          onHide={() => {
            setUnutilizedModal(false);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">
              Unutilized M-Pesa Deposits -{" "}
              <span className="text-success">{mpesaValue}</span>
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row className="p-0">
              <Col md={5} className="p-0">
                <div className="fieldset p">
                  <div
                    className="legend text-secondary"
                    style={{ fontSize: "10px" }}
                  >
                    M-pesa Transactions
                  </div>
                  <Col sm={12}>
                    <DataTable
                      columns={unutilizedMpesaColumns}
                      data={unutilizedMpesa}
                      progressPending={loading2}
                      dense
                      fixedHeader
                      pagination
                      paginationPerPage={5}
                      paginationRowsPerPageOptions={[5, 10, 15]}
                      striped
                      highlightOnHover
                      bordered
                      size="sm"
                      selectableRows
                      selectableRowsSingle
                      selectableRowsHighlight
                      onSelectedRowsChange={selectUnUtilized}
                      subHeader
                      subHeaderComponent={
                        <input
                          type="text"
                          className="form-control w-25"
                          placeholder="Search..."
                          autoFocus
                          value={searchParam}
                          onChange={(e) => {
                            setSearchParam(e.target.value);
                            getMpesaThatIsUnutilized(e.target.value);
                          }}
                        />
                      }
                      customStyles={estilos}
                    ></DataTable>
                  </Col>
                </div>
              </Col>
              <Col md={7} className="pr-0">
                <div className="fieldset">
                  <div
                    className="legend text-secondary"
                    style={{ fontSize: "10px" }}
                  >
                    Selected Transactions to be utilized
                  </div>
                  <Col sm={12}>
                    <DataTable
                      columns={unutilizedMpesaColumns2}
                      data={tobeutilizedMpesa}
                      //progressPending={loading2}
                      dense
                      fixedHeader
                      // pagination
                      // paginationPerPage={5}
                      // paginationRowsPerPageOptions={[5, 10, 15]}
                      striped
                      highlightOnHover
                      bordered
                      size="sm"
                      // selectableRows
                      // selectableRowsSingle
                      // selectableRowsHighlight
                      //onSelectedRowsChange={selectUnUtilized}
                      customStyles={estilos}
                    ></DataTable>
                  </Col>
                </div>
                <div>
                  <Col className="positionButtonEnd mt-2">
                    <Button
                      variant={"outline-danger"}
                      className="text-capitalize text-small mx-2"
                      size="sm"
                      style={{ fontSize: "10px" }}
                      disabled={false}
                      onClick={() => {
                        setUnutilizedModal(false);
                      }}
                    >
                      Close
                    </Button>
                    <Button
                      variant={"outline-success"}
                      className="text-capitalize text-small"
                      size="sm"
                      style={{ fontSize: "10px" }}
                      disabled={false}
                      onClick={() => {
                        sumUtilizeAmount();
                      }}
                    >
                      Recalc Mpesa Amount
                    </Button>
                  </Col>
                </div>
              </Col>
            </Row>
          </Modal.Body>
        </Modal>
      ) : (
        ""
      )}
      {approvalModal === true ? (
        <Modal
          size="xl"
          show={approvalModal}
          onHide={() => {
            setApprovalModal(false);
            setStockParticulars([]);
            clearVals();
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">Approve Pending HP Sale</Modal.Title>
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
                            className={`form-ins-input-s input1 readonly`}
                            name="branchName"
                            value={getShopName(selectedSale?.branch_CODE)}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={6}>
                        <div className="form-group pb-2 fill">
                          <label
                            className="lb-md small-fonts"
                            htmlFor="branchName"
                          >
                            Customer
                          </label>
                          <input
                            type="text"
                            className={`form-ins-input-s input1 readonly`}
                            name="branchName"
                            value={selectedSale?.cust_NAMES}
                            readOnly
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={3}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="amount">
                            Stock Code
                          </label>
                          <input
                            type="text"
                            className={`form-ins-input-s input1 readonly`}
                            name="stockCode"
                            value={stockParticulars[0]?.stockCode}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={5}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="amount">
                            Stock Name
                          </label>
                          <input
                            type="text"
                            className={`form-ins-input-s input1 readonly`}
                            name="stockName"
                            value={stockParticulars[0]?.stockDescription}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={4}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="amount">
                            Serial #
                          </label>
                          <input
                            type="text"
                            className={`form-ins-input-s input1 readonly`}
                            name="itemSerialNumber"
                            value={stockParticulars[0]?.itemSerialNumber}
                            readOnly
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={3}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="amount">
                            Cash Amount
                          </label>
                          <input
                            type="number"
                            className={`form-ins-input-s input1 readonly`}
                            name="cashAmount"
                            value={cashValue}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="amount">
                            M-Pesa Amount
                          </label>
                          <input
                            type="number"
                            className={`form-ins-input-s input1 readonly`}
                            name="mpesaAmount"
                            value={mpesaValue}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="amount">
                            Suspense Amount
                          </label>
                          <input
                            type="number"
                            className={`form-ins-input-s input1 readonly`}
                            name="mpesaAmount"
                            value={suspValue}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="amount">
                            Total Amount
                          </label>
                          <input
                            type="number"
                            className={`form-ins-input-s input1 readonly`}
                            name="mpesaAmount"
                            value={totalValue}
                            readOnly
                          />
                        </div>
                      </Col>
                    </Row>

                    <Row>
                      <Col sm={3}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="amount">
                            Discount Amount
                          </label>
                          <input
                            type="number"
                            className={`form-ins-input-s input1 readonly`}
                            name="mpesaAmount"
                            value={discountAmount}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={4}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="amount">
                            Customer Temp Bal
                          </label>
                          <input
                            type="number"
                            className={`form-ins-input-s input1 readonly`}
                            name="mpesaAmount"
                            value={custTempBal}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="amount">
                            Branch Temp Bal
                          </label>
                          <input
                            type="number"
                            className={`form-ins-input-s input1 readonly`}
                            name="mpesaAmount"
                            value={tempBal}
                            readOnly
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={3}></Col>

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
                            value="Approve Sale"
                            onClick={(e) => approvePendingSale(e)}
                          />
                        </div>
                      </Col>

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
                              setApprovalModal(false);
                              clearVals();
                              setStockParticulars([]);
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
    </React.Fragment>
  );
};

export default HPAllSales;
