import React, { useState, useEffect, useCallback } from "react";
import { Row, Col, Card, Button, Modal, Form } from "react-bootstrap";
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

const HpSafari = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isOpen1, setIsOpen1] = useState(false);
  const [openC, setOpenC] = useState(false);
  const [openD, setOpenD] = useState(false);
  const [openHp, setOpenHp] = useState(false);
  const [searchSafInfo, setSearchSafInfo] = useState("");
  const [headerApprovalStatus, setHeaderApprovalStatus] = useState(null);
  const cmpId = JSON.parse(localStorage.getItem("cmpId"));
  const sstId = JSON.parse(localStorage.getItem("sstId"));
  const [safariDetails, setSafariDetails] = useState([]);
  const [safariDetailEdit, setSafariDetailEdit] = useState([]);
  const [singleSafariDetail, setSingleSafariDetail] = useState([]);
  const [safariRoutes, setSafariRoutes] = useState([]);
  const [branches, setBranches] = useState([]);
  const [mainAccounts, setMainAccounts] = useState([]);
  const [allMainAccounts, setAllMainAccounts] = useState([]);
  const [supplierInfo, setSupplierInfo] = useState([]);
  const [defaultAcc, setDefaultAcc] = useState([]);
  const [initiate, setInitiate] = useState(false);
  const [approve, setApprove] = useState(false);
  const [viewOnly, setViewOnly] = useState(true);
  const [verify, setVerify] = useState(false);
  const [customer, setCustomer] = useState([]);
  const [customerEdit, setCustomerEdit] = useState([]);
  const [customerData, setCustomerData] = useState([]);
  const [totalRows, setTotalRows] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [safariHeader, setSafariHeader] = useState([]);
  const [filSafariHeader, setFilSafariHeader] = useState([]);
  const [controlView, setControlView] = useState(false);
  const [notAllSubmitted, setNotAllSubmitted] = useState(0);
  const [branchUsers, setBranchUsers] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [allAdvanceApproved, setAllAdvanceApproved] = useState([]);
  const [allAdvanceFeedbackApproved, setAllAdvanceFeedbackApproved] = useState(
    []
  );
  const [filSalesData2, setFilSalesData2] = useState([]);
  const [hpEndDate, setHpEndDate] = useState(new Date());
  const [hpStartDate, setHpStartDate] = useState(
    new Date(new Date().setMonth(new Date().getMonth() - 1))
  );
  const [editPayment, setEditPayment] = useState({
    lcAmount: 0,
    fcAmount: 0,
    debitCreditFlag: "",
    accountCode: "",
    subaccountCode: "",
    departmentCode: "",
    currencyCode: "",
    branchCode: "",
    branchName: "",
    docReference: "",
    supplierName: "",
    recievedDiscount: 0.0,
  });
  const customAlert = (v, w) => {
    Swal.fire({
      text: v,
      icon: w,
    });
  };

  const sweetAlertHandler = (T, func, row) => {
    setLoading(false);
    Swal.fire({
      text: T,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "OK",
    }).then((result) => {
      if (result.isConfirmed) {
        if (func === "APF") {
          approveexistingSafariDetails(row);
        } else if (func === "CA") {
          approveAdvance(row);
        } else if (func === "CF") {
          acceptFeedback(row);
        } else if (func === "AS") {
          approveExistingSafari(row);
        } else if (func === "AF") {
          approveExistingSafariFeedback(row);
        } else return;
      }
    });
  };
  const colSafari = [
    {
      name: "SNo#",
      selector: (row) => row.hpsId,
      sortable: true,
      width: "4rem",
    },
    {
      name: "Activity",
      selector: (row) => row.safariType,
      sortable: true,
      // width: '7rem'
    },
    {
      name: "Activity Date",
      selector: (row) => moment(row.safariDate).format("DD-MMM-YYYY"),
      sortable: true,
      // width: '5rem'
    },
    {
      name: "Shop Number",
      selector: (row) => row.branchCode,
      sortable: true,
      // width: '6rem'
    },
    {
      name: "Safari Advance",
      selector: (row) =>
        row.safariAdvanceAmount
          ? row.safariAdvanceAmount.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "8rem",
    },
    {
      name: "Remarks",
      selector: (row) => row.remarks,
      sortable: true,
      width: "10rem",
    },
    {
      name: "Created By",
      selector: (row) => row.createdBy,
      sortable: true,
      width: "10rem",
    },
    {
      name: "Created On",
      selector: (row) => moment(row.createdDate).format("DD-MMM-YYYY"),
      sortable: true,
      // width: '7rem',
    },
    {
      name: "Approved By",
      selector: (row) => row.approvalBy,
      sortable: true,
      width: "10rem",
    },
    {
      name: "Approved On",
      selector: (row) =>
        row.approvedDate ? moment(row.approvedDate).format("DD-MMM-YYYY") : "",
      sortable: true,
      // width: '7rem',
    },
    {
      name: "Status",
      selector: (row) => row.approvalStatus,
      sortable: true,
      // width: '6rem',
      cell: (row) => {
        let statusText;
        let color;

        switch (row.approvalStatus) {
          case "A":
            statusText = "Approved";
            color = "green";
            break;
          case "D":
            statusText = "Declined";
            color = "red";
            break;
          default:
            statusText = "Pending";
            color = "orange";
            break;
        }

        return <span style={{ color }}>{statusText}</span>;
      },
    },
    // {
    //   name: 'Action',
    //   selector: (row) => (
    //   ),
    //   width: '6rem'
    // }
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
            }}
          >
            Select
          </Button>
        </div>
      ),
      sortable: true,
    },
  ];

  const saleCol = [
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
      name: "Customer Name",
      selector: (row) => row.cust_NAMES,
      sortable: true,
      width: "10rem",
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
            row.approval_STATUS === "A" ? "text-success" : "text-warning"
          }`}
        >
          {row.approval_STATUS === "A" ? "ACTIVE" : "PENDING"}
        </div>
      ),
      sortable: true,
      width: "5rem",
    },
    {
      name: "Action",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-primary"}
            size="sm"
            className={`text-capitalize text-small mx-1`}
            style={{
              fontSize: "10px",
              backgroundColor: "#2dce89",
              color: "white",
            }}
            onClick={() => {
              addNewSafariDetail(row);
            }}
          >
            Select
          </Button>
        </div>
      ),
    },
  ];

  const colSafariDetails = [
    {
      name: "HP Date",
      selector: (safariDetails, index) => (
        <div>
          <input
            type="text"
            className="form-ins-input-s input1 readonly"
            style={{ border: "1px", borderColor: "#436396" }}
            name="saleDate"
            value={moment(safariDetails.saleDate).format("DD-MM-YYYY")}
            onChange={(e) => handleInputChange1(e, index)}
            placeholder="hp date"
            readOnly
            required
          />
        </div>
      ),
      sortable: true,
      width: "6rem",
    },
    {
      name: "HP Number",
      selector: (safariDetails, index) => (
        <div>
          <input
            type="text"
            className="form-ins-input-s input1 readonly"
            style={{ border: "1px", borderColor: "#436396" }}
            name="hpNo"
            value={safariDetails.hpNo}
            onChange={(e) => handleInputChange1(e, index)}
            placeholder="hp number"
            readOnly
            required
          />
        </div>
      ),
      sortable: true,
      width: "8rem",
    },
    {
      name: `Hirer's Name`,
      selector: (safariDetails, index) => (
        <div>
          <input
            type="text"
            className="form-ins-input-s input1 readonly"
            style={{ border: "1px", borderColor: "#436396" }}
            name="hpLocation"
            value={safariDetails.custNames}
            onChange={(e) => handleInputChange1(e, index)}
            placeholder="hp location"
            readOnly
            required
          />
        </div>
      ),
      sortable: true,
      width: "12rem",
    },
    {
      name: "Address",
      selector: (safariDetails, index) => (
        <div>
          <input
            type="text"
            className="form-ins-input-s input1 readonly"
            style={{ border: "1px", borderColor: "#436396" }}
            name="address"
            value={safariDetails.hpLocation}
            onChange={(e) => handleInputChange1(e, index)}
            placeholder="address"
            readOnly
            required
          />
        </div>
      ),
      sortable: true,
      width: "8rem",
    },
    {
      name: "Total Overdue",
      selector: (safariDetails, index) => (
        <div>
          <input
            type="text"
            className="form-ins-input-s input1 readonly"
            style={{ border: "1px", borderColor: "#436396" }}
            value={safariDetails.totalOverdue}
            onChange={(e) => handleInputChange1(e, index)}
            name="totalOverdue"
            placeholder="total overdue"
            readOnly
            required
          />
        </div>
      ),
      sortable: true,
      width: "7rem",
    },
    {
      name: "Months Overdue",
      selector: (safariDetails, index) => (
        <div>
          <input
            type="text"
            className="form-ins-input-s input1 readonly"
            style={{ border: "1px", borderColor: "#436396" }}
            value={safariDetails.monthsOverdue}
            onChange={(e) => handleInputChange1(e, index)}
            name="monthsOverdue"
            placeholder="months overdue"
            readOnly
            required
          />
        </div>
      ),
      sortable: true,
      width: "8rem",
    },
    {
      name: "Last Paid On",
      selector: (safariDetails, index) => (
        <div>
          <input
            type="text"
            className="form-ins-input-s input1 readonly"
            style={{ border: "1px", borderColor: "#436396" }}
            value={moment(safariDetails.lastPaidDate).format("DD-MM-YYYY")}
            onChange={(e) => handleInputChange1(e, index)}
            name="lastPaidDate"
            placeholder="Last paid on"
            readOnly
            required
          />
        </div>
      ),
      sortable: true,
      width: "6rem",
    },
    {
      name: "O/standing Amount",
      selector: (safariDetails, index) => (
        <div>
          <input
            type="text"
            className="form-ins-input-s input1 readonly"
            style={{ border: "1px", borderColor: "#436396" }}
            value={safariDetails.outstandingBalance}
            onChange={(e) => handleInputChange1(e, index)}
            name="outstandingBalance"
            placeholder="balance"
            readOnly
            required
          />
        </div>
      ),
      sortable: true,
      width: "9rem",
    },
    {
      name: "Article",
      selector: (safariDetails, index) => (
        <div>
          <input
            type="text"
            className="form-ins-input-s input1 readonly"
            style={{ border: "1px", borderColor: "#436396" }}
            value={safariDetails.stockname}
            onChange={(e) => handleInputChange1(e, index)}
            name="stockname"
            placeholder="stock"
            readOnly
            required
          />
        </div>
      ),
      sortable: true,
      width: "12rem",
    },
    {
      name: "Article Serial Number",
      selector: (safariDetails, index) => (
        <div>
          <input
            type="text"
            className="form-ins-input-s input1 readonly"
            style={{ border: "1px", borderColor: "#436396" }}
            value={safariDetails.itemSerialNumber}
            onChange={(e) => handleInputChange1(e, index)}
            name="itemSerialNumber"
            placeholder="item serial number"
            readOnly
            required
          />
        </div>
      ),
      sortable: true,
      width: "10rem",
    },
    {
      name: "Actions",
      cell: (row, index) => (
        <div>
          <i
            className="feather icon-trash"
            style={{ cursor: "pointer", color: "red", fontSize: "1.0rem" }}
            onClick={() => removeDetail(index)}
          >
            {" "}
          </i>
        </div>
      ),
      // width: '9rem',
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
    },
  ];

  const colSafariDetailEdit = [
    {
      name: "HP Date",
      selector: (row) =>
        row.hpDate ? moment(row.hpDate).format("DD-MMM-YYYY") : "",
      sortable: true,
      width: "5rem",
    },
    {
      name: "HP Number",
      selector: (row) => row.hpNumber,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Address",
      selector: (row) => row.hpLocation,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Total Overdue",
      selector: (row) =>
        row.totalOverdue
          ? row.totalOverdue.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "8rem",
    },
    {
      name: "Total Months",
      selector: (row) => row.monthOverdue,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Last Paid On",
      selector: (row) =>
        row.lastPaidDate ? moment(row.lastPaidDate).format("DD-MMM-YYYY") : "",
      sortable: true,
      width: "6rem",
    },
    {
      name: "O/standing Amount",
      selector: (row) =>
        row.outstandingAmount
          ? row.outstandingAmount.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "9rem",
    },
    {
      name: "Article",
      selector: (row) => row.stockName,
      sortable: true,
      width: "15rem",
    },
    {
      name: "Article Serial#",
      selector: (row) => row.itemSerialNumber,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Submitted By",
      selector: (row) => row.approvalBy,
      sortable: true,
      width: "10rem",
    },
    {
      name: "Submitted On",
      selector: (row) =>
        row.approvedDate ? moment(row.approvedDate).format("DD-MMM-YYYY") : "",
      sortable: true,
      width: "7rem",
    },
    {
      name: "Status",
      selector: (row) => row.submittedYn,
      sortable: true,
      // width: '6rem',
      cell: (row) => {
        let statusText;
        let color;

        switch (row.submittedYn) {
          case "Y":
            statusText = "Submitted";
            color = "green";
            break;
          default:
            statusText = "Pending";
            color = "orange";
            break;
        }

        return <span style={{ color }}>{statusText}</span>;
      },
    },
    {
      name: "Action",
      selector: (row) => (
        <div hidden={headerApprovalStatus.approvalStatus !== "A"}>
          {row.approvalStatus === "A" && row.submittedYn === "Y" ? (
            <Button
              variant={"outline-primary"}
              size="sm"
              className={`text-capitalize text-small mx-1`}
              style={{
                fontSize: "10px",
                backgroundColor: "#2dce89",
                color: "white",
              }}
              onClick={() => submitDetailFeedback(row)}
            >
              View Detail
            </Button>
          ) : row.approvalStatus !== "A" && row.submittedYn !== "Y" ? (
            <Button
              variant={"outline-primary"}
              size="sm"
              className={`text-capitalize text-small mx-1`}
              style={{
                fontSize: "10px",
                backgroundColor: "#2dce89",
                color: "white",
              }}
              onClick={() => {
                submitDetailFeedback(row);
              }}
            >
              Submit Feedback
            </Button>
          ) : (
            <></>
          )}
        </div>
      ),
      width: "9rem",
    },
  ];

  const colSafmen = [
    {
      name: "Id",
      selector: (row) => row.requestorCode,
      sortable: true,
      width: "3rem",
    },
    {
      name: "Shop Assistant Name",
      selector: (row) => row.requestorName,
      sortable: true,
      width: "12rem",
    },
    {
      name: "S/Advance",
      selector: (row) =>
        row.safariAdvance
          ? row.safariAdvance.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "6rem",
      style: { justifyContent: "right", paddingRight: "28px" },
    },
    {
      name: "Advance Confirmation",
      selector: (row, index) => (
        <div>
          {" "}
          <textarea
            type="text"
            className="form-control form-control-sm"
            style={{ minWidth: 300, border: "none", outline: "none" }}
            name="advanceReceivedComm"
            placeholder="advance confirmation"
            rows={1}
            value={row.advanceReceivedComm}
            autoFocus
            readOnly={row.advanceReceivedYn === "Y"}
            onChange={(e) => {
              setCustomerEdit((prevDetails) =>
                prevDetails.map((detail, idx) =>
                  idx === index
                    ? { ...detail, advanceReceivedComm: e.target.value }
                    : detail
                )
              );
            }}
          />
        </div>
      ),
      sortable: true,
      width: "12rem",
    },
    {
      name: "Advance Received",
      selector: (row) => (
        <div className="text-success">
          {row.advanceReceivedYn === "Y" ? "Yes" : ""}
        </div>
      ),
      sortable: true,
      width: "8rem",
    },
    {
      name: "Feedback Confirmation",
      selector: (row, index) => (
        <div>
          {" "}
          <textarea
            type="text"
            className="form-control form-control-sm"
            style={{ minWidth: 300, border: "none", outline: "none" }}
            name="feedback"
            placeholder="feedback confirmation"
            rows={1}
            value={row.feedback}
            autoFocus
            readOnly={notAllSubmitted > 0 || row.approvalStatus === "A"}
            onChange={(e) => {
              setCustomerEdit((prevDetails) =>
                prevDetails.map((detail, idx) =>
                  idx === index
                    ? { ...detail, feedback: e.target.value }
                    : detail
                )
              );
            }}
          />
        </div>
      ),
      sortable: true,
      width: "12rem",
    },
    {
      name: "Action",
      selector: (row) => (
        <div>
          {row.advanceReceivedYn === "Y" ? (
            <Button
              variant={"outline-primary"}
              size="sm"
              className={`text-capitalize text-small mx-1 ${
                notAllSubmitted > 0
                  ? "disabled"
                  : row.approvalStatus === "A"
                  ? "disabled"
                  : ""
              }`}
              style={{
                fontSize: "10px",
                backgroundColor: "#4099ff",
                color: "white",
                minWidth: 120,
              }}
              onClick={() => {
                if (
                  Number(row.requestorCode?.replaceAll(" ", "")) === user?.id
                ) {
                  sweetAlertHandler(
                    "This will confirm that you read and accepted the feedback from the field as captured in the details below, press ok to proceed",
                    "CF",
                    row
                  );
                } else
                  customAlert("You can only confirm your record", "warning");
              }}
            >
              Confirm Feedback
            </Button>
          ) : (
            <Button
              variant={"outline-primary"}
              size="sm"
              className={`text-capitalize text-small mx-1`}
              style={{
                fontSize: "10px",
                backgroundColor: "#2dce89",
                color: "white",
                minWidth: 120,
              }}
              onClick={() => {
                if (
                  Number(row.requestorCode?.replaceAll(" ", "")) === user?.id
                ) {
                  sweetAlertHandler(
                    "This will confirm that you have received the safari advance, press ok to proceed",
                    "CA",
                    row
                  );
                } else
                  customAlert("You can only confirm your advance", "warning");
              }}
            >
              Confirm The Advance
            </Button>
          )}
        </div>
      ),
      width: "24",
    },
  ];

  const colSafmen2 = [
    {
      name: "Id",
      selector: (row) => row.requestorCode,
      sortable: true,
      width: "3rem",
    },
    {
      name: "Shop Assistant Name",
      selector: (row) => row.requestorName,
      sortable: true,
      width: "12rem",
    },
    {
      name: "S/Advance",
      selector: (row) =>
        row.safariAdvance
          ? row.safariAdvance.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "6rem",
      style: { justifyContent: "right", paddingRight: "28px" },
    },
    {
      name: "Advance Confirmation",
      selector: (row, index) => (
        <div>
          {" "}
          <textarea
            type="text"
            className="form-control form-control-sm"
            style={{ minWidth: 300, border: "none", outline: "none" }}
            name="advanceReceivedComm"
            placeholder="advance confirmation"
            rows={1}
            value={row.advanceReceivedComm}
            autoFocus
            readOnly={row.advanceReceivedYn === "Y"}
            onChange={(e) => {
              setCustomerEdit((prevDetails) =>
                prevDetails.map((detail, idx) =>
                  idx === index
                    ? { ...detail, advanceReceivedComm: e.target.value }
                    : detail
                )
              );
            }}
          />
        </div>
      ),
      sortable: true,
      width: "12rem",
    },
    {
      name: "Advance Received",
      selector: (row) => (
        <div className="text-success">
          {row.advanceReceivedYn === "Y" ? "Yes" : ""}
        </div>
      ),
      sortable: true,
      width: "8rem",
    },
    {
      name: "Feedback Confirmation",
      selector: (row, index) => (
        <div>
          {" "}
          <textarea
            type="text"
            className="form-control form-control-sm"
            style={{ minWidth: 300, border: "none", outline: "none" }}
            name="feedback"
            placeholder="feedback confirmation"
            rows={1}
            value={row.feedback}
            autoFocus
            readOnly={notAllSubmitted > 0 || row.approvalStatus === "A"}
            onChange={(e) => {
              setCustomerEdit((prevDetails) =>
                prevDetails.map((detail, idx) =>
                  idx === index
                    ? { ...detail, feedback: e.target.value }
                    : detail
                )
              );
            }}
          />
        </div>
      ),
      sortable: true,
      width: "12rem",
    },
  ];

  useEffect(() => {
    fetchBranches();
    fetchMainAccounts();
    showSuppliers(cmpId);
    fetchDefaultAccounts(cmpId);
    fetchCustomers(cmpId, currentPage, perPage);
    fetchSales(cmpId);
    fetchSafariByCmpId(cmpId);
  }, [cmpId, currentPage, perPage]);

  useEffect(() => {
    var data = { sstId: sstId, username: user?.username, cmpId: cmpId };
    UserService.getUserRights(data)
      .then((response) => {
        accessRights(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  }, [cmpId, sstId, user?.username]);

  useEffect(() => {
    const result = safariHeader.filter((item) => {
      if (!searchSafInfo.includes("\\")) {
        return (
          (item.safariType &&
            item.safariType
              .toString()
              .toLowerCase()
              .match(searchSafInfo.toLowerCase())) ||
          (item.hpsId &&
            item.hpsId
              .toString()
              .toLowerCase()
              .match(searchSafInfo.toLowerCase())) ||
          (item.requestorCode &&
            item.requestorCode
              .toLowerCase()
              .match(searchSafInfo.toLowerCase())) ||
          (item.requestorName &&
            item.requestorName
              .toLowerCase()
              .match(searchSafInfo.toLowerCase())) ||
          (item.branchCode &&
            item.branchCode.toLowerCase().match(searchSafInfo.toLowerCase()))
        );
      } else {
        return "";
      }
    });
    setFilSafariHeader(result);
  }, [safariHeader, searchSafInfo]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditPayment((prevState) => ({ ...prevState, [name]: value }));
    if (name === "departDate") {
      setSelectedDate(moment(value).format("DD-MMM-YYYY"));
    }
  };

  const handleInputChange2 = (e, index) => {
    const { name, value } = e.target;
    setCustomer((prevDetails) =>
      prevDetails.map((detail, idx) =>
        idx === index ? { ...detail, [name]: value } : detail
      )
    );
  };

  const handleInputChange3 = (e) => {
    const { name, value } = e.target;
    setSingleSafariDetail((prevState) => ({ ...prevState, [name]: value }));
  };

  const handleInputChange4 = (e, index) => {
    const { name, value } = e.target;
    const updatedSafari = [...safariRoutes];
    if (!updatedSafari[index]) {
      console.error(`Invalid index for safari details`);
      return;
    }
    updatedSafari[index][name] = value;
    setSafariRoutes(updatedSafari);
  };

  async function fetchBranches() {
    try {
      const response = await UserService.getBranches();
      setBranches(response.data);
    } catch (error) {
      console.error("Error fetching transaction codes:", error);
    }
  }

  async function fetchMainAccounts() {
    try {
      const response = await UserService.getMainAccounts();
      setMainAccounts(response.data.filter((a) => a.cashBankYn === "Y"));
      setAllMainAccounts(response.data);
    } catch (error) {
      console.error("Error fetching Main Accounts:", error);
    }
  }

  const showSuppliers = (id) => {
    UserService.getCompanySuppliers(id)
      .then((response) => {
        setSupplierInfo(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchDefaultAccounts = (id) => {
    UserService.getDefaultAccounts(id)
      .then((response) => {
        setDefaultAcc(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const defaultSelectedRows = useCallback((row, index) => {
    return row[0] === index;
  }, []);

  const accessRights = (data) => {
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

  const attachCustomer = (row) => {
    Array.prototype.push.apply(customer, [row]);
    setCustomer(customer);
    setOpenD(false);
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

  const handleInputChange1 = (e, index) => {
    const { name, value } = e.target;

    const updatedDetails = [...safariDetails];

    if (!updatedDetails[index]) {
      console.error(`Invalid index for safari details`);
      return;
    }

    updatedDetails[index][name] = value;

    setSafariDetails(updatedDetails);
  };

  const removeDetail = (index) => {
    const updatedDetails = safariDetails.filter((_, i) => i !== index);
    setSafariDetails(updatedDetails);
  };

  const addNewSafariDetail = (row) => {
    fetchCustomerDetails(row);
    setOpenHp(false);
  };

  const fetchCustomerDetails = async (row) => {
    setLoading(true);
    var data = {
      custCode: row.cust_CODE,
      cmpId: cmpId,
      sshId: row.ssh_ID,
      hpId: row.hp_ID,
      hpDeposit: row.hp_DEPOSIT,
    };
    await UserService.getSafariDesc(data)
      .then((res) => {
        setSafariDetails((prevDetails) => [
          ...prevDetails,
          {
            hpNo: row.hp_NUMBER,
            hpId: row.hp_ID,
            hpBranchCode: row.branch_CODE,
            intendedHp: row.hp_NUMBER,
            custNames: row.cust_NAMES,
            hpDeposit: row.hp_DEPOSIT,
            hpInstalment: row.hp_INSTALLMENT,
            saleDate: row.sale_DATE,
            hpLocation: res.data[0]?.present_ADDRESS,
            stockCode: res.data[0]?.stockcode,
            stockname: res.data[0]?.stockname,
            itemSerialNumber: res.data[0]?.item_SERIAL_NUMBER,
            totalOverdue: res.data[0]?.total_OVERDUE,
            monthsOverdue: res.data[0]?.months_OVERDUE,
            lastPaidDate: res.data[0]?.last_PAID_DATE,
            outstandingBalance: res.data[0]?.outstanding_BALANCE,
          },
        ]);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const saveSafari = (e) => {
    e.preventDefault();
    var data = {
      safariDate: moment(new Date()).format("YYYY-MM-DD"),
      departDate: moment(editPayment.departDate).format("YYYY-MM-DD"),
      safariType: editPayment.safariType,
      cmpId: cmpId,
      branchCode: editPayment.branchCode,
      currencyCode: "KES",
      transferOrderNo: editPayment.transferOrderNo,
      trBookCoverNo: editPayment.trBookCoverNo,
      trBookSerialFrom: editPayment.trBookSerialFrom,
      trBookSerialTo: editPayment.trBookSerialTo,
      trBookUsedTo: editPayment.trBookUsedTo,
      safariAdvanceAmount: customer.reduce(
        (sum, paymentDetail) =>
          sum + parseFloat(paymentDetail.safariAdvance || 0),
        0
      ),
      remarks: editPayment.remarks,
      createdBy: user?.username,
    };
    UserService.postSafari(data)
      .then((res) => {
        saveSafariSalesmen(res.data);
      })
      .catch((e) => {
        console.log(e);
        customAlert("Could not generate HP safari header", "error");
        setOpenHp(false);
        setIsOpen1(false);
      });
  };

  const saveSafariSalesmen = (resData) => {
    customer.map(async (s, index, row) => {
      var data = {
        hpsId: resData.hpsId,
        branchCode: resData.branchCode,
        safariAdvance: s.safariAdvance,
        createdBy: user?.username,
        requestorCode: s.id,
        requestorName: s.longName,
        cmpId: cmpId,
      };
      await UserService.postSafariSalesmen(data)
        .then((res) => {
          if (index + 1 === row.length) {
            console.log(res.data);
            saveSafariDetails(resData);
          }
        })
        .catch((e) => {
          console.log(e);
          customAlert("Could not generate HP safari man", "error");
          setOpenHp(false);
          setIsOpen1(false);
        });
    });
  };

  const saveSafariDetails = (resData) => {
    safariDetails.map(async (s, index, row) => {
      var data = {
        hpsId: resData.hpsId,
        branchCode: resData.branchCode,
        hpId: s.hpId,
        hpDate: s.saleDate,
        hpNumber: s.hpNo,
        hpLocation: s.hpLocation,
        hirerNames: s.custNames,
        totalOverdue: s.totalOverdue,
        outstandingAmount: s.outstandingBalance,
        monthsOverdue: s.monthsOverdue,
        lastPaidDate: s.lastPaidDate,
        stockCode: s.stockCode,
        stockName: s.stockname,
        itemSerialNumber: s.itemSerialNumber,
        cmpId: cmpId,
        createdBy: user?.username,
      };
      await UserService.postSafariDetails(data)
        .then((res) => {
          if (index + 1 === row.length) {
            fetchSafariByCmpId(cmpId);
            setOpenHp(false);
            setIsOpen1(false);
            customAlert("HP safari created successfully", "success");
          }
        })
        .catch((e) => {
          console.log(e);
          customAlert("Could not generate HP safari Details", "error");
          setOpenHp(false);
          setIsOpen1(false);
        });
    });
  };

  const updateExistingSafari = (e) => {
    e.preventDefault();
    if (initiate) {
      var data = {
        hpsId: editPayment.hpsId,
        safariDate: moment(editPayment.safariDate).format("YYYY-MM-DD"),
        departDate: moment(editPayment.departDate).format("YYYY-MM-DD"),
        safariType: editPayment.safariType,
        cmpId: cmpId,
        branchCode: editPayment.branchCode,
        requestorCode: customerEdit.requestorCode,
        requestorName: customerEdit.requestorName,
        currencyCode: "KES",
        transferOrderNo: editPayment.transferOrderNo,
        trBookCoverNo: editPayment.trBookCoverNo,
        trBookSerialFrom: editPayment.trBookSerialFrom,
        trBookSerialTo: editPayment.trBookSerialTo,
        trBookUsedTo: editPayment.trBookUsedTo,
        safariAdvanceAmount: customerEdit.reduce(
          (sum, paymentDetail) =>
            sum + parseFloat(paymentDetail.safariAdvance || 0),
          0
        ),
        remarks: editPayment.remarks,
        createdDate: moment(editPayment.createdDate).format("YYYY-MM-DD"),
        createdBy: editPayment.createdBy,
        modifiedDate: moment(new Date()).format("YYYY-MM-DD"),
        modifiedBy: user?.username,
      };
      UserService.updateSafari(data)
        .then((res) => {
          console.log(res.data);
          customAlert("HP safari Updated successfully", "success");
        })
        .catch((e) => {
          console.log(e);
          customAlert("Could not generate HP safari header", "error");
          setOpenHp(false);
          setIsOpen1(false);
        });
    } else customAlert("Insufficient Priviledges", "warning");
  };

  const submitDetailFeedback = (row) => {
    setSingleSafariDetail(row);
    getTripRoutes(row);
    setIsOpen(true);
  };

  const updateexistingSafariDetails = async (e) => {
    e.preventDefault();
    let s = singleSafariDetail;
    var data = {
      cmpId: s.cmpId,
      hpsId: s.hpsId,
      branchCode: s.branchCode,
      hpsdId: s.hpsdId,
      hpId: s.hpId,
      hpDate: s.hpDate,
      hpNumber: s.hpNumber,
      hpLocation: s.hpLocation,
      hirerNames: s.hirerNames,
      totalOverdue: s.totalOverdue,
      outstandingAmount: s.outstandingAmount,
      monthsOverdue: s.monthsOverdue,
      lastPaidDate: s.lastPaidDate,
      stockCode: s.stockCode,
      stockName: s.stockName,
      itemSerialNumber: s.itemSerialNumber,
      amountSpent: s.amountSpent,
      collectedAmount: s.collectedAmount,
      returnDate: s.returnDate,
      routeFrom: s.routeFrom,
      routeVia: s.routeVia,
      routeTo: s.routeTo,
      safariExpenseDesc: s.safariExpenseDesc,
      feedback: s.feedback,
      createdDate: moment(s.createdDate).format("YYYY-MM-DD"),
      createdBy: s.createdBy,
      modifiedDate: moment(new Date()).format("YYYY-MM-DD"),
      modifiedBy: user?.username,
      submittedYn: "Y",
      approvalStatus: "A",
      approvedDate: moment(new Date()).format("YYYY-MM-DD"),
      approvalBy: user?.username,
    };
    await UserService.updateSafariDetails(data)
      .then((res) => {
        saveSafariRoutes(res.data.hpsId);
      })
      .catch((e) => {
        console.log(e);
        customAlert("Could not update HP safari Details", "error");
        setOpenHp(false);
        setIsOpen(false);
        setIsOpen1(false);
      });
  };

  const approveExistingSafari = (s) => {
    if (
      editPayment.createdBy?.replaceAll(" ", "") ===
        user?.username.replaceAll(" ", "") &&
      s === "A"
    ) {
      customAlert("You can not Approve the record you created", "warning");
    } else if (approve) {
      var data = {
        hpsId: editPayment.hpsId,
        safariDate: moment(editPayment.safariDate).format("YYYY-MM-DD"),
        departDate: moment(editPayment.departDate).format("YYYY-MM-DD"),
        safariType: editPayment.safariType,
        cmpId: cmpId,
        branchCode: editPayment.branchCode,
        requestorCode: customerEdit.requestorCode,
        requestorName: customerEdit.requestorName,
        currencyCode: "KES",
        transferOrderNo: editPayment.transferOrderNo,
        trBookCoverNo: editPayment.trBookCoverNo,
        trBookSerialFrom: editPayment.trBookSerialFrom,
        trBookSerialTo: editPayment.trBookSerialTo,
        trBookUsedTo: editPayment.trBookUsedTo,
        safariAdvanceAmount: customerEdit.reduce(
          (sum, paymentDetail) =>
            sum + parseFloat(paymentDetail.safariAdvance || 0),
          0
        ),
        remarks: editPayment.remarks,
        createdDate: moment(editPayment.createdDate).format("YYYY-MM-DD"),
        createdBy: editPayment.createdBy,
        modifiedDate: moment(new Date()).format("YYYY-MM-DD"),
        modifiedBy: user?.username,
        approvalStatus: s === "A" ? "A" : s === "D" ? "D" : "",
        approvedDate: moment(new Date()).format("YYYY-MM-DD"),
        approvalBy: user?.username,
        approvalComments: editPayment.approvalComments,
      };
      UserService.updateSafari(data)
        .then((res) => {
          console.log(res.data);
          customAlert(
            `HP safari ${s === "A" ? "Approved" : "Declined"} successfully`,
            `${s === "A" ? "success" : "warning"}`
          );
          fetchSafariByCmpId(cmpId);
          setOpenHp(false);
          setIsOpen1(false);
        })
        .catch((e) => {
          console.log(e);
          customAlert("Could not approve HP safari header", "error");
          setOpenHp(false);
          setIsOpen1(false);
        });
    } else customAlert("Insufficient Priviledges", "warning");
  };

  const approveExistingSafariFeedback = (s) => {
    if (
      editPayment.createdBy?.replaceAll(" ", "") ===
        user?.username.replaceAll(" ", "") &&
      s === "A"
    ) {
      customAlert("You can not Approve the record you created", "warning");
    } else if (approve) {
      var data = {
        hpsId: editPayment.hpsId,
        safariDate: moment(editPayment.safariDate).format("YYYY-MM-DD"),
        departDate: moment(editPayment.departDate).format("YYYY-MM-DD"),
        safariType: editPayment.safariType,
        cmpId: cmpId,
        branchCode: editPayment.branchCode,
        requestorCode: customerEdit.requestorCode,
        requestorName: customerEdit.requestorName,
        currencyCode: "KES",
        transferOrderNo: editPayment.transferOrderNo,
        trBookCoverNo: editPayment.trBookCoverNo,
        trBookSerialFrom: editPayment.trBookSerialFrom,
        trBookSerialTo: editPayment.trBookSerialTo,
        trBookUsedTo: editPayment.trBookUsedTo,
        safariAdvanceAmount: editPayment.safariAdvanceAmount,
        remarks: editPayment.remarks,
        createdDate: moment(editPayment.createdDate).format("YYYY-MM-DD"),
        createdBy: editPayment.createdBy,
        modifiedDate: moment(new Date()).format("YYYY-MM-DD"),
        modifiedBy: user?.username,
        approvalStatus: editPayment.approvalStatus,
        approvedDate: moment(editPayment.approvedDate).format("YYYY-MM-DD"),
        approvalBy: editPayment.approvalBy,
        approvalComments: editPayment.approvalComments,
        feedbackApprovalStatus: "A",
        feedbackApprovalBy: user?.username,
        feedbackApprovedDate: moment(new Date()).format("YYYY-MM-DD"),
      };
      UserService.updateSafari(data)
        .then((res) => {
          console.log(res.data);
          customAlert(
            `HP safari ${s === "A" ? "Approved" : "Declined"} successfully`,
            `${s === "A" ? "success" : "warning"}`
          );
          fetchSafariByCmpId(cmpId);
          setOpenHp(false);
          setIsOpen1(false);
        })
        .catch((e) => {
          console.log(e);
          customAlert("Could not approve HP safari header", "error");
          setOpenHp(false);
          setIsOpen1(false);
        });
    } else customAlert("Insufficient Priviledges", "warning");
  };

  const approveexistingSafariDetails = async (row) => {
    var data = {
      hpsdId: row.hpsdId,
      hpsId: row.hpsId,
      branchCode: row.branchCode,
      hpId: row.hpId,
      hpNumber: row.hpNumber,
      hpLocation: row.hpLocation,
      intendedHp: row.intendedHp,
      visitedHp: row.visitedHp,
      collectedAmount: row.collectedAmount,
      feedback: row.feedback,
      createdDate: moment(row.createdDate).format("YYYY-MM-DD"),
      createdBy: row.createdBy,
      modifiedDate: moment(new Date()).format("YYYY-MM-DD"),
      modifiedBy: user?.username,
      submittedYn: row.submittedYn,
      approvalStatus: "A",
      approvedDate: moment(new Date()).format("YYYY-MM-DD"),
      approvalBy: user?.username,
    };
    await UserService.updateSafariDetails(data)
      .then((res) => {
        console.log(res.data);
        fetchSafariByCmpId(cmpId);
        setOpenHp(false);
        setIsOpen1(false);
        customAlert("HP safari Detail approved successfully", "success");
      })
      .catch((e) => {
        console.log(e);
        customAlert("Could not approved HP safari Details", "error");
        setOpenHp(false);
        setIsOpen1(false);
      });
  };

  const fetchSafariByCmpId = (id) => {
    UserService.getSafariByCmpId(id)
      .then((res) => {
        setSafariHeader(res.data);
        setFilSafariHeader(res.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchSafariDetailsByHpsId = async (row) => {
    if (row.selectedRows.length > 0) {
      setHeaderApprovalStatus(row.selectedRows[0]);
      await UserService.getSafariDetailsByHpsId(row.selectedRows[0]?.hpsId)
        .then((res) => {
          setSafariDetailEdit(res.data);
          setNotAllSubmitted(
            res.data.filter((s) => s.submittedYn !== "Y").length
          );
        })
        .catch((e) => {
          console.log(e);
        });
    } else return;
  };

  const getTripSalemen = async (row) => {
    if (row) {
      await UserService.getSafariSalesmenByHpsId(row.hpsId)
        .then((res) => {
          setCustomerEdit(res.data);
          setAllAdvanceApproved(
            res.data.filter((c) => c.advanceReceivedYn !== "Y")
          );
          setAllAdvanceFeedbackApproved(
            res.data.filter((c) => c.approvalStatus !== "A")
          );
        })
        .catch((e) => {
          console.log(e);
        });
    } else return; 
  };

  const setSafariEditMode = (row) => {
    console.log(row)
    getTripSalemen(row);
    setEditPayment(row);
    setControlView(true);
    setIsOpen1(true);
  };

  const fetchBranchUsers = (bran) => {
    var data = { cmpId: cmpId, branchCode: bran };
    UserService.getBranchUsers(data)
      .then((response) => {
        setBranchUsers(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const approveAdvance = (row) => {
    var data = {
      hsmId: row.hsmId,
      cmpId: cmpId,
      advanceReceivedComm: row.advanceReceivedComm,
    };
    if (!row.advanceReceivedComm) {
      customAlert("please provide comments", "warning");
    } else {
      UserService.updateSafariAdvanceReceived(data)
        .then((response) => {
          getTripSalemen(row);
        })
        .catch((e) => {
          customAlert(e, "warning");
        });
    }
  };

  const acceptFeedback = (row) => {
    var data = {
      hsmId: row.hsmId,
      cmpId: cmpId,
      username: row.requestorName,
      feedback: row.feedback,
    };
    if (!row.feedback) {
      customAlert("please provide comments", "warning");
    } else {
      UserService.updateFeedbackAccepted(data)
        .then((response) => {
          console.log(response.data);
          getTripSalemen(row);
        })
        .catch((e) => {
          customAlert(e, "warning");
        });
    }
  };

  const rectifyHpDate = (date) => {
    if (date > hpEndDate) {
      setHpEndDate(date);
    }
  };

  const addNewInvoiceDetail = () => {
    setSafariRoutes((prevDetails) => [
      ...prevDetails,
      {
        routeFrom: "",
        routeTo: "",
        amountSpent: "",
        safariExpenseDesc: "",
      },
    ]);
  };

  const saveSafariRoutes = (id) => {
    safariRoutes.map(async (s) => {
      var data = {
        hpsId: id,
        cmpId: cmpId,
        routeFrom: s.routeFrom,
        routeVia: s.routeVia,
        routeTo: s.routeTo,
        amountSpent: s.amountSpent,
        safariExpenseDesc: s.safariExpenseDesc,
        hpNumber: singleSafariDetail.hpNumber
      };
      await UserService.postSafariRoutes(data)
        .then((res) => {
          console.log(res.data);
          fetchSafariByCmpId(cmpId);
          setOpenHp(false);
          setIsOpen(false);
          setIsOpen1(false);
          customAlert("HP safari Detail Updated successfully", "success");
        })
        .catch((e) => {
          console.log(e);
          customAlert("Could not generate HP safari routes", "error");
        });
    });
  };

    const getTripRoutes = async (row) => {
    if (row) {
      await UserService.getSafariRoutes(row.hpsId, row.hpNumber)
        .then((res) => {
          setSafariRoutes(res.data);
        })
        .catch((e) => {
          console.log(e);
        });
    } else return;
  };

  const targetHeight = 28;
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

  console.log(safariRoutes);

  return (
    <>
    <Session />
      <Card className="user-profile user-card">
        <Card.Body>
          <div className="fieldset">
            <DataTable
              columns={colSafari}
              data={filSafariHeader}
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
              onSelectedRowsChange={(row) => {
                fetchSafariDetailsByHpsId(row);
              }}
              selectableRowSelected={defaultSelectedRows}
              selectableRowsComponentProps={{ "aria-label": "Select row" }}
              subHeader
              subHeaderComponent={
                <Row>
                  <Col className="text-start">
                    <Button
                      className="ins-btn-main-blue-lt"
                      onClick={() => {
                        setIsOpen1(true);
                        setSafariDetails([]);
                      }}
                    >
                      New Trip
                    </Button>
                  </Col>
                  <Col className="text-end">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      style={{ height: "5px" }}
                      placeholder="Search..."
                      autoFocus
                      value={searchSafInfo}
                      onChange={(e) => setSearchSafInfo(e.target.value)}
                    />
                  </Col>
                </Row>
              }
              customStyles={estilos}
            ></DataTable>
          </div>
        </Card.Body>
      </Card>
      <div className="tab-content">
        <div className="fieldset">
          <DataTable
            columns={colSafariDetailEdit}
            data={safariDetailEdit}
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
              <Row hidden={safariDetailEdit.length <= 0}>
                <Col className="positionButtonStart">
                  <Button
                    variant={"outline-primary"}
                    size="sm"
                    className={"ins-btn-main-blue-lt"}
                    style={{
                      fontSize: "10px",
                      backgroundColor: "#2dce89",
                      color: "white",
                    }}
                    onClick={() => {
                      setSafariEditMode(headerApprovalStatus);
                    }}
                  >
                    {headerApprovalStatus?.approvalStatus === "A"
                      ? "View Trip"
                      : headerApprovalStatus?.approvalStatus === "D"
                      ? "View Trip"
                      : "View & Approve Trip"}
                  </Button>
                </Col>
              </Row>
            }
          ></DataTable>
        </div>
      </div>

      {/* new safari */}
      <Modal
        size="xl"
        show={isOpen1}
        backdrop="static"
        onHide={() => {
          setIsOpen1(false);
          setEditPayment([]);
          setCustomer([]);
          setCustomerEdit([]);
          setBranchUsers([]);
          fetchCustomerDetails([]);
          setControlView(false);
          setSelectedDate("");
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">{`${
            controlView ? "Trip Details" : "New Trip"
          }`}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <form onSubmit={(e) => saveSafari(e)}>
            <Row>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Shop
                  </label>
                  <Form.Select
                    className="form-ins-input-s"
                    name="branchCode"
                    onChange={(e) => {
                      const selectedOption = branches.find(
                        (branches) => branches.branchCode === e.target.value
                      );
                      if (selectedOption) {
                        setEditPayment((prevState) => ({
                          ...prevState,
                          branchCode: selectedOption.branchCode,
                          branchName: selectedOption.branchName,
                        }));
                      }
                      fetchBranchUsers(e.target.value);
                    }}
                    disabled={controlView || customer.length > 0}
                  >
                    <option value={editPayment.branchCode}>
                      {editPayment.branchCode}
                      {" - "}
                      {
                        branches.filter(
                          (branches) =>
                            branches.branchCode === editPayment.branchCode
                        )[0]?.branchName
                      }
                    </option>
                    {branches.map((option) => (
                      <option key={`${option.brnId}`} value={option.branchCode}>
                        {`${option.branchCode} - ${option.branchName}`}
                      </option>
                    ))}
                  </Form.Select>
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill" style={{ minHeight: 2 }}>
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Safari Activity
                  </label>
                  <Form.Select
                    className="form-ins-input-s capitalize"
                    name="safariType"
                    onChange={handleInputChange}
                    placeholder={"Select"}
                    disabled={
                      editPayment.approvalStatus === "A" ||
                      editPayment.approvalStatus === "D"
                    }
                    required
                  >
                    <option value={editPayment.safariType}>
                      {editPayment.safariType}
                    </option>
                    <option value={"COLLECTION"}>Collection</option>
                    <option value={"REPOSSESSION"}>Repossession</option>
                    <option value={"TRANSFER"}>Stock Transfer</option>
                  </Form.Select>
                </div>
              </Col>
              <Col md={2}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Processing Date
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="safariDate"
                    value={
                      editPayment.safariDate
                        ? moment(editPayment.safariDate).format("DD-MM-YYYY")
                        : moment(new Date()).format("DD/MM/YYYY")
                    }
                    onChange={handleInputChange}
                    required
                    readOnly
                  />
                </div>
              </Col>
              <Col md={2}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Departure Date
                    <span
                      style={{
                        fontSize: "8px",
                        color: "GrayText",
                        marginLeft: "5px",
                      }}
                    >
                      {selectedDate ? selectedDate : ""}
                    </span>
                  </label>
                  <input
                    type="date"
                    className="form-ins-input-s"
                    name="departDate"
                    value={
                      editPayment.departDate
                        ? moment(editPayment.departDate).format("YYYY-MM-DD")
                        : ""
                    }
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </Col>
              <Col md={2}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Transfer Number.
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="transferOrderNo"
                    value={editPayment.transferOrderNo}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>T.R Book Cover
                    Number.
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="trBookCoverNo"
                    value={editPayment.trBookCoverNo}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>T.R Book Serial
                    From.
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="trBookSerialFrom"
                    value={editPayment.trBookSerialFrom}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>T.R Book Serial To.
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="trBookSerialTo"
                    value={editPayment.trBookSerialTo}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>T.R Book Serial
                    Used To.
                  </label>
                  <input
                    type="text"
                    className={`form-ins-input-s`}
                    name="trBookUsedTo"
                    value={editPayment.trBookUsedTo}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>
            {customer.map((c, index) => (
              <Row hidden={controlView}>
                <Col md={3}>
                  <div
                    className="form-group pb-2 fill"
                    style={{ minHeight: 2 }}
                  >
                    <label className="lb-md" htmlFor="applicationDate">
                      <small className="text-danger">* </small>Shop Assistant{" "}
                      {index + 1}.
                    </label>
                    <input
                      type="text"
                      className="form-ins-input-s"
                      name="selectedUser"
                      value={`${c.id} - ${c.longName}`}
                      readOnly
                      required
                    />
                  </div>
                </Col>
                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md">
                      <small className="text-danger">* </small>Safari Advance
                      Ksh.
                    </label>
                    <input
                      type="number"
                      className="form-ins-input-s"
                      name="safariAdvance"
                      onChange={(e) => handleInputChange2(e, index)}
                      required
                    />
                  </div>
                </Col>
              </Row>
            ))}
            <Row>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Remarks
                  </label>
                  <textarea
                    type="text"
                    className="form-ins-input-s"
                    name="remarks"
                    rows={2}
                    value={editPayment.remarks}
                    onChange={handleInputChange}
                    readOnly={
                      editPayment.approvalStatus === "A" ||
                      editPayment.approvalStatus === "D"
                    }
                    required
                  />
                </div>
                {controlView ? (
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="applicationDate">
                      <small className="text-danger">* </small>Approval Comments
                    </label>
                    <textarea
                      type="text"
                      className="form-ins-input-s"
                      name="approvalComments"
                      rows={3}
                      value={editPayment.approvalComments}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                ) : (
                  <></>
                )}
              </Col>
              {controlView ? (
                <Col md={9} className="mt-3">
                  <DataTable
                    columns={
                      allAdvanceFeedbackApproved.length > 0
                        ? colSafmen
                        : colSafmen2
                    }
                    data={customerEdit}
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
                </Col>
              ) : (
                <>
                  <Col>
                    <div className="sticky-top py-md-2 pt-xl-4 text-primary">
                      <i
                        className="feather icon-plus"
                        style={{ cursor: "pointer" }}
                        onClick={() => setOpenD(true)}
                      >
                        {" "}
                        <span className="txt">Add Shop Assistant</span>
                      </i>
                    </div>
                  </Col>
                  <Col>
                    <div className="sticky-top py-md-2 pt-xl-4 text-danger">
                      <i
                        className="feather icon-minus"
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                          setCustomer([]);
                        }}
                      >
                        {" "}
                        <span className="txt">Clear Record</span>
                      </i>
                    </div>
                  </Col>
                </>
              )}
            </Row>
            <hr className="my-2" />
            <Row>
              <Col>
                <div className="fieldset mt-2">
                  <div
                    className="legend text-secondary"
                    style={{ fontSize: "10px" }}
                  >
                    Safari Details
                  </div>
                  {controlView ? (
                    <DataTable
                      columns={colSafariDetailEdit}
                      data={safariDetailEdit}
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
                  ) : (
                    <DataTable
                      columns={colSafariDetails}
                      data={safariDetails}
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
                  )}

                  {controlView ? (
                    <></>
                  ) : (
                    <div className="sticky-top py-md-2 pt-xl-4 text-primary">
                      <i
                        className="feather icon-plus"
                        style={{ cursor: "pointer" }}
                        onClick={() => setOpenHp(true)}
                      >
                        {" "}
                        <span className="txt">Add Safari Detail</span>
                      </i>
                    </div>
                  )}
                </div>
              </Col>
            </Row>
            {controlView ? (
              <Row>
                {editPayment.approvalStatus === "A" ? (
                  <>
                    <Col>
                      <Button
                        type="button"
                        onClick={() => {
                          sweetAlertHandler(
                            "This will approve the Trip, click ok to proceed",
                            "AS",
                            "A"
                          );
                        }}
                        className={`ins-btn-main-blue-lt2 ${
                          editPayment.approvalStatus === "A"
                            ? "disabled"
                            : editPayment.approvalStatus === "D"
                            ? "disabled"
                            : approve === false
                            ? "disabled"
                            : ""
                        }`}
                      >
                        {editPayment.approvalStatus === "A"
                          ? "Safari Approved"
                          : "Approve Safari"}
                      </Button>
                    </Col>
                    <Col>
                      <Button
                        type="button"
                        onClick={(e) => {
                          sweetAlertHandler(
                            "This will approve the Trip feedback, click ok to proceed",
                            "AF",
                            "A"
                          );
                        }}
                        className={`ins-btn-main-blue-lt2 ${
                          allAdvanceFeedbackApproved.length > 0
                            ? "disabled"
                            : editPayment.feedbackApprovalStatus === "A"
                            ? "disabled"
                            : ""
                        }`}
                      >
                        {editPayment.approvalStatus === "A" &&
                        editPayment.feedbackApprovalStatus !== "A"
                          ? "Approve Feedback"
                          : editPayment.approvalStatus === "A" &&
                            editPayment.feedbackApprovalStatus === "A"
                          ? "Feedback Approved"
                          : ""}
                      </Button>
                      {allAdvanceFeedbackApproved.length > 0 ? (
                        <span
                          className="text-danger"
                          style={{ fontSize: "10px" }}
                        >
                          safari feedback not yet confirmed
                        </span>
                      ) : (
                        <></>
                      )}
                    </Col>
                    <Col></Col>
                    <Col></Col>
                    <Col></Col>
                  </>
                ) : editPayment.approvalStatus === "D" ? (
                  <Col>
                    <Button
                      type="button"
                      onClick={() => {
                        sweetAlertHandler(
                          "This will decline the Trip, click ok to proceed",
                          "AS",
                          "D"
                        );
                      }}
                      className={`ins-btn-main-blue-lt3 ${
                        editPayment.approvalStatus === "A"
                          ? "disabled"
                          : editPayment.approvalStatus === "D"
                          ? "disabled"
                          : approve === false
                          ? "disabled"
                          : ""
                      }`}
                    >
                      {editPayment.approvalStatus === "D"
                        ? "Declined"
                        : "Decline Safari"}
                    </Button>
                  </Col>
                ) : (
                  <>
                    <Col>
                      <Button
                        type="button"
                        onClick={(e) => {
                          updateExistingSafari(e);
                        }}
                        className="ins-btn-main-blue-lt"
                      >
                        Update Safari
                      </Button>
                    </Col>
                    <Col>
                      <Button
                        type="button"
                        onClick={() => {
                          sweetAlertHandler(
                            "This will approve the Trip, click ok to proceed",
                            "AS",
                            "A"
                          );
                        }}
                        className={`ins-btn-main-blue-lt2 ${
                          editPayment.approvalStatus === "A"
                            ? "disabled"
                            : editPayment.approvalStatus === "D"
                            ? "disabled"
                            : approve === false
                            ? "disabled"
                            : allAdvanceApproved.length > 0
                            ? "disabled"
                            : ""
                        }`}
                      >
                        {editPayment.approvalStatus === "A"
                          ? "Approved"
                          : "Approve Safari"}
                      </Button>
                      {allAdvanceApproved.length > 0 ? (
                        <span
                          className="text-danger"
                          style={{ fontSize: "10px" }}
                        >
                          safari advance not yet confirmed
                        </span>
                      ) : (
                        <></>
                      )}
                    </Col>
                    <Col>
                      <Button
                        type="button"
                        onClick={() => {
                          sweetAlertHandler(
                            "This will decline the Trip, click ok to proceed",
                            "AS",
                            "D"
                          );
                        }}
                        className={`ins-btn-main-blue-lt3 ${
                          editPayment.approvalStatus === "A"
                            ? "disabled"
                            : editPayment.approvalStatus === "D"
                            ? "disabled"
                            : approve === false
                            ? "disabled"
                            : ""
                        }`}
                      >
                        {editPayment.approvalStatus === "D"
                          ? "Declined"
                          : "Decline Safari"}
                      </Button>
                    </Col>
                    <Col></Col>
                    <Col></Col>
                  </>
                )}
              </Row>
            ) : (
              <Row>
                <Col>
                  <Button
                    type="submit"
                    className="ins-btn-main-blue-lt"
                    disabled={loading}
                  >
                    {loading ? "Creating Safari..." : "Create New Safari"}
                  </Button>
                </Col>
                <Col></Col>
              </Row>
            )}
          </form>
        </Modal.Body>
      </Modal>

      {/* select customer */}
      <Modal
        size="lg"
        show={openC}
        onHide={() => {
          setOpenC(false);
        }}
        backdrop="static"
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Requestor Onboarding</Modal.Title>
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

      {/* select Hp */}
      <Modal
        size="xl"
        show={openHp}
        onHide={() => {
          setOpenHp(false);
        }}
        backdrop="static"
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">HP Details</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <div className="fieldset-frame-g2">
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
                <input
                  type="text"
                  className="form-control form-control-sm mt-1"
                  placeholder="HPNo/custNo/IDNo..."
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
                      onChange={(e) => fillHpSales(e.target.value)}
                    />
                  </Col>
                </Row>
              }
              customStyles={estilos}
            ></DataTable>
          </div>
        </Modal.Body>
      </Modal>
      {/* select salesman */}
      <Modal
        size="md"
        show={openD}
        onHide={() => {
          setOpenD(false);
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Add Shop Assistant</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <div className="fieldset-frame-g2">
            <Col>
              <div className="form-group pb-2 fill" style={{ minHeight: 2 }}>
                <label className="lb-md" htmlFor="applicationDate">
                  <small className="text-danger">* </small>Select Requestor.
                </label>
                <Select
                  styles={styles}
                  className="react-select-container form-ins-input-s2"
                  classNamePrefix="react-select"
                  name="user"
                  id="user"
                  options={[
                    {
                      value: "",
                      label: !editPayment.branchCode ? (
                        <span className="text-danger">Select Shop First</span>
                      ) : (
                        "Type to Search"
                      ),
                    },
                    ...branchUsers.map((option) => ({
                      value: option,
                      label: `${option.id} - ${option.longName}`,
                    })),
                  ]}
                  onChange={(e) => {
                    try {
                      const selectedOption = e.value;
                      attachCustomer(selectedOption);
                    } catch (error) {
                      console.error("Error parsing selected option:", error);
                    }
                  }}
                  placeholder="Select a GL Transaction"
                />
              </div>
            </Col>
          </div>
        </Modal.Body>
      </Modal>

      {/* submit safari detail */}
      <Modal
        size="xl"
        show={isOpen}
        backdrop="static"
        onHide={() => {
          setIsOpen(false);
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">{"Safari Details"}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <form onSubmit={(e) => updateexistingSafariDetails(e)}>
            <Row>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>HP Number
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="hpNumber"
                    value={singleSafariDetail.hpNumber}
                    onChange={handleInputChange3}
                    required
                    readOnly
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>HP Date
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="hpDate"
                    value={
                      singleSafariDetail.hpDate
                        ? moment(singleSafariDetail.hpDate).format("DD-MM-YYYY")
                        : moment(new Date()).format("DD/MM/YYYY")
                    }
                    onChange={handleInputChange}
                    required
                    readOnly
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill" style={{ minHeight: 2 }}>
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Address
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="hpLocation"
                    value={singleSafariDetail.hpLocation}
                    onChange={handleInputChange3}
                    required
                    readOnly
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Total Overdue
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="totalOverdue"
                    value={singleSafariDetail.totalOverdue}
                    onChange={handleInputChange3}
                    required
                    readOnly
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Months Overdue
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="totalMonths"
                    value={
                      singleSafariDetail.monthsOverdue === null
                        ? 0
                        : singleSafariDetail.monthsOverdue
                    }
                    onChange={handleInputChange3}
                    readOnly
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Last Paid On
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="lastPaidDate"
                    value={
                      singleSafariDetail.lastPaidDate
                        ? moment(singleSafariDetail.lastPaidDate).format(
                            "DD-MM-YYYY"
                          )
                        : ""
                    }
                    onChange={handleInputChange3}
                    readOnly
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Outstanding Amount
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="outstandingAmount"
                    value={singleSafariDetail.outstandingAmount}
                    onChange={handleInputChange3}
                    readOnly
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Article Code
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="stockCode"
                    value={singleSafariDetail.stockCode}
                    onChange={handleInputChange3}
                    readOnly
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Article Name
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="stockName"
                    value={singleSafariDetail.stockName}
                    onChange={handleInputChange3}
                    readOnly
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Article Serial
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="itemSerialNumber"
                    value={singleSafariDetail.itemSerialNumber}
                    onChange={handleInputChange3}
                    readOnly
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Hirer's Name
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="hirerNames"
                    value={singleSafariDetail.hirerNames}
                    onChange={handleInputChange3}
                    readOnly
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Amount Collected
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="collectedAmount"
                    value={singleSafariDetail.collectedAmount}
                    onChange={handleInputChange3}
                    required
                  />
                </div>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Return Date
                  </label>
                  <input
                    type="date"
                    className="form-ins-input-s"
                    name="returnDate"
                    value={
                      singleSafariDetail.returnDate
                        ? moment(singleSafariDetail.returnDate).format(
                            "YYYY-MM-DD"
                          )
                        : ""
                    }
                    onChange={handleInputChange3}
                    required
                  />
                </div>
              </Col>

              <Col md={6}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Follow-up Report
                  </label>
                  <textarea
                    type="text"
                    className="form-ins-input-s"
                    name="feedback"
                    rows={5}
                    value={singleSafariDetail.feedback}
                    onChange={handleInputChange3}
                  />
                </div>
              </Col>
            </Row>
            <hr className="my-2" />
            {safariRoutes.map((s, index) => (
              <Row key={index}>
                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="applicationDate">
                      <small className="text-danger">* </small>Route From
                    </label>
                    <input
                      type="text"
                      className="form-ins-input-s"
                      name="routeFrom"
                      value={s.routeFrom}
                      onChange={(e) => handleInputChange4(e, index)}
                      required
                    />
                  </div>
                </Col>
                <Col md={3}>
                  {/* <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Route Via
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="routeVia"
                    value={singleSafariDetail.routeVia}
                    onChange={handleInputChange3}
                  />
                </div> */}
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="applicationDate">
                      <small className="text-danger">* </small>Route To
                    </label>
                    <input
                      type="text"
                      className="form-ins-input-s"
                      name="routeTo"
                      value={s.routeTo}
                      onChange={(e) => handleInputChange4(e, index)}
                      required
                    />
                  </div>
                </Col>
                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="applicationDate">
                      <small className="text-danger">* </small>Amount Spent
                    </label>
                    <input
                      type="number"
                      className="form-ins-input-s"
                      name="amountSpent"
                      value={s.amountSpent}
                      onChange={(e) => handleInputChange4(e, index)}
                      required
                    />
                  </div>
                </Col>
                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="applicationDate">
                      <small className="text-danger">* </small>Safari Expense
                      Description
                    </label>
                    <textarea
                      type="text"
                      className="form-ins-input-s"
                      name="safariExpenseDesc"
                      rows={2}
                      value={s.safariExpenseDesc}
                      onChange={(e) => handleInputChange4(e, index)}
                      required
                    />
                  </div>
                </Col>
              </Row>
            ))}
                        <Row>
              <Col>
                <div className="sticky-top py-md-2 pt-xl-4 text-primary">
                  <i
                    className="feather icon-plus"
                    style={{ cursor: "pointer" }}
                    onClick={addNewInvoiceDetail}
                  >
                    {" "}
                    <span className="txt">Add Route Details</span>
                  </i>
                </div>
              </Col>
              <Col>
                <div className="sticky-top py-md-2 pt-xl-4 text-danger">
                  <i
                    className="feather icon-minus"
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                      setSafariRoutes([]);
                    }}
                  >
                    {" "}
                    <span className="txt">Clear Record</span>
                  </i>
                </div>
              </Col>
            </Row>
            <hr className="my-2" />
            <Row>
              <Col
                hidden={
                  singleSafariDetail.approvalStatus === "A" &&
                  singleSafariDetail.submittedYn === "Y"
                }
              >
                <Button
                  type="submit"
                  className="ins-btn-main-blue-lt"
                  disabled={loading}
                >
                  {loading ? "Submitting Feedback..." : "Submit Feedback"}
                </Button>
              </Col>
              <Col></Col>
            </Row>
          </form>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default HpSafari;
