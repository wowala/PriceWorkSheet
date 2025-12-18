import React, { useState, useEffect } from "react";
import axios from "axios";
import { Row, Col, Button, Modal, Form } from "react-bootstrap";
import DataTable from "react-data-table-component";
import moment from "moment";
import UserService from "../../services/user-service";
import ShopService from "../../services/shop-service";
import useAuth from "../../hooks/useAuth";
import "../../../src/views/stores/custom.scss";
import { estilos } from "../../components/Widgets/estilos";
import { API_URLU } from "../../config/constant";
import filesaver from "file-saver";
import { Hourglass } from "react-loader-spinner";
import CsvDownloader from "react-csv-downloader";
import DatePicker from "react-datepicker";
import Select from "react-select";
import Swal from "sweetalert2";
import "../../views/custom.scss";
import Session from "../../components/Widgets/Session";

const StockValAnalysis = () => {
  const { user } = useAuth();
  const cmpId = JSON.parse(localStorage.getItem("cmpId"));

  const [rpt, setCurrRpt] = useState([]);
  const [period1Date, setPeriod1Date] = useState(
    moment(new Date()).format("YYYY-MM-DD")
  );
  const [reportFormart, setReportFormart] = useState("");
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loading2, setLoading2] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [hpStartDate, setHpStartDate] = useState(
    new Date(new Date().setMonth(new Date().getMonth() - 1))
  );
  const [hpEndDate, setHpEndDate] = useState(new Date());
  const [branches, setBranchInfo] = useState([]);
  const [branchCode, setBranchCode] = useState("");
  const [stockanalysis, setstkanalysis] = useState([]);
  const [debtorslist, setDebtorsList] = useState([]);
  const [vatoutput, setVATOUTPUT] = useState([]);
  const [hpsaleincome, setHPSaleIncome] = useState([]);
  const [cashsale, setCashSale] = useState([]);
  const [hpsale, setHPSale] = useState([]);
  const [stockpurchases, steStockPurchases] =useState([]);
  const [unearnedlease, setUnearnedLease] = useState([]);

    const customAlert = (v, w) => {
      Swal.fire({
        text: v,
        icon: w,
      });
    };

  const empColumns = [
    {
      name: "Report Id",
      selector: (row) => row.rep_ID,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Report Name",
      selector: (row) => <div>{row.repname}</div>,
      sortable: true,
      width: "10rem",
    },
    {
      name: "Report Description",
      selector: (row) => <div>{row.rep_DESCRIPTION}</div>,
      sortable: true,
      width: "10rem",
    },
    {
      name: "Action",
      selector: (row) => (
        <div>
          {/* <Button
            variant={"outline-primary"}
            className={`text-capitalize text-small mx-1`}
            size="sm"
            style={{
              fontSize: "10px",
              backgroundColor: "green",
              color: "white",
            }}
            onClick={() => {
              setCurrRpt(row);
              setIsOpen(true);
            }}
          >
            view PDF
          </Button> */}
          <Button
            variant={"outline-primary"}
            className={`text-capitalize text-small mx-1`}
            size="sm"
            style={{
              fontSize: "10px",
              backgroundColor: "green",
              color: "white",
            }}
            onClick={() => {
              setCurrRpt(row);
              setOpen(true);
            }}
          >
            View Report
          </Button>
        </div>
      ),
    },
  ];

  const stkanalysiscolumn = [
    {
      name: "Item Code",
      selector: (row) => row.stockcode,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Item Name",
      selector: (row) => row.stockname,
      sortable: true,
      width: "22rem",
    },
    {
      name: "Shop Code",
      selector: (row) => row.shopno,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Shop Name",
      selector: (row) => row.shopname,
      sortable: true,
      width: "10rem",
    },
    {
      name: "Current Cost",
      selector: (row) =>
        row.currcost
          ? row.currcost.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "6rem",
      style: { justifyContent: "right", paddingRight: "15px" },
    },
    {
      name: "Closing Bal.",
      selector: (row) => row.closingbal,
      sortable: true,
      width: "6rem",
      style: { justifyContent: "center" },
    },
    {
      name: "Current Value",
      selector: (row) =>
        row.currvalue
          ? row.currvalue.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "8rem",
      style: { justifyContent: "right", paddingRight: "40px" },
    },
  ];

  const columnscsv1 = [
    {
      id: "stockcode",
      displayName: "ITEM CODE",
    },
    {
      id: "stockname",
      displayName: "ITEM NAME",
    },
    {
      id: "shopno",
      displayName: "SHOP CODE",
    },
    {
      id: "shopname",
      displayName: "SHOP NAME",
    },
    {
      id: "currcost",
      displayName: "CURRENT COST",
    },
    {
      id: "closingbal",
      displayName: "CLOSING BALANCE",
    },
    {
      id: "currvalue",
      displayName: "CURRENT VALUE",
    },
  ];

  const debtorslistCol = [
    {
      name: "HPNO",
      selector: (row) => row.hpno,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Customer Name",
      selector: (row) => row.customername,
      sortable: true,
      width: "15rem",
    },
    {
      name: "Shop Code",
      selector: (row) => row.shopno,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Shop Name",
      selector: (row) => row.shopname,
      sortable: true,
      width: "10rem",
    },
    {
      name: "Ag. Date",
      selector: (row) => row.agreeprocdate,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Last Paid Date",
      selector: (row) =>row.lastpaiddate,
      sortable: true,
      width: "8rem",
    },
    {
      name: "HP Price",
      selector: (row) =>
        row.hpprice
          ? row.hpprice.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "6rem",
      style: { justifyContent: "right", paddingRight: "40px" },
    },
    {
      name: "HP Deposit",
      selector: (row) =>
        row.hpdeposit
          ? row.hpdeposit.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "6rem",
      style: { justifyContent: "right", paddingRight: "30px" },
    },
    {
      name: "Instal Amount",
      selector: (row) =>
        row.instamount
          ? row.instamount.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "8rem",
      style: { justifyContent: "right", paddingRight: "45px" },
    },
    {
      name: "Instal Period",
      selector: (row) => row.instperiod,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Instal Balance",
      selector: (row) =>
        row.hpbalance
          ? row.hpbalance.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "8rem",
      style: { justifyContent: "right", paddingRight: "45px" },
    },
    {
      name: "Arrears",
      selector: (row) =>
        row.arrears
          ? row.arrears.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "6rem",
      style: { justifyContent: "right", paddingRight: "45px" },
    },
    {
      name: "Closing Balance",
      selector: (row) =>
        row.cbal
          ? row.cbal.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "8rem",
      style: { justifyContent: "right", paddingRight: "35px" },
    },
  ];

  const columnscsv2 = [
    {
      id: "hpno",
      displayName: "HPNO",
    },
    {
      id: "customername",
      displayName: "CUSTOMER NAME",
    },
    {
      id: "shopno",
      displayName: "SHOP CODE",
    },
    {
      id: "shopname",
      displayName: "SHOP NAME",
    },
    {
      id: "agreeprocdate",
      displayName: "AGREEMENT DATE",
    },
    {
      id: "lastpaiddate",
      displayName: "LAST PAID DATE",
    },
    {
      id: "hpprice",
      displayName: "HP PRICE",
    },
    {
      id: "hpdeposit",
      displayName: "HP DEPOSIT",
    },
    {
      id: "instperiod",
      displayName: "INSTAL PERIOD",
    },
    {
      id: "instamount",
      displayName: "INSTAL AMOUNT",
    },
    {
      id: "hpbalance",
      displayName: "HP BALANCE",
    },
    {
      id: "arrears",
      displayName: "ARREARS",
    },
    {
      id: "cbal",
      displayName: "CLOSSING BALANCE",
    },
  ];

  const vatoutputCol = [
    {
      name: "HPNO",
      selector: (row) => row.hp_NUMBER,
      sortable: true,
      width: "6rem",
    },
    {
      name: "STOCK CODE",
      selector: (row) => row.stock_CODE,
      sortable: true,
      width:"5rem"
    },
    {
      name: "SALE TYPE",
      selector: (row) => row.sale_TYPE,
      sortable: true,
      width: "2rem"
    },
    {
      name: "SALE DATE",
      selecctor: (row) => row.sale_DATE,
      sortable: true,
      width: "4rem"
    },
    {
      name: "DEPOSIT",
      selector: (row) => row.hp_DEPOSIT,
      width: "4rem"
    },{
      name: "MONTHLY INSTALLMENT",
      selector: (row) => row.hp_MONTHLY_INSTALMENT_AMOUNT,
      width: "4rem"
    },{
      name: "HP PRICE",
      selector: (row) => row.total_HP_AMOUNT,
      width: "4rem"
    },{
      name: "UNIT PRICE",
      selector: (row) => row.unit_HP_LC_PRICE,
      width: "4rem"
    },{
      name: "VAT INCLUDED",
      selector: (row) => row.vat_YN
    },{
      name: "RATE",
      selector: (row) => row.vat_RATE,
      width: "4rem"
    },{
      name: "DURATION",
      selector: (row) => row.hp_INSTALMENT_MONTHS,
      width: "4rem"
    }
    
  ];

  const hpsaleincomeCol = [
    {
      name: "Ssh ID",
      selector: (row) => row.ssh_ID,
      width: "4rem"
    },
    {
      name: "Agreement Date",
      selector: (row) => row.agreement_DATE,
      width: "4rem"
    },{
      name: "HP NO.",
      selector: (row) => row.hp_NUMBER,
      width: "6rem"
    },{
      name: "Stock Code",
      selector: (row) => row.stock_CODE,
      width: "4rem"
    },{
      name: "Cust Name",
      selector: (row) => row.cust_NAME,
      width: "7rem"
    },{
      name: "HP ID",
      selector: (row) => row.hp_ID,
      width: "2rem"
    },{
      name: "Shop No",
      selector: (row) => row.branch_CODE,
      width: "4rem"
    },{
      name: "Shop Name",
      selector: (row) => row.branch_CODE,
      width: "4rem"
    },{
      name: "Install Period",
      selector: (row) => row.instal_PRD,
      width: "4rem"
    },{
      name: "Install End",
      selector: (row) => row.install_END_DATE,
      width: "4rem"
    },{
      name: "Install Amount",
      selector: (row) => row.hp_MONTHLY_INSTALMENT_AMOUNT,
      width: "4rem"
    },{
      name: "Total HP Amnt",
      selector: (row) => row.total_HP_LC_PRICE,
      width: "4rem"
    },{
      name: "Total CASH Amnt",
      selector: (row) => row.total_CASH_LC_PRICE,
      width: "4rem"
    },{
      name: "CMP",
      selector: (row) => row.cmp_ID,
      width: "2rem"
    },{
      name: "Lease Charge",
      selector: (row) => row.lease_CHARGE,
      width: "4rem"
    },{
      name: "Lease Install",
      selector: (row) => row.lease_INSTALL,
      width: "4rem"
    },{
      name: "Period Due",
      selector: (row) => row.prd_DUE,
      width: "4rem"
    },{
      name: "Cash Income",
      selector: (row) => row.cash_INCOME,
      width: "4rem"
    },{
      name: "Lease Income",
      selector: (row) => row.lease_INCOME,
      width: "4rem"
    },{
      name: "Total Income",
      selector: (row) => row.total_INCOME,
      width: "4rem"
    }
  ];

  const columnshpincome = [
    {
      id: "ssh_ID",
      displayName: "SSH ID"
    },{
      id: "hp_NUMBER",
      displayName: "HP NUMBER"
    },{
      id: "stock_CODE",
      displayName: "STOCK CODE"
    },{
      id: "cust_NAME",
      displayName: "CUSTOMER NAME"
    },{
      id: "branch_CODE",
      displayName: "SHOP NUMBER"
    },{
      id: "branch_NAME",
      displayName: "SHOP NAME"
    },{
      id: "instal_PRD",
      displayName: "INSTALMENT MONTHS"
    },{
      id: "hp_MONTHLY_INSTALMENT_AMOUNT",
      displayName: "INSTAL AMOUNT"
    },{
      id: "total_HP_LC_PRICE",
      displayName: "TOTAL HP PRICE"
    },{
      id: "lease_CHARGE",
      displayName: "LEASE CHRAGE"
    },{
      id: "lease_INSTALL",
      displayName: "LEASE INSTALLMENT"
    },{
      id: "prd_DUE",
      displayName: "DUE PERIOD"
    },{
      id: "cash_INCOME",
      displayName: "CASH INCOME"
    },{
      id: "lease_INCOME",
      displayName: "LEASE INCOME"
    },{
      id: "total_INCOME",
      displayName: "TOTAL INCOME"
    }
  ];

  const columnsvatoutpu = [
    {
      id: "stock_CODE",
      displayName: "STOCK CODE"
    },
    {
      id: "sale_DATE",
      displayName: "SELL DATE"
    },
    {
      id: "hp_NUMBER",
      displayName: "HP NUMBER"
    },
    {
      id: "branch_NAME",
      displayName: "BRANCH NAME"
    },
    {
      id: "hp_DEPOSIT",
      displayName: "HP DEPOSIT"
    },
    {
      id: "hp_INSTALMENT_MONTHS",
      displayName: "INSTMENT MONTHS"
    },
    {
      id: "hp_MONTHLY_INSTALMENT_AMOUNT",
      displayName: "INSTALLMENT"
    },
    {
      id: "total_HP_AMOUNT",
      displayName: "HP TOTAL PRICE"
    },
    {
      id: "vatable_AMOUNT",
      display: "VATABLE AMOUNT"
    },
    {
      id: "vat_RATE",
      displayName: "VAT RATE"
    },
    {
      id: "vat_AMOUNT",
      displayName: "VAT AMOUNT"
    },
  ];

  const columncashcsv = [
    {
      id: "sshid",
      displayid: "SSH Id"
    },{
      id: "stockcode",
      displayName: "Stock Code"
    },{
      id: "stockname",
      displayName: "Stock Name"
    },{
      id: "shopno",
      displayName: "Shop Number"
    },{
      id: "shopname",
      displayName: "Shop Name"
    },{
      id: "serialno",
      displayName: "Serial Number"
    },{
      id: "qtty",
      displayName: "Quantity"
    },{
      id: "amount",
      displayName: "Amount"
    },{
      id: "vat",
      displayName: "VAT"
    },{
      id: "processdate",
      displayName: "Process Date"
    }
  ];

  const columncashSale = [
    {
      name: "SSH Id",
      selector: (row) => row.sshid,
      sortable: true,
      width: "4rem",
    },{
      name: "Stock Code",
      selector: (row) => row.stockcode,
      width: "4rem",
    },{
      name: "Stock Name",
      selector: (row) => row.stockname,
      width: "4rem",
    },{
      name: "Shop Number",
      selector: (row) => row.shopno,
      width: "4rem",
    },{
      name: "Shop Name",
      selector: (row) => row.shopname,
      width: "4rem",
    },{
      name: "Serial Number",
      selector: (row) => row.serialno,
      width: "4rem",
    },{
      name: "Quantity",
      selector: (row) => row.qtty,
      width: "4rem",
    },{
      name: "Amount",
      selector: (row) => row.amount,
      width: "4rem",
    },{
      name: "VAT",
      selector: (row) => row.vat,
      width: "4rem",
    },{
      name: "Process Date",
      selector: (row) => row.processdate,
      width: "4rem",
    }
  ];

  const stockpurchasesCol = [
    {
      name: "Invoice",
      selector: (row) => row.invoiceno,
      width: "4rem",
    },{
      name: "Date",
      selector: (row) => row.invdate,
      width: "4rem",
    },{
      name: "Order No",
      selector: (row) => row.orderno,
      width: "4rem",
    },{
      name: "Order Date",
      selector: (row) => row.orderdate,
      width: "4rem",
    },{
      name: "PRD",
      selector: (row) => row.prd,
      width: "4rem",
    },{
      name: "GAANO",
      selector: (row) => row.gaano,
      sortable: true,
      width: "4rem",
    },{
      name: "Stock No",
      selector: (row) => row.stockcode,
      sortable: true,
      width: "4rem",
    },{
      name: "Stock Name",
      selector: (row) => row.stockname,
      sortable: true,
      width: "4rem",
    },{
      name: "Make",
      selector: (row) => row.make,
      sortable: true,
      width: "4rem",
    },{
      name: "Model",
      sortable: true,
      width: "4rem",
    },{
      name: "Serial No",
      selector: (row) => row.serialno,
      width: "4rem",
    },{
      name: "UOMQtty",
      selector: (row) => row.uom,
      sortable: true,
      width: "4rem",
    },{
      name: "Supplier Cost",
      selector: (row) => row.suppliercost,
      width: "4rem",
    },{
      name: "Our Cost",
      selector: (row) => row.ourcost,
      sortable: true,
      width: "4rem",
    },{
      name: "Cost VAR",
      selector: (row) => row.costvariance,
      sortable: true,
      width: "4rem",
    },{
      name: "VAT in",
      selector: (row) => row.vatin,
      sortable: true,
      width: "4rem",
    },{
      name: "COST + VAT",
      selector: (row) => row.costplusvat,
      sortable: true,
      width: "4rem",
    },
  ]

  const columnsstockpurchasescsv = [
    {
      id:"invoiceno",
      displayName: "Invoice"
      
    },{
      id:"invdate",
      displayName: "Invoice"
      
    },{
      id:"orderno",
      displayName: "Order No"
      
    },{
      id:"orderdate",
      displayName: "Order Date"
      
    },{
      id:"prd",
      displayName: "PRD",
      
    },{
      id:"gaano",
      displayName: "GAANO"
      
    },{
      id:"stockcode",
      displayName: "Stock No"
      
    },{
      id:"stockname",
      displayName: "Stock Name"
      
    },{
      id:"make",
      displayName: "Make"
    },{
      id:"model",
      displayName: "Model"
    },{
      id:"serialno",
      displayName: "Serial No"
      
    },{
      id:"uom",
      displayName: "UOMQtty"
    },{
      id:"suppliercost",
      displayName: "Supplier Cost"
      
    },{
      id:"ourcost",
      displayName: "Our Cost"
    },{
      id:"costvariance",
      displayName: "Cost VAR"
    },{
      id:"vatin",
      displayName: "VAT in"
    },{
      id:"costplusvat",
      displayName: "COST + VAT"
    },
  ]

  const colunearnedleasecsv = [
    {
      id:"hp_NUMBER",
      displaName: "HP NUMBER"
    },
    {
      id:"cust_NAME",
      displaName: "Customer Name"
    },
    {
      id:"stock_CODE",
      displaName: "Stock Code"
    },
    {
      id:"agreement_DATE",
      displaName: "agreement DATE"
    },
    {
      id:"instal_PRD",
      displaName: "INSTAL PRD"
    },
    {
      id:"hp_MONTHLY_INSTALMENT_AMOUNT",
      displaName: "INSTALMENT AMOUNT"
    },
    {
      id:"total_HP_LC_PRICE",
      displaName: "TOTAL HP PRICE"
    },
    {
      id:"install_END_DATE",
      displaName: "INSTALL END DATE"
    },
    {
      id:"total_CASH_LC_PRICE",
      displaName: "TOTAL CASH PRICE"
    },
    {
      id:"lease_CHARGE",
      displaName: "LEASE CHARGE"
    },
    {
      id:"lease_INSTALL",
      displaName: "lease installment"
    },
    {
      id:"prd_DUE",
      displaName: "PRD DUE"
    },
    {
      id:"cash_INCOME",
      displaName: "CASH INCOME"
    },
    {
      id:"LEASE_INCOME",
      displaName: "LEASE INCOME"
    },
    {
      id:"total_INCOME",
      displaName: "TOTAL_INCOME"
    }
  ]
  useEffect(() => {
    reportlist();
    getUserShops(user?.id, cmpId);
  }, [cmpId, user?.id]);

  const reportlist = async () => {
    setLoading(true);
    await UserService.getStockReports()
      .then((response) => {
        setList(response.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const printReport = async (e) => {
    setLoading2(true);
    e.preventDefault();
    const dts = {
      cmpId: cmpId,
      reportFormat: "pdf",
      repName: rpt.repname,
      branchCode: branchCode ? branchCode : "ALL",
      startDate: moment(hpStartDate).format("YYYY-MM-DD"),
      endDate: moment(hpEndDate).format("YYYY-MM-DD"),
    };
    await UserService.runStocksReport(dts)
      .then(async (response) => {
        if (response.data) {
          if (dts.reportFormat === "xlsx") {
            await axios
              .get(`${API_URLU}downloadpdf/${rpt.repname}.xlsx`, {
                responseType: "arraybuffer",
              })
              .then((response) => {
                var blob = new Blob([response.data], {
                  type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                });
                filesaver.saveAs(blob, `${rpt.repname}.xlsx`);
                setLoading2(false);
                setIsOpen(false);
              });
          } else {
            window.open(`${API_URLU}downloadpdf/${rpt.repname}.pdf`);
            setLoading2(false);
            setIsOpen(false);
          }
        } else alert("The report was not generated");
        setLoading2(false);
        setIsOpen(false);
      })
      .catch((e) => {
        console.log(e);
        alert("Error! The process didn't terminate normally");
        setLoading2(false);
        setIsOpen(false);
      });
  };

  const printAnalysisxlsx = async () => {
    setLoading(true);
    const dts = {
      cmpId: cmpId,
      branchCode: branchCode ? branchCode : "ALL",
      startDate: moment(hpStartDate).format("YYYY-MM-DD"),
      endDate: moment(hpEndDate).format("YYYY-MM-DD"),
    };
    await UserService.getStockAnalysisDetails(dts)
      .then(async (response) => {
        setstkanalysis(response.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const printDebtorsxlsx = async () => {
    setLoading(true);
    const dts = {
      cmpId: cmpId,
      branchCode: branchCode ? branchCode : 'ALL',
      startDate: moment(hpStartDate).format("YYYY-MM-DD"),
      endDate: moment(hpEndDate).format("YYYY-MM-DD"),
    };
    await UserService.getDebtorsList(dts)
      .then(async (response) => {
        setDebtorsList(response.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const printVATOUTPUTxlsx = async () => {
    setLoading(true);
    const dts = {
      cmpId: cmpId,
      branchCode: branchCode ? branchCode : "ALL",
      startDate: moment(hpStartDate).format("YYYY-MM-DD"),
      endDate: moment(hpEndDate).format("YYYY-MM-DD"),
    };
    await UserService.getVATOUTPUTList(dts)
      .then(async (response) => {
        console.log(response.data);
        setVATOUTPUT(response.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const printHPSaleIncomexlsx = async () => {
    setLoading(true);
    const dts = {
      cmpId: cmpId,
      branchCode: branchCode ? branchCode : "ALL",
      startDate: moment(hpStartDate).format("YYYY-MM-DD"),
      endDate: moment(hpEndDate).format("YYYY-MM-DD"),
    };
    await UserService.getHPSALEIncome(dts)
      .then(async (response) => {
        setHPSaleIncome(response.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const printCashSalexlsx = async () => {
    setLoading(true);
    const dts = {
      cmpId: cmpId,
      branchCode: branchCode ? branchCode : "ALL",
      startDate: moment(hpStartDate).format("YYYY-MM-DD"),
      endDate: moment(hpEndDate).format("YYYY-MM-DD"),
    };
    await UserService.getCashSale(dts)
    .then(async (response) => {
      setCashSale(response.data);
      setLoading(false);
    })
    .catch((e) => {
      console.log(e);
      setLoading(false);
    });
};

const printStockPurchasesxlsx = async () => {
  setLoading(true);
  const dts = {
    cmpId: cmpId,
    branchCode: branchCode ? branchCode : "ALL",
    startDate: moment(hpStartDate).format("YYYY-MM-DD"),
    endDate: moment(hpEndDate).format("YYYY-MM-DD"),
  };
  await UserService.getStockPurchases(dts)
  .then(async (response) => {
    console.log(response.data);
    steStockPurchases(response.data);
    setLoading(false);
  })
  .catch((e) => {
    console.log(e);
    setLoading(false);
  });
};

const printUnearnedleasexlsx = async () => {
  setLoading(true);
  const dts = {
    cmpId: cmpId,
    branchCode: branchCode ? branchCode : "ALL",
    startDate: moment(hpStartDate).format("YYYY-MM-DD"),
    endDate: moment(hpEndDate).format("YYYY-MM-DD"),
  };
  await UserService.getUnearnedLease(dts)
  .then(async (response) => {
    console.log(response.data);
    setUnearnedLease(response.data);
    setLoading(false);
  })
  .catch((e) => {
    console.log(e);
    setLoading(false);
  });
};

  const printHPSalexlsx = async () => {
    setLoading(true);
    const dts = {
      cmpId: cmpId,
      branchCode: branchCode ? branchCode : "ALL",
      startDate: moment(hpStartDate).format("YYYY-MM-DD"),
      endDate: moment(hpEndDate).format("YYYY-MM-DD"),
    };
    await UserService.getHPSale(dts)
    .then(async (response) => {
      setHPSale(response.data);
      setLoading(false);
    })
    .catch((e) => {
      console.log(e);
      setLoading(false);
    });
};

  const rectifyHpDate = (date) => {
    if (date > hpEndDate) {
      setHpEndDate(date);
    }
  };

  const getUserShops = (id, id2) => {
    ShopService.getReqShops(id, id2)
      .then((response) => {
        setBranchInfo(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const asyncFnComputeDate = () => {
    return Promise.resolve(
      rpt.repname === "Stockvalueanly"
        ? stockanalysis
        : rpt.repname === "DEBTORSLIST"
        ? debtorslist
        :rpt.repname === "VATOUTPUT"
        ? vatoutput
        : rpt.repname === "HPIncomeSale"
        ? hpsaleincome
        : rpt.repname === "stocksalescash"
        ? cashsale
        : rpt.repname === "StockPurchasesModel"
        ? stockpurchases
        : rpt.repname === "UnearnedLease"
        ? unearnedlease
        : []
    );
  };

  const rowStyle = [
    {
      when: (row) =>
        rpt.rep_ID ? row.rep_ID === rpt.rep_ID : row.rep_ID === 0,
      style: (row) => ({
        backgroundColor: row.isSpecial ? "pink" : "#ccf5ff",
        // color: 'white',
        "&:hover": {
          cursor: "pointer",
          backgroundColor: "#ccf5ff",
        },
      }),
    },
  ];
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

  return (
    <React.Fragment>
      <Session />
      <Row>
        <Col md={12}>
          <div className="fieldset">
            <div className="legend text-secondary" style={{ fontSize: "10px" }}>
              REPORTS
            </div>
            <DataTable
              columns={empColumns}
              data={list}
              dense
              fixedHeader
              pagination
              striped
              highlightOnHover
              size="sm"
              paginationPerPage={5}
              paginationRowsPerPageOptions={[5, 10, 15]}
              customStyles={estilos}
              conditionalRowStyles={rowStyle}
            ></DataTable>
          </div>
        </Col>
      </Row>

      {/* --------------modal------------------- */}
      <Modal
        size="lg"
        show={isOpen}
        onHide={() => {
          setIsOpen(false);
        }}
        backdrop="static"
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Fill Parameters required</Modal.Title>
        </Modal.Header>
        <Form onSubmit={(e) => printReport(e)}>
          <Modal.Body>
            <Row>
              <Col>
                <div className="form-group fill pb-2">
                  <label className="floating-label" htmlFor="format">
                    <small className="text-danger">* </small>Report Format
                  </label>
                  <select
                    className="form-control form-control-sm"
                    id="format"
                    name="format"
                    required
                    onChange={(e) => {
                      setReportFormart(e.target.value);
                    }}
                  >
                    <option value="">Select</option>
                    <option value="pdf">PDF</option>
                    <option value="xlsx">XLSX</option>
                  </select>
                </div>
              </Col>
              <Col>
                <div className="form-group fill pb-2">
                  <label className="floating-label" htmlFor="repname">
                    Report Name
                  </label>
                  <input
                    disabled="true"
                    type="text"
                    className="form-control form-control-sm"
                    id="repname"
                    name="repname"
                    placeholder="Customer Code"
                    value={rpt.repname}
                    readOnly
                  />
                </div>
              </Col>
              <Col>
                <div className="form-group fill pb-2">
                  <label className="floating-label">Transaction Date</label>
                  <input
                    type="date"
                    className="form-control form-control-sm"
                    name="transDate"
                    id="transDate"
                    showIcon
                    value={period1Date}
                    onChange={(e) => {
                      setPeriod1Date(e.target.value);
                    }}
                  />
                </div>
              </Col>
              {loading && isOpen && (
                <Col className="my-4">
                  <Hourglass
                    visible={true}
                    height="30"
                    width="80"
                    ariaLabel="hourglass-loading"
                    wrapperStyle={{}}
                    wrapperClass=""
                    colors={["#306cce", "#72a1ed"]}
                  />
                </Col>
              )}
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="primary"
              type="submit"
              disabled={loading}
              // onClick={() => {
              //   printReport();
              // }}
            >
              Run Report
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
      {/*--------------------reports--------------------*/}
      <Modal
        size="xl"
        show={open}
        backdrop="static"
        onHide={() => {
          setOpen(false);
          setDebtorsList([]);
          setstkanalysis([]);
          setVATOUTPUT([]);
          setHPSaleIncome([]);
          setCashSale([]);
          setLoading(false);
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <Row>
              <Col>
                <CsvDownloader
                  style={{
                    backgroundColor: "#454bad",
                    color: "white",
                    fontSize: "12px",
                    borderRadius: "14px",
                    width: "120px",
                  }}
                  filename="STOCK ANALYSIS"
                  extension=".csv"
                  separator=","
                  // wrapColumnChar="'"
                  className="form form-control form-control-sm btn-sm btn-round mt-1"
                  columns={
                    rpt.repname === "Stockvalueanly"
                      ? columnscsv1
                      : rpt.repname === "DEBTORSLIST"
                      ? columnscsv2
                      : rpt.repname === "VATOUTPUT"
                      ? columnsvatoutpu
                      : rpt.repname === "HPIncomeSale"
                      ? columnshpincome
                      : rpt.repname === "stocksalescash"
                      ? columncashcsv
                      : rpt.repname === "StockPurchasesModel"
                      ? columnsstockpurchasescsv
                      : rpt.repname === "UnearnedLease"
                      ? colunearnedleasecsv
                      : []
                  }
                  datas={asyncFnComputeDate}
                  text="EXPORT CSV"
                  disabled={loading}
                />
              </Col>
              <Col>
                <Button
                  style={{
                    backgroundColor: "#1a6deb",
                    color: "white",
                    fontSize: "12px",
                    borderRadius: "14px",
                    width: "120px",
                  }}
                  variant="primary"
                  className="form form-control form-control-sm btn-sm btn-round"
                  onClick={(e) => printReport(e)}
                  disabled={loading2}
                >
                  EXPORT PDF
                </Button>
              </Col>
              {loading2 && open && (
                <Col className="">
                  <Hourglass
                    visible={true}
                    height="30"
                    width="80"
                    ariaLabel="hourglass-loading"
                    wrapperStyle={{}}
                    wrapperClass=""
                    colors={["#306cce", "#72a1ed"]}
                  />
                </Col>
              )}
            </Row>
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <div className="fieldset">
            <div className="legend text-secondary" style={{ fontSize: "10px" }}>
              {rpt.rep_DESCRIPTION}
            </div>

            <Row>
              <Col>
                <div className="form-group fill pb-2">
                  <Select
                    styles={styles}
                    className="react-select-container form-ins-input-s2"
                    classNamePrefix="react-select"
                    name="branchCode"
                    id="branchCode"
                    options={[
                      { value: "", label: "Type to Search" },
                      ...branches.map((option) => ({
                        value: option,
                        label: `${option.branch_CODE} - ${option.branch_NAME}`,
                      })),
                    ]}
                    onChange={(e) => {
                      try {
                        setBranchCode(e.value.branch_CODE);
                      } catch (error) {
                        console.error("Error parsing selected option:", error);
                      }
                    }}
                    placeholder="Select a branch"
                  />
                </div>
              </Col>
              <Col>
                <Row>
                  <Col md={3}>
                    <label className="lb-md mt-2">From</label>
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
              <Col>
                <Row>
                  <Col md={3}>
                    <label className="lb-md mt-2">To</label>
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
              <Col>
                <Button
                  className="ins-btn-main-blue-lt2"
                  onClick={() => {
                    rpt.repname === "Stockvalueanly"
                      ? printAnalysisxlsx()
                      :rpt.repname === "VATOUTPUT"
                      ? printVATOUTPUTxlsx()
                      : rpt.repname === "DEBTORSLIST"
                      ? printDebtorsxlsx()
                      :rpt.repname === "HPIncomeSale"
                      ? printHPSaleIncomexlsx()
                      : rpt.repname === "stocksalescash"
                      ? printCashSalexlsx()
                      : rpt.repname === "stocksalesreturn"
                      ? printHPSalexlsx()
                      : rpt.repname === "StockPurchasesModel"
                      ? printStockPurchasesxlsx()
                      : rpt.repname === "UnearnedLease"
                      ? printUnearnedleasexlsx()
                      : alert("report not available");
                  }}
                  disabled={loading}
                >
                  <i
                    className="feather icon-filter"
                    style={{ marginRight: 3 }}
                  />{" "}
                  Filter By Date
                </Button>
              </Col>
              <Col>
                <input
                  type="text"
                  className="form-control text-end"
                  placeholder="Search..."
                  style={{}}
                  autoFocus
                />
              </Col>
            </Row>

            <DataTable
              columns={
                rpt.repname === "Stockvalueanly"
                  ? stkanalysiscolumn
                  : rpt.repname === "DEBTORSLIST"
                  ? debtorslistCol
                  : rpt.repname === "VATOUTPUT"
                  ? vatoutputCol
                  : rpt.repname === "HPIncomeSale"
                  ? hpsaleincomeCol
                  : rpt.repname === "stocksalescash"
                  ? columncashSale
                  : rpt.repname === "StockPurchasesModel"
                  ? stockpurchasesCol
                  : []
              }
              data={
                rpt.repname === "Stockvalueanly"
                  ? stockanalysis
                  : rpt.repname === "DEBTORSLIST"
                  ? debtorslist
                  : rpt.repname === "VATOUTPUT"
                  ? vatoutput
                  : rpt.repname === "HPSaleIncome"
                  ? hpsaleincome
                  : rpt.repname === "stocksalescash"
                  ? cashsale
                  : rpt.repname === "StockPurchasesModel"
                  ? stockpurchases
                  : []
              }
              progressPending={loading}
              dense
              fixedHeader
              pagination
              striped
              bordered
              highlightOnHover
              size="sm"
              // actions={actionsMemo}
              customStyles={estilos}
            ></DataTable>
          </div>
        </Modal.Body>
      </Modal>
    </React.Fragment>
  );
};

export default StockValAnalysis;
