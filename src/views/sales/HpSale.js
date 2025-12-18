/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState, useCallback } from "react";
import { Row, Col, Card, Button, Form, Modal } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "../../views/custom.scss";
import DataTable from "react-data-table-component";
import moment from "moment";
import Swal from "sweetalert2";
import { estilos1 } from "../../components/Widgets/estilos1";
import userService from "../../services/user-service";
import ShopService from "../../services/shop-service";
import Spinner from "react-bootstrap/Spinner";
import useAuth from "../../hooks/useAuth";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import snd from "../../assets/sound/BEEP_Beep.wav";
import HPStepper from "./HPStepper";
import initialState from "../../data/customer/initialState";
import Validation from "../../data/customer/Validation";
import Session from "../../components/Widgets/Session";

const HpSale = ({ custDetails, cust, genHpAccountHist }) => {
  const [search, setSearch] = useState("");
  const [search2, setSearch2] = useState("");
  const [filRecordInit, setFilRecordInit] = useState([]);
  const [filRecords2, setFilRecords2] = useState([]);
  const [stockItems, setStockItems] = useState([]);
  const [pending2, setPending2] = useState(true);
  const cmpId = JSON.parse(localStorage.getItem("cmpId"));
  const { user } = useAuth();
  const [preFilCatlq, setPreFilCatlq] = useState([]);
  const [curr, setCurr] = useState({periodMonth: ""});
  const [open, setOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isOpen2, setIsOpen2] = useState(false);
  const [isOpen3, setIsOpen3] = useState(false);
  const [isOpenX, setIsOpenX] = useState(false);
  const [customerData, setCustomerData] = useState([]);
  const [customer, setCustomer] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [loading2, setLoading2] = useState(false);
  const [totalRows, setTotalRows] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [sums, setSums] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectedCombItems, setSelectedCombItems] = useState([]);
  const [fillSelectedCombItems, setFillSelectedCombItems] = useState([]);
  const [walkin, setWalkIn] = useState([]);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const [checkOffMonths, setCheckOffMonths] = useState([]);
  const [jointStockCodes, setJointStockCodes] = useState([]);
  const [searchStocks, setSearchStocks] = useState("");
  const [branchName, setBranchName] = useState("");
  const [fillCompanyStocks, setFillCompanyStocks] = useState([]);
  const [compStocks, setCompStocks] = useState([]);
  const [oldAgreementDate, setOldAgreementDate] = useState(new Date());
  const [ssItems, setSSItems] = useState([]);

  const combinedStockColumns = [
    {
      name: "Code",
      selector: (row) => row.stockcode,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Product Description",
      selector: (row) => row.stockname,
      sortable: true,
      width: "20rem",
    },
    {
      name: "Item Serial No#",
      selector: (row) => row.itemserialnumber,
      sortable: true,
      width: "20rem",
    },
    {
      name: "Action",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-primary"}
            className="text-capitalize text-small "
            size="sm"
            style={{ fontSize: "10px" }}
            disabled={!curr.saleType}
            onClick={() => {
              filterPLQ(row);
            }}
          >
            Add To Cart
          </Button>
        </div>
      ),
      sortable: true,
      width: "8rem",
    },
  ];

  const combinedStockColumns2 = [
    {
      name: "Code",
      selector: (row) => row.stockcode,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Product Description",
      selector: (row) => row.stockname,
      sortable: true,
      width: "15rem",
    },
    {
      name: "Item Serial No#",
      selector: (row) => row.itemserialnumber,
      sortable: true,
      width: "15rem",
    },
    {
      name: "Action",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-danger"}
            className="text-capitalize text-small "
            size="sm"
            style={{ fontSize: "10px" }}
            disabled={!curr.saleType}
            onClick={() => {
              removeDetail(row);
            }}
          >
            Remove
          </Button>
        </div>
      ),
      sortable: true,
      width: "8rem",
    },
  ];

  const customerCol = [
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
              setOpen(false);
            }}
          >
            Select Customer
          </Button>
        </div>
      ),
      sortable: true,
    },
  ];

  const StockSaleCol = [
    {
      name: "Products",
      selector: (row) => row.stock_NAME,
      sortable: true,
      width: "15rem",
    },
    {
      name: "HP Deposit",
      selector: (row) =>
        row.hp_DEPOSIT_AMOUNT
          ? row.hp_DEPOSIT_AMOUNT.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "7rem",
      style: { justifyContent: "right" },
    },
    {
      name: "Duration",
      selector: (row) => row.hp_INSTALMENT_MONTHS,
      sortable: true,
      width: "7rem",
    },
    {
      name: "Instal Amount",
      selector: (row) =>
        row.hp_MONTHLY_INSTALMENT_AMOUNT
          ? row.hp_MONTHLY_INSTALMENT_AMOUNT.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "8rem",
      style: { justifyContent: "right" },
    },
    {
      name: "Price inc. tax",
      selector: (row) =>
        row.total_HP_PRICE
          ? row.total_HP_PRICE.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "8rem",
      style: { justifyContent: "right" },
    },
    {
      name: "Old Agreement Date",
      selector: (row) => (
        <input
          type="date"
          className="form-control form-control-sm form-ins-input-s"
          id="agreementDate"
          name="agreementDate"
          value={moment(oldAgreementDate).format("YYYY-MM-DD")}
          max={moment(new Date()).format("YYYY-MM-DD")}
          onChange={(e) => setOldAgreementDate(e.target.value)}
        />
      ),
      sortable: true,
      width: "12rem",
    },
    {
      name: "Action",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-danger"}
            className="text-capitalize text-small"
            size="sm"
            style={{ fontSize: "10px", marginRight: 5 }}
            onClick={() => {
              removeItem(row);
            }}
          >
            Remove
          </Button>
          {jointStockCodes.length > 0 ? (
            <Button
              variant={"outline-info"}
              className="text-capitalize text-small"
              size="sm"
              style={{ fontSize: "10px", marginRight: 5 }}
              onClick={() => {
                setIsOpen2(true);
              }}
            >
              Add Combined Stocks
            </Button>
          ) : (
            <></>
          )}
          <Button
            variant={"outline-primary"}
            className="text-capitalize text-small"
            size="sm"
            style={{ fontSize: "10px" }}
            disabled={selectedItems.length === 0}
            onClick={(e) => {
              checkpos(e);
            }}
          >
            {loading ? "Submitting..." : "Submit"}
          </Button>
        </div>
      ),
      sortable: true,
      width: "18rem",
    },
  ];

  const HP_STEPS = [
    {
      name: "Customer Onboarding",
      Component: () => (
        <Row>
          <div className="fieldset-frame-g2 mt-3 p-2">
            <HPStepper stepsConfig={HP_STEPS} />
          </div>
        </Row>
      ),
    },
    {
      name: "Agreement",
      Component: () => <div>Second Step</div>,
    },
    {
      name: "Finish",
      Component: () => <div>Third Step</div>,
    },
  ];

  const jointStockCodeColumns = [
    {
      name: "Stock Code",
      selector: (row) => row.stockcode,
      sortable: true,
    },
    {
      name: "Stock Name",
      selector: (row) => row.stockname,
      sortable: true,
    },
    {
      name: "Supplier Cost",
      selector: (row) =>
        row.suppliercost
          ? row.suppliercost.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      style: { justifyContent: "right", paddingRight: "75px" },
    },
    {
      name: "VAT Rate",
      selector: (row) => row.vatrate,
      sortable: true,
    },

    {
      name: "Vatable?",
      selector: (row) => row.vatableyn,
      sortable: true,
    },
  ];
  const stockColumns = [
    {
      name: "Stock Code",
      selector: (row) => row.stockcode,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left", marginLeft: "5px" },
    },
    {
      name: "Stock Name",
      selector: (row) => row.stockname,
      sortable: true,
      width: "24rem",
      style: { justifyContent: "left", marginLeft: "5px" },
    },
    {
      name: "Total Items",
      selector: (row) => row.totalitems,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left", marginLeft: "5px" },
    },
  ];

  const customAlert = (v, w) => {
    Swal.fire({
      text: v,
      icon: w,
    });
  };
  const notify = (x) => toast(x);
  var snd1 = new Audio(snd);

  const beep = () => {
    snd1.play();
  };

  const sweetAlertHandler = (T, func, e) => {
    Swal.fire({
      text: T,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "OK",
    }).then((result) => {
      if (result.isConfirmed) {
        if (func === "POS") {
          postSale(e);
        } else if (func === "APPROVED") {
        } else if (func === "SSM") {
        } else return;
      }
    });
  };

  const checkpos = (e) => {
    if (!custDetails.cust_CODE) {
      notify("Customer not selected");
      setLoading(false);
    } else if (curr.saleType === undefined || curr.saleType === "") {
      notify("Sale Type not selected");
    } else if (sums.length === 0) {
      notify("No Item attached for sale, Please attach atleast one item");
    } else sweetAlertHandler("Click OK to submit this sale", "POS", e);
  };

  const fetchCataloguePeriods = (cmpId) => {
    userService
      .getCataloguePeriods(cmpId)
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
    userService
      .getPriceCataloq(data)
      .then((response) => {
        setPreFilCatlq(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  useEffect(() => {
    fetchCataloguePeriods(cmpId);
    getUserShops();
    fetchSaleType(cmpId);
    getCompanyBranchStocks(custDetails.branch_CODE);
    fetchAllSSItems(cmpId);
  }, [cmpId, custDetails.hp_ID]);

  useEffect(() => {
    const result = stockItems.filter((item) => {
      if (!search.includes("\\")) {
        return (
          (item.stockcode &&
            item.stockcode.toLowerCase().match(search.toLowerCase())) ||
          (item.stockname &&
            item.stockname.toLowerCase().match(search.toLowerCase())) ||
          (item.itemserialnumber &&
            item.itemserialnumber
              .toString()
              .toLowerCase()
              .match(search.toLowerCase()))
        );
      } else return "";
    });
    setFilRecords2(result);
  }, [stockItems, search]);

  useEffect(() => {
    const result = compStocks.filter((item) => {
      if (!searchStocks.includes("\\")) {
        return (
          (item.stockcode &&
            item.stockcode
              .toString()
              .toLowerCase()
              .match(searchStocks.toLowerCase())) ||
          (item.stockname &&
            item.stockname
              .toString()
              .toLowerCase()
              .match(searchStocks.toLowerCase()))
        );
      } else return "";
    });
    setFillCompanyStocks(result);
  }, [searchStocks, compStocks]);

  useEffect(() => {
    const result = selectedCombItems.filter((item) => {
      if (!search2.includes("\\")) {
        return (
          (item.stockcode &&
            item.stockcode
              .toString()
              .toLowerCase()
              .match(search2.toLowerCase())) ||
          (item.itemserialnumber &&
            item?.itemserialnumber
              .toString()
              .toLowerCase()
              .match(search2.toLowerCase()))
        );
      } else return "";
    });
    setFillSelectedCombItems(result);
  }, [search2, selectedCombItems]);

  const getCompanyStockItems = ({ selectedRows }) => {
    setPending2(true);
    var data = {
      cmpId: cmpId,
      branchCode: selectedRows[0]?.branchcode,
      stockCode: selectedRows[0]?.stockcode,
    };
    userService
      .saleItems3(data)
      .then((response) => {
        const timeout = setTimeout(() => {
          setStockItems(response.data);
          setFilRecords2(response.data);
          setFilRecordInit(response.data);
          setPending2(false);
        }, 2000);
        return () => clearTimeout(timeout);
      })
      .catch((e) => {
        console.log(e);
        setPending2(false);
      });
  };

  const getUserShops = () => {
    ShopService.getReqShops(user?.id, cmpId)
      .then((response) => {
        setBranchName(
          response.data.find((b) => b.branch_CODE === custDetails.branch_CODE)
            ?.branch_NAME
        );
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const removeItem = (row) => {
    setSelectedItems([]);
    setSelectedCombItems([]);
    setFillSelectedCombItems([]);
    setJointStockCodes([]);
    setCurr((prevState) => ({
      ...prevState,
      periodMonth: curr.saleType === "HP ORDINARY" ? "" : curr.periodMonth,
    }));
    setSums([
      ...sums
        .filter((p) => p.stock_CODE !== row.stock_CODE)
        .reduce((map, item) => {
          const { stock_CODE: key, quantity } = item;
          const prev = map.get(key);

          if (prev) {
            prev.quantity += quantity;
          } else {
            map.set(key, Object.assign({}, item));
          }

          return map;
        }, new Map())
        .values(),
    ]);
    notify("Removed Successfully");
  };

  const filterPLQ = (row) => {
    if (curr.saleType === "HP CHECK OFF" && !curr.periodMonth) {
      customAlert("Please select Check off period", "warning");
    } else if (curr.saleType === "HP MOBILE" && !curr.periodMonth) {
      customAlert("Please select Check off mobile period", "warning");
    } else {
      if (
        preFilCatlq.filter((p) => p.stock_CODE === row.stockcode).length > 0
      ) {
        if (selectedCombItems.length === 0 && selectedItems.length === 0) {
          userService
            .getJointStockCodes(row.stockcode, cmpId)
            .then((response) => {
              setJointStockCodes(response.data);
              if (response.data.length > 0) {
                response.data.map(async (j) => {
                  var data = {
                    cmpId: cmpId,
                    branchCode: row.branchcode,
                    stockCode: j.stockcode,
                  };
                  await userService
                    .saleItems3(data)
                    .then((res) => {
                      if (response.data.length > 0) {
                        Array.prototype.push.apply(selectedCombItems, res.data);
                        setSelectedCombItems(selectedCombItems);
                        setFillSelectedCombItems(selectedCombItems);
                        console.log(selectedCombItems);
                      }
                    })
                    .catch((e) => {});
                });
              } else {
                Array.prototype.push.apply(selectedItems, [row]);
                setSelectedItems(selectedItems);
              }
            })
            .catch((e) => {
              console.log(e);
            });
        }
        if (sums.length === 0) {
          setSums(preFilCatlq.filter((p) => p.stock_CODE === row.stockcode));
          let currItems = preFilCatlq.filter(
            (p) => p.stock_CODE.trim() === row.stockcode.trim()
          )[0];
          let found = ssItems.filter(
            (s) => s.itemSerialNumber.trim() === row.itemserialnumber.trim()
          );
          let ss = ssItems.filter(
            (s) => s.itemSerialNumber.trim() === row.itemserialnumber.trim()
          )[0];
          //let str = row.stockcode?.substring(0, 2);
          //ss && str === "91"
          if (found.length > 0) {
            if (ss) {
              switch ((curr.saleType + curr.periodMonth).trim()) {
                case "HP ORDINARY":
                  setSums((prevState) => [
                    {
                      ...prevState[0],
                      hp_DEPOSIT_AMOUNT: ss?.hpDepositAmount,
                      hp_INSTALMENT_MONTHS: ss?.hpInstalmentMonths,
                      hp_MONTHLY_INSTALMENT_AMOUNT:
                        ss?.hpMonthlyInstalmentAmount,
                      sale_VAT_AMOUNT: ss?.saleVatAmount,
                      total_HP_PRICE: ss?.totalHpPrice,
                      total_CASH_SALE_PRICE: ss?.totalCashSalePrice,
                    },
                  ]);
                  break;

                case "HP CHECK OFF3":
                  setSums((prevState) => [
                    {
                      ...prevState[0],
                      hp_DEPOSIT_AMOUNT: 0,
                      hp_INSTALMENT_MONTHS: curr.periodMonth,
                      hp_MONTHLY_INSTALMENT_AMOUNT:
                        ss?.ordinaryCsInstalment3months,
                      sale_VAT_AMOUNT: ss?.saleVatAmount,
                      total_HP_PRICE: ss?.ordinaryCsPrice3months,
                      total_CASH_SALE_PRICE: ss?.totalCashSalePrice,
                    },
                  ]);
                  break;
                case "HP CHECK OFF6":
                  setSums((prevState) => [
                    {
                      ...prevState[0],
                      hp_DEPOSIT_AMOUNT: 0,
                      hp_INSTALMENT_MONTHS: curr.periodMonth,
                      hp_MONTHLY_INSTALMENT_AMOUNT:
                        ss?.ordinaryCsInstalment6months,
                      sale_VAT_AMOUNT: ss?.saleVatAmount,
                      total_HP_PRICE: ss?.ordinaryCsPrice6months,
                      total_CASH_SALE_PRICE: ss?.totalCashSalePrice,
                    },
                  ]);
                  break;
                case "HP CHECK OFF9":
                  setSums((prevState) => [
                    {
                      ...prevState[0],
                      hp_DEPOSIT_AMOUNT: 0,
                      hp_INSTALMENT_MONTHS: curr.periodMonth,
                      hp_MONTHLY_INSTALMENT_AMOUNT:
                        ss?.ordinaryCsInstalment9months,
                      sale_VAT_AMOUNT: ss?.saleVatAmount,
                      total_HP_PRICE: ss?.ordinaryCsPrice9months,
                      total_CASH_SALE_PRICE: ss?.totalCashSalePrice,
                    },
                  ]);
                  break;
                case "HP CHECK OFF12":
                  setSums((prevState) => [
                    {
                      ...prevState[0],
                      hp_DEPOSIT_AMOUNT: 0,
                      hp_INSTALMENT_MONTHS: curr.periodMonth,
                      hp_MONTHLY_INSTALMENT_AMOUNT:
                        ss?.ordinaryCsInstalment12months,
                      sale_VAT_AMOUNT: ss?.saleVatAmount,
                      total_HP_PRICE: ss?.ordinaryCsPrice12months,
                      total_CASH_SALE_PRICE: ss?.totalCashSalePrice,
                    },
                  ]);
                  break;
                case "HP CHECK OFF15":
                  setSums((prevState) => [
                    {
                      ...prevState[0],
                      hp_DEPOSIT_AMOUNT: 0,
                      hp_INSTALMENT_MONTHS: curr.periodMonth,
                      hp_MONTHLY_INSTALMENT_AMOUNT:
                        ss?.ordinaryCsInstalment15months,
                      sale_VAT_AMOUNT: ss?.saleVatAmount,
                      total_HP_PRICE: ss?.ordinaryCsPrice15months,
                      total_CASH_SALE_PRICE: ss?.totalCashSalePrice,
                    },
                  ]);
                  break;
                case "HP CHECK OFF18":
                  setSums((prevState) => [
                    {
                      ...prevState[0],
                      hp_DEPOSIT_AMOUNT: 0,
                      hp_INSTALMENT_MONTHS: curr.periodMonth,
                      hp_MONTHLY_INSTALMENT_AMOUNT:
                        ss?.ordinaryCsInstalment18months,
                      sale_VAT_AMOUNT: ss?.saleVatAmount,
                      total_HP_PRICE: ss?.ordinaryCsPrice18months,
                      total_CASH_SALE_PRICE: ss?.totalCashSalePrice,
                    },
                  ]);
                  break;
                case "HP CHECK OFF21":
                  setSums((prevState) => [
                    {
                      ...prevState[0],
                      hp_DEPOSIT_AMOUNT: 0,
                      hp_INSTALMENT_MONTHS: curr.periodMonth,
                      hp_MONTHLY_INSTALMENT_AMOUNT:
                        ss?.ordinaryCsInstalment21months,
                      sale_VAT_AMOUNT: ss?.saleVatAmount,
                      total_HP_PRICE: ss?.ordinaryCsPrice21months,
                      total_CASH_SALE_PRICE: ss?.totalCashSalePrice,
                    },
                  ]);
                  break;

                case "HP MOBILE3":
                  setSums((prevState) => [
                    {
                      ...prevState[0],
                      hp_DEPOSIT_AMOUNT: 0,
                      hp_INSTALMENT_MONTHS: curr.periodMonth,
                      hp_MONTHLY_INSTALMENT_AMOUNT:
                        ss?.mobileCsInstalment3months,
                      sale_VAT_AMOUNT: ss?.saleVatAmount,
                      total_HP_PRICE: ss?.mobileCsPrice3months,
                      total_CASH_SALE_PRICE: ss?.totalCashSalePrice,
                    },
                  ]);
                  break;
                case "HP MOBILE6":
                  setSums((prevState) => [
                    {
                      ...prevState[0],
                      hp_DEPOSIT_AMOUNT: 0,
                      hp_INSTALMENT_MONTHS: curr.periodMonth,
                      hp_MONTHLY_INSTALMENT_AMOUNT:
                        ss?.mobileCsInstalment6months,
                      sale_VAT_AMOUNT: ss?.saleVatAmount,
                      total_HP_PRICE: ss?.mobileCsPrice6months,
                      total_CASH_SALE_PRICE: ss?.totalCashSalePrice,
                    },
                  ]);
                  break;
                case "HP MOBILE9":
                  setSums((prevState) => [
                    {
                      ...prevState[0],
                      hp_DEPOSIT_AMOUNT: 0,
                      hp_INSTALMENT_MONTHS: curr.periodMonth,
                      hp_MONTHLY_INSTALMENT_AMOUNT:
                        ss?.mobileCsInstalment9months,
                      sale_VAT_AMOUNT: ss?.saleVatAmount,
                      total_HP_PRICE: ss?.mobileCsPrice9months,
                      total_CASH_SALE_PRICE: ss?.totalCashSalePrice,
                    },
                  ]);
                  break;
                case "HP MOBILE12":
                  setSums((prevState) => [
                    {
                      ...prevState[0],
                      hp_DEPOSIT_AMOUNT: 0,
                      hp_INSTALMENT_MONTHS: curr.periodMonth,
                      hp_MONTHLY_INSTALMENT_AMOUNT:
                        ss?.mobileCsInstalment12months,
                      sale_VAT_AMOUNT: ss?.saleVatAmount,
                      total_HP_PRICE: ss?.mobileCsPrice12months,
                      total_CASH_SALE_PRICE: ss?.totalCashSalePrice,
                    },
                  ]);
                  break;
                case "HP MOBILE15":
                  setSums((prevState) => [
                    {
                      ...prevState[0],
                      hp_DEPOSIT_AMOUNT: 0,
                      hp_INSTALMENT_MONTHS: curr.periodMonth,
                      hp_MONTHLY_INSTALMENT_AMOUNT:
                        ss?.mobileCsInstalment15months,
                      sale_VAT_AMOUNT: ss?.saleVatAmount,
                      total_HP_PRICE: ss?.mobileCsPrice15months,
                      total_CASH_SALE_PRICE: ss?.totalCashSalePrice,
                    },
                  ]);
                  break;
                case "HP MOBILE18":
                  setSums((prevState) => [
                    {
                      ...prevState[0],
                      hp_DEPOSIT_AMOUNT: 0,
                      hp_INSTALMENT_MONTHS: curr.periodMonth,
                      hp_MONTHLY_INSTALMENT_AMOUNT:
                        ss?.mobileCsInstalment18months,
                      sale_VAT_AMOUNT: ss?.saleVatAmount,
                      total_HP_PRICE: ss?.mobileCsPrice18months,
                      total_CASH_SALE_PRICE: ss?.totalCashSalePrice,
                    },
                  ]);
                  break;
                case "HP MOBILE21":
                  setSums((prevState) => [
                    {
                      ...prevState[0],
                      hp_DEPOSIT_AMOUNT: 0,
                      hp_INSTALMENT_MONTHS: curr.periodMonth,
                      hp_MONTHLY_INSTALMENT_AMOUNT:
                        ss?.mobileCsInstalment21months,
                      sale_VAT_AMOUNT: ss?.saleVatAmount,
                      total_HP_PRICE: ss?.mobileCsPrice21months,
                      total_CASH_SALE_PRICE: ss?.totalCashSalePrice,
                    },
                  ]);
                  break;
                default:
                  return;
              }
            } else {
              setSums([]);
              notify("The shop soiled item has not been defined by inspectors");
            }
          } else {
            switch ((curr.saleType + curr.periodMonth).trim()) {
              case "HP CHECK OFF3":
                setSums((prevState) => [
                  {
                    ...prevState[0],
                    hp_DEPOSIT_AMOUNT: 0,
                    hp_INSTALMENT_MONTHS: curr.periodMonth,
                    hp_MONTHLY_INSTALMENT_AMOUNT:
                      currItems.ordinary_CS_INSTALMENT_3MONTHS,
                    total_HP_PRICE: currItems.ordinary_CS_PRICE_3MONTHS,
                  },
                ]);
                break;
              case "HP CHECK OFF6":
                setSums((prevState) => [
                  {
                    ...prevState[0],
                    hp_DEPOSIT_AMOUNT: 0,
                    hp_INSTALMENT_MONTHS: curr.periodMonth,
                    hp_MONTHLY_INSTALMENT_AMOUNT:
                      currItems.ordinary_CS_INSTALMENT_6MONTHS,
                    total_HP_PRICE: currItems.ordinary_CS_PRICE_6MONTHS,
                  },
                ]);
                break;
              case "HP CHECK OFF9":
                setSums((prevState) => [
                  {
                    ...prevState[0],
                    hp_DEPOSIT_AMOUNT: 0,
                    hp_INSTALMENT_MONTHS: curr.periodMonth,
                    hp_MONTHLY_INSTALMENT_AMOUNT:
                      currItems.ordinary_CS_INSTALMENT_9MONTHS,
                    total_HP_PRICE: currItems.ordinary_CS_PRICE_9MONTHS,
                  },
                ]);
                break;
              case "HP CHECK OFF12":
                setSums((prevState) => [
                  {
                    ...prevState[0],
                    hp_DEPOSIT_AMOUNT: 0,
                    hp_INSTALMENT_MONTHS: curr.periodMonth,
                    hp_MONTHLY_INSTALMENT_AMOUNT:
                      currItems.ordinary_CS_INSTALMENT_12MONTHS,
                    total_HP_PRICE: currItems.ordinary_CS_PRICE_12MONTHS,
                  },
                ]);
                break;
              case "HP CHECK OFF15":
                setSums((prevState) => [
                  {
                    ...prevState[0],
                    hp_DEPOSIT_AMOUNT: 0,
                    hp_INSTALMENT_MONTHS: curr.periodMonth,
                    hp_MONTHLY_INSTALMENT_AMOUNT:
                      currItems.ordinary_CS_INSTALMENT_15MONTHS,
                    total_HP_PRICE: currItems.ordinary_CS_PRICE_15MONTHS,
                  },
                ]);
                break;
              case "HP CHECK OFF18":
                setSums((prevState) => [
                  {
                    ...prevState[0],
                    hp_DEPOSIT_AMOUNT: 0,
                    hp_INSTALMENT_MONTHS: curr.periodMonth,
                    hp_MONTHLY_INSTALMENT_AMOUNT:
                      currItems.ordinary_CS_INSTALMENT_18MONTHS,
                    total_HP_PRICE: currItems.ordinary_CS_PRICE_18MONTHS,
                  },
                ]);
                break;
              case "HP CHECK OFF21":
                setSums((prevState) => [
                  {
                    ...prevState[0],
                    hp_DEPOSIT_AMOUNT: 0,
                    hp_INSTALMENT_MONTHS: curr.periodMonth,
                    hp_MONTHLY_INSTALMENT_AMOUNT:
                      currItems.ordinary_CS_INSTALMENT_21MONTHS,
                    total_HP_PRICE: currItems.ordinary_CS_PRICE_21MONTHS,
                  },
                ]);
                break;
              case "HP MOBILE3":
                setSums((prevState) => [
                  {
                    ...prevState[0],
                    hp_DEPOSIT_AMOUNT: 0,
                    hp_INSTALMENT_MONTHS: curr.periodMonth,
                    hp_MONTHLY_INSTALMENT_AMOUNT:
                      currItems.mobile_CS_INSTALMENT_3MONTHS,
                    total_HP_PRICE: currItems.mobile_CS_PRICE_3MONTHS,
                  },
                ]);
                break;
              case "HP MOBILE6":
                setSums((prevState) => [
                  {
                    ...prevState[0],
                    hp_DEPOSIT_AMOUNT: 0,
                    hp_INSTALMENT_MONTHS: curr.periodMonth,
                    hp_MONTHLY_INSTALMENT_AMOUNT:
                      currItems.mobile_CS_INSTALMENT_6MONTHS,
                    total_HP_PRICE: currItems.mobile_CS_PRICE_6MONTHS,
                  },
                ]);
                break;
              case "HP MOBILE9":
                setSums((prevState) => [
                  {
                    ...prevState[0],
                    hp_DEPOSIT_AMOUNT: 0,
                    hp_INSTALMENT_MONTHS: curr.periodMonth,
                    hp_MONTHLY_INSTALMENT_AMOUNT:
                      currItems.mobile_CS_INSTALMENT_9MONTHS,
                    total_HP_PRICE: currItems.mobile_CS_PRICE_9MONTHS,
                  },
                ]);
                break;
              case "HP MOBILE12":
                setSums((prevState) => [
                  {
                    ...prevState[0],
                    hp_DEPOSIT_AMOUNT: 0,
                    hp_INSTALMENT_MONTHS: curr.periodMonth,
                    hp_MONTHLY_INSTALMENT_AMOUNT:
                      currItems.mobile_CS_INSTALMENT_12MONTHS,
                    total_HP_PRICE: currItems.mobile_CS_PRICE_12MONTHS,
                  },
                ]);
                break;
              case "HP MOBILE15":
                setSums((prevState) => [
                  {
                    ...prevState[0],
                    hp_DEPOSIT_AMOUNT: 0,
                    hp_INSTALMENT_MONTHS: curr.periodMonth,
                    hp_MONTHLY_INSTALMENT_AMOUNT:
                      currItems.mobile_CS_INSTALMENT_15MONTHS,
                    total_HP_PRICE: currItems.mobile_CS_PRICE_15MONTHS,
                  },
                ]);
                break;
              case "HP MOBILE18":
                setSums((prevState) => [
                  {
                    ...prevState[0],
                    hp_DEPOSIT_AMOUNT: 0,
                    hp_INSTALMENT_MONTHS: curr.periodMonth,
                    hp_MONTHLY_INSTALMENT_AMOUNT:
                      currItems.mobile_CS_INSTALMENT_18MONTHS,
                    total_HP_PRICE: currItems.mobile_CS_PRICE_18MONTHS,
                  },
                ]);
                break;
              case "HP MOBILE21":
                setSums((prevState) => [
                  {
                    ...prevState[0],
                    hp_DEPOSIT_AMOUNT: 0,
                    hp_INSTALMENT_MONTHS: curr.periodMonth,
                    hp_MONTHLY_INSTALMENT_AMOUNT:
                      currItems.mobile_CS_INSTALMENT_21MONTHS,
                    total_HP_PRICE: currItems.mobile_CS_PRICE_21MONTHS,
                  },
                ]);
                break;
              default:
                return;
            }

            beep();
            notify("added to cart Successfully");
          }
        } else
          notify("you can not add more than one item for this new credit sale");
      } else {
        notify("That stock does not exit in your price worksheet");
        setSelectedItems([]);
      }
    }
  };

  const handleInputChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setCurr({ ...curr, [name]: value });
  };

  const handleInputChange2 = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setWalkIn({ ...walkin, [name]: value });
  };

  const handleInputChange3 = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setCustomer({ ...customer, [name]: value });
    setErrors(Validation(customer));
  };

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

  const postSale = (e) => {
    e.preventDefault();
    setLoading(true);
    var data = {
      saleDate: moment(oldAgreementDate).format("YYYY-MM-DD"),
      saleType: "HP_SALE",
      hpType:
        curr.saleType === "HP ORDINARY"
          ? "NORMAL"
          : "HP CHECK OFF"
          ? "CHECKOFF"
          : "HP MOBILE"
          ? "CHECKOFF-MOBILE"
          : "",
      cmpId: cmpId,
      branchCode: custDetails.branch_CODE,
      custCode: custDetails.cust_CODE,
      custName: custDetails.cust_NAMES,
      migEmployerCode: cust.employerNumber,
      migEmployerName: cust.employerCode,
      hpId: custDetails.hp_ID,
      hpNumber: custDetails.hp_NUMBER,
      currencyCode: "KES",
      paymentType: "HIRE PURCHASE",
      cashSaleAmount: sums[0]?.cash_SALE_PRICE,
      discountAmount: sums[0]?.discount_AMOUNT,
      vatAmount: sums[0]?.sale_VAT_AMOUNT,
      totalCashSaleAmount: sums.reduce(
        (accumulator, current) =>
          accumulator + current.total_CASH_SALE_PRICE * current.quantity,
        0
      ),
      hpLeaseAmount:
        sums.reduce(
          (accumulator, current) =>
            accumulator + current.total_HP_PRICE * current.quantity,
          0
        ) -
        sums.reduce(
          (accumulator, current) =>
            accumulator + current.total_CASH_SALE_PRICE * current.quantity,
          0
        ),
      hpLeaseMonths: sums[0]?.hp_INSTALMENT_MONTHS,
      totalHpAmount: sums.reduce(
        (accumulator, current) =>
          accumulator + current.total_HP_PRICE * current.quantity,
        0
      ),
      hpDepositAmount: sums.reduce(
        (accumulator, current) =>
          accumulator + current.hp_DEPOSIT_AMOUNT * current.quantity,
        0
      ),
      createdBy: user?.username,
    };
    if (selectedItems.length === 0) {
      customAlert("No item attached, please add item to the stock", "error");
    } else {
      userService
        .postSalesHeader(data)
        .then((res) => {
          postSaleDetails(e, res.data);
        })
        .catch((e) => {
          console.log(e);
          setLoading(false);
          customAlert("Sale header could not be Generated", "error");
        });
    }
  };

  const postSaleDetails = (e, resData) => {
    e.preventDefault();
    sums.map(async (d, index, row) => {
      var data = {
        sshId: resData.sshId,
        cmpId: cmpId,
        stockCode: d.stock_CODE,
        quantity: d.quantity,
        vatYn: d.sale_VAT_RATE > 0 ? "Y" : "N",
        vatRate: d.sale_VAT_RATE,
        unitCashFcPrice: d.total_CASH_SALE_PRICE,
        unitCashLcprice: d.total_CASH_SALE_PRICE,
        totalVatLcAmount: d.sale_VAT_AMOUNT * d.quantity,
        totalCashLcPrice: d.total_CASH_SALE_PRICE * d.quantity,
        totalCashFcPrice: d.total_CASH_SALE_PRICE * d.quantity,
        unitHpFcPrice: d.total_HP_PRICE,
        unitHpLcprice: d.total_HP_PRICE,
        totalHpLcPrice: d.total_HP_PRICE * d.quantity,
        totalHpFcPrice: d.total_HP_PRICE * d.quantity,
        hpDeposit: d.hp_DEPOSIT_AMOUNT,
        hpInstalmentMonths: d.hp_INSTALMENT_MONTHS,
        hpMonthlyInstalmentAmount: d.hp_MONTHLY_INSTALMENT_AMOUNT,
        hpAdminFee: d.admin_FEE,
        createdBy: user?.username,
        hpId: resData.hpId,
      };
      await userService
        .postSalesDetails(data)
        .then((res) => {
          if (index + 1 === row.length) {
            userService
              .getSalesDetailsBySshId(res.data.sshId)
              .then((response) => {
                postSaleParticulars(response.data, e);
              })
              .catch((e) => {
                console.log(e);
              });
          }
        })
        .catch((e) => {
          console.log(e);
          setLoading(false);
          customAlert("Sale details could not be Generated", "error");
        });
    });
  };

  const postSaleParticulars = (resData, e) => {
    e.preventDefault();
    selectedItems.map(async (d, index, row) => {
      var data = {
        ssdId: resData[0]?.ssdId,
        sshId: resData[0]?.sshId,
        cmpId: cmpId,
        stockCode: d.stockcode,
        stockDescription: d.stockname,
        itemSerialNumber: d.itemserialnumber,
        itemSystemSerialNo: d.itemsystemserialno,
        branchCode: custDetails.branch_CODE,
        branchName: custDetails.branch_NAME,
        dateOfSale: moment(new Date()).format("YYYY-MM-DD"),
        createdBy: user?.username,
      };
      await userService
        .postSalesParticular(data)
        .then((res) => {
          if (index + 1 === row.length) {
            userService
              .getSalesParticularBySshId(resData[0]?.sshId)
              .then((res) => {
                createStkTransH(res.data, resData);
              })
              .catch((e) => {
                console.log(e);
              });
            setLoading(false);
          }
        })
        .catch((e) => {
          console.log(e);
          setLoading(false);
          customAlert("Sale particulars could not be Generated", "error");
        });
    });
    navigate(`/sales/hp-all-sale`);
  };

  const fetchGenHPSchedule = async (resData) => {
    setLoading(true);
    var data = {
      cmpId: cmpId,
      instalAmount: resData[0]?.hpMonthlyInstalmentAmount,
      agreementDate: moment(oldAgreementDate).format("YYYY-MM-DD"),
      instalMonths: resData[0]?.hpInstalmentMonths,
      hpId: custDetails.hp_ID,
      username: user?.username,
    };
    await userService
      .genHPSchedule(data)
      .then((response) => {
        setLoading(false);
        setSums([]);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
        customAlert("HP Schedule could not be generated", "warning");
      });
  };

  const fetchPolNo = (e, t) => {
    e.preventDefault();
    var data = {
      cmpId: cmpId,
      transType: "CO",
      branchCode: "",
      transDate: moment(new Date()).format("YYYY-MM-DD"),
    };
    userService
      .getPolNo(data)
      .then((res) => {
        t === "C" ? saveCustomer(res.data) : saveCustomerW(res.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const saveCustomerW = (id) => {
    var data = {
      custCode: id,
      cmpId: cmpId,
      firstName: walkin.firstName,
      middleName: walkin.middleName,
      lastName: walkin.lastName,
      email: walkin.email,
      mobileNo: walkin.mobileNumber,
      idNumber: walkin.idNumber.trim(),
    };

    userService
      .postCustomer(data)
      .then((response) => {
        fetchCustomers(cmpId, 1, 10);
        setIsOpen(false);
        customAlert("Contact added Successfully", "success");
      })
      .catch((e) => {
        console.log(e);
        customAlert("Contact could not be added", "error");
      });
  };

  const saveCustomer = (id) => {
    var data = {
      custCode: id,
      cmpId: customer.cmpId,
      idNumber: customer.idNumber.trim(),
      firstName: customer.firstName,
      middleName: customer.middleName,
      lastName: customer.lastName,
      countyCode: customer.county,
      country: customer.country,
      postalAddress: customer.postalAddress,
      postalCode: customer.postalCode,
      town: customer.town,
      nationality: customer.nationality,
      website: customer.website,
      email: customer.email,
      telephoneNo: customer.telephoneNo,
      mobileNo: customer.mobileNumber,
      mobileNo2: customer.mobileNumber2,
      alternateNo: customer.alternateNo,
      physAddress: customer.physAddress,
      pinNumber: customer.pinNumber,
      dob: customer.dob,
      jobStatus: customer.jobStatus,
      gender: customer.gender,
      employerCode: customer.employerCode,
      villageCode: customer.village,
      location: customer.location,
      presentAddress: customer.presentAddress,
      nearestChurch: customer.nearestChurch,
      nearestSchool: customer.nearestSchool,
      nearestShopping: customer.nearestShopping,
      homeAddress: customer.homeAddress,
      fatherName: customer.fatherName,
      subCounty: customer.subCounty,
      chiefName: customer.chiefName,
      subLocation: customer.subLocation,
      hearus: customer.hearus,
      remarks: customer.remarks,
    };

    userService
      .postCustomer(data)
      .then((response) => {
        setCustomer(response.data);
        setIsOpen(false);
        customAlert("Contact added Successfully", "success");
      })
      .catch((e) => {
        console.log(e);
        customAlert("Contact could not be added", "error");
      });
  };

  const fetchSaleType = (id) => {
    userService
      .getSaleTypes(id)
      .then((res) => {})
      .catch((e) => {
        console.log(e);
      });
  };

  const createStkTransH = async (Psource, resData) => {
    var data = {
      transReference: `SSHID-${resData[0]?.sshId}`,
      sshId: resData[0]?.sshId,
      cmpId: cmpId,
      transSource: "HP SALE",
      remarks: "",
      createdBy: user?.username,
    };
    await userService
      .postStkTransH(data)
      .then((res) => {
        attachStkTrans(res.data, Psource);
        fetchGenHPSchedule(resData);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
        customAlert("Stock transaction header could not be Generated", "error");
      });
  };

  const attachStkTrans = (resData, Psource) => {
    Psource.map(async (i, index, row) => {
      var data = {
        sthId: resData.sthId,
        cmpId: cmpId,
        ioType: "O",
        itemSerialNumber: i.itemSerialNumber,
        branchCode: custDetails.branch_CODE,
        stockCode: i.stockCode,
        transReference: resData.transReference,
        transSource: resData.transSource,
        units: 1,
        currencyCode: "KES",
        createdBy: user?.username,
        itemSystemSerialNo: i.itemSystemSerialNo,
      };

      await userService
        .postStkTransD(data)
        .then((response) => {
          if (index + 1 === row.length) {
            getCompanyBranchStocks(custDetails.branch_CODE);
            genHpAccountHist();
            setSums([]);
          }
        })
        .catch((e) => {
          console.log(e);
          setLoading(false);
          customAlert("stock transaction details could not Generated", "error");
        });
    });
    setLoading(false);
    setOpen(false);
    setIsOpen(false);
  };

  const fetchCheckoffMonths = (id) => {
    userService
      .getCheckOffMonthsByCmpId(id)
      .then((res) => {
        setCheckOffMonths(res.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const getCompanyBranchStocks = (branch) => {
    setLoading2(true);
    var data = { cmpId: cmpId, branchCode: branch };
    userService
      .saleItems(data)
      .then((response) => {
        const timeout = setTimeout(() => {
          setCompStocks(response.data.filter((t) => t.totalitems > 0));
          setFillCompanyStocks(response.data.filter((t) => t.totalitems > 0));
          setLoading2(false);
        }, 2000);
        return () => clearTimeout(timeout);
      })
      .catch((e) => {
        console.log(e);
        setLoading2(false);
      });
  };

  const defaultSelectedRows = useCallback((row, index) => {
    return row[0] === index;
  }, []);

  const fetchAllSSItems = (id) => {
    setLoading(true);
    userService
      .getAllSSItems(id)
      .then((res) => {
        setSSItems(
          res.data.filter(
            (s) =>
              s.status === "A" &&
              s.branchCode.trim() === custDetails.branch_CODE.trim()
          )
        );
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const addItemsTosell = ({ selectedRows }) => {
    var newArray = selectedItems.concat(selectedRows);
    setSelectedItems(newArray);

    setSelectedCombItems(
      selectedCombItems.filter(
        (item) => item.stockcode !== selectedRows[0]?.stockcode
      )
    );
  };

  const removeDetail = (rowToRemove) => {
    setSelectedItems((prevDetails) =>
      prevDetails.filter(
        (row) => row.itemsystemserialno !== rowToRemove.itemsystemserialno
      )
    );
  };

  return (
    <div className="pagelblue">
      <Session />
      <Row className="mt-2">
        <div>
          <Card>
            <Card.Body>
              <Row>
                <div className="fieldset-frame-g2">
                  <div
                    className="legend text-secondary"
                    style={{ fontSize: "10px" }}
                  >
                    {`${branchName ? branchName : ''} STOCKS`}
                  </div>
                  <div>
                    <DataTable
                      columns={stockColumns}
                      data={fillCompanyStocks}
                      progressPending={loading2}
                      dense
                      fixedHeader
                      pagination
                      striped
                      bordered
                      highlightOnHover
                      size="sm"
                      paginationPerPage={3}
                      paginationRowsPerPageOptions={[3, 10, 15]}
                      selectableRows
                      selectableRowsSingle
                      selectableRowsHighlight
                      onSelectedRowsChange={getCompanyStockItems}
                      selectableRowSelected={defaultSelectedRows}
                      selectableRowsComponentProps={{
                        "aria-label": "Select row",
                      }}
                      customStyles={estilos1}
                      subHeader
                      subHeaderComponent={
                        <input
                          type="text"
                          className={`form-control form-control-sm w-25`}
                          placeholder="Search..."
                          autoFocus
                          onChange={(e) => setSearchStocks(e.target.value)}
                        />
                      }
                    ></DataTable>
                  </div>
                </div>
              </Row>
              <Row className="pagelblue2">
                <div className="fieldset-frame-g2">
                  <DataTable
                    columns={combinedStockColumns}
                    data={filRecords2}
                    progressPending={pending2}
                    persistTableHead={true}
                    progressComponent={
                      <Button variant="primary" disabled>
                        <Spinner
                          as="span"
                          animation="grow"
                          size="sm"
                          role="status"
                          aria-hidden="true"
                        />
                        Loading...
                      </Button>
                    }
                    dense
                    fixedHeader
                    pagination
                    striped
                    highlightOnHover
                    bordered
                    size="sm"
                    paginationPerPage={3}
                    paginationRowsPerPageOptions={[3, 10, 20]}
                    contextActions
                    subHeader
                    subHeaderComponent={
                      <div className="row col-md-6">
                        <div className="col">
                          <div className="form-group pb-2 fill">
                            <Form.Select
                              className="form-ins-input-s"
                              name="saleType"
                              onChange={(e) => {
                                handleInputChange(e);
                                fetchCheckoffMonths(cmpId);
                                setCurr((prevState) => ({
                                  ...prevState,
                                  periodMonth:
                                    curr.saleType === "HP ORDINARY"
                                      ? ""
                                      : curr.periodMonth,
                                }));
                              }}
                              disabled={sums.length > 0}
                            >
                              <option value={""}>HP TYPE</option>
                              <option value={"HP ORDINARY"}>HP ORDINARY</option>
                              <option value={"HP CHECK OFF"}>
                                HP CHECK OFF
                              </option>
                              <option value={"HP MOBILE"}>HP MOBILE</option>
                            </Form.Select>
                          </div>
                        </div>
                        {curr.saleType === "HP CHECK OFF" ||
                        curr.saleType === "HP MOBILE" ? (
                          <div className="col">
                            <div className="form-group pb-2 fill">
                              <Form.Select
                                className="form-ins-input-s"
                                name="periodMonth"
                                onChange={handleInputChange}
                                disabled={sums.length > 0}
                              >
                                <option value={""} disabled selected>
                                  Select Period
                                </option>

                                {checkOffMonths.map((c, index) => (
                                  <option
                                    key={index}
                                    value={c.periodMonth}
                                  >{`${c.periodMonth} MONTHS`}</option>
                                ))}
                              </Form.Select>
                            </div>
                          </div>
                        ) : (
                          <></>
                        )}
                        <div className="col text-start">
                          <input
                            type="text"
                            className="form-ins-input-s"
                            placeholder="Search..."
                            style={{}}
                            autoFocus
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                          />
                        </div>
                      </div>
                    }
                    customStyles={estilos1}
                  ></DataTable>
                </div>
              </Row>
              <DataTable
                columns={StockSaleCol}
                data={sums}
                persistTableHead={true}
                dense
                fixedHeader
                striped
                highlightOnHover
                bordered
                size="sm"
                pagination
                paginationPerPage={5}
                paginationRowsPerPageOptions={[5, 15, 20]}
                contextActions
                customStyles={estilos1}
              ></DataTable>
            </Card.Body>
          </Card>
        </div>
      </Row>

      <Modal
        size="lg"
        show={open}
        onHide={() => {
          setOpen(false);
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
              customStyles={estilos1}
            ></DataTable>
          </div>
        </Modal.Body>
      </Modal>

      {/* --walk-in Customer modal-- */}
      <Modal
        size="lg"
        show={isOpen}
        onHide={() => {
          setIsOpen(false);
        }}
        backdrop="static"
      >
        <form onSubmit={(e) => fetchPolNo(e, "WC")}>
          <Modal.Header closeButton>
            <Modal.Title as="h6">Walk-In Customer</Modal.Title>
          </Modal.Header>
          <Modal.Body className="pagelblue">
            <Row>
              <Col sm={4}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">
                    <small className="text-danger">* </small>First Name
                  </label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="firstName"
                    name="firstName"
                    placeholder="first Name"
                    onChange={handleInputChange2}
                    required
                  />
                </div>
              </Col>
              <Col sm={4}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Middle Name</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="middleName"
                    name="middleName"
                    placeholder="middle Name"
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>
              <Col sm={4}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Last Name/Surname</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="lastName"
                    name="lastName"
                    placeholder="last Name"
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col sm={4}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">
                    <small className="text-danger">* </small>National Id Number
                  </label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="idNumber"
                    name="idNumber"
                    placeholder="id number"
                    onChange={handleInputChange2}
                    required
                  />
                </div>
              </Col>
              <Col sm={4}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">
                    <small className="text-danger">* </small>Mobile Number
                  </label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="mobileNumber"
                    name="mobileNumber"
                    placeholder="mobile number"
                    onChange={handleInputChange2}
                    required
                  />
                </div>
              </Col>
              <Col sm={4}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Email</label>
                  <input
                    type="text"
                    className="form-control form-ins-input-s"
                    id="email"
                    name="email"
                    placeholder="email"
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="primary" type="submit">
              Submit
            </Button>
          </Modal.Footer>
        </form>
      </Modal>

      {/* --------------new Customer modal------------------- */}
      <Modal
        size="xl"
        show={isOpenX}
        onHide={() => {
          setIsOpenX(false);
        }}
        backdrop="static"
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">New Customer</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <Row>
            <Col sm={3}>
              <div className="form-group fill pb-2">
                <label className="lb-md-blue">
                  <small className="text-danger">* </small>National Id Number
                </label>
                <input
                  type="text"
                  className="form-control form-ins-input-s"
                  id="idNumber"
                  name="idNumber"
                  placeholder="id number"
                  onChange={handleInputChange3}
                />
                {errors.idNumber && (
                  <p style={{ color: "red", fontSize: 10 }}>
                    {errors.idNumber}
                  </p>
                )}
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
                  placeholder="first Name"
                  onChange={handleInputChange3}
                />
                {errors.firstName ? (
                  <p style={{ color: "red", fontSize: 10 }}>
                    {errors.firstName}
                  </p>
                ) : (
                  ""
                )}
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
                  placeholder="middle Name"
                  onChange={handleInputChange3}
                />
              </div>
            </Col>
            <Col sm={3}>
              <div className="form-group fill pb-2">
                <label className="lb-md-blue">Last Name/Surname</label>
                <input
                  type="text"
                  className="form-control form-ins-input-s"
                  id="lastName"
                  name="lastName"
                  placeholder="last Name"
                  onChange={handleInputChange3}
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
                  type="date"
                  className="form-control form-ins-input-s"
                  id="dob"
                  name="dob"
                  placeholder="date of birth"
                  onChange={handleInputChange3}
                />
                {errors.dob && (
                  <p style={{ color: "red", fontSize: 10 }}>{errors.dob}</p>
                )}
              </div>
            </Col>
            <Col sm={3}>
              <div className="form-group fill pb-2">
                <label className="lb-md-blue">Gender</label>
                <Form.Select
                  className="form-ins-input-s"
                  name="gender"
                  onChange={handleInputChange3}
                >
                  <option value="">Select</option>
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
                  placeholder="pin number"
                  onChange={handleInputChange3}
                />
                {errors.pinNumber && (
                  <p style={{ color: "red", fontSize: 10 }}>
                    {errors.pinNumber}
                  </p>
                )}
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
                  placeholder="email"
                  onChange={handleInputChange3}
                />
                {errors.email && (
                  <p style={{ color: "red", fontSize: 10 }}>{errors.email}</p>
                )}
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
                  placeholder="telephone number"
                  onChange={handleInputChange3}
                />
              </div>
            </Col>
            <Col sm={3}>
              <div className="form-group fill pb-2">
                <label className="lb-md-blue">
                  <small className="text-danger">* </small>Mobile Number
                </label>
                <input
                  type="text"
                  className="form-control form-ins-input-s"
                  id="mobileNumber"
                  name="mobileNumber"
                  placeholder="mobile number"
                  onChange={handleInputChange3}
                />
                {errors.mobileNumber && (
                  <p style={{ color: "red", fontSize: 10 }}>
                    {errors.mobileNumber}
                  </p>
                )}
              </div>
            </Col>
            <Col sm={3}>
              <div className="form-group fill pb-2">
                <label className="lb-md-blue">Second Mobile Number</label>
                <input
                  type="text"
                  className="form-control form-ins-input-s"
                  id="mobileNumber2"
                  name="mobileNumber2"
                  placeholder="mobile number"
                  onChange={handleInputChange3}
                />
              </div>
            </Col>
            <Col sm={3}>
              <div className="form-group fill pb-2">
                <label className="lb-md-blue">Alternate Contact Number</label>
                <input
                  type="text"
                  className="form-control form-ins-input-s"
                  id="alternateNo"
                  name="alternateNo"
                  placeholder="mobile number"
                  onChange={handleInputChange3}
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
                  placeholder="Nationality"
                  onChange={handleInputChange3}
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
                  placeholder="Website"
                  onChange={handleInputChange3}
                />
              </div>
            </Col>
            <Col sm={3}>
              <div className="form-group fill pb-2">
                <label className="lb-md-blue">Employer</label>
                <Form.Select
                  className="form-ins-input-s"
                  name="employerCode"
                  onChange={handleInputChange3}
                >
                  <option value="">Select</option>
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
                  placeholder="job Status"
                  onChange={handleInputChange3}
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
                  placeholder="address"
                  onChange={handleInputChange3}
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
                  placeholder="name of father"
                  onChange={handleInputChange3}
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
                  placeholder="address"
                  onChange={handleInputChange3}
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
                  placeholder="code"
                  onChange={handleInputChange3}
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
                  placeholder="country"
                  onChange={handleInputChange3}
                />
                {errors.country && (
                  <p style={{ color: "red", fontSize: 10 }}>{errors.country}</p>
                )}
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
                  placeholder="county"
                  onChange={handleInputChange3}
                />
                {errors.county && (
                  <p style={{ color: "red", fontSize: 10 }}>{errors.county}</p>
                )}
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
                  placeholder="sub county"
                  onChange={handleInputChange3}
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
                  placeholder="town"
                  onChange={handleInputChange3}
                />
                {errors.town && (
                  <p style={{ color: "red", fontSize: 10 }}>{errors.town}</p>
                )}
              </div>
            </Col>
            <Col sm={3}>
              <div className="form-group fill pb-2">
                <label className="lb-md-blue">
                  <small className="text-danger">* </small>Location/Ward
                </label>
                <input
                  type="text"
                  className="form-control form-ins-input-s"
                  id="location"
                  name="location"
                  placeholder="location"
                  onChange={handleInputChange3}
                />
                {errors.location && (
                  <p style={{ color: "red", fontSize: 10 }}>
                    {errors.location}
                  </p>
                )}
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
                  placeholder="name"
                  onChange={handleInputChange3}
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
                  placeholder="sub location"
                  onChange={handleInputChange3}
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
                  placeholder="village"
                  onChange={handleInputChange3}
                />
              </div>
            </Col>
            <Col sm={3}>
              <div className="form-group fill pb-2">
                <label className="lb-md-blue">Present Residence</label>
                <input
                  type="text"
                  className="form-control form-ins-input-s"
                  id="presentAddress"
                  name="presentAddress"
                  placeholder="present residence"
                  onChange={handleInputChange3}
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
                  placeholder="church"
                  onChange={handleInputChange3}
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
                  placeholder="school"
                  onChange={handleInputChange3}
                />
              </div>
            </Col>
            <Col sm={3}>
              <div className="form-group fill pb-2">
                <label className="lb-md-blue">Nearest Shopping Center</label>
                <input
                  type="text"
                  className="form-control form-ins-input-s"
                  id="nearestShopping"
                  name="nearestShopping"
                  placeholder="shopping center"
                  onChange={handleInputChange3}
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
                  onChange={handleInputChange}
                  required
                >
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
          <Row>
            <Col sm={6}>
              <div className="form-group fill pb-2">
                <label className="lb-md" htmlFor="contactPerson">
                  General Remarks
                </label>
                <textarea
                  className="form-control  "
                  id="remarks"
                  name="remarks"
                  rows="4"
                  placeholder="remarks"
                  onChange={handleInputChange3}
                />
              </div>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="danger"
            className="mx-2"
            onClick={() => {
              setErrors({});
              setCustomer(initialState);
            }}
          >
            Clear
          </Button>

          <Button
            variant="primary"
            disabled={
              Object.keys(errors).length !== 0 || customer.firstName === ""
            }
            onClick={(e) => {
              if (
                Object.keys(errors).length === 0 &&
                customer.firstName !== "" &&
                customer.idNumber !== "" &&
                customer.pinNumber !== ""
              ) {
                fetchPolNo(e, "C");
              } else return;
            }}
          >
            Submit
          </Button>
        </Modal.Footer>
      </Modal>

      {/* --sale Items modal-- */}
      <Modal
        size="xl"
        show={isOpen2}
        onHide={() => {
          setIsOpen2(false);
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Select Items to sell</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue3">
          <Row className="pagelblue2">
            <Col md={6} className="p-0">
              <div className="fieldset-frame-g2">
                <DataTable
                  columns={combinedStockColumns2}
                  data={fillSelectedCombItems}
                  persistTableHead={true}
                  dense
                  fixedHeader
                  pagination
                  striped
                  highlightOnHover
                  bordered
                  size="sm"
                  paginationPerPage={3}
                  paginationRowsPerPageOptions={[3, 10, 20]}
                  selectableRows
                  selectableRowsSingle
                  onSelectedRowsChange={(row) => addItemsTosell(row)}
                  contextActions
                  subHeader
                  subHeaderComponent={
                    <div className="row col-md-6">
                      <div className="col text-start">
                        <input
                          type="text"
                          className="form-ins-input-s"
                          placeholder="Search..."
                          style={{}}
                          autoFocus
                          value={search2}
                          onChange={(e) => setSearch2(e.target.value)}
                        />
                      </div>
                    </div>
                  }
                  customStyles={estilos1}
                ></DataTable>
              </div>
            </Col>
            <Col md={6} className="p-0">
              <div className="fieldset">
                <div
                  className="legend text-secondary"
                  style={{ fontSize: "10px" }}
                >
                  Selected items to be sold
                </div>
                <Col sm={12}>
                  <DataTable
                    columns={combinedStockColumns2}
                    data={selectedItems}
                    dense
                    fixedHeader
                    striped
                    highlightOnHover
                    bordered
                    size="sm"
                    customStyles={estilos1}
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
                      setIsOpen2(false);
                    }}
                  >
                    Close
                  </Button>
                </Col>
              </div>
            </Col>
          </Row>
        </Modal.Body>
      </Modal>

      {/* Joint stock */}
      <Modal
        size="lg"
        show={isOpen3}
        onHide={() => {
          setIsOpen3(false);
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Stocks</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <DataTable
            columns={jointStockCodeColumns}
            data={jointStockCodes}
            dense
            fixedHeader
            pagination
            paginationPerPage={5}
            paginationRowsPerPageOptions={[5, 10, 15]}
            striped
            highlightOnHover
            bordered
            size="sm"
            customStyles={estilos1}
          ></DataTable>
        </Modal.Body>
        <Modal.Footer></Modal.Footer>
      </Modal>
    </div>
  );
};

export default HpSale;
