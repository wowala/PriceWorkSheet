import React, { useState, useEffect, useCallback } from "react";
import { Row, Col, Card, Button, Modal, Form } from "react-bootstrap";
import { Link } from "react-router-dom";
import DataTable from "react-data-table-component";
import { estilos } from "../../components/Widgets/estilos";
import moment from "moment";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import UserService from "../../services/user-service";
import useAuth from "../../hooks/useAuth";
import "../../views/custom.scss";
import Select from "react-select";
import Session from "../../components/Widgets/Session";

const ViewPayments = () => {
  const { user } = useAuth();
  const [activeProfileTab, setActiveProfileTab] = useState("home");
  const profileTabClass = "nav-link text-reset";
  const profileTabActiveClass = "nav-link text-reset active";
  const profilePanClass = "tab-pane fade";
  const profilePanActiveClass = "tab-pane fade show active";
  const [loading, setLoading] = useState(false);
  const [isOpen1, setIsOpen1] = useState(false);
  const [isOpen2, setIsOpen2] = useState(false);
  const [isOpen3, setIsOpen3] = useState(false);
  const [isOpen4, setIsOpen4] = useState(false);
  const [invoiceHeaders, setInvoiceHeaders] = useState([]);
  const [filteredInvoices, setFilteredInvoices] = useState([]);
  const [searchInvoiceInfo, setSearchInvoiceInfo] = useState("");
  const cmpId = JSON.parse(localStorage.getItem("cmpId"));
  const sst_Id = JSON.parse(localStorage.getItem("sstId"));
  const [currPayH, setCurrPayH] = useState([]);
  const [orderDetails, setOrderDetails] = useState([]);
  const [orderParticulars, setParticulars] = useState([]);
  const [invoiceTranTypes, setInvoiceTranTypes] = useState([]);
  const [ourRefDetails, setOurRefDetails] = useState([]);
  const [branches, setBranches] = useState([]);
  const [controlView, setControlView] = useState("");
  const [paymentTranTypes, setPaymentTranTypes] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);
  // const [mainAccounts, setMainAccounts] = useState([]);
  const [allMainAccounts, setAllMainAccounts] = useState([]);
  const [subAccounts, setSubAccounts] = useState([]);
  const [read, setRead] = useState(false);
  const [paymentHeaders, setPaymentHeaders] = useState([]);
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [allPaymentHeaders, setAllPaymentHeaders] = useState([]);
  const [searchPaymentInfo, setSearchPaymentInfo] = useState("");
  const [supplierInfo, setSupplierInfo] = useState([]);
  const [defaultAcc, setDefaultAcc] = useState([]);
  const [newAmount, setLpoAmount] = useState(0);
  const [initiate, setInitiate] = useState(false);
  const [hApprove, setHApprove] = useState(false);
  const [approve, setApprove] = useState(false);
  const [viewOnly, setViewOnly] = useState(true);
  const [verify, setVerify] = useState(false);
  const [invoiceBalance, setInvoiceBalance] = useState(0);
  const [invoiceAmount, setInvoiceAmount] = useState(0);
  const [pendingInv, setPendingInvBal] = useState(0);
  const [accdetails, setAccDetails] = useState([]);
  const [preFilCatlq, setPreFilCatlq] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [paymentPeriod, setPaymentPeriods] = useState([]);
  const [pobBalnce, setPobBalance] = useState(0);
  const [editPayment, setEditPayment] = useState({
    lcAmount: 0.0,
    fcAmount: 0.0,
    lcAmount2: 0.0,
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
    accountCodeNew: "",
  });
  const colPaymentDetails = [
    {
      name: "Main Account",
      selector: (row, index) => (
        <div>
          <Form.Select
            className="form-ins-input-s3"
            name="accountCode"
            onChange={(e) => {
              setAccDetails(JSON.parse(e.target.value));
              const selectedOption = JSON.parse(e.target.value);
              setOrderDetails((prevDetails) =>
                prevDetails.map((detail, idx) =>
                  idx === index
                    ? { ...detail, accountCode: selectedOption.accountCode }
                    : detail
                )
              );
            }}
          >
            <option value={accdetails.accountCode} disabled selected>
              {accdetails.accountCode ? accdetails.accountCode : ""}
              {"-"}
              {accdetails.accountName ? accdetails.accountName : ""}
            </option>
            {allMainAccounts.map((option, index) => (
              <option
                key={`${option.accountCode}-${option.accountName}-${index}`}
                value={JSON.stringify(option)}
              >
                {`${option.accountCode} - ${option.accountName}`}
              </option>
            ))}
          </Form.Select>
        </div>
      ),
      sortable: true,
      width: "24rem",
    },
    {
      name: "Subaccount Code",
      selector: (row, index) => (
        <div>
          <input
            type="number"
            className="form-control form-control-sm"
            style={{ border: "1px", borderColor: "#436396" }}
            name="subaccountCode"
            Value={orderDetails.subaccountCode}
            onChange={(e) => {
              const newAmount = e.target.value;
              setOrderDetails((prevDetails) =>
                prevDetails.map((detail, idx) =>
                  idx === index
                    ? { ...detail, subaccountCode: newAmount }
                    : detail
                )
              );
            }}
            placeholder="Enter Subaccount Code"
          />
        </div>
      ),
      sortable: true,
      width: "12rem",
    },
    {
      name: "Branch Code",
      selector: (row) => (
        <div>
          <input
            type="text"
            className="form-ins-input-s input1 readonly"
            style={{ border: "1px", borderColor: "#436396" }}
            value={editPayment.branchCode}
            onChange={(e) => handleInputChange1(e, row)}
            name="branchCode"
            placeholder="Branch Code"
            readOnly
            required
          />
        </div>
      ),
      sortable: true,
      width: "6rem",
    },
    {
      name: "Amount",
      selector: (row, index) => (
        <div>
          <input
            type="number"
            className="form-control form-control-sm"
            style={{ border: "1px", borderColor: "#436396" }}
            name="lcAmount2"
            Value={orderDetails.lcAmount2}
            onChange={(e) => {
              const newAmount = e.target.value;
              setOrderDetails((prevDetails) =>
                prevDetails.map((detail, idx) =>
                  idx === index ? { ...detail, lcAmount2: newAmount } : detail
                )
              );
            }}
            placeholder="Enter Local Amount"
          />
        </div>
      ),
      sortable: true,
      width: "10rem",
    },
    // {
    //   name: 'VAT',
    //   selector: (row) => (
    //     <div>
    //       <input
    //         type="number"
    //         className="form-control form-control-sm"
    //         style={{ border: '1px', borderColor: '#436396' }}
    //         name="vat"
    //         value={row.lcAmount2*0.16}
    //         placeholder="vat"
    //         readOnly
    //       />
    //     </div>
    //   ),
    //   sortable: true,
    //   width: '8rem'
    // },
    {
      name: "DC/DR",
      selector: (row, index) => (
        <div>
          <Form.Select
            className="form-ins-input-s3"
            name="debitCreditFlag"
            onChange={(e) => {
              const selectedOption = JSON.parse(e.target.value);
              setOrderDetails((prevDetails) =>
                prevDetails.map((detail, idx) =>
                  idx === index
                    ? { ...detail, debitCreditFlag: selectedOption.code }
                    : detail
                )
              );
            }}
          >
            <option value="" disabled selected>
              DEBIT/CREDIT
            </option>
            <option value={JSON.stringify({ code: "D" })}>DEBIT</option>
            <option value={JSON.stringify({ code: "C" })}>CREDIT</option>
          </Form.Select>
        </div>
      ),
      sortable: true,
      width: "8rem",
    },
    {
      name: "Actions",
      cell: (row, index) => (
        <div>
          <i
            className="feather icon-trash"
            style={{ cursor: "pointer", color: "red", fontSize: "1.5rem" }}
            onClick={() => removeDetail(index)}
          >
            {" "}
          </i>
        </div>
      ),
      width: "9rem",
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
    },
  ];
  const customAlert = (v, w) => {
    Swal.fire({
      text: v,
      icon: w,
    });
  };
  const colOrder = [
    {
      name: "Invoice No#",
      selector: (row) => (
        <div>
          {row.tran_CODE}
          {"-"}
          {row.doc_NUMBER}
        </div>
      ),
      sortable: true,
      width: "6rem",
    },
    {
      name: "Supplier Inv#",
      selector: (row) => row.vendor_INVOICE_NO,
      sortable: true,
      width: "7rem",
    },
    {
      name: "Date",
      selector: (row) => moment(row.doc_DATE).format("DD-MMM-YYYY"),
      sortable: true,
      width: "5rem",
    },
    {
      name: "Reference",
      selector: (row) => row.doc_REFERENCE,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Credit Account",
      selector: (row) => row.account_CODE,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Description",
      selector: (row) =>
        allMainAccounts.filter((m) => m.accountCode === row.account_CODE)[0]
          ?.accountName,
      sortable: true,
      width: "12rem",
    },
    {
      name: "Sub Account",
      selector: (row) => row.subaccount_CODE,
      sortable: true,
      width: "7rem",
    },
    {
      name: "Currency",
      selector: (row) => row.currency_CODE,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Invoice Amount",
      selector: (row) =>
        row.lc_AMOUNT
          ? row.lc_AMOUNT.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "7rem",
      style: { justifyContent: "right", paddingRight: "20px" },
    },
    {
      name: "Invoice Balance",
      selector: (row) =>
        row.invoice_BALANCE ? (
          row.invoice_BALANCE.toLocaleString(undefined, {
            maximumFractionDigits: 2,
            minimumFractionDigits: 2,
          })
        ) : (
          <div className="text-warning">0.00</div>
        ),
      sortable: true,
      width: "7rem",
      style: { justifyContent: "right", paddingRight: "20px" },
    },
    {
      name: "Payee Name",
      selector: (row) => row.payee_NAME,
      sortable: true,
      width: "12rem",
    },
    {
      name: "Created by",
      selector: (row) => row.created_BY,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Appoved/Declined by",
      selector: (row) => row.approved_BY,
      sortable: true,
      width: "10rem",
    },
    {
      name: "Appoved/Declined On",
      selector: (row) =>
        row.approved_DATE
          ? moment(row.approved_DATE).format("DD-MMM-YYYY")
          : "",
      sortable: true,
      width: "10rem",
    },
    {
      name: "Status",
      selector: (row) => row.approval_STATUS,
      sortable: true,
      width: "6rem",
      cell: (row) => {
        let statusText;
        let color;

        switch (row.approval_STATUS) {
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
              editPaymentDetails(row, "V");
            }}
          >
            View
          </Button>
          {row.invoice_BALANCE === 0 ? (
            <Button
              variant={"outline-primary"}
              size="sm"
              className={`text-capitalize text-small mx-1 disabled`}
              style={{
                fontSize: "10px",
                backgroundColor: "#1a6deb",
                color: "white",
                minWidth: 96,
              }}
              onClick={() => {
                editPaymentDetails(row, "P");
              }}
            >
              {row.approval_STATUS === "D"
                ? "Invoice Declined"
                : row.approval_STATUS === "A"
                ? "Invoice Fully Paid"
                : "Invalid Invoice"}
            </Button>
          ) : (
            <Button
              variant={"outline-primary"}
              size="sm"
              className={`text-capitalize text-small mx-1 ${
                row.approval_STATUS === "A" ? "" : "disabled"
              } ${row.approval_STATUS === "D" ? "bg-primary" : ""}`}
              style={{
                fontSize: "10px",
                backgroundColor: " #2dce89",
                color: "white",
                minWidth: 96,
              }}
              onClick={() => {
                editPaymentDetails(row, "P");
                var data = { cmpId: cmpId, supplierCode: row.subaccount_CODE };
                UserService.getSupplierCreditPeriod(data)
                  .then((response) => {
                    setPaymentPeriods(response.data);
                  })
                  .catch((e) => {
                    console.log(e);
                  });
              }}
            >
              {row.approval_STATUS === "D"
                ? "Invoice Declined"
                : row.approval_STATUS === "A"
                ? "Pay On Invoice"
                : "Pay On Invoice"}
            </Button>
          )}
        </div>
      ),
    },
  ];

  const colOrderPayment = [
    {
      name: "PV Number",
      selector: (row) => (
        <div>
          {row.tran_CODE} {"-"} {row.doc_NUMBER}
        </div>
      ),
      sortable: true,
      width: "6rem",
    },
    {
      name: "Date",
      selector: (row) => moment(row.doc_DATE).format("DD-MMM-YYYY"),
      sortable: true,
      width: "5rem",
    },

    {
      name: "Reference",
      selector: (row) => row.doc_REFERENCE,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Cashbook Acc.",
      selector: (row) => row.account_CODE,
      sortable: true,
      width: "7rem",
    },
    {
      name: "Description",
      selector: (row) =>
        allMainAccounts.filter((m) => m.accountCode === row.account_CODE)[0]
          ?.accountName,
      sortable: true,
      width: "12rem",
    },
    {
      name: "Sub Account",
      selector: (row) => row.subaccount_CODE,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Currency",
      selector: (row) => row.currency_CODE,
      sortable: true,
      width: "5rem",
    },
    {
      name: "LC Amount",
      selector: (row) =>
        row.lc_AMOUNT
          ? row.lc_AMOUNT.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "6rem",
      style: { justifyContent: "right", paddingRight: "20px" },
    },
    {
      name: "Payee Name",
      selector: (row) => row.payee_NAME,
      sortable: true,
      width: "12rem",
    },
    {
      name: "Status",
      selector: (row) => row.approval_STATUS,
      sortable: true,
      width: "6rem",
      cell: (row) => {
        let statusText;
        let color;

        switch (row.approval_STATUS) {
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
              editPaymentDetails(row, "PV");
            }}
          >
            View
          </Button>
        </div>
      ),
    },
  ];

  const poDetailsCol = [
    {
      name: "LPO No.",
      selector: (row) => row.po_NUMBER,
      sortable: true,
      width: "6rem",
    },
    {
      name: "GAA No.",
      selector: (row) => row.gaa_NO,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Item Code",
      selector: (row) => row.stock_CODE,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Item",
      selector: (row) => row.stock_NAME,
      sortable: true,
      width: "20rem",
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
      width: "6rem",
    },
    {
      name: "Qty Approved",
      selector: (row) => row.quantity_APPROVED,
      sortable: true,
      width: "7rem",
    },
    {
      name: "Qty Received",
      selector: (row) => row.quantity_RECEIVED,
      sortable: true,
      width: "7rem",
    },
    {
      name: "Lpo Unit Cost",
      selector: (row) =>
        row.unit_COST
          ? row.unit_COST.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "8rem",
    },
    {
      name: "Current Unit Cost",
      selector: (row) =>
        row.currSupplierPrice
          ? row.currSupplierPrice.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "8rem",
    },
    {
      name: "Invoice Cost",
      selector: (row, index) => (
        <div>
          <input
            type="number"
            className="form-control form-control-sm"
            style={{ border: "1px", borderColor: "#436396" }}
            name="lcAmountSingle"
            Value={row.lcAmountSingle}
            onChange={(e) => {
              handleDetailsInputChange(e, row, index);
            }}
            placeholder="Enter Amount"
          />
        </div>
      ),
      sortable: true,
      width: "8rem",
    },
    {
      name: "Sub Total",
      selector: (row) =>
        row.lcAmount2
          ? row.lcAmount2.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "6rem",
    },
    {
      name: "VAT",
      selector: (row) =>
        row.lcAmount2
          ? (row.lcAmount2 * row.vatRate).toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "5rem",
    },
    {
      name: "Total Cost (Incl Tax)",
      selector: (row) =>
        row.lcAmount2
          ? (row.lcAmount2 * row.vatRate + row.lcAmount2).toLocaleString(
              undefined,
              {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }
            )
          : "",
      sortable: true,
      width: "9rem",
    },
  ];

  const poDetailsColV = [
    {
      name: "Account",
      selector: (row) => row.account_CODE,
      sortable: true,
    },
    {
      name: "Account Description",
      selector: (row) =>
        allMainAccounts.filter((m) => m.accountCode === row.account_CODE)[0]
          ?.accountName,
      sortable: true,
      width: "10rem",
    },
    {
      name: "DRCR",
      selector: (row) => (
        <div>
          {row.debit_CREDIT_FLAG === "D"
            ? "DEBIT"
            : row.debit_CREDIT_FLAG === "C"
            ? "CREDIT"
            : ""}
        </div>
      ),
      sortable: true,
      width: "5rem",
    },
    {
      name: "Sub Account",
      selector: (row) => row.subaccount_CODE,
      sortable: true,
    },
    {
      name: "Account Year",
      selector: (row) => row.account_YEAR,
      sortable: true,
    },
    {
      name: "Reference.",
      selector: (row) => row.doc_REFERENCE,
      sortable: true,
    },
    // {
    //   name: 'Item Code',
    //   selector: (row) => row.stock_CODE,
    //   sortable: true,
    //   width: '6rem'
    // },
    // {
    //   name: 'Item',
    //   selector: (row) => row.stock_NAME,
    //   sortable: true,
    //   width: '20rem'
    // },
    {
      name: "Shop Code",
      selector: (row) => row.branch_CODE,
      sortable: true,
    },
    {
      name: "Shop Name",
      selector: (row) => row.branch_NAME,
      sortable: true,
    },
    {
      name: "Currency",
      selector: (row) => row.currency_CODE,
      sortable: true,
    },

    {
      name: "Amount",
      selector: (row) =>
        row.lc_AMOUNT
          ? row.lc_AMOUNT.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
    },
  ];

  const invDetailsCol = [
    {
      name: "Doc Reference",
      selector: (row) => row.doc_REFERENCE,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Item Code",
      selector: (row) => row.stock_CODE,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Item",
      selector: (row) => row.stock_NAME,
      sortable: true,
      width: "20rem",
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
      width: "6rem",
    },
    {
      name: "Qty",
      selector: (row) => row.quantity,
      sortable: true,
      width: "4rem",
    },
    {
      name: "Unit Cost",
      selector: (row) =>
        row.unit_COST
          ? row.unit_COST.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "5rem",
    },
    // {
    //   name: 'Unit Cost VAT',
    //   selector: (row) =>
    //     row.total_COST ? (row.total_COST * 0.16).toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }) : '',
    //   sortable: true,
    //   width: '7rem'
    // },
    // {
    //   name: 'Sub Total',
    //   selector: (row) =>
    //     row.total_COST ? (row.total_COST * 1.16).toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }) : '',
    //   sortable: true,
    //   width: '8rem'
    // },
    {
      name: "Invoice Unit Cost",
      selector: (row) =>
        row.inv_UNIT_COST
          ? row.inv_UNIT_COST.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "8rem",
    },
    // {
    //   name: 'Invoice VAT',
    //   selector: (row) =>
    //     row.inv_TOTAL_COST
    //       ? (row.inv_TOTAL_COST * 0.16).toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 })
    //       : '',
    //   sortable: true,
    //   width: '8rem'
    // },
    {
      name: "Total",
      selector: (row) =>
        row.inv_TOTAL_COST
          ? (
              row.inv_TOTAL_COST +
              row.inv_TOTAL_COST *
                preFilCatlq.filter((p) => p.stock_CODE === row.stock_CODE)[0]
                  ?.sale_VAT_RATE
            ).toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "8rem",
    },
  ];

  const paymentPeriodColumns = [
    {
      name: "Supplier Code",
      selector: (row) => row.supplierCode,
      sortable: true,
      // width: "6rem",
    },
    {
      name: "Name",
      selector: (row) =>
        supplierInfo.filter((m) => m.supplierCode === row.supplierCode)[0]
          ?.supplierName,
      sortable: true,
      // width: "12rem",
    },
    {
      name: "Instalments",
      selector: (row) => row.instalId,
      sortable: true,
      // width: "6rem",
    },
    {
      name: "Duration in Days",
      selector: (row) => row.durationDays,
      sortable: true,
      // width: "10rem",
    },

    {
      name: "Payment Percentage",
      selector: (row) => row.instalPerc,
      sortable: true,
      // width: "6rem",
    },
    {
      name: "With Total VAT",
      selector: (row) => row.withTotalVatYn,
      sortable: true,
      // width: "7rem",
    },
  ];

  let errorMessages = [
    {
      id: "NOPERIOD",
      title: "No Period",
      message:
        "No period has been set for the date specified in this transaction",
    },
    {
      id: "FULLYUTILIZED",
      title: "Fully Utilized",
      message: "Bill/Invoice alrready fully utilized",
    },
    {
      id: "NOSUBACCOUNT",
      title: "No Subaccount",
      message:
        "In the payment details section, you have used a control account. Please specify the corresponding sub accounts ",
    },
    {
      id: "NOCURRENT",
      title: "No Current Period",
      message: "No current period has been set in accounts setup",
    },
    {
      id: "OVERLAPPING",
      title: "Overlapping Periods",
      message:
        "The date specified exists in more than one period in accounts setup",
    },
    {
      id: "CLOSED",
      title: "Period Closed",
      message:
        "The period for the specified date has been closed in accounts setup",
    },
    {
      id: "INVALID",
      title: "Invalid Period",
      message:
        "Invalid period for the date specified. Please check accounts setup",
    },

    {
      id: "WRONGAMOUNTS",
      title: "Unmatching Amounts",
      message: "Local currency and foreign currency figures do not tally",
    },
    {
      id: "MORECURRENT",
      title: "More than One Current Period",
      message: "More than one current period set. Unable to proceed",
    },

    {
      id: "INSUFFICIENT",
      title: "No Privileges",
      message:
        "Insufficient priviledges to approve this transaction. Please contact your Systems Administrator",
    },
  ];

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

  const updateCreditAmount = (val) => {
    const tot = orderDetails.reduce(
      (sum, paymentDetail) => sum + parseFloat(paymentDetail.lcAmount2 || 0),
      0
    );
    const cAmt = Number(tot) - Number(val);
    const vat = cAmt ? cAmt * 0.16 : 0;
    const tCAmt = Number(cAmt) + Number(vat);
    setEditPayment((prevState) => ({
      ...prevState,
      invAmount: tot ? Number(tCAmt?.toFixed(2)) : 0,
    }));
  };

  useEffect(() => {
    fetchInvoiceHeaders(cmpId);
    fetchInvoiceTranTypes(cmpId);
    fetchBranches();
    fetchPaymentTranTypes(cmpId);
    fetchPaymentMethods();
    fetchMainAccounts(cmpId);
    showSuppliers(cmpId);
    fetchDefaultAccounts(cmpId);
    fetchUserRights(sst_Id, user?.username, cmpId);
    fetchCataloguePeriods(cmpId);
  }, [cmpId, sst_Id, user.id, user?.username]);

  useEffect(() => {
    const result = invoiceHeaders.filter((item) => {
      if (!searchInvoiceInfo.includes("\\")) {
        return (
          (item.vendor_INVOICE_NO &&
            item.vendor_INVOICE_NO
              .toString()
              .toLowerCase()
              .match(searchInvoiceInfo.toLowerCase())) ||
          (item.doc_REFERENCE &&
            item.doc_REFERENCE
              .toString()
              .toLowerCase()
              .match(searchInvoiceInfo.toLowerCase())) ||
          (item.supplier_CODE &&
            item.supplier_CODE
              .toString()
              .toLowerCase()
              .match(searchInvoiceInfo.toLowerCase())) ||
          (item.payee_NAME &&
            item.payee_NAME
              .toLowerCase()
              .match(searchInvoiceInfo.toLowerCase())) ||
          (item.mode_OF_PAYMENT &&
            item.mode_OF_PAYMENT
              .toLowerCase()
              .match(searchInvoiceInfo.toLowerCase()))
        );
      } else {
        return "";
      }
    });
    setFilteredInvoices(result);
  }, [invoiceHeaders, searchInvoiceInfo]);

  useEffect(() => {
    const result = paymentHeaders.filter((item) => {
      if (!searchPaymentInfo.includes("\\")) {
        return (
          (item.tran_CODE &&
            item.tran_CODE
              .toString()
              .toLowerCase()
              .match(searchPaymentInfo.toLowerCase())) ||
          (item.phd_ID &&
            item.phd_ID
              .toString()
              .toLowerCase()
              .match(searchPaymentInfo.toLowerCase())) ||
          (item.invoice_PHD_ID &&
            item.invoice_PHD_ID
              .toString()
              .toLowerCase()
              .match(searchPaymentInfo.toLowerCase())) ||
          (item.supplier_NAME &&
            item.supplier_CODE
              .toString()
              .toLowerCase()
              .match(searchPaymentInfo.toLowerCase())) ||
          (item.payee_NAME &&
            item.payee_NAME
              .toLowerCase()
              .match(searchPaymentInfo.toLowerCase())) ||
          (item.mode_OF_PAYMENT &&
            item.mode_OF_PAYMENT
              .toLowerCase()
              .match(searchPaymentInfo.toLowerCase()))
        );
      } else {
        return "";
      }
    });
    setFilteredPayments(result);
  }, [paymentHeaders, searchPaymentInfo]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === "lcAmount") {
      const parsedAmount = parseFloat(value) || 0;
      if (parsedAmount > newAmount) {
        setEditPayment((prevState) => ({ ...prevState, [name]: newAmount }));
        customAlert(
          "Invoice Amount can not be greater than LPO Balance",
          "warning"
        );
      } else setEditPayment((prevState) => ({ ...prevState, [name]: value }));
    } else if (name === "recievedDiscount") {
      updateCreditAmount(value);
      setEditPayment((prevState) => ({ ...prevState, [name]: value }));
    } else setEditPayment((prevState) => ({ ...prevState, [name]: value }));
  };

  const handleInputChange2 = (e) => {
    const { name, value } = e.target;
    if (name === "lcAmount") {
      const parsedAmount = parseFloat(value) || 0;
      if (parsedAmount > pendingInv) {
        customAlert(
          "Invoice Amount can not be greater than LPO Balance",
          "warning"
        );
      }
    }
    setEditPayment((prevState) => ({ ...prevState, [name]: value }));
  };

  const handleInputChange3 = (e) => {
    const { name, value } = e.target;
    if (name === "lcAmount") {
      const parsedAmount = parseFloat(value) || 0;
      if (parsedAmount > invoiceBalance) {
        setEditPayment((prevState) => ({
          ...prevState,
          [name]: invoiceBalance,
        }));
        customAlert(
          "Payment Amount can not be greater than Invoice Balance",
          "warning"
        );
      } else setEditPayment((prevState) => ({ ...prevState, [name]: value }));
    } else if (name !== "lcAmount") {
      setEditPayment((prevState) => ({ ...prevState, [name]: value }));
    } else return;
  };

  const handleDetailsInputChange = (e, row, index) => {
    const { name, value } = e.target;
    if (name === "lcAmountSingle") {
      const parsedAmount = parseFloat(value) || 0;
      const rowAmount = parseFloat(row.currSupplierPrice) || 0;
      const qty = parseFloat(row.quantity_RECEIVED) || 0;
      if (parsedAmount > rowAmount) {
        const totAmount = rowAmount * qty;
        const vatAmount = totAmount * row.vatRate;
        const tAmount = totAmount + totAmount * row.vatRate;
        setOrderDetails((prevDetails) =>
          prevDetails.map((detail, idx) =>
            idx === index
              ? {
                  ...detail,
                  lcAmount2: totAmount,
                  lcAmountSingle: rowAmount,
                  totalValue: tAmount,
                  vatAmount: vatAmount,
                  vatRate: row.vatRate,
                }
              : detail
          )
        );
        customAlert(
          "Invoice unit cost is greater than Current unit cost, system will automatically use current unit cost",
          "warning"
        );
      } else {
        const totAmount2 = parsedAmount * qty;
        const vatAmount = totAmount2 * row.vatRate;
        const tAmount = totAmount2 + totAmount2 * row.vatRate;
        setOrderDetails((prevDetails) =>
          prevDetails.map((detail, idx) =>
            idx === index
              ? {
                  ...detail,
                  lcAmount2: totAmount2,
                  lcAmountSingle: parsedAmount,
                  totalValue: tAmount,
                  vatAmount: vatAmount,
                  vatRate: row.vatRate,
                }
              : detail
          )
        );
      }
    } else if (name !== "lcAmountSingle") {
      const parsedAmount = parseFloat(value) || 0;
      const qty = parseFloat(row.quantity_RECEIVED) || 0;
      const totAmount2 = parsedAmount * qty;
      setOrderDetails((prevDetails) =>
        prevDetails.map((detail, idx) =>
          idx === index
            ? { ...detail, lcAmount2: totAmount2, lcAmountSingle: parsedAmount }
            : detail
        )
      );
    } else return;
  };

  const validateInv = (e) => {
    e.preventDefault();
    if (currPayH.tranCode === "52002") {
      let val = orderDetails.reduce(
        (sum, paymentDetail) => sum + parseFloat(paymentDetail.totalValue || 0),
        0
      );
      if (
        parseFloat(editPayment.invAmount || 0) === 0 &&
        parseFloat(val || 0) === 0
      ) {
        customAlert("Invoice Amount can not be zero", "warning");
      } else if (editPayment.invAmount > newAmount || val > newAmount) {
        sweetAlertHandler(
          "Invoice Amount is greater than LPO Balance, This will require higher level approval. Click ok to preceed",
          "INV"
        );
      } else {
        createInvoceHeader();
      }
    } else {
      if (!orderDetails[0]?.accountCode) {
        customAlert("Select account to debit", "warning");
      } else if (!orderDetails[0]?.lcAmount2) {
        customAlert("Enter the invoice amount to debit", "warning");
      } else if (!orderDetails[0]?.debitCreditFlag) {
        customAlert(
          "Specify whether to debit or credit invoice detail amount",
          "warning"
        );
      } else if (editPayment.lcAmount2 !== orderDetails[0]?.lcAmount2) {
        customAlert(
          "Total amount of invoice details does not match the invoice amount",
          "warning"
        );
      } else {
        createInvoceHeader();
      }
    }
  };

  const createInvoceHeader = () => {
    setLoading(true);
    var data1 = {
      cmpId: cmpId,
      tranCode: currPayH.tranCode,
      docDate: moment().format("DD-MMM-YYYY"),
      accountYear: new Date().getFullYear(),
    };
    UserService.getPaymentDocNumber(data1)
      .then((re) => {
        let msg = re.data;
        if (
          msg === "EXHAUSTED" ||
          msg === "DUPLICATE DATES" ||
          msg === "NO SERIAL"
        ) {
          let err =
            msg === "EXHAUSTED"
              ? "You have exhausted your serial numbers"
              : msg === "DUPLICATE DATES"
              ? "You have more than one date specified for the selected tran code, doc date, and accout year"
              : "No serial number specified for the selected tran code";
          customAlert(err, "error");
          setLoading(false);
          return;
        } else {
          let val = editPayment.invAmount
            ? editPayment.invAmount
            : orderDetails.reduce(
                (sum, paymentDetail) =>
                  sum + parseFloat(paymentDetail.totalValue || 0),
                0
              );
          let detailVal = orderDetails.reduce(
            (sum, paymentDetail) =>
              sum + parseFloat(paymentDetail.lcAmount2 || 0),
            0
          );
          let detailVat = orderDetails.reduce(
            (sum, paymentDetail) =>
              sum + parseFloat(paymentDetail.vatAmount || 0),
            0
          );
          let detailVatRate = orderDetails[0]?.vatRate;
          let val2 =
            editPayment.lcAmount2 -
            (parseFloat(editPayment.recievedDiscount) || 0);
          const data = {
            cmpId: cmpId,
            accountYear: new Date().getFullYear(),
            tranCode: currPayH.tranCode,
            currencyCode: "KES",
            docNumber: msg,
            docDate: moment().format("YYYY-MM-DDTHH:mm:ss"),
            lcAmount: editPayment.lcAmount2 > 0 ? val2 * 1.16 : val,
            fcAmount: editPayment.lcAmount2 > 0 ? val2 * 1.16 : val,
            branchCode: editPayment.branchCode,
            departmentCode: editPayment.departmentCode,
            subaccountCode: editPayment.supplierCode,
            accountCode: currPayH.accountCode,
            docReference: editPayment.poNumber ? editPayment.poNumber : msg,
            remarks: editPayment.remarks,
            modeofPayment: editPayment.paramCode,
            payeeName: editPayment.payeeName
              ? editPayment.payeeName
              : editPayment.supplierName,
            debitCreditFlag: "C",
            vendorInvoiceNo: editPayment.vendorInvoiceNo,
            invoiceDate: editPayment.invoiceDate,
            consignmentNo: editPayment.consignmentNo,
            consignmentDate: editPayment.consignmentDate,
            deliveryNoteNo: editPayment.deliveryNoteNo,
            deliveryNoteDate: editPayment.deliveryNoteDate,
            createdBy: user?.username,
          };
          UserService.postPaymentHeaders(data)
            .then((res) => {
              if (res.data.tranCode === "52002") {
                attachInvoiceDetails(
                  res.data,
                  detailVal,
                  detailVat,
                  detailVatRate
                );
              } else {
                attachUtilInvoiceDetails(res.data, val2);
              }
            })
            .catch((e) => {
              console.log(e);
              setLoading(false);
            });
        }
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
        return;
      });
  };

  const attachInvoiceDetails = async (
    res,
    detailVal,
    detailVat,
    detailVatRate
  ) => {
    const vat =
      editPayment.recievedDiscount > 0
        ? (Number(detailVal) - parseFloat(editPayment.recievedDiscount || 0)) *
          detailVatRate
        : Number(detailVat);
    const data1 = {
      pdtPhdId: res.phdId,
      cmpId: cmpId,
      accountYear: res.accountYear,
      tranCode: res.tranCode,
      docNumber: res.docNumber,
      docReference: res.docReference,
      accountCode: currPayH.otherAccountCode,
      subaccountCode: res.subaccountCode,
      branchCode: res.branchCode,
      currencyCode: res.currencyCode,
      debitCreditFlag: "D",
      lcAmount: detailVal,
      fcAmount: detailVal,
      remarks: res.remarks,
      createdBy: user?.username,
    };
    const data2 = {
      pdtPhdId: res.phdId,
      cmpId: cmpId,
      accountYear: res.accountYear,
      tranCode: res.tranCode,
      docNumber: res.docNumber,
      docReference: res.docReference,
      accountCode: defaultAcc[0]?.defaultVatAcc,
      subaccountCode: res.subaccountCode,
      branchCode: res.branchCode,
      currencyCode: res.currencyCode,
      debitCreditFlag: "D",
      fcAmount: vat,
      lcAmount: vat,
      remarks: res.remarks,
      createdBy: user?.username,
    };
    const data3 = {
      pdtPhdId: res.phdId,
      cmpId: cmpId,
      accountYear: res.accountYear,
      tranCode: res.tranCode,
      docNumber: res.docNumber,
      docReference: res.docReference,
      accountCode: defaultAcc[0]?.defaultDiscountAcc,
      subaccountCode: res.subaccountCode,
      branchCode: res.branchCode,
      currencyCode: res.currencyCode,
      debitCreditFlag: "C",
      lcAmount: editPayment.recievedDiscount,
      fcAmount: editPayment.recievedDiscount,
      remarks: res.remarks,
      createdBy: user?.username,
    };

    await UserService.postPaymentDetails(data1)
      .then((response) => {
        UserService.postPaymentDetails(data2)
          .then((response2) => {
            Number(editPayment.recievedDiscount) > 0
              ? UserService.postPaymentDetails(data3)
                  .then((response3) => {
                    orderDetails.map(async (detail, index, row) => {
                      const data = {
                        pptPhdId: res.phdId,
                        cmpId: cmpId,
                        accountYear: res.accountYear,
                        tranCode: res.tranCode,
                        docNumber: res.docNumber,
                        docReference: res.docReference,
                        accountCode: currPayH.otherAccountCode,
                        subaccountCode: res.subaccountCode,
                        branchCode: res.branchCode,
                        currencyCode: res.currencyCode,
                        debitCreditFlag: "D",
                        fcAmount: detail.total_COST,
                        lcAmount: detail.total_COST,
                        stockCode: detail.stock_CODE,
                        quantity: detail.quantity_RECEIVED,
                        // unitCost: detail.unit_COST,
                        unitCost: detail.currSupplierPrice,
                        totalCost:
                          Number(detail.quantity_RECEIVED) *
                          Number(detail.currSupplierPrice),
                        invUnitCost: detail.lcAmountSingle,
                        invTotalCost: detail.lcAmount2,
                        gaaNo: detail.gaa_NO,
                        remarks: res.remarks,
                        createdBy: user?.username,
                      };
                      await UserService.postPaymentParticulars(data)
                        .then((res) => {
                          if (index + 1 === row.length) {
                            customAlert(
                              "Invoice Saved Successfully",
                              "success"
                            );
                            fetchInvoiceHeaders(cmpId);
                            setIsOpen1(false);
                            setIsOpen3(false);
                            setLoading(false);
                          }
                        })
                        .catch((e) => {
                          console.log(e);
                          setLoading(false);
                          customAlert(
                            "Payment particulars failed to save",
                            "error"
                          );
                        });
                    });
                  })
                  .catch((e) => {
                    console.log(e);
                    setLoading(false);
                    customAlert("Payment discount failed to save", "error");
                  })
              : orderDetails.map(async (detail, index, row) => {
                  const data = {
                    pptPhdId: res.phdId,
                    cmpId: cmpId,
                    accountYear: res.accountYear,
                    tranCode: res.tranCode,
                    docNumber: res.docNumber,
                    docReference: res.docReference,
                    accountCode: currPayH.otherAccountCode,
                    subaccountCode: res.subaccountCode,
                    branchCode: res.branchCode,
                    currencyCode: res.currencyCode,
                    debitCreditFlag: "D",
                    fcAmount: detail.total_COST,
                    lcAmount: detail.total_COST,
                    stockCode: detail.stock_CODE,
                    quantity: detail.quantity_RECEIVED,
                    // unitCost: detail.unit_COST,
                    unitCost: detail.currSupplierPrice,
                    totalCost:
                      Number(detail.quantity_RECEIVED) *
                      Number(detail.currSupplierPrice),
                    invUnitCost: detail.lcAmountSingle,
                    invTotalCost: detail.lcAmount2,
                    gaaNo: detail.gaa_NO,
                    remarks: res.remarks,
                    createdBy: user?.username,
                  };
                  await UserService.postPaymentParticulars(data)
                    .then((res) => {
                      if (index + 1 === row.length) {
                        customAlert("Invoice Saved Successfully", "success");
                        fetchInvoiceHeaders(cmpId);
                        setIsOpen1(false);
                        setIsOpen3(false);
                        setLoading(false);
                      }
                    })
                    .catch((e) => {
                      console.log(e);
                      setLoading(false);
                      customAlert(
                        "Payment particulars failed to save",
                        "error"
                      );
                    });
                });
          })
          .catch((e) => {
            console.log(e);
            setLoading(false);
            customAlert("Payment vat failed to save", "error");
          });
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
        customAlert("Payment debit details failed to save", "error");
      });
  };

  const attachUtilInvoiceDetails = async (res, val2) => {
    const data2 = {
      pdtPhdId: res.phdId,
      cmpId: cmpId,
      accountYear: res.accountYear,
      tranCode: res.tranCode,
      docNumber: res.docNumber,
      docReference: res.docReference,
      accountCode: defaultAcc[0]?.defaultDiscountAcc,
      subaccountCode: res.subaccountCode,
      branchCode: res.branchCode,
      currencyCode: res.currencyCode,
      debitCreditFlag: "C",
      lcAmount: editPayment.recievedDiscount,
      fcAmount: editPayment.recievedDiscount,
      remarks: res.remarks,
      createdBy: user?.username,
    };
    const data1 = {
      pdtPhdId: res.phdId,
      cmpId: cmpId,
      accountYear: res.accountYear,
      tranCode: res.tranCode,
      docNumber: res.docNumber,
      docReference: res.docReference,
      accountCode: defaultAcc[0]?.defaultVatAcc,
      subaccountCode: res.subaccountCode,
      branchCode: res.branchCode,
      currencyCode: res.currencyCode,
      debitCreditFlag: "D",
      fcAmount: val2 * 0.16,
      lcAmount: val2 * 0.16,
      remarks: res.remarks,
      createdBy: user?.username,
    };
    orderDetails.map(async (detail, index, row) => {
      const data = {
        pdtPhdId: res.phdId,
        cmpId: cmpId,
        accountYear: res.accountYear,
        tranCode: res.tranCode,
        docNumber: res.docNumber,
        docReference: res.docReference,
        accountCode: detail.accountCode,
        subaccountCode: res.subaccountCode,
        branchCode: res.branchCode,
        currencyCode: res.currencyCode,
        debitCreditFlag: detail.debitCreditFlag,
        lcAmount: Number(detail.lcAmount2),
        fcAmount: Number(detail.lcAmount2),
        remarks: res.remarks,
        createdBy: user?.username,
      };
      await UserService.postPaymentDetails(data)
        .then((res2) => {
          if (index + 1 === row.length) {
            UserService.postPaymentDetails(data1)
              .then((res3) => {
                if (Number(editPayment.recievedDiscount) > 0) {
                  UserService.postPaymentDetails(data2)
                    .then((res4) => {
                      fetchInvoiceHeaders(cmpId);
                      setIsOpen1(false);
                      setIsOpen3(false);
                      setLoading(false);
                      customAlert("Invoice Saved Successfully", "success");
                    })
                    .catch((e) => {
                      console.log(e);
                      setLoading(false);
                      customAlert("Payment dicount failed to save", "error");
                    });
                } else {
                  fetchInvoiceHeaders(cmpId);
                  setIsOpen1(false);
                  setIsOpen3(false);
                  setLoading(false);
                  customAlert("Invoice Saved Successfully", "success");
                }
              })
              .catch((e) => {
                console.log(e);
                setLoading(false);
                customAlert("Payment vat failed to save", "error");
              });
          }
        })
        .catch((e) => {
          console.log(e);
          setLoading(false);
          customAlert("Payment details failed to save", "error");
        });
    });
  };

  async function fetchInvoiceHeaders(cmpId) {
    try {
      const response = await UserService.getInvoiceHeaders(cmpId);
      setInvoiceHeaders(response.data);
      console.log(response.data);
    } catch (error) {
      console.error("Error fetching invoice headers:", error);
    }
  }

  const getShopOrderD = (phd, lc) => {
    var data = {
      cmpId: cmpId,
      userId: user?.id,
      approvalStatus: "APPROVED",
      phdId: phd,
    };
    UserService.getPoReportDetailsByPhd(data)
      .then((response) => {
        setOrderDetails(response.data);
        let newArr = [];
        response.data.map(async (s) => {
          let tempRes = preFilCatlq.filter(
            (p) => p.stock_CODE === s.stock_CODE
          );
          Array.prototype.push.apply(newArr, tempRes);
          setSelectedItems(newArr);
        });

        newArr.map(async (s) => {
          setOrderDetails((prevDetails) =>
            prevDetails.map((d) =>
              d.stock_CODE === s.stock_CODE
                ? {
                    ...d,
                    currSupplierPrice: s.supplier_PRICE,
                    vatRate: s.sale_VAT_RATE,
                  }
                : d
            )
          );
        });

        const tot = response.data.reduce(
          (sum, paymentDetail) =>
            sum +
            parseFloat(
              paymentDetail.quantity_RECEIVED * paymentDetail.unit_COST || 0
            ),
          0
        );
        setEditPayment((prevState) => ({
          ...prevState,
          lcAmount: lc > tot ? tot?.toFixed(2) : lc,
        }));
      })
      .catch((e) => {
        console.log(e);
      });
  };

  async function fetchInvoiceTranTypes(id) {
    try {
      const response = await UserService.getInvoiceTransactionCodes(id);
      setInvoiceTranTypes(response.data);
    } catch (error) {
      console.error("Error fetching Invoice transaction codes:", error);
    }
  }

  const fetchShopApprovedPos = (code, po) => {
    var data = { cmpId: cmpId, userId: user?.id, supplierCode: code };
    UserService.getPoHBalnce(data)
      .then((response) => {
        setOurRefDetails(
          response.data.filter(
            (s) => parseFloat(parseFloat(s.po_BALANCE || 0).toFixed(2)) > 0
          )
        );
        let pob = po
          ? parseFloat(
              parseFloat(
                response.data.filter((s) => s.po_NUMBER === po)[0]
                  ?.po_BALANCE || 0
              ).toFixed(2)
            )
          : 0;
        setPobBalance(pob);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  async function fetchBranches() {
    try {
      const response = await UserService.getBranches();
      setBranches(response.data);
    } catch (error) {
      console.error("Error fetching transaction codes:", error);
    }
  }

  const editPaymentDetails = async (res, d) => {
    setControlView(d);
    const fetchedBalance = await fetchInvoiceBalance(res.phdId || res.phd_ID);
    fetchShopApprovedPos(
      res.subaccountCode || res.subaccount_CODE,
      res.docReference || res.doc_REFERENCE
    );
    if (fetchedBalance === null) return;
    setInvoiceBalance(parseFloat(fetchedBalance) || 0);
    setInvoiceAmount(parseFloat(res.lcAmount || res.lc_AMOUNT) || 0);
    try {
      if (d === "V") {
        setIsOpen3(true);
        setOurRefDetails([]);
        const headerId = await UserService.getPaymentHeaderByHeaderId(
          res.phd_ID
        );
        if (headerId && headerId.data) {
          setEditPayment(headerId.data);
          setPendingInvBal(headerId.data.lc_AMOUNT);
          setCurrPayH(
            invoiceTranTypes.filter((i) => i.tranCode === res.tran_CODE)[0]
          );
        }
        var data = { phdId: res.phd_ID, userId: user?.id, cmpId: cmpId };
        const details = await UserService.getPaymentDetailsByHeaderId(data);
        const particulars = await UserService.getPaymentParticularByHeaderId(
          data
        );

        if (details && details.data) {
          setOrderDetails(details.data);
          setParticulars(particulars.data);
        } else {
          setOrderDetails([]);
        }
      } else if (d === "E") {
        setEditPayment((prevState) => ({
          ...prevState,
          payeeName: res.supplier_NAME,
          supplierName: res.supplier_NAME,
          lcAmount: res.total_COST * 0.16 + res.total_COST,
          fcAmount: res.total_COST * 0.16 + res.total_COST,
          poBalance: res.po_BALANCE,
          branchCode: res.branch_CODE,
          branchName: res.branch_NAME,
        }));
        getShopOrderD(res.phd_ID, "");
      } else if (d === "P") {
        setIsOpen2(true);
        const headerId = await UserService.getPaymentHeaderByHeaderId(
          res.phd_ID
        );
        if (headerId && headerId.data) {
          setEditPayment(headerId.data);
          setCurrPayH(
            invoiceTranTypes.filter((i) => i.tranCode === res.tran_CODE)
          );
        }
        var data2 = { phdId: res.phd_ID, userId: user?.id, cmpId: cmpId };
        const details = await UserService.getPaymentDetailsByHeaderId(data2);

        if (details && details.data) {
          const allItems = details.data;
          setOrderDetails(allItems);
        } else {
          setOrderDetails([]);
        }
      } else if (d === "PV") {
        setIsOpen4(true);
        const headerId = await UserService.getPaymentHeaderByHeaderId(
          res.phd_ID
        );
        if (headerId && headerId.data) {
          setEditPayment(headerId.data);
          setCurrPayH(
            invoiceTranTypes.filter((i) => i.tranCode === res.tran_CODE)
          );
        }

        var data3 = { phdId: res.phd_ID, userId: user?.id, cmpId: cmpId };
        const details = await UserService.getPaymentDetailsByHeaderId(data3);

        if (details && details.data) {
          const allItems = details.data;
          setOrderDetails(allItems);
        } else {
          setOrderDetails([]);
        }
      }
    } catch (error) {
      console.error("Error fetching payment header or details:", error);
      setOrderDetails([]);
    }
  };

  const handleSaveChanges = async (e) => {
    e.preventDefault();
    try {
      const phdId = editPayment.phdId || editPayment.phd_ID;
      if (phdId) {
        await UserService.putPaymentHeaders(phdId, editPayment).then((res) => {
          customAlert("Payment Updated Successfully", "success");
          fetchInvoiceHeaders(cmpId);
          setIsOpen1(false);
          setIsOpen3(false);
          setLoading(false);
        });
      } else {
        customAlert("Payment ID is undefined or invalid", "error");
      }
    } catch (error) {
      console.error("Error saving payment header:", error);
    }
  };

  // const deleteInvDetails = async (resData) => {
  //   var data = { phdId: resData.phdId, cmpId: cmpId };
  //   await UserService.deletePaymentDetails(data)
  //     .then((response) => {
  //       console.log(response.data);
  //       attachInvoiceDetails(resData);
  //     })
  //     .catch((e) => {
  //       console.log(e);
  //     });
  // };

  const updateApprovalStatus = async (e, phdId, status) => {
    e.preventDefault();
    if (editPayment.createdBy === user?.username && status === "A") {
      let st = status === "A" ? "APPROVE" : "DECLINE";
      customAlert(`You can not ${st} the record you created`, "warning");
    } else
      try {
        const detailsLcAmount = orderDetails
          .filter(
            (invDetail) =>
              invDetail.pdt_PHD_ID === phdId &&
              invDetail.debit_CREDIT_FLAG === "D"
          )
          .reduce(
            (sum, invDetail) => sum + parseFloat(invDetail.lc_AMOUNT || 0),
            0
          );
        const detailsLcAmountCredit = orderDetails
          .filter(
            (invDetail) =>
              invDetail.pdt_PHD_ID === phdId &&
              invDetail.debit_CREDIT_FLAG === "C"
          )
          .reduce(
            (sum, invDetail) => sum + parseFloat(invDetail.lc_AMOUNT || 0),
            0
          );

        const headerLcAmount = parseFloat(
          parseFloat(editPayment.lcAmount || 0).toFixed(2)
        );
        let diff =
          parseFloat(parseFloat(detailsLcAmount || 0).toFixed(2)) -
          parseFloat(parseFloat(detailsLcAmountCredit || 0).toFixed(2));

        if (diff !== headerLcAmount && status === "A") {
          customAlert(
            "Approval failed: The Invoice amount must match the paid amount.",
            "warning"
          );
          return;
        }

        if (phdId) {
          let date1 = new Date(editPayment.docDate);
          let date2 = moment(date1).format("DD-MMM-YYYY");
          var data = {
            invoicePhdId: editPayment.invoicePhdId
              ? editPayment.invoicePhdId
              : 0,
            phdID: phdId,
            docDate: date2,
            cmpId: cmpId,
            user: user?.username,
            tranCode: editPayment.tranCode,
            lcAmount: editPayment.lcAmount,
            action: status,
          };
          UserService.approvePaymentHeader(data)
            .then((res) => {
              let msg = res.data.trim();

              if (msg === "SUCCESSFUL") {
                let m =
                  status === "A"
                    ? "Approved successfully"
                    : " Declined successfully";
                customAlert(m, "success");
                fetchInvoiceHeaders(cmpId);
                setIsOpen3(false);
              } else {
                let rq = errorMessages.filter((item) => item.id === msg);
                failureHandler({
                  title: rq[0].title,
                  type: "danger",
                  text: rq[0].message,
                });
              }
            })
            .catch((e) => {
              console.log(e);
            });
        } else {
          console.error("Error: Payment ID is undefined or invalid");
        }
      } catch (error) {
        console.error("Error updating payment status:", error);
        customAlert("Error saving payment status", "error");
      }
  };

  const fetchInvoiceBalance = async (phdId) => {
    try {
      const getBalance = { phdId };
      const res = await UserService.getInvoiceBalance(getBalance);
      return res.data;
    } catch (e) {
      console.log(e);
      setLoading(false);
      return null;
    }
  };

  const verifyPayment = (e) => {
    e.preventDefault();

    let totalAmount = 0;
    for (const detail of orderDetails) {
      const { lcAmount2: detailLcAmount, debitCreditFlag } = detail;
      const amount = parseFloat(detailLcAmount || 0) || 0;

      totalAmount += debitCreditFlag === "D" ? amount : -amount;
    }

    if (read) {
      if (editPayment.lcAmount2 <= 0) {
        customAlert("Payment amount cannot be 0 or less", "warning");
      } else if (!editPayment.paramCode) {
        customAlert("mode of payment not selected", "warning");
      } else if (totalAmount > editPayment.lcAmount2) {
        customAlert(
          `Total amount of payment details exceeds the remaining balance. Remaining balance: ${editPayment.lcAmount2}`,
          "warning"
        );
      } else if (totalAmount !== parseFloat(editPayment.lcAmount2 || 0)) {
        customAlert(
          `Total amount of payment details (${totalAmount.toFixed(
            2
          )}) does not match the paid amount (${parseFloat(
            editPayment.lcAmount2 || 0
          ).toFixed(2)}).`,
          "warning"
        );
      } else createPaymentHeader();
    } else if (!read) {
      if (editPayment.lcAmount <= 0) {
        customAlert("Payment amount cannot be 0 or less", "warning");
      } else if (!editPayment.paramCode) {
        customAlert("mode of payment not selected", "warning");
      } else if (editPayment.lcAmount > invoiceBalance) {
        customAlert(
          `Payment amount cannot exceed the remaining balance on the invoice. Remaining balance: ${invoiceBalance?.toFixed(
            2
          )}`,
          "warning"
        );
      } else createPaymentHeader();
    }
  };

  const createPaymentHeader = async () => {
    var data2 = {
      cmpId: cmpId,
      tranCode: currPayH.tranCode,
      docDate: moment().format("DD-MMM-YYYY"),
      accountYear: new Date().getFullYear(),
    };
    setLoading(true);
    UserService.getPaymentDocNumber(data2)
      .then((re) => {
        let msg = re.data;
        if (
          msg === "EXHAUSTED" ||
          msg === "DUPLICATE DATES" ||
          msg === "NO SERIAL"
        ) {
          let err =
            msg === "EXHAUSTED"
              ? "You have exhausted your serial numbers"
              : msg === "DUPLICATE DATES"
              ? "You have more than one date specified for the selected tran code, doc date, and accout year"
              : "No serial number specified for the selected tran code";
          customAlert(err, "error");
          setLoading(false);
          return;
        } else {
          const name = "docNumber";
          const value = msg;
          setEditPayment({ ...editPayment, [name]: value });
          const data = {
            cmpId: cmpId,
            accountYear: editPayment.accountYear || data2.accountYear,
            tranCode: editPayment.tranCode,
            currencyCode: "KES",
            docNumber: msg,
            docDate: moment().format("YYYY-MM-DDTHH:mm:ss"),
            fcAmount:
              editPayment.lcAmount2 > 0
                ? editPayment.lcAmount2
                : editPayment.lcAmount,
            lcAmount:
              editPayment.lcAmount2 > 0
                ? editPayment.lcAmount2
                : editPayment.lcAmount,
            branchCode: editPayment.branchCode,
            departmentCode: editPayment.departmentCode,
            subaccountCode: editPayment.subaccountCode,
            accountCode: editPayment.accountCodeNew,
            docReference: editPayment.docReference,
            remarks: editPayment.remarks,
            modeofPayment: editPayment.paramCode,
            payeeName: editPayment.payeeName,
            debitCreditFlag: "C",
            custRef: editPayment.custRef,
            ourRef: editPayment.custRef,
            invoicePhdId: editPayment.phdId,
            createdBy: user?.username,
          };

          UserService.postPaymentHeaders(data)
            .then((res) => {
              read
                ? attachUtilPaymentDetails(res.data)
                : attachPaymentDetails(res.data);
            })
            .catch((e) => {
              console.log(e);
              setLoading(false);
            });
        }
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
        return;
      });
  };

  const attachPaymentDetails = async (res) => {
    try {
      const data = {
        pdtPhdId: res.phdId,
        cmpId: cmpId,
        accountYear: res.accountYear,
        tranCode: res.tranCode,
        docNumber: res.docNumber,
        docReference: res.docReference,
        accountCode: editPayment.accountCode,
        subaccountCode: res.subaccountCode,
        departmentCode: res.departmentCode,
        currencyCode: res.currencyCode,
        branchCode: res.branchCode,
        debitCreditFlag: "D",
        // debitCreditFlag: p.debit_CREDIT_FLAG === 'D' ? 'C' : 'D',
        fcAmount: res.fcAmount,
        lcAmount: res.lcAmount,
        remarks: res.remarks,
      };

      await UserService.postPaymentDetails(data)
        .then((res) => {
          customAlert("Payment Details Saved Successfully", "success");
          setLoading(false);
          setIsOpen2(false);
          setRead(false);
        })
        .catch((e) => {
          console.log(e);
          setLoading(false);
        });
    } catch (error) {
      console.error("Error saving some payment details:", error);
      customAlert("Some payment details failed to save", "error");
      throw error;
    }
  };

  const attachUtilPaymentDetails = async (res) => {
    orderDetails.map(async (p) => {
      const data = {
        pdtPhdId: res.phdId,
        cmpId: cmpId,
        accountYear: res.accountYear,
        tranCode: res.tranCode,
        docNumber: res.docNumber,
        docReference: res.docReference,
        accountCode: p.accountCode,
        subaccountCode: p.subaccountCode,
        debitCreditFlag: p.debitCreditFlag,
        departmentCode: res.departmentCode,
        currencyCode: res.currencyCode,
        branchCode: res.branchCode,
        fcAmount: p.lcAmount2,
        lcAmount: p.lcAmount2,
        remarks: res.remarks,
      };

      await UserService.postPaymentDetails(data)
        .then((res) => {
          customAlert("Payment Details Saved Successfully", "success");
          setLoading(false);
          setIsOpen2(false);
          setRead(false);
        })
        .catch((e) => {
          console.log(e);
          setLoading(false);
        });
    });
  };

  async function fetchPaymentTranTypes(id) {
    try {
      const response = await UserService.getPaymentTransactionCodes(id);
      setPaymentTranTypes(response.data);
    } catch (error) {
      console.error("Error fetching transaction codes:", error);
    }
  }

  async function fetchPaymentMethods() {
    try {
      const response = await UserService.getPaymentModes();
      setPaymentMethods(response.data);
    } catch (error) {
      console.error("Error fetching payment methods:", error);
    }
  }

  const fetchMainAccounts = async (id) => {
    await UserService.getMainAccountsByCmpId(id)
      .then((res) => {
        // setMainAccounts(response.data.filter((a) => a.cashBankYn === 'Y'));
        setAllMainAccounts(res.data);
      })

      .catch((e) => {
        console.log(e);
      });
  };

  const handleMainAccountChange = async (e) => {
    const accountCode = e.target.value;
    setEditPayment((prevState) => ({
      ...prevState,
      accountCode: accountCode,
    }));

    if (accountCode && cmpId) {
      try {
        const selectedMainAccount = allMainAccounts.find(
          (account) => account.accountCode === accountCode
        );

        setEditPayment((prevState) => ({
          ...prevState,
          accountCode: selectedMainAccount
            ? selectedMainAccount.accountCode
            : "",
          accountName: selectedMainAccount
            ? selectedMainAccount.accountName
            : "",
        }));

        const response = await UserService.getSubAccountsByMain({
          accountCode: accountCode,
          cmpId: cmpId,
        });

        setSubAccounts(response.data);
      } catch (error) {
        console.error("Error fetching subaccounts:", error);
      }
    } else {
      setSubAccounts([]);
    }
  };

  const handleSubaccountChange = async (e) => {
    const selectedMsaId = e.target.value;
    const selectedOption = subAccounts.find(
      (option) => option.msaId.toString() === selectedMsaId
    );

    if (selectedOption) {
      setEditPayment((prevState) => ({
        ...prevState,
        subaccountCode: selectedOption.subaccountCode,
        subaccountName: selectedOption.subaccountName,
      }));
    } else {
      console.error("No matching subaccount");
    }
  };

  const fetchInvPVs = ({ selectedRows }) => {
    UserService.getPaymentHeaders(cmpId)
      .then((res) => {
        setAllPaymentHeaders(res.data);
        setPaymentHeaders(
          res.data.filter((i) => i.invoice_PHD_ID === selectedRows[0]?.phd_ID)
        );
        setFilteredPayments(
          res.data.filter((i) => i.invoice_PHD_ID === selectedRows[0]?.phd_ID)
        );
      })
      .catch((e) => {
        customAlert("Could not find payment details", "error");
      });
  };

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

  const fetchUserRights = (id, id1, id2) => {
    var data = { sstId: id, username: id1, cmpId: id2 };
    UserService.getUserRights(data)
      .then((response) => {
        accessRights(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const accessRights = (data) => {
    if (data && data.approveParamChangeYN === "Y") {
      setApprove(true);
    }
    if (data && data.happroveParamChangeYN === "Y") {
      setHApprove(true);
    }
    if (data && data.verifyParamChangeYN === "Y") {
      setVerify(true);
    }
    if (data && data.initiateParamChangeYN === "Y") {
      setInitiate(true);
    } else setViewOnly(true);
  };

  const addNewInvoiceDetail = () => {
    orderDetails.length === 0
      ? setOrderDetails((prevDetails) => [
          ...prevDetails,
          {
            accountCode: "",
            accountName: "",
            subaccountCode: "",
            subaccountName: "",
            custRef: "",
          },
        ])
      : customAlert("An Item is already added to the list", "warning");
  };

  const addNewPaymentDetail = () => {
    setOrderDetails((prevDetails) => [
      ...prevDetails,
      {
        accountCode: "",
        accountName: "",
        subaccountCode: "",
        subaccountName: "",
        custRef: "",
      },
    ]);
  };

  const removeDetail = (index) => {
    const updatedPaymentDetails = orderDetails.filter((_, i) => i !== index);
    setOrderDetails(updatedPaymentDetails);
  };

  const handleInputChange1 = (e, index) => {
    const { name, value } = e.target;

    const updatedPaymentDetails = [...orderDetails];

    if (!updatedPaymentDetails[index]) {
      console.error(`Invalid index for payment details`);
      return;
    }

    updatedPaymentDetails[index][name] = value;

    setOrderDetails(updatedPaymentDetails);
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

  const fetchCataloguePeriods = (cmpId) => {
    UserService.getCataloguePeriods(cmpId)
      .then((res) => {
        fetchPriceCataloq(
          res.data[0].period_YEAR.toString() +
            res.data[0].period_MONTH.toString()
        );
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchPriceCataloq = (Y) => {
    var data = { periodYear: Y, cmpId: cmpId };
    UserService.getPriceCataloq(data)
      .then((response) => {
        setPreFilCatlq(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchSupplierCreditPeriod = ({ selectedRows }) => {
    var data = { cmpId: cmpId, supplierCode: selectedRows[0]?.subaccount_CODE };
    UserService.getSupplierCreditPeriod(data)
      .then((response) => {
        setPaymentPeriods(response.data);
        console.log(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const sweetAlertHandler = (T, func) => {
    Swal.fire({
      text: T,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "OK",
    }).then((result) => {
      if (result.isConfirmed) {
        if (func === "INV") {
          createInvoceHeader();
        } else if (func === "APPROVED") {
          return;
        } else return;
      }
    });
  };

  return (
    <>
      <Session />
      <Card className="user-profile user-card">
        <Card.Body>
          <div className="fieldset">
            <DataTable
              columns={colOrder}
              data={filteredInvoices}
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
                fetchInvPVs(row);
                fetchSupplierCreditPeriod(row);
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
                        setOurRefDetails([]);
                        setCurrPayH((prevState) => ({
                          ...prevState,
                          tranType: "C",
                          stockSupplierYn: "Y",
                          tranCode: "52002",
                          tranName: "SUPPLIER INVOICE",
                          accountCode: "512000",
                          otherAccountCode: "414000",
                        }));
                        setIsOpen1(true);
                      }}
                      disabled={loading}
                    >
                      New Invoice
                    </Button>
                  </Col>
                  <Col className="text-start">
                    <Button
                      className="ins-btn-main-blue-lt"
                      onClick={() => {
                        setRead(true);
                        setIsOpen2(true);
                      }}
                      disabled={loading}
                    >
                      New Payment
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
              customStyles={estilos}
            ></DataTable>
          </div>

          <Row>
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
                  <i className="feather icon-archived mr-2 px-2" />
                  Supplier Payment Periods
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  to="#"
                  className={
                    activeProfileTab === "cheque-details"
                      ? profileTabActiveClass
                      : profileTabClass
                  }
                  onClick={() => {
                    setActiveProfileTab("cheque-details");
                  }}
                  id="cheque-details"
                >
                  <i className="feather icon-archived mr-2 px-2" />
                  Invoice Payments
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  to="#"
                  className={
                    activeProfileTab === "all-payments"
                      ? profileTabActiveClass
                      : profileTabClass
                  }
                  onClick={() => {
                    setActiveProfileTab("all-payments");
                  }}
                  id="all-payments"
                >
                  <i className="feather icon-archived mr-2 px-2" />
                  All Payments
                </Link>
              </li>
            </ul>
          </Row>
        </Card.Body>
      </Card>
      <div className="tab-content">
        <div
          className={
            activeProfileTab === "cheque-details"
              ? profilePanActiveClass
              : profilePanClass
          }
          id="cheque-details"
        >
          <DataTable
            columns={colOrderPayment}
            data={filteredPayments}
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
            // onSelectedRowsChange={handleSelectedRowsChange}
            selectableRowsComponentProps={{ "aria-label": "Select row" }}
            customStyles={estilos}
            subHeader
            subHeaderComponent={
              <Row>
                <Col md={2}></Col>
                <Col className="text-end">
                  <input
                    type="text"
                    className={`form-control form-control-sm`}
                    style={{ height: "5px" }}
                    placeholder="Search..."
                    autoFocus
                    value={searchPaymentInfo}
                    onChange={(e) => setSearchPaymentInfo(e.target.value)}
                  />
                </Col>
              </Row>
            }
          ></DataTable>
        </div>
        <div
          className={
            activeProfileTab === "home"
              ? profilePanActiveClass
              : profilePanClass
          }
          id="home"
        >
          <DataTable
            columns={paymentPeriodColumns}
            data={paymentPeriod}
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
            selectableRowsComponentProps={{ "aria-label": "Select row" }}
            customStyles={estilos}
          ></DataTable>
        </div>
        <div
          className={
            activeProfileTab === "all-payments"
              ? profilePanActiveClass
              : profilePanClass
          }
          id="all-payments"
        >
          <DataTable
            columns={colOrderPayment}
            data={allPaymentHeaders}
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
            // onSelectedRowsChange={handleSelectedRowsChange}
            selectableRowsComponentProps={{ "aria-label": "Select row" }}
            customStyles={estilos}
            subHeader
            subHeaderComponent={
              <Row>
                <Col md={2}></Col>
                <Col className="text-end">
                  <input
                    type="text"
                    className={`form-control form-control-sm`}
                    style={{ height: "5px" }}
                    placeholder="Search..."
                    autoFocus
                    value={searchPaymentInfo}
                    onChange={(e) => setSearchPaymentInfo(e.target.value)}
                  />
                </Col>
              </Row>
            }
          ></DataTable>
        </div>
      </div>

      {/* new invoices */}
      <Modal
        size="xl"
        show={isOpen1}
        backdrop="static"
        onHide={() => {
          setIsOpen1(false);
          setEditPayment([]);
          setOrderDetails([]);
          setCurrPayH([]);
          setLpoAmount(0);
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">New Invoice</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <form>
            <div
              hidden={
                currPayH.tranType === "C" && currPayH.stockSupplierYn !== "Y"
              }
            >
              <Row>
                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="applicationDate">
                      <small className="text-danger">* </small>Invoice Type
                    </label>
                    <Form.Select
                      className="form-ins-input-s"
                      name="tranCode"
                      onChange={(e) => {
                        setCurrPayH("");
                        setCurrPayH(JSON.parse(e.target.value));
                      }}
                    >
                      <option value={currPayH.tranCode} disabled selected>
                        {currPayH.tranCode ? currPayH.tranCode : ""}
                        {"-"}
                        {currPayH.tranName ? currPayH.tranName : ""}
                      </option>
                      {invoiceTranTypes.map((option, index) => (
                        <option
                          key={`${option.tranCode}-${option.tranName}-${index}`}
                          value={JSON.stringify(option)}
                        >
                          {`${option.tranCode} - ${option.tranName}`}
                        </option>
                      ))}
                    </Form.Select>
                  </div>
                </Col>
                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="applicationDate">
                      <small className="text-danger">* </small>Suppliers
                    </label>
                    <Form.Select
                      className="form-ins-input-s"
                      id="filCode"
                      name="filCode"
                      onChange={(e) => {
                        handleInputChange(e);
                        fetchShopApprovedPos(e.target.value, "");
                      }}
                      disabled={currPayH?.tranCode === "52002" ? false : true}
                    >
                      <option value={""}>Select supplier</option>
                      {supplierInfo.map((s, index) => (
                        <option key={index} value={s.supplierCode}>
                          {s.supplierCode}
                          {"--"}
                          {s.supplierName}
                        </option>
                      ))}
                    </Form.Select>
                  </div>
                </Col>
                <Col md={2}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="applicationDate">
                      <small className="text-danger">* </small>Processing Date
                    </label>
                    <input
                      type="date"
                      className="form-ins-input-s"
                      name="order_DATE"
                      value={moment(new Date()).format("YYYY-MM-DD")}
                      onChange={handleInputChange}
                      required
                      readOnly
                    />
                  </div>
                </Col>
                <Col md={4}>
                  <div
                    className="form-group pb-2 fill"
                    style={{ minHeight: 2 }}
                  >
                    <label className="lb-md" htmlFor="applicationDate">
                      <small className="text-danger">* </small>Select Purchase
                      Order Number.
                    </label>
                    <Select
                      styles={styles}
                      className="react-select-container form-ins-input-s2"
                      classNamePrefix="react-select"
                      name="gth_ID"
                      id="gth_ID"
                      options={[
                        { value: "", label: "Type to Search" },
                        ...ourRefDetails.map((option) => ({
                          value: option,
                          label: `${option.phd_ID} - ${option.po_NUMBER} - ${option.supplier_NAME}`,
                        })),
                      ]}
                      onChange={(e) => {
                        try {
                          const selectedOption = e.value;
                          setEditPayment((prevState) => ({
                            ...prevState,
                            accountYear: selectedOption.account_YEAR,
                            poNumber: selectedOption.po_NUMBER || "",
                            supplierCode: selectedOption.supplier_CODE || "",
                            supplierName: selectedOption.supplier_NAME || "",
                            currencyCode: selectedOption.currency_CODE || "",
                            fcAmount: selectedOption.total_COST || "",
                            lcAmount: selectedOption.total_COST || "",
                            branchCode: selectedOption.branch_CODE || "",
                            branchName: selectedOption.branch_NAME || "",
                            remarks: selectedOption.remarks || "",
                            payeeAddress: selectedOption.payeeAddress || "",
                            payeeName: selectedOption.supplier_NAME || "",
                            custRef: selectedOption.custRef || "",
                            docNumber: selectedOption.doc_NUMBER || "",
                            poBalance: selectedOption.po_BALANCE || "",
                            deliveryNoteNo:
                              selectedOption.delivery_NOTE_NUMBER || "",
                            deliveryNoteDate:
                              selectedOption.delivery_NOTE_DATE || "",
                            consignmentNo:
                              selectedOption.consignment_NOTE_NUMBER || "",
                            consignmentDate:
                              selectedOption.consignment_DATE || "",
                          }));
                          setLpoAmount(selectedOption.po_BALANCE || "");
                          getShopOrderD(
                            selectedOption.phd_ID,
                            selectedOption.po_BALANCE
                          );
                        } catch (error) {
                          console.error(
                            "Error parsing selected option:",
                            error
                          );
                        }
                      }}
                      placeholder="Select a GL Transaction"
                    />
                  </div>
                </Col>
              </Row>
              <Row>
                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="applicationDate">
                      <small className="text-danger">* </small>Branch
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
                      }}
                    >
                      <option value={editPayment.branchCode}>
                        {editPayment.branchCode}
                        {" - "}
                        {editPayment.branchName}
                      </option>
                      {branches.map((option) => (
                        <option
                          key={`${option.brnId}`}
                          value={option.branchCode}
                        >
                          {`${option.branchCode} - ${option.branchName}`}
                        </option>
                      ))}
                    </Form.Select>
                  </div>
                </Col>

                <Col md={3} hidden>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md">
                      <small className="text-danger">* </small>Tran#
                    </label>
                    <input
                      type="text"
                      className="form-ins-input-s input1 readonly"
                      name="tranId"
                      placeholder="Tran ID"
                      value={currPayH?.tranCode || ""}
                      onChange={handleInputChange}
                      readOnly
                      required
                    />
                  </div>
                </Col>

                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md">
                      <small className="text-danger">* </small>Vendor
                    </label>
                    <input
                      type="text"
                      className="form-ins-input-s input1 readonly"
                      name="supplierName"
                      placeholder="Supplier"
                      value={
                        editPayment.supplierName ? editPayment.supplierName : ""
                      }
                      onChange={handleInputChange}
                    />
                  </div>
                </Col>
                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md">
                      <small className="text-danger">* </small>LPO Balance(inc.
                      VAT)
                    </label>
                    <input
                      type="text"
                      className="form-ins-input-s input1 readonly"
                      name="Balance"
                      placeholder="Amount"
                      value={
                        newAmount
                          ? newAmount.toLocaleString(undefined, {
                              maximumFractionDigits: 2,
                              minimumFractionDigits: 2,
                            })
                          : ""
                      }
                      onChange={handleInputChange}
                      readOnly
                      required
                    />
                  </div>
                </Col>
                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md">
                      <small className="text-danger">* </small>Invoice
                      Amount(ex. VAT)
                    </label>
                    <input
                      type="number"
                      className="form-ins-input-s input1 readonly"
                      name="lcAmount"
                      placeholder="Amount"
                      value={orderDetails.reduce(
                        (sum, paymentDetail) =>
                          sum + parseFloat(paymentDetail.lcAmount2 || 0),
                        0
                      )}
                      onChange={handleInputChange}
                      readOnly
                      required
                    />
                  </div>
                </Col>
              </Row>

              <Row>
                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md">
                      <small className="text-danger"> </small>Recieved Discount.
                    </label>
                    <input
                      type="number"
                      className="form-ins-input-s"
                      name="recievedDiscount"
                      value={editPayment.recievedDiscount}
                      onChange={(e) => handleInputChange(e)}
                    />
                  </div>
                </Col>
                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md">
                      <small className="text-danger">* </small>Credit Amount
                    </label>
                    <input
                      type="text"
                      className="form-ins-input-s input1 readonly"
                      name="invAmount"
                      placeholder="Local Amount"
                      value={
                        editPayment.invAmount
                          ? editPayment.invAmount.toLocaleString(undefined, {
                              maximumFractionDigits: 2,
                              minimumFractionDigits: 2,
                            })
                          : orderDetails
                              .reduce(
                                (sum, paymentDetail) =>
                                  sum +
                                  parseFloat(paymentDetail.totalValue || 0),
                                0
                              )
                              .toLocaleString(undefined, {
                                maximumFractionDigits: 2,
                                minimumFractionDigits: 2,
                              })
                      }
                      onChange={handleInputChange}
                      readOnly
                      required
                    />
                  </div>
                </Col>
                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="oldordernumber">
                      <small className="text-danger"> </small>Vendor Invoice No.
                    </label>
                    <input
                      type="text"
                      className="form-ins-input-s"
                      name="vendorInvoiceNo"
                      onChange={handleInputChange}
                    />
                  </div>
                </Col>
                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="oldordernumber">
                      <small className="text-danger"> </small>Invoce Date
                    </label>
                    <input
                      type="date"
                      className="form-ins-input-s"
                      name="invoiceDate"
                      onChange={handleInputChange}
                    />
                  </div>
                </Col>
              </Row>
              <Row>
                <Col md={6}>
                  <Row>
                    <Col>
                      <div className="form-group pb-2 fill">
                        <label className="lb-md">
                          <small className="text-danger"> </small>Delivery Note
                          No.
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s"
                          name="deliveryNoteNo"
                          value={editPayment.deliveryNoteNo}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col>
                      <div className="form-group pb-2 fill">
                        <label className="lb-md">
                          <small className="text-danger"> </small>Delivery Note
                          Date
                        </label>
                        <input
                          type="date"
                          className="form-ins-input-s"
                          name="deliveryNoteDate"
                          value={
                            editPayment.deliveryNoteDate
                              ? moment(editPayment.deliveryNoteDate).format(
                                  "YYYY-MM-DD"
                                )
                              : ""
                          }
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                  </Row>
                  <Row>
                    <Col md={6}>
                      <div className="form-group pb-2 fill">
                        <label className="lb-md" htmlFor="oldordernumber">
                          <small className="text-danger"> </small>Consignment
                          No.
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s"
                          name="consignmentNo"
                          value={editPayment.consignmentNo}
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className="form-group pb-2 fill">
                        <label className="lb-md" htmlFor="oldordernumber">
                          <small className="text-danger"> </small>Consignment
                          Date
                        </label>
                        <input
                          type="date"
                          className="form-ins-input-s"
                          name="consignmentDate"
                          value={
                            editPayment.consignmentDate
                              ? moment(editPayment.consignmentDate).format(
                                  "YYYY-MM-DD"
                                )
                              : ""
                          }
                          onChange={handleInputChange}
                        />
                      </div>
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md">Remarks</label>
                    <textarea
                      className="form-ins-input-s"
                      name="remarks"
                      rows="5"
                      placeholder="Remarks"
                      style={{ resize: "vertical" }}
                      value={editPayment.remarks || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                </Col>
              </Row>

              <hr className="my-2" />
              <Row>
                <Col>
                  <div className="fieldset mt-2">
                    <div
                      className="legend text-secondary"
                      style={{ fontSize: "10px" }}
                    >
                      Invoice Details
                    </div>
                    <DataTable
                      columns={poDetailsCol}
                      data={orderDetails}
                      dense
                      fixedHeader
                      striped
                      bordered
                      highlightOnHover
                      size="sm"
                      // pagination
                      // paginationPerPage={5}
                      // paginationRowsPerPageOptions={[5, 10, 15]}
                      customStyles={estilos}
                    ></DataTable>
                  </div>
                </Col>
              </Row>
            </div>
            <div
              hidden={
                currPayH.tranType === "C" && currPayH.stockSupplierYn === "Y"
              }
            >
              <Row>
                <Col md={6}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="applicationDate">
                      <small className="text-danger">* </small>Invoice Type
                    </label>
                    <Form.Select
                      className="form-ins-input-s"
                      name="tranCode"
                      onChange={(e) => {
                        setCurrPayH(JSON.parse(e.target.value));
                        setOrderDetails([]);
                      }}
                    >
                      <option value={currPayH.tranCode} disabled selected>
                        {currPayH.tranCode ? currPayH.tranCode : ""}
                        {"-"}
                        {currPayH.tranName ? currPayH.tranName : ""}
                      </option>
                      {invoiceTranTypes.map((option, index) => (
                        <option
                          key={`${option.tranCode}-${option.tranName}-${index}`}
                          value={JSON.stringify(option)}
                        >
                          {`${option.tranCode} - ${option.tranName}`}
                        </option>
                      ))}
                    </Form.Select>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="applicationDate">
                      <small className="text-danger">* </small>Processing Date
                    </label>
                    <input
                      type="date"
                      className="form-ins-input-s"
                      name="order_DATE"
                      value={moment(new Date()).format("YYYY-MM-DD")}
                      onChange={handleInputChange}
                      required
                      readOnly
                    />
                  </div>
                </Col>
                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="applicationDate">
                      <small className="text-danger">* </small>Branch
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
                      }}
                    >
                      <option value={""}>{" - "}</option>
                      {branches.map((option) => (
                        <option
                          key={`${option.brnId}`}
                          value={option.branchCode}
                        >
                          {`${option.branchCode} - ${option.branchName}`}
                        </option>
                      ))}
                    </Form.Select>
                  </div>
                </Col>
              </Row>
              <Row>
                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md">
                      <small className="text-danger">* </small>Vendor
                    </label>
                    <input
                      type="text"
                      className="form-ins-input-s input1"
                      name="supplierName"
                      placeholder="Supplier"
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </Col>

                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="oldordernumber">
                      <small className="text-danger"> </small>Vendor Invoice No.
                    </label>
                    <input
                      type="text"
                      className="form-ins-input-s"
                      name="vendorInvoiceNo"
                      onChange={handleInputChange}
                    />
                  </div>
                </Col>
                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="oldordernumber">
                      <small className="text-danger"> </small>Invoce Date
                    </label>
                    <input
                      type="date"
                      className="form-ins-input-s"
                      name="invoiceDate"
                      onChange={handleInputChange}
                    />
                  </div>
                </Col>

                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md">
                      <small className="text-danger">* </small>Amount
                    </label>
                    <input
                      type="number"
                      className="form-ins-input-s input1"
                      name="lcAmount2"
                      placeholder="Amount"
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md">Remarks</label>
                    <textarea
                      className="form-ins-input-s"
                      name="remarks"
                      rows="5"
                      placeholder="Remarks"
                      style={{ resize: "vertical" }}
                      onChange={handleInputChange}
                    />
                  </div>
                </Col>
                <Col md={6}>
                  <Col>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">
                        <small className="text-danger"> </small>Recieved
                        Discount.
                      </label>
                      <input
                        type="number"
                        className="form-ins-input-s"
                        name="recievedDiscount"
                        onChange={handleInputChange}
                      />
                    </div>
                  </Col>
                  <Col>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">
                        <small className="text-danger">* </small>Invoice Amount
                      </label>
                      <input
                        type="text"
                        className="form-ins-input-s input1 readonly"
                        name="invAmount2"
                        placeholder="Local Amount"
                        value={
                          editPayment.lcAmount2
                            ? (
                                editPayment.lcAmount2 -
                                (parseFloat(editPayment.recievedDiscount) || 0)
                              ).toLocaleString(undefined, {
                                maximumFractionDigits: 2,
                                minimumFractionDigits: 2,
                              })
                            : ""
                        }
                        onChange={handleInputChange}
                        readOnly
                        required
                      />
                    </div>
                  </Col>
                </Col>
              </Row>

              <hr className="my-2" />
              <Row>
                <Col>
                  <div className="fieldset mt-2">
                    <div
                      className="legend text-secondary"
                      style={{ fontSize: "10px" }}
                    >
                      Invoice Details
                    </div>
                    <DataTable
                      columns={colPaymentDetails}
                      data={orderDetails}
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

                    <div className="sticky-top py-md-2 pt-xl-4 text-primary">
                      <i
                        className="feather icon-plus"
                        style={{ cursor: "pointer" }}
                        onClick={addNewInvoiceDetail}
                      >
                        {" "}
                        <span className="txt">Add Invoice Detail</span>
                      </i>
                    </div>
                  </div>
                </Col>
              </Row>
            </div>
            <Row className="mt-1">
              <Col className="positionButtonEnd">
                <Button
                  type="button"
                  onClick={(e) => validateInv(e)}
                  className="ins-btn-main-blue-lt"
                  disabled={loading}
                >
                  {loading ? "Creating Invoice..." : "Create New Invoice"}
                </Button>
              </Col>
            </Row>
          </form>
        </Modal.Body>
      </Modal>

      {/* edit invoice */}
      <Modal
        size="xl"
        show={isOpen3}
        backdrop="static"
        onHide={() => {
          setIsOpen3(false);
          setEditPayment([]);
          setOrderDetails([]);
          setCurrPayH([]);
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Edit Invoice</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <form onSubmit={(e) => handleSaveChanges(e)}>
            <Row>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Invoice Type
                  </label>
                  <Form.Select
                    className="form-ins-input-s"
                    name="tranCode"
                    disabled
                    onChange={(e) => {
                      setCurrPayH(JSON.parse(e.target.value));
                      setEditPayment((prevState) => ({
                        ...prevState,
                        tranCode: JSON.parse(e.target.value).tranCode,
                      }));
                    }}
                  >
                    <option value={currPayH?.tranCode}>
                      {currPayH?.tranCode}
                      {"-"}
                      {currPayH?.tranName}
                    </option>
                    {invoiceTranTypes.map((option, index) => (
                      <option key={index} value={JSON.stringify(option)}>
                        {`${option.tranCode} - ${option.tranName}`}
                      </option>
                    ))}
                  </Form.Select>
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Suppliers
                  </label>
                  <Form.Select
                    className="form-ins-input-s"
                    id="filCode"
                    name="filCode"
                    onChange={(e) => {
                      handleInputChange2(e);
                      fetchShopApprovedPos(e.target.value, "");
                    }}
                    disabled
                  >
                    <option value={""}>Select supplier</option>
                    {supplierInfo.map((s, index) => (
                      <option key={index} value={s.supplierCode}>
                        {s.supplierCode}
                        {"--"}
                        {s.supplierName}
                      </option>
                    ))}
                  </Form.Select>
                </div>
              </Col>
              <Col md={2}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Processing Date
                  </label>
                  <input
                    type="date"
                    className="form-ins-input-s"
                    name="order_DATE"
                    value={moment(
                      editPayment.docDate || editPayment.process_DATE
                    ).format("YYYY-MM-DD")}
                    onChange={handleInputChange2}
                    required
                    readOnly
                  />
                </div>
              </Col>
              <Col md={4}>
                <div className="form-group pb-2 fill" style={{ minHeight: 2 }}>
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Select Purchase
                    Order No.
                  </label>
                  <Form.Select
                    className="form-ins-input-s"
                    name="ourRef"
                    disabled
                    onChange={(e) => {
                      try {
                        const selectedOption = JSON.parse(e.target.value);
                        editPaymentDetails(selectedOption, "E");
                      } catch (error) {
                        console.error("Error parsing selected option:", error);
                      }
                    }}
                  >
                    <option value={editPayment.docReference}>
                      {editPayment.docReference}
                      {" - "}
                      {editPayment.payeeName}
                    </option>
                    {ourRefDetails.map((option) => (
                      <option
                        key={option.phd_ID}
                        value={JSON.stringify(option)}
                      >
                        {`${option.po_NUMBER} - ${option.supplier_NAME}`}
                      </option>
                    ))}
                  </Form.Select>
                </div>
              </Col>
            </Row>
            <Row>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Branch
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
                    }}
                  >
                    <option value={editPayment.branchCode}>
                      {editPayment.branchCode}
                      {" - "}
                      {editPayment.branchName}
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
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Tran#
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="tranId"
                    placeholder="Tran ID"
                    value={currPayH?.tranCode || ""}
                    onChange={handleInputChange2}
                    readOnly
                    required
                  />
                </div>
              </Col>

              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Vendor
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="supplierName"
                    placeholder="Supplier"
                    value={editPayment.payeeName ? editPayment.payeeName : ""}
                    onChange={handleInputChange2}
                    readOnly
                    required
                  />
                </div>
              </Col>
              <Col md={3} hidden>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>LPO Balance
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="lcAmount"
                    placeholder="Local Amount"
                    value={
                      editPayment.poBalance
                        ? editPayment.poBalance.toLocaleString(undefined, {
                            maximumFractionDigits: 2,
                            minimumFractionDigits: 2,
                          })
                        : ""
                    }
                    onChange={handleInputChange2}
                    readOnly
                    required
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Total Amount
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1"
                    name="lcAmount"
                    placeholder="Local Amount"
                    value={
                      editPayment.lcAmount
                        ? editPayment.lcAmount.toLocaleString(undefined, {
                            maximumFractionDigits: 2,
                            minimumFractionDigits: 2,
                          })
                        : ""
                    }
                    onChange={handleInputChange2}
                    required
                    readOnly
                  />
                </div>
              </Col>
            </Row>

            <Row>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="oldordernumber">
                    <small className="text-danger"> </small>Vendor Invoice No.
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="vendorInvoiceNo"
                    value={editPayment.vendorInvoiceNo}
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="oldordernumber">
                    <small className="text-danger"> </small>Invoce Date
                  </label>
                  <input
                    type="date"
                    className="form-ins-input-s"
                    name="invoiceDate"
                    value={
                      editPayment.invoiceDate
                        ? moment(editPayment.invoiceDate).format("YYYY-MM-DD")
                        : ""
                    }
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>

              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="oldordernumber">
                    <small className="text-danger"> </small>Consignment No.
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="consignmentNo"
                    value={editPayment.consignmentNo}
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="oldordernumber">
                    <small className="text-danger"> </small>Consignment Date
                  </label>
                  <input
                    type="date"
                    className="form-ins-input-s"
                    name="consignmentDate"
                    value={
                      editPayment.consignmentDate
                        ? moment(editPayment.consignmentDate).format(
                            "YYYY-MM-DD"
                          )
                        : ""
                    }
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Row>
                  <Col md={6}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">
                        <small className="text-danger"> </small>Delivery Note
                        No.
                      </label>
                      <input
                        type="text"
                        className="form-ins-input-s"
                        name="deliveryNoteNo"
                        value={editPayment.deliveryNoteNo}
                        onChange={handleInputChange2}
                      />
                    </div>
                  </Col>
                  <Col md={6}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">
                        <small className="text-danger"> </small>Delivery Note
                        Date
                      </label>
                      <input
                        type="date"
                        className="form-ins-input-s"
                        name="deliveryNoteDate"
                        value={
                          editPayment.deliveryNoteDate
                            ? moment(editPayment.deliveryNoteDate).format(
                                "YYYY-MM-DD"
                              )
                            : ""
                        }
                        onChange={handleInputChange2}
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col md={6}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">
                        <small className="text-danger"> </small>Credit Account.
                      </label>
                      <input
                        type="text"
                        className="form-ins-input-s readonly"
                        name="accountCode"
                        value={editPayment.accountCode}
                        onChange={handleInputChange2}
                        readOnly
                      />
                    </div>
                  </Col>
                  <Col md={6}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">
                        <small className="text-danger"> </small>Account
                        Description
                      </label>
                      <input
                        type="text"
                        className="form-ins-input-s readonly"
                        name="accDescription"
                        value={
                          allMainAccounts.filter(
                            (m) => m.accountCode === editPayment.accountCode
                          )[0]?.accountName
                        }
                        onChange={handleInputChange2}
                        readOnly
                      />
                    </div>
                  </Col>
                </Row>
              </Col>
              <Col md={6}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">Remarks</label>
                  <textarea
                    className="form-ins-input-s"
                    name="remarks"
                    rows="5"
                    placeholder="Remarks"
                    style={{ resize: "vertical" }}
                    value={editPayment.remarks || ""}
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>
            </Row>

            <hr className="my-2" />
            <Row>
              {controlView === "V" ? (
                <Col>
                  <div className="fieldset mt-2">
                    <div
                      className="legend text-secondary"
                      style={{ fontSize: "10px" }}
                    >
                      Invoice Details
                    </div>

                    {orderParticulars.length > 0 ? (
                      <DataTable
                        columns={invDetailsCol}
                        data={orderParticulars}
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
                        columns={poDetailsColV}
                        data={orderDetails}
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
                  </div>
                </Col>
              ) : (
                <Col>
                  <div className="fieldset mt-2">
                    <div
                      className="legend text-secondary"
                      style={{ fontSize: "10px" }}
                    >
                      Invoice Details
                    </div>
                    <DataTable
                      columns={poDetailsCol}
                      data={orderDetails}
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
                </Col>
              )}
            </Row>
            <Row className="my-2">
              {editPayment.approvalStatus === "A" ||
              editPayment.approvalStatus === "D" ? (
                <></>
              ) : (
                <Col>
                  <Button type="submit" className="ins-btn-main-blue-lt">
                    Update Invoice
                  </Button>
                </Col>
              )}
              <Col>
                <Button
                  type="button"
                  onClick={(e) => {
                    updateApprovalStatus(e, editPayment.phdId, "A");
                  }}
                  className={`ins-btn-main-blue-lt2 ${
                    editPayment.approvalStatus === "A"
                      ? "disabled"
                      : editPayment.approvalStatus === "D"
                      ? "disabled"
                      : approve === false
                      ? "disabled"
                      : pobBalnce < 0 && hApprove === false
                      ? "disabled"
                      : ""
                  }`}
                >
                  {editPayment.approvalStatus === "A"
                    ? "Approved"
                    : "Approve Invoice"}
                </Button>
                {pobBalnce < 0 && hApprove === false ? (
                  <span className="text-danger" style={{ fontSize: "12px" }}>
                    higher level approval required
                  </span>
                ) : (
                  ""
                )}
              </Col>
              <Col>
                <Button
                  type="button"
                  onClick={(e) => {
                    updateApprovalStatus(e, editPayment.phdId, "D");
                  }}
                  className={`ins-btn-main-blue-lt3 ${
                    editPayment.approvalStatus === "A"
                      ? "disabled"
                      : editPayment.approvalStatus === "D"
                      ? "disabled"
                      : ""
                  }`}
                >
                  {editPayment.approvalStatus === "D"
                    ? "Declined"
                    : "Decline Invoice"}
                </Button>
              </Col>

              <Col></Col>
              <Col></Col>
            </Row>
          </form>
        </Modal.Body>
      </Modal>

      {/* new payment */}
      <Modal
        size="xl"
        show={isOpen2}
        backdrop="static"
        onHide={() => {
          setIsOpen2(false);
          setCurrPayH([]);
          setEditPayment([]);
          setRead(false);
          setOrderDetails([]);
          setInvoiceBalance(0);
          setInvoiceAmount(0);
          //   setSelectedRows([]);
          //   setParticularsData([]);
          //   setChequeData([]);
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Create Payment</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <form onSubmit={(e) => verifyPayment(e)}>
            <Row>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Select Transaction
                    Code and Name
                  </label>
                  <Form.Select
                    className="form-ins-input-s"
                    name="tranCode"
                    onChange={(e) => {
                      if (e.target.value) {
                        setCurrPayH(JSON.parse(e.target.value));
                        setEditPayment((prevState) => ({
                          ...prevState,
                          tranCode: JSON.parse(e.target.value).tranCode,
                          accountCodeNew: JSON.parse(e.target.value)
                            .accountCode,
                          accountNameNew: allMainAccounts.filter(
                            (m) =>
                              m.accountCode ===
                              JSON.parse(e.target.value).accountCode
                          )[0]?.accountName,
                        }));
                      } else return;
                    }}
                    required
                  >
                    <option value="">Select Transaction Code </option>
                    {paymentTranTypes.map((option, index) => (
                      <option
                        key={`${option.tranCode}-${option.tranName}-${index}`}
                        value={JSON.stringify(option)}
                      >
                        {`${option.tranCode} - ${option.tranName}`}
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
                    type="text"
                    className="form-ins-input-s"
                    name="order_DATE"
                    value={
                      editPayment.docDate
                        ? moment(editPayment.docDate).format("YYYY-MM-DD")
                        : moment(new Date()).format("YYYY-MM-DD")
                    }
                    onChange={handleInputChange3}
                    required
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small> Bill/Invoice
                    Amount
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="invAmount"
                    placeholder="Amount"
                    value={invoiceAmount}
                    onChange={handleInputChange3}
                    readOnly
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small> Bill/Invoice
                    Balance
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="invBalance"
                    placeholder="Amount"
                    value={invoiceBalance}
                    onChange={handleInputChange3}
                    readOnly
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Tran#
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="tranId"
                    placeholder="Tran ID"
                    value={editPayment.tranCode || ""}
                    onChange={handleInputChange3}
                    readOnly={read}
                    required
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">Reference</label>
                  <input
                    className="form-ins-input-s"
                    name="docReference"
                    placeholder="Our ref"
                    value={editPayment.docReference || ""}
                    onChange={handleInputChange3}
                    readOnly={!read}
                    required
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">Payee Name</label>
                  <input
                    className="form-ins-input-s"
                    name="payeeName"
                    placeholder="Payee"
                    value={editPayment.payeeName || ""}
                    onChange={handleInputChange3}
                    readOnly={!read}
                    required
                  />
                </div>
              </Col>
              {read ? (
                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md">
                      <small className="text-danger">* </small>Amount
                    </label>
                    <input
                      type="number"
                      className="form-ins-input-s input1"
                      name="lcAmount2"
                      placeholder="Amount"
                      value={editPayment.lcAmount2}
                      onChange={handleInputChange3}
                      required
                    />
                  </div>
                </Col>
              ) : (
                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md">
                      <small className="text-danger">* </small>Amount
                    </label>
                    <input
                      type="number"
                      className="form-ins-input-s input1"
                      name="lcAmount"
                      placeholder="Amount"
                      value={editPayment.lcAmount}
                      onChange={handleInputChange3}
                      required
                    />
                  </div>
                </Col>
              )}
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Branch
                  </label>
                  <Form.Select
                    className="form-ins-input-s"
                    name="branchCode"
                    onChange={(e) => {
                      if (e.target.value) {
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
                      } else return;
                    }}
                    required
                  >
                    <option value={editPayment.branchCode}>
                      {editPayment.branchCode}
                      {"-"}
                      {
                        branches.find(
                          (branches) =>
                            branches.branchCode === editPayment.branchCode
                        )?.branchName
                      }{" "}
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
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Mode of payment
                  </label>
                  <Form.Select
                    className="form-ins-input-s"
                    name="paramCode"
                    onChange={(e) => {
                      if (e.target.value) {
                        try {
                          const selectedOption = JSON.parse(e.target.value);
                          setEditPayment((prevState) => ({
                            ...prevState,
                            paramCode: selectedOption.paramCode || "",
                            paramDescription:
                              selectedOption.paramDescription || "",
                          }));
                        } catch (error) {
                          console.error(
                            "Error parsing selected option:",
                            error
                          );
                        }
                      } else return;
                    }}
                    required
                  >
                    <option value={editPayment.paramCode}>
                      {editPayment.paramCode}
                      {"-"}
                      {editPayment.paramDescription}
                    </option>
                    {paymentMethods.map((option) => (
                      <option
                        key={`${option.grpId}-${option.paramCode}`}
                        value={JSON.stringify(option)}
                      >
                        {`${option.paramCode} - ${option.paramDescription}`}
                      </option>
                    ))}
                  </Form.Select>
                </div>
              </Col>

              <Col md={2}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Main Account
                  </label>
                  {/* <Form.Select className="form-ins-input-s" name="accountCode" onChange={handleMainAccountChange}>
                    <option value={editPayment.accountCode}>{editPayment.accountCode}</option>
                    {mainAccounts.map((option, index) => (
                      <option key={`${option.accountCode}-${index}`} value={option.accountCode}>
                        {`${option.accountCode} - ${option.accountName}`}
                      </option>
                    ))}
                  </Form.Select> */}
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="lcAmount"
                    placeholder="Amount"
                    value={editPayment.accountCodeNew}
                    onChange={handleInputChange3}
                    required
                    readOnly
                  />
                </div>
              </Col>

              <Col md={4}>
                <label className="lb-md"></label>
                <div className="form-group pb-2 fill">
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="lcAmount"
                    placeholder="Amount"
                    value={editPayment.accountNameNew}
                    onChange={handleInputChange3}
                    required
                    readOnly
                  />
                </div>
              </Col>

              <Col md={6}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">Remarks</label>
                  <textarea
                    className="form-ins-input-s"
                    name="remarks"
                    rows="4"
                    placeholder="Remarks"
                    style={{ resize: "vertical" }}
                    value={editPayment.remarks}
                    onChange={handleInputChange3}
                  />
                </div>
              </Col>
            </Row>
            <Row className="mb-2">
              {read ? (
                <Col>
                  <div className="fieldset mt-2">
                    <div
                      className="legend text-secondary"
                      style={{ fontSize: "10px" }}
                    >
                      Payment Details
                    </div>
                    <DataTable
                      columns={colPaymentDetails}
                      data={orderDetails}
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

                    <div className="sticky-top py-md-2 pt-xl-4 text-primary">
                      <i
                        className="feather icon-plus"
                        style={{ cursor: "pointer" }}
                        onClick={addNewPaymentDetail}
                      >
                        {" "}
                        <span className="txt">Add Payment Details</span>
                      </i>
                    </div>
                  </div>
                </Col>
              ) : (
                <Col>
                  <div className="fieldset mt-2">
                    <div
                      className="legend text-secondary"
                      style={{ fontSize: "10px" }}
                    >
                      Payment Details
                    </div>
                    <DataTable
                      columns={poDetailsColV}
                      data={orderDetails}
                      dense
                      fixedHeader
                      pagination
                      striped
                      bordered
                      highlightOnHover
                      size="sm"
                      // selectableRows
                      // selectableRowsHighlight
                      // onSelectedRowsChange={setNewOrderDetails}
                      paginationPerPage={5}
                      paginationRowsPerPageOptions={[5, 10, 15]}
                      customStyles={estilos}
                    ></DataTable>
                  </div>
                </Col>
              )}
            </Row>
            <Row>
              <Col>
                <Button
                  type="submit"
                  className="ins-btn-main-blue-lt"
                  disabled={loading}
                >
                  Create Payment
                </Button>
              </Col>
              <Col></Col>
            </Row>
          </form>
        </Modal.Body>
      </Modal>

      {/* edit payment */}
      <Modal
        size="xl"
        show={isOpen4}
        backdrop="static"
        onHide={() => {
          setIsOpen4(false);
          setCurrPayH([]);
          setEditPayment([]);
          setRead(false);
          setOrderDetails([]);
          setInvoiceBalance(0);
          setInvoiceAmount(0);
          //   setSelectedRows([]);
          //   setParticularsData([]);
          //   setChequeData([]);
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Edit Payment</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <form onSubmit={(e) => handleSaveChanges(e)}>
            <Row>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Select Transaction
                    Code and Name
                  </label>
                  <Form.Select
                    className="form-ins-input-s"
                    name="tranCode"
                    onChange={(e) => {
                      if (e.target.value) {
                        setCurrPayH(JSON.parse(e.target.value));
                        setEditPayment((prevState) => ({
                          ...prevState,
                          tranCode: JSON.parse(e.target.value).tranCode,
                          accountCodeNew: JSON.parse(e.target.value)
                            .accountCode,
                          accountNameNew: allMainAccounts.filter(
                            (m) =>
                              m.accountCode ===
                              JSON.parse(e.target.value).accountCode
                          )[0]?.accountName,
                        }));
                      } else return;
                    }}
                    required
                    disabled
                  >
                    <option value={editPayment.tranCode}>
                      {editPayment.tranCode}
                      {"-"}
                      {
                        paymentTranTypes.filter(
                          (t) => t.tranCode === editPayment.tranCode
                        )[0]?.tranName
                      }
                    </option>
                    {paymentTranTypes.map((option, index) => (
                      <option
                        key={`${option.tranCode}-${option.tranName}-${index}`}
                        value={JSON.stringify(option)}
                      >
                        {`${option.tranCode} - ${option.tranName}`}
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
                    type="text"
                    className="form-ins-input-s"
                    name="order_DATE"
                    value={
                      editPayment.docDate
                        ? moment(editPayment.docDate).format("YYYY-MM-DD")
                        : moment(new Date()).format("YYYY-MM-DD")
                    }
                    onChange={handleInputChange3}
                    required
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small> Bill/Invoice
                    Amount
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="invAmount"
                    placeholder="Amount"
                    value={invoiceAmount}
                    onChange={handleInputChange3}
                    readOnly
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small> Bill/Invoice
                    Balance
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="invBalance"
                    placeholder="Amount"
                    value={invoiceBalance}
                    onChange={handleInputChange3}
                    readOnly
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Doc Number#
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="tranId"
                    placeholder="Tran ID"
                    value={editPayment.docNumber || ""}
                    onChange={handleInputChange3}
                    readOnly={read}
                    required
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">Reference</label>
                  <input
                    className="form-ins-input-s"
                    name="docReference"
                    placeholder="Our ref"
                    value={editPayment.docReference || ""}
                    onChange={handleInputChange3}
                    required
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">Payee Name</label>
                  <input
                    className="form-ins-input-s"
                    name="payeeName"
                    placeholder="Payee"
                    value={editPayment.payeeName || ""}
                    onChange={handleInputChange3}
                    readOnly={!read}
                    required
                  />
                </div>
              </Col>
              {read ? (
                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md">
                      <small className="text-danger">* </small>Amount
                    </label>
                    <input
                      type="number"
                      className="form-ins-input-s input1"
                      name="lcAmount2"
                      placeholder="Amount"
                      value={editPayment.lcAmount2}
                      onChange={handleInputChange3}
                      required
                      readOnly
                    />
                  </div>
                </Col>
              ) : (
                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md">
                      <small className="text-danger">* </small>Amount
                    </label>
                    <input
                      type="number"
                      className="form-ins-input-s input1"
                      name="lcAmount"
                      placeholder="Amount"
                      value={editPayment.lcAmount}
                      onChange={handleInputChange3}
                      required
                      readOnly
                    />
                  </div>
                </Col>
              )}
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Branch
                  </label>
                  <Form.Select
                    className="form-ins-input-s"
                    name="branchCode"
                    onChange={(e) => {
                      if (e.target.value) {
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
                      } else return;
                    }}
                    required
                  >
                    <option value={editPayment.branchCode}>
                      {editPayment.branchCode}
                      {"-"}
                      {
                        branches.find(
                          (branches) =>
                            branches.branchCode === editPayment.branchCode
                        )?.branchName
                      }{" "}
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
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Mode of payment
                  </label>
                  <Form.Select
                    className="form-ins-input-s"
                    name="modeofPayment"
                    onChange={(e) => {
                      if (e.target.value) {
                        try {
                          const selectedOption = JSON.parse(e.target.value);
                          setEditPayment((prevState) => ({
                            ...prevState,
                            modeofPayment: selectedOption.paramCode || "",
                            paramDescription:
                              selectedOption.paramDescription || "",
                          }));
                        } catch (error) {
                          console.error(
                            "Error parsing selected option:",
                            error
                          );
                        }
                      } else return;
                    }}
                    required
                  >
                    <option value={editPayment.modeofPayment}>
                      {
                        paymentMethods.filter(
                          (t) => t.paramCode === editPayment.modeofPayment
                        )[0]?.paramDescription
                      }
                    </option>
                    {paymentMethods.map((option) => (
                      <option
                        key={`${option.grpId}-${option.paramCode}`}
                        value={JSON.stringify(option)}
                      >
                        {`${option.paramCode} - ${option.paramDescription}`}
                      </option>
                    ))}
                  </Form.Select>
                </div>
              </Col>

              <Col md={2}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Main Account
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="accountCode"
                    placeholder="Amount"
                    value={editPayment.accountCode}
                    onChange={handleInputChange3}
                    required
                    readOnly
                  />
                </div>
              </Col>

              <Col md={4}>
                <label className="lb-md"></label>
                <div className="form-group pb-2 fill">
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="subaccountCode"
                    placeholder="Amount"
                    value={
                      allMainAccounts.filter(
                        (m) => m.accountCode === editPayment.accountCode
                      )[0]?.accountName
                    }
                    onChange={handleInputChange3}
                    required
                    readOnly
                  />
                </div>
              </Col>

              <Col md={6}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">Remarks</label>
                  <textarea
                    className="form-ins-input-s"
                    name="remarks"
                    rows="4"
                    placeholder="Remarks"
                    style={{ resize: "vertical" }}
                    value={editPayment.remarks}
                    onChange={handleInputChange3}
                  />
                </div>
              </Col>
            </Row>
            <Row className="mb-2">
              {read ? (
                <Col>
                  <div className="fieldset mt-2">
                    <div
                      className="legend text-secondary"
                      style={{ fontSize: "10px" }}
                    >
                      Payment Details
                    </div>
                    <DataTable
                      columns={colPaymentDetails}
                      data={orderDetails}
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

                    <div className="sticky-top py-md-2 pt-xl-4 text-primary">
                      <i
                        className="feather icon-plus"
                        style={{ cursor: "pointer" }}
                        onClick={addNewPaymentDetail}
                      >
                        {" "}
                        <span className="txt">Add Payment Details</span>
                      </i>
                    </div>
                  </div>
                </Col>
              ) : (
                <Col>
                  <div className="fieldset mt-2">
                    <div
                      className="legend text-secondary"
                      style={{ fontSize: "10px" }}
                    >
                      Payment Details
                    </div>
                    <DataTable
                      columns={poDetailsColV}
                      data={orderDetails}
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
                </Col>
              )}
            </Row>
            <Row>
              {editPayment.approvalStatus === "A" ||
              editPayment.approvalStatus === "D" ? (
                <></>
              ) : (
                <Col>
                  <Button type="submit" className="ins-btn-main-blue-lt">
                    Update Payment
                  </Button>
                </Col>
              )}
              <Col>
                <Button
                  type="button"
                  onClick={(e) => {
                    updateApprovalStatus(e, editPayment.phdId, "A");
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
                    ? "Approved"
                    : "Approve Payment"}
                </Button>
              </Col>
              <Col>
                <Button
                  type="button"
                  onClick={(e) => {
                    updateApprovalStatus(e, editPayment.phdId, "D");
                  }}
                  className={`ins-btn-main-blue-lt3 ${
                    editPayment.approvalStatus === "A"
                      ? "disabled"
                      : editPayment.approvalStatus === "D"
                      ? "disabled"
                      : ""
                  }`}
                >
                  {editPayment.approvalStatus === "D"
                    ? "Declined"
                    : "Decline Payment"}
                </Button>
              </Col>

              <Col></Col>
              <Col></Col>
            </Row>
          </form>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default ViewPayments;
