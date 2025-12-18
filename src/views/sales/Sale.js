/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState, useCallback } from "react";
import { Row, Col, Button, Form, Modal, InputGroup } from "react-bootstrap";
import "../../views/custom.scss";
import DataTable from "react-data-table-component";
import moment from "moment";
import Swal from "sweetalert2";
import Select from "react-select";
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
import ReceiptReport from "../accounts/ReceiptReport";
import { estilos } from "../../components/Widgets/estilos";
import Session from "../../components/Widgets/Session";

const Sale = () => {
  const [search, setSearch] = useState("");
  const [search2, setSearch2] = useState("");
  const [filRecords, setFilRecords] = useState([]);
  const [priceCataloq, setPriceCatalog] = useState([]);
  const [pending, setPending] = useState(true);
  const [pending2, setPending2] = useState(true);
  const [branchInfo, setBranchInfo] = useState([]);
  const cmpId = JSON.parse(localStorage.getItem("cmpId"));
  const { user, logout } = useAuth();
  const [preFilCatlq, setPreFilCatlq] = useState([]);
  const [lastSaleItems, setnewItems] = useState([]);
  const [curr, setCurr] = useState([]);
  const [open, setOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isOpen2, setIsOpen2] = useState(false);
  const [customerData, setCustomerData] = useState([]);
  const [customer, setCustomer] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [loading2, setLoading2] = useState(false);
  const [totalRows, setTotalRows] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [currentCust, setCurrentCust] = useState("");
  const [newbranch, setNewBranch] = useState("");
  const [newbranchName, setNewBranchName] = useState("");
  const [sums, setSums] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectedCombItems, setSelectedCombItems] = useState([]);
  const [fillSelectedCombItems, setFillSelectedCombItems] = useState([]);
  const [walkin, setWalkIn] = useState([]);
  const [saleTypes, setSaleTypes] = useState([]);
  const [errors, setErrors] = useState({});
  const [receiptRhdId, setReceiptRhdId] = useState(0);
  const [receiptData, setReceiptData] = useState([]);
  const [suspBal, setSuspBal] = useState("");
  const [suspValue, setSuspValue] = useState("");
  const [cashValue, setCashValue] = useState("");
  const [mpesaValue, setMpesaValue] = useState("");
  const [mpesaBal, setMpesaBal] = useState("");
  const [totalValue, setTotalValue] = useState(0);
  const [hideSuspense, setHideSuspense] = useState("hidden");
  const [hideCash, setHideCash] = useState("hidden");
  const [hideMpesa, setHideMpesa] = useState("hidden");
  const [balance, setBalance] = useState(0);
  const [ssn, setSsno] = useState("");
  const [currUser, setCurrUser] = useState([]);
  const [unutilizedMpesa, setUnUtilizedMpesa] = useState([]);
  const [tobeutilizedMpesa, setTobeUtilizedMpesa] = useState([]);
  const [unutilizedModal, setUnutilizedModal] = useState(false);
  const [totalUnUtilized, setTotalUnUtilized] = useState([]);
  const [discountAmount, setDiscountAmount] = useState("");
  const [tempBal, setTempBal] = useState("");
  const [custTempBal, setCustTempBal] = useState("");
  const [hideTemp, setHideTemp] = useState("hidden");
  const [isTempUsed, setIsTempUsed] = useState("");
  const [cashSalePrice, setCashSalePrice] = useState("");
  const [vatRate, setVatRate] = useState("");
  const [hideDiscount, setHideDiscout] = useState("hidden");
  const [isDiscountUsed, setIsDiscountUsed] = useState("");
  const [approvedDiscount, setApprovedDiscount] = useState("");
  const [oldReceiptDate, setOldReceiptDate] = useState(new Date());
  const [searchStocks, setSearchStocks] = useState("");
  const [branchName, setBranchName] = useState("");
  const [fillCompanyStocks, setFillCompanyStocks] = useState([]);
  const [compStocks, setCompStocks] = useState([]);
  const [searchParam, setSearchParam] = useState("");
  const [originalPrice, setOriginalPrice] = useState("0.00");
  const [ssItems, setSSItems] = useState([]);
  const [filRecordInit, setFilRecordInit] = useState([]);
  const [jointStockCodes, setJointStockCodes] = useState([]);
  const [isOpen3, setIsOpen3] = useState(false);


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
      width: "17rem",
    },
    {
      name: "Item SNO#",
      selector: (row) => row.itemserialnumber,
      sortable: true,
      width: "17rem",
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
            disabled={false}
            onClick={() => {
              setReceiptRhdId(0);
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
              setCurrentCust(row);
              getSuspenseBalance(row.cust_CODE, newbranch);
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
              removeDetail2(row);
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

  const StockSaleCol = [
    {
      name: "Code",
      selector: (row) => row.stock_CODE,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Products",
      selector: (row) => row.stock_NAME,
      sortable: true,
      width: "10rem",
    },
    // {
    //   name: "Qty",
    //   selector: (row) => row.quantity,
    //   sortable: true,
    //   width: "5rem",
    // },
    {
      name: "Price inc. tax",
      selector: (row) =>
        row.total_CASH_SALE_PRICE
          ? row.total_CASH_SALE_PRICE.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "8rem",
      style: { justifyContent: "right" },
    },
    // {
    //   name: "Sub-total",
    //   selector: (row) =>
    //     row.total_CASH_SALE_PRICE
    //       ? (row.quantity * row.total_CASH_SALE_PRICE).toLocaleString(
    //           undefined,
    //           { maximumFractionDigits: 2, minimumFractionDigits: 2 }
    //         )
    //       : "",
    //   sortable: true,
    //   width: "7rem",
    //   style: { justifyContent: "right" },
    // },
    {
      name: "Action",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-danger"}
            className="text-capitalize text-small mx-2"
            size="sm"
            style={{ fontSize: "10px" }}
            onClick={() => {
              setSelectedItems([]);
              setSelectedCombItems([]);
              setJointStockCodes([]);
              setFillSelectedCombItems([]);
              removeItem(row);
            }}
          >
            Remove
          </Button>
        </div>
      ),
      sortable: true,
      width: "17rem",
    },
  ];

  const unutilizedMpesaColumns = [
    {
      name: "Ref#",
      selector: (row) => row.onlinePayRefNumber,
      sortable: true,
      width: "7rem",
    },
    {
      name: "Amount",
      selector: (row) => row.receivedAmount,
      sortable: true,
      width: "6rem",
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

    const handleLogout = () => {
    try {
      //handleClose();
      logout();
    } catch (err) {
      console.error(err);
    }
  };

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
    if (user) {
      userService
        .getUserById(user?.id)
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

  const getSuspenseBalance = (code, bran) => {
    setMpesaBal("");
    setMpesaValue("");
    setSuspBal("");
    setSuspValue("");
    setCustTempBal("");
    setIsTempUsed("");
    setHideSuspense("hidden");
    setHideMpesa("hidden");
    setHideTemp("hidden");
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
      userService
        .getSuspBal(data)
        .then((re) => {
          if (Number(re.data > 0)) {
            setHideSuspense("");
          }
          setSuspBal(re.data);
          setTotalValue(Number(cashValue));
        })
        .catch((e) => {});

      userService
        .getUnutilizedMpesa(code)
        .then((res) => {
          if (res.data.length > 0) {
            setHideMpesa("");
          }
          setUnUtilizedMpesa(res.data);
          setTotalUnUtilized(res.data);
          setTotalValue(Number(cashValue));
        })
        .catch((e) => {});
    }
  };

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

  const checkpos = (e) => {
    if (!currentCust.cust_CODE) {
      notify("Customer not selected");
      setLoading(false);
    } else if (sums.length === 0) {
      notify("No Stock Itmes added for sales");
      setLoading(false);
    } else {
      let payableAmount = Number(
        sums.reduce(
          (accumulator, current) =>
            accumulator + current.total_CASH_SALE_PRICE * current.quantity,
          0
        )
      );
      let totamount = Number(totalValue);
      if (totamount < payableAmount) {
        notify(
          "The total amount provided must add up to the total cash value of the stock"
        );
        setLoading(false);
      } else if (receiptRhdId !== 0) {
        notify("Sales already posted");
        setLoading(false);
      } else sweetAlertHandler("Click OK to post this sale", "POS", e);
    }
  };

  const sweetAlertHandler = (T, func, e) => {
    Swal.fire({
      // title: "Are you sure?",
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
    var data = {
      periodYear: Y,
      cmpId: cmpId,
    };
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
  }, []);

  useEffect(() => {
    const result = priceCataloq.filter((item) => {
      if (!search.includes("\\")) {
        return (
          (item.stockcode &&
            item.stockcode.toLowerCase().match(search.toLowerCase())) ||
          (item.stockname &&
            item.stockname.toLowerCase().match(search.toLowerCase())) ||
          (item.itemserialnumber &&
            item.itemserialnumber.toLowerCase().match(search.toLowerCase()))
        );
      } else return "";
    });
    setFilRecords(result);
  }, [priceCataloq, search]);

  const getCompanyStockItems = ({ selectedRows }) => {
    setPending(true);
    setNewBranch(selectedRows[0]?.branchcode);
    setNewBranchName(
      branchInfo.filter((b) => b.branch_CODE === selectedRows[0]?.branchcode)[0]
        ?.branch_NAME
    );
    var data = {
      cmpId: cmpId,
      branchCode: selectedRows[0]?.branchcode,
      stockCode: selectedRows[0]?.stockcode,
    };
    userService
      .saleItems3(data)
      .then((response) => {
        const timeout = setTimeout(() => {
          setPriceCatalog(response.data);
          setFilRecords(response.data);
          setFilRecordInit(response.data);
          setPending(false);
        }, 2000);
        return () => clearTimeout(timeout);
      })
      .catch((e) => {
        console.log(e);
        setPending(false);
      });

    getSuspenseBalance(currentCust.cust_CODE, selectedRows[0]?.branchcode);
  };

  console.log(filRecordInit);

  const getUserShops = () => {
    ShopService.getReqShops(user?.id, cmpId)
      .then((response) => {
        setBranchInfo(response.data);
        setBranchName(response.data[0]?.branch_NAME);
        getCompanyBranchStocks(response.data[0].branch_CODE);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const filterPLQ = (row) => {
    setSsno(row.itemsystemserialno);
    if (sums.length >= 1) {
      notify("There is an Item already added to the cart");
    } else {
      if (
        preFilCatlq.filter((p) => p.stock_CODE === row.stockcode).length > 0
      ) {
        let ss = ssItems.filter(
          (s) => s.itemSerialNumber === row.itemserialnumber
        )[0];
        let str = row.stockcode?.substring(0, 2);
        if (str === "91") {
          if (ss) {
            var newArray = lastSaleItems.concat(
              preFilCatlq.filter((p) => p.stock_CODE === row.stockcode)
            );
            setnewItems(newArray);
            setBalance(
              Number(ss?.totalCashSalePrice) -
                (Number(suspValue) + Number(cashValue) + Number(mpesaValue))
            );
            setSums([
              ...newArray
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
            setSums((prevState) => [
              {
                ...prevState[0],
                total_CASH_SALE_PRICE: ss?.totalCashSalePrice,
              },
            ]);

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
                            Array.prototype.push.apply(
                              selectedCombItems,
                              res.data
                            );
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

            beep();
            notify("added to cart Successfully");
          } else {
            setnewItems([]);
            setSums([]);
            notify("The shop soiled item has not been defined by inspectors");
          }
        } else {
          var newArray2 = lastSaleItems.concat(
            preFilCatlq.filter((p) => p.stock_CODE === row.stockcode)
          );
          setnewItems(newArray2);
          setBalance(
            Number(
              sums.reduce(
                (accumulator, current) =>
                  accumulator +
                  current.total_CASH_SALE_PRICE * current.quantity,
                0
              )
            ) -
              (Number(suspValue) + Number(cashValue) + Number(mpesaValue))
          );

          setSums([
            ...newArray2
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
                          Array.prototype.push.apply(
                            selectedCombItems,
                            res.data
                          );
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

          beep();
          notify("added to cart Successfully");
        }
      } else {
        notify("That stock does not exit in your price worksheet");
        setSelectedItems([]);
      }
    }
  };

  const removeItem = (row) => {
    setnewItems(lastSaleItems.filter((p) => p.stock_CODE !== row.stock_CODE));
    setSums([
      ...lastSaleItems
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
    setSuspValue("");
    setCashValue("");
    setMpesaValue("");
    setHideDiscout("hidden");
    setIsDiscountUsed("");
    notify("removed Successfully");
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
    fetchAllSSItems(cmpId);
  }, [cmpId, currentPage, perPage]);

  const postSale = (e) => {
    e.preventDefault();
    setLoading(true);

    let appStatus = "A";

    if (isTempUsed === "Y" && Number(custTempBal) > Number(tempBal)) {
      appStatus = "P";
    }

    var data = {
      saleDate: moment(new Date()).format("YYYY-MM-DD"),
      saleType: "CASH_SALE",
      cmpId: cmpId,
      branchCode: newbranch,
      custCode: currentCust?.cust_CODE,
      custName:
        (currentCust.first_NAME ? currentCust.first_NAME : "") +
        " " +
        (currentCust.middle_NAME ? currentCust.middle_NAME : "") +
        " " +
        (currentCust.last_NAME ? currentCust.last_NAME : ""),
      paymentType: curr.paymentType,
      currencyCode: "KES",
      cashSaleAmount: sums[0]?.cash_SALE_PRICE,
      vatAmount: sums[0]?.sale_VAT_AMOUNT,
      totalCashSaleAmount: sums.reduce(
        (accumulator, current) =>
          accumulator + current.total_CASH_SALE_PRICE * current.quantity,
        0
      ),
      createdBy: user?.username,
      approvalStatus: appStatus,
      discountAmount: discountAmount,
    };

    userService
      .postSalesHeader(data)
      .then((res) => {
        postSaleDetails(e, res.data.sshId);
        postReceiptDetails(res.data.sshId, currentCust?.cust_CODE);
        setSuspBal("");
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
        customAlert("Sale header could not be Generated", "error");
      });
  };

  const postReceiptDetails = (id, cusCode) => {
    if (
      (isTempUsed === "Y" && Number(custTempBal) <= Number(tempBal)) ||
      isTempUsed === ""
    ) {
      let serialNumber = selectedItems[0]?.itemserialnumber;
      let date = new Date();
      var receiptData = {
        cmpId: cmpId,
        accountYear: date.getFullYear(),
        saleType: "CASH_SALE",
        docDate: moment(oldReceiptDate).format("DD-MMM-YYYY"),
        modeOfReceipt: curr.paymentType,
        custcode: cusCode,
        custName:
          (currentCust.first_NAME ? currentCust.first_NAME : "") +
          " " +
          (currentCust.middle_NAME ? currentCust.middle_NAME : "") +
          " " +
          (currentCust.last_NAME ? currentCust.last_NAME : ""),
        branchCode: newbranch,
        currencyCode: "KES",
        amount: sums.reduce(
          (accumulator, current) =>
            accumulator + current.total_CASH_SALE_PRICE * current.quantity,
          0
        ),
        remarks:
          "CASH SALE FOR STOCK CODE " +
          sums[0]?.stock_CODE +
          " - " +
          sums[0]?.stock_NAME +
          " SERIAL NUMBER: " +
          serialNumber,
        saleId: id,
        custRef: "",
        payeeName:
          (currentCust.first_NAME ? currentCust.first_NAME : "") +
          " " +
          (currentCust.middle_NAME ? currentCust.middle_NAME : "") +
          " " +
          (currentCust.last_NAME ? currentCust.last_NAME : ""),
        createdBy: user?.username,
        policyRiskReference: "",
        vatAmount: sums[0]?.sale_VAT_AMOUNT,
        totalCashAmount: Number(cashValue) + isTempUsed === "Y"?Number(custTempBal):0,
        mpesaAmount: mpesaValue,
        suspenseAmount: suspValue,
        balance: balance,
        oldReceiptNo: oldReceiptDate,
        receiptType: "CASH",
        dicountAmont: discountAmount,
        payableAmount: totalValue - Number(suspValue),
        hpNumber: "",
      };

      userService
        .autoGenerateReceipt(receiptData)
        .then((re) => {
          let cashBal =
            Number(cashValue === "" ? 0 : cashValue) +
            isTempUsed==="Y" ? Number(custTempBal):0  -
            Number(balance === "" ? 0 : balance);
          if (cashBal > 0) {
            var cashData = {
              description: "CASH AMOUNT",
              amount: cashBal + Number(discountAmount),
              rhdId: re.data,
              createdBy: user?.username,
              sshId: id,
            };
            userService
              .postReceiptSaleInfo(cashData)
              .then((csdata) => {})
              .catch((e) => {});
          }

          if (mpesaValue !== "" && Number(mpesaValue) > 0) {
            var mpesaData = {
              description: "M-PESA AMOUNT",
              amount: mpesaValue,
              rhdId: re.data,
              createdBy: user?.username,
              sshId: id,
            };
            userService
              .postReceiptSaleInfo(mpesaData)
              .then((mpdata) => {
                let utilizedMpesa = totalUnUtilized.filter(
                  (item) =>
                    !unutilizedMpesa.some((item1) => item.oprId === item1.oprId)
                );

                if (utilizedMpesa.length > 0) {
                  utilizedMpesa.map((item, index) => {
                    userService
                      .updateOnlinePreReceipts(item.oprId, id, user?.username)
                      .then((resp1) => {})
                      .catch((e) => {});
                    setUnUtilizedMpesa([]);
                    setTotalUnUtilized([]);
                  });
                }
              })
              .catch((e) => {});
          }

          if (suspValue !== "" && Number(suspValue) > 0) {
            var suspenseData = {
              description: "SUSPENSE AMOUNT",
              amount: suspValue,
              rhdId: re.data,
              createdBy: user?.username,
              sshId: id,
            };
            userService
              .postReceiptSaleInfo(suspenseData)
              .then((suspdata) => {})
              .catch((e) => {});
          }

          if (discountAmount !== "" && Number(discountAmount) > 0) {
            var discountData = {
              description: "DISCOUNT AMOUNT",
              amount: Number(discountAmount) * -1,
              rhdId: re.data,
              createdBy: user?.username,
              sshId: id,
            };
            userService
              .postReceiptSaleInfo(discountData)
              .then((suspdata) => {
                var data3 = {
                  cmpId: cmpId,
                  branchCode: newbranch,
                  custCode: cusCode,
                  stockCode: sums[0]?.stock_CODE,
                  sshId: id,
                  user: user?.username,
                };
                userService
                  .updateDiscountUtilization(data3)
                  .then((rem) => {})
                  .catch((e) => {});
              })
              .catch((e) => {});
          }

          if (isTempUsed === "Y") {
            var initialTempOut = {
              cmpId: cmpId,
              branchCode: newbranch,
              custCode: cusCode,
              custName:
                (currentCust?.first_NAME ? currentCust?.first_NAME : "") +
                " " +
                (currentCust?.middle_NAME ? currentCust?.middle_NAME : "") +
                " " +
                (currentCust?.last_NAME ? currentCust?.last_NAME : ""),
              inOut: "O",
              type: "TEMP",
              description:
                "Temporary deposit used to complete cash sale Id " + id,
              amount: custTempBal,
              amountInWords: "",
              tempReceiptNumber: "",
              hpNumber: "",
              stockCode: sums[0]?.stock_CODE,
              stockDescription: sums[0]?.stock_NAME,
              payeeName:
                (currentCust?.first_NAME ? currentCust?.first_NAME : "") +
                " " +
                (currentCust?.middle_NAME ? currentCust?.middle_NAME : "") +
                " " +
                (currentCust?.last_NAME ? currentCust?.last_NAME : ""),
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
                "Temporary deposit used to complete cash sale Id " + id,
              branchName: "",
              saleSshId: id,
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
                sshId: id,
                cmpId: cmpId,
                customerCode: cusCode,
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
            type: "C",
          };
          setReceiptData(rctdata);
        })
        .catch((e) => {
          console.log(e);
        });
    } else {
      customAlert(
        "Sale was completed successfully but it still remains pending because there is not enough money in temporary deposit to cover the customer's total temporary deposits",
        "success"
      );
      let cashBal =
        Number(cashValue === "" ? 0 : cashValue) +
       isTempUsed==="Y" ? Number(custTempBal):0 -
        Number(balance === "" ? 0 : balance);
      if (cashBal > 0) {
        var cashData = {
          description: "CASH AMOUNT",
          amount: cashBal,
          rhdId: "",
          createdBy: user?.username,
          sshId: id,
        };
        userService
          .postReceiptSaleInfo(cashData)
          .then((csdata) => {})
          .catch((e) => {});
      }

      if (mpesaValue !== "" && Number(mpesaValue) > 0) {
        var mpesaData = {
          description: "M-PESA AMOUNT",
          amount: mpesaValue,
          rhdId: "",
          createdBy: user?.username,
          sshId: id,
        };
        userService
          .postReceiptSaleInfo(mpesaData)
          .then((mpdata) => {
            let utilizedMpesa = totalUnUtilized.filter(
              (item) =>
                !unutilizedMpesa.some((item1) => item.oprId === item1.oprId)
            );

            if (utilizedMpesa.length > 0) {
              utilizedMpesa.map((item, index) => {
                userService
                  .updateOnlinePreReceipts(item.oprId, id, user?.username)
                  .then((resp1) => {})
                  .catch((e) => {});
                setUnUtilizedMpesa([]);
                setTotalUnUtilized([]);
              });
            }
          })
          .catch((e) => {});
      }

      if (suspValue !== "" && Number(suspValue) > 0) {
        var suspenseData = {
          description: "SUSPENSE AMOUNT",
          amount: suspValue,
          rhdId: "",
          createdBy: user?.username,
          sshId: id,
        };
        userService
          .postReceiptSaleInfo(suspenseData)
          .then((suspdata) => {})
          .catch((e) => {});
      }

      if (discountAmount !== "" && Number(discountAmount) > 0) {
        var discountData = {
          description: "DISCOUNT AMOUNT",
          amount: Number(discountAmount) * -1,
          rhdId: "",
          createdBy: user?.username,
          sshId: id,
        };
        userService
          .postReceiptSaleInfo(discountData)
          .then((suspdata) => {
            var dd = {
              cmpId: cmpId,
              branchCode: newbranch,
              custCode: cusCode,
              stockCode: sums[0]?.stock_CODE,
              sshId: id,
              user: user?.username,
            };
            userService
              .updateDiscountUtilization(dd)
              .then((re) => {})
              .catch((e) => {});
          })
          .catch((e) => {});
      }

      if (isTempUsed === "Y") {
        var initialTempOut = {
          cmpId: cmpId,
          branchCode: newbranch,
          custCode: cusCode,
          custName:
            (currentCust?.first_NAME ? currentCust?.first_NAME : "") +
            " " +
            (currentCust?.middle_NAME ? currentCust?.middle_NAME : "") +
            " " +
            (currentCust?.last_NAME ? currentCust?.last_NAME : ""),
          inOut: "O",
          type: "TEMP",
          description: "Temporary deposit used to complete cash sale Id " + id,
          amount: custTempBal,
          amountInWords: "",
          tempReceiptNumber: "",
          hpNumber: "",
          stockCode: sums[0]?.stock_CODE,
          stockDescription: sums[0]?.stock_NAME,
          payeeName:
            (currentCust?.first_NAME ? currentCust?.first_NAME : "") +
            " " +
            (currentCust?.middle_NAME ? currentCust?.middle_NAME : "") +
            " " +
            (currentCust?.last_NAME ? currentCust?.last_NAME : ""),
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
            "Temporary deposit used to complete cash sale Id " + id,
          branchName: "",
          saleSshId: id,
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
    }
  };

  const postSaleDetails = (e, id) => {
    e.preventDefault();
    sums.map(async (d, index, row) => {
      var data = {
        sshId: id,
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
        createdBy: user?.username,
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
        itemSystemSerialNo: d.itemSystemSerialNo,
        branchCode: newbranch,
        branchName: newbranchName,
        dateOfSale: moment(new Date()).format("YYYY-MM-DD"),
        createdBy: user?.username,
      };
      await userService
        .postSalesParticular(data)
        .then((res) => {
          if (index + 1 === row.length) {
            setnewItems([]);
            setSums([]);
            userService
              .getSalesParticularBySshId(resData[0]?.sshId)
              .then((response) => {
                createStkTransH(response.data);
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
    var data = {};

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
      .then((res) => {
        setSaleTypes(res.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const handleValueChange = (val) => {
    if (sums.length === 0) {
      notify("No Stock Itmes added for sales");
    } else {
      // let totalPayable=sums.reduce((accumulator, current) => accumulator + current.total_CASH_SALE_PRICE * current.quantity, 0);
      if (val <= suspBal) {
        setSuspValue(val);
      }
    }
  };

  // const changePaymentMethod = (val) => {
  //   setHideCash("hidden");
  //   //setHideMpesa('hidden');
  //   setCashValue("");
  //   //setMpesaValue('');

  //   setTotalValue(Number(suspValue) + Number(mpesaValue));
  //   if (val === "CASH") {
  //     setHideCash("");
  //   }
  //   // else if (val === 'MPESA') {
  //   //   setHideMpesa('');
  //   // } else if (val === 'BOTH') {
  //   //   setHideCash('');
  //   //   setHideMpesa('');
  //   // }
  // };

  useEffect(() => {
    let totalPayable = sums.reduce(
      (accumulator, current) =>
        accumulator + current.total_CASH_SALE_PRICE * current.quantity,
      0
    );
    let bal = totalPayable - Number(totalValue);
    if (bal > 0) {
      setBalance(bal);
    } else {
      setBalance(0);
    }
    sumUtilizeAmount();
  }, [totalValue]);

  useEffect(() => {
    let tempVal = 0;
    if (isTempUsed === "Y") {
      tempVal = Number(custTempBal);
    }
    let totalAmount =
      Number(suspValue) + Number(mpesaValue) + Number(cashValue) + tempVal;
    setTotalValue(totalAmount);
  }, [suspValue, cashValue, mpesaValue]);

  const clearDetails = () => {
    setnewItems([]);
    setSums([]);
    setSelectedItems([]);
    setSelectedCombItems([]);
    setFillSelectedCombItems([]);
    setJointStockCodes([]);
    setReceiptRhdId(0);
    setCurrentCust("");
    setSuspBal("");
    setSuspValue("");
    setCashValue("");
    setMpesaValue("");
    setCustTempBal("");
    setIsTempUsed("");
    setIsDiscountUsed("");
    setTotalValue(0);
    setHideSuspense("hidden");
    setHideCash("hidden");
    setHideMpesa("hidden");
    setHideTemp("hidden");
    setCashSalePrice("");
    setVatRate("");
    setBalance(0);
    setDiscountAmount("");
    setHideDiscout("hidden");
    setIsDiscountUsed("");
    setCurr({ ...curr, paymentType: "" });
    notify("Cart Cleared Successfully");
  };

  const createStkTransH = async (Psource) => {
    var data = {
      transReference: `SSHID-${Psource[0]?.sshId}`,
      sshId: Psource[0]?.sshId,
      cmpId: cmpId,
      transSource: "CASH SALE",
      remarks: "",
      createdBy: user?.username,
    };
    await userService
      .postStkTransH(data)
      .then((res) => {
        attachStkTrans(res.data, Psource);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
        customAlert("GAA Stock transaction could not be Generated", "error");
      });
  };

  const attachStkTrans = (resData, Psource) => {
    Psource.map(async (i, index, row) => {
      var data = {
        sthId: resData.sthId,
        cmpId: cmpId,
        ioType: "O",
        itemSerialNumber: i.itemSerialNumber,
        branchCode: i.branchCode,
        stockCode: i.stockCode,
        transReference: resData.transReference,
        transSource: resData.transSource,
        units: 1,
        currencyCode: "KES",
        createdBy: user?.username,
        itemSystemSerialNo: ssn,
      };

      await userService
        .postStkTransD(data)
        .then((response) => {
          if (index + 1 === row.length) {
            setnewItems([]);
            setSums([]);
            setCurrentCust("");
            setSuspBal("");
            setSuspValue("");
            setCashValue("");
            setMpesaValue("");
            setCustTempBal("");
            setIsTempUsed("");
            setTotalValue(0);
            setDiscountAmount("");
            setIsDiscountUsed("");
            setHideSuspense("hidden");
            setHideCash("hidden");
            setHideMpesa("hidden");
            setHideTemp("hidden");
            setHideDiscout("hidden");
            setIsDiscountUsed("");
            setBalance(0);
            setCashSalePrice("");
            setVatRate("");
            setReceiptRhdId(0);
            customAlert("Sale posted successfully", "success");
          }
        })
        .catch((e) => {
          console.log(e);
          setLoading(false);
          customAlert("GAA New Purchase details could not Generated", "error");
        });
    });
    setLoading(false);
    setOpen(false);
    setIsOpen(false);
  };

  const selectUnUtilized = ({ selectedRows }) => {
    var newArray = tobeutilizedMpesa.concat(selectedRows);
    setTobeUtilizedMpesa(newArray);

    setUnUtilizedMpesa(
      unutilizedMpesa.filter((item) => item.oprId !== selectedRows[0]?.oprId)
    );

    // setMpesaValue(Number(mpesaValue) + Number(selectedRows[0]?.receivedAmount));
  };

  const showUnUtilizedModal = () => {
    setMpesaValue("");
    setUnUtilizedMpesa(totalUnUtilized);
    setUnutilizedModal(true);
  };

  useEffect(() => {
    setTempBal("");
    setnewItems([]);
    setSums([]);
    setBalance("");
    setReceiptRhdId(0);
    setHideMpesa("hidden");
    setCashValue("");
    setHideCash("hidden");
    setHideTemp("hidden");
    setTotalValue(0);
    setIsDiscountUsed("");
    setDiscountAmount("");
    setCashSalePrice("");
    setVatRate("");
    setCurrentCust("");
    setHideDiscout("hidden");
    setIsDiscountUsed("");

    userService
      .getPettyCashBal(cmpId, newbranch)
      .then((res) => {
        if (res.data.length > 0) {
          let temp = res.data.filter((item) => item.type === "TEMP");

          if (temp.length > 0) {
            setTempBal(temp[0]?.balance);
          }
        }
      })
      .catch((e) => {});
  }, [newbranch]);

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

  useEffect(() => {
    setOriginalPrice("0.00");
    if (sums.length > 0) {
      let cashSalePrice = Number(sums[0]?.cash_SALE_PRICE);
      let vatRate = Number(sums[0]?.sale_VAT_RATE);
      let vat_amount = 0;
      if (
        vatRate !== 0 &&
        vatRate !== "" &&
        vatRate !== null &&
        vatRate !== undefined
      ) {
        vat_amount = cashSalePrice * vatRate;
        vat_amount = vat_amount / 10;
        vat_amount = Math.ceil(vat_amount);
        vat_amount = vat_amount * 10;
        cashSalePrice = vat_amount + cashSalePrice + Number(approvedDiscount);

        cashSalePrice = cashSalePrice / 10;
        cashSalePrice = Math.floor(cashSalePrice);
        cashSalePrice = cashSalePrice * 10;
      }
      setOriginalPrice(cashSalePrice);
    }
  }, [sums]);

  const handleDiscount = (e) => {
    if (e.target.checked === true) {
      let cashSalePrice1 = Number(sums[0]?.cash_SALE_PRICE);
      let cashSalePrice = Number(sums[0]?.total_CASH_SALE_PRICE);

      let vatableAmount = cashSalePrice - Number(approvedDiscount);
      let vatRate = Number(sums[0]?.sale_VAT_RATE);
      let amountAfterVat = vatableAmount;
      let ac_price = 0;
      let vat_amount = 0;
      let vat_string = "sale_VAT_AMOUNT";
      let cash_string = "cash_SALE_PRICE";
      let total_cash_string = "total_CASH_SALE_PRICE";
      let disc_amount = "discount_AMOUNT";
      if (
        vatRate !== 0 &&
        vatRate !== "" &&
        vatRate !== null &&
        vatRate !== undefined
      ) {
        ac_price = vatableAmount / (vatRate + 1);
        vat_amount = ac_price * vatRate;
        vat_amount = vat_amount / 10;
        vat_amount = Math.ceil(vat_amount);
        vat_amount = vat_amount * 10;
        // amountAfterVat = vat_amount + vatableAmount;
        setOriginalPrice(ac_price);
      }
      setBalance(vatableAmount);
      setSums([
        {
          ...sums[0],
          [vat_string]: vat_amount,
          [cash_string]: ac_price,
          [total_cash_string]: amountAfterVat,
          [disc_amount]: approvedDiscount,
        },
      ]);
      setDiscountAmount(Number(approvedDiscount));
    } else {
      let cashSalePrice1 = Number(sums[0]?.total_CASH_SALE_PRICE);
      let vat_am = Number(sums[0]?.sale_VAT_AMOUNT);
      let cashSalePrice2 = cashSalePrice1 - vat_am;
      let cashSalePrice = Number(sums[0]?.cash_SALE_PRICE);
      let vatableAmount = cashSalePrice2;
      let vatRate = Number(sums[0]?.sale_VAT_RATE);
      let amountAfterVat = vatableAmount;
      let vat_amount = 0;
      let vat_string = "sale_VAT_AMOUNT";
      let cash_string = "cash_SALE_PRICE";
      let total_cash_string = "total_CASH_SALE_PRICE";
      let disc_amount = "discount_AMOUNT";
      if (
        vatRate !== 0 &&
        vatRate !== "" &&
        vatRate !== null &&
        vatRate !== undefined
      ) {
        vat_amount = vatableAmount * vatRate;
        vat_amount = vat_amount / 10;
        vat_amount = Math.ceil(vat_amount);
        vat_amount = vat_amount * 10;
        amountAfterVat = vat_amount + vatableAmount + Number(approvedDiscount);
      }
      setSums([
        {
          ...sums[0],
          [vat_string]: vat_amount,
          [cash_string]: cashSalePrice2,
          [total_cash_string]: amountAfterVat,
          [disc_amount]: 0.0,
        },
      ]);
      setIsDiscountUsed("");
      setDiscountAmount("");
    }
  };

  useEffect(() => {
    setCustTempBal("");
    setHideTemp("hidden");
    userService
      .getCustTempBal(currentCust?.cust_CODE, cmpId, newbranch)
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
  }, [newbranch, currentCust?.cust_CODE]);

  useEffect(() => {
    setApprovedDiscount("");
    setHideDiscout("hidden");
    setIsDiscountUsed("");
    setDiscountAmount("");
    setCashSalePrice("");
    setVatRate("");
    userService
      .getCustDiscountAmount(
        cmpId,
        newbranch,
        currentCust?.cust_CODE,
        sums[0]?.stock_CODE
      )
      .then((resp) => {
        let cstBal = Number(resp.data);
        if (cstBal > 0) {
          setApprovedDiscount(cstBal);
          setHideDiscout("");
          setIsDiscountUsed("");
        } else {
          setApprovedDiscount("");
          setIsDiscountUsed("");
          setHideDiscout("hidden");
        }
      })
      .catch((e) => {});
  }, [newbranch, currentCust?.cust_CODE, sums[0]?.stock_CODE]);

  const getCompanyBranchStocks = (branch) => {
    setPending2(true);
    var data = { cmpId: cmpId, branchCode: branch };
    userService
      .saleItems(data)
      .then((response) => {
        setCompStocks(response.data.filter((t) => t.totalitems > 0));
        setFillCompanyStocks(response.data.filter((t) => t.totalitems > 0));
        setPending2(false);
      })
      .catch((e) => {
        console.log(e);
        setPending2(false);
      });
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

  const defaultSelectedRows = useCallback((row, index) => {
    return row[0] === index;
  }, []);

  const getMpesaThatIsUnutilized = (searchParam) => {
    if (searchParam.trim().length >= 3) {
      setLoading2(true);
      //setHideMpesa("hidden");
      // setMpesaValue("");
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

  const fetchAllSSItems = (id) => {
    setLoading(true);
    userService
      .getAllSSItems(id)
      .then((res) => {
        console.log(res.data);
        setSSItems(res.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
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

  const addItemsTosell = ({ selectedRows }) => {
    var newArray = selectedItems.concat(selectedRows);
    setSelectedItems(newArray);

    setSelectedCombItems(
      selectedCombItems.filter(
        (item) => item.stockcode !== selectedRows[0]?.stockcode
      )
    );
  };

  const removeDetail2 = (rowToRemove) => {
    setSelectedItems((prevDetails) =>
      prevDetails.filter(
        (row) => row.itemsystemserialno !== rowToRemove.itemsystemserialno
      )
    );
  };

  return (
    <div className="pagelblue">
      <Session />
      <Row>
        <Col md={7} className="pagelblue2">
          <Row>
            <div className="fieldset-frame-g2">
              <div
                className="legend text-secondary"
                style={{ fontSize: "10px" }}
              >
                {`${branchName} STOCKS`}
              </div>
              <div>
                <DataTable
                  columns={stockColumns}
                  data={fillCompanyStocks}
                  progressPending={pending2}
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
                  onSelectedRowsChange={getCompanyStockItems}
                  selectableRowSelected={defaultSelectedRows}
                  selectableRowsComponentProps={{ "aria-label": "Select row" }}
                  customStyles={estilos1}
                  subHeader
                  subHeaderComponent={
                    <Row>
                      <Col>
                        <div
                          style={{
                            minHeight: 2,
                            display: "flex",
                            justifyContent: "left",
                            alignItems: "left",
                          }}
                        >
                          <Select
                            styles={styles}
                            className="react-select-container form-ins-input-s2 headerwrap"
                            classNamePrefix="react-select"
                            name="gth_ID"
                            id="gth_ID"
                            options={[
                              { value: "", label: "Type to Search" },
                              ...branchInfo.map((option) => ({
                                value: option,
                                label: `${option.branch_CODE} - ${option.branch_NAME}`,
                              })),
                            ]}
                            onChange={(e) => {
                              try {
                                const selectedOption = e.value;
                                setBranchName(selectedOption.branch_NAME);

                                getCompanyBranchStocks(
                                  selectedOption.branch_CODE
                                );
                              } catch (error) {
                                console.error(
                                  "Error parsing selected option:",
                                  error
                                );
                              }
                            }}
                            placeholder="Select a branch"
                          />
                        </div>
                      </Col>
                      <Col>
                        <input
                          type="text"
                          className={`form-control form-control-sm mx-6`}
                          style={{ height: "5px", width: "100%" }}
                          placeholder="Search..."
                          autoFocus
                          onChange={(e) => setSearchStocks(e.target.value)}
                        />
                      </Col>
                    </Row>
                  }
                ></DataTable>
              </div>
            </div>
          </Row>
          <Row className="mt-2">
            <div className="fieldset-frame-g2">
              <div
                className="legend text-secondary"
                style={{ fontSize: "10px" }}
              >
                {`Stock Items`}
              </div>
              <DataTable
                columns={combinedStockColumns}
                data={filRecords}
                progressPending={pending}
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
                paginationPerPage={5}
                paginationRowsPerPageOptions={[5, 10, 20]}
                contextActions
                // onSelectedRowsChange={(row) => filterPLQ(row)}
                subHeader
                subHeaderComponent={
                  <input
                    type="text"
                    className="form-ins-input-s w-50"
                    placeholder="Search..."
                    style={{}}
                    autoFocus
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                }
                customStyles={estilos1}
              ></DataTable>
            </div>
            <Row>
              <Col sm={4}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">
                    <small className="text-danger"> </small>Branch Temp Balance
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
            </Row>
          </Row>
          {curr.saleType === "HP_SALE" ? (
            <div className="form-group pb-2 fill mt-3">
              <Row className="gx-1">
                <Col md={10}>
                  <Form.Select
                    className="form-ins-input-s capitalize"
                    name="customer"
                    onClick={() => setOpen(true)}
                    onChange={handleInputChange}
                    placeholder={"Select Customer"}
                  >
                    <option value={currentCust.cust_CODE}>{`${
                      currentCust.cust_CODE
                        ? (currentCust.first_NAME
                            ? currentCust.first_NAME
                            : "") +
                          " " +
                          (currentCust.middle_NAME
                            ? currentCust.middle_NAME
                            : "") +
                          " " +
                          (currentCust.last_NAME ? currentCust.last_NAME : "")
                        : "Select Customer"
                    }`}</option>
                  </Form.Select>
                </Col>
              </Row>
            </div>
          ) : (
            <></>
          )}
        </Col>
        <Col md={5}>
          <Row>
            <div>
              <Row>
                <Col>
                  <div className="fieldset-frame-g2">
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
                      // selectableRows
                      contextActions
                      // onSelectedRowsChange={(row) => filterPLQ(row)}
                      customStyles={estilos1}
                    ></DataTable>
                  </div>
                </Col>
              </Row>
              <Row className="mt-3">
                <Col md={8}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md-blue">
                      <small className="text-danger"> </small>
                      Customer
                    </label>
                    <Row className="gx-1">
                      <Col md={10}>
                        <Form.Select
                          className="form-ins-input-s capitalize"
                          name="customer"
                          onClick={() => {
                            sums.length > 0
                              ? setOpen(true)
                              : notify("No Stock items added for sales");
                          }}
                          onChange={handleInputChange}
                          placeholder={"Select Customer"}
                        >
                          <option value={currentCust.cust_CODE}>{`${
                            currentCust.cust_CODE
                              ? (currentCust.first_NAME
                                  ? currentCust.first_NAME
                                  : "") +
                                " " +
                                (currentCust.middle_NAME
                                  ? currentCust.middle_NAME
                                  : "") +
                                " " +
                                (currentCust.last_NAME
                                  ? currentCust.last_NAME
                                  : "")
                              : "Select Customer"
                          }`}</option>
                        </Form.Select>
                      </Col>
                      <Col md={2}>
                        <InputGroup.Text
                          id="basic-addon2"
                          style={{
                            fontSize: "18px",
                            color: "#220f4e",
                            padding: 0,
                            cursor: "pointer",
                            width: "36px",
                          }}
                        >
                          <span className="pcoded-micon">
                            <i
                              className={"feather icon-plus-circle mx-2"}
                              onClick={() => setIsOpen(true)}
                            />
                          </span>
                        </InputGroup.Text>
                      </Col>
                    </Row>
                  </div>
                </Col>
                <Col>
                  <div className="form-group fill pb-2">
                    <label className="lb-md-blue">
                      <small className="text-danger"> </small>
                      Receipt Date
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
              </Row>
              <Row hidden={hideSuspense}>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md-blue">
                      <small className="text-danger"> </small>Suspense Balance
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
                      <small className="text-danger"> </small>Suspense Amount
                    </label>
                    <input
                      type="number"
                      className="form-control form-ins-input-s"
                      id="amountUtilized"
                      name="amountUtilized"
                      max={suspBal}
                      placeholder="Enter Suspense Amount"
                      value={suspValue}
                      onChange={(e) =>
                        sums.length === 0
                          ? notify("No Stock Itmes added for sales")
                          : handleValueChange(e.target.value)
                      }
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
                      style={{ backgroundColor: "#15a15b", color: "white" }}
                      type="button"
                      className="form form-control form-control-sm btn-sm btn-round"
                      id="utulizeMpesa"
                      name="utulizeMpesa"
                      value="Utilize M-Pesa Amounts"
                      onClick={(e) =>
                        sums.length === 0
                          ? notify("No Stock Itmes added for sales")
                          : showUnUtilizedModal()
                      }
                    />
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md-blue">
                      <small className="text-danger"> </small>M-Pesa Amount
                    </label>
                    <input
                      type="number"
                      className="form-control form-ins-input-s readonly"
                      id="mobileAmount"
                      name="mobileAmount"
                      value={mpesaValue}
                      onChange={(e) =>
                        sums.length === 0
                          ? notify("No Stock Itmes added for sales")
                          : setMpesaValue(e.target.value)
                      }
                      readOnly
                    />
                  </div>
                </Col>
              </Row>
              <Row hidden={hideTemp}>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md-blue">
                      <small className="text-danger"> </small>Temp Receipt
                      Balance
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
              <Row hidden={hideDiscount}>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md-blue">
                      <small className="text-danger"> </small>Discount Given
                    </label>
                    <input
                      type="number"
                      className="form-control form-ins-input-s readonly"
                      id="approvedDiscount"
                      name="approvedDiscount"
                      value={approvedDiscount}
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
                      Use Discount?
                    </label>
                    <input
                      type="checkbox"
                      className="input1 mx-2"
                      id="frozen"
                      name="frozen"
                      defaultChecked={isDiscountUsed === "Y" ? true : false}
                      onChange={(e) => {
                        handleDiscount(e);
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
                      onChange={(e) =>
                        sums.length === 0
                          ? notify("No Stock Itmes added for sales")
                          : setCashValue(e.target.value)
                      }
                    />
                  </div>
                </Col>
              </Row>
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
                      value={balance}
                      readOnly
                    />
                  </div>
                </Col>
              </Row>
            </div>

            <Row className="mt-0">
              <Col md={12}>
                <hr className="my-0" />
              </Col>
              <Col>
                <figcaption class="blockquote-footer2">
                  SubTotal: <cite title="Source Title">{originalPrice}</cite>
                </figcaption>
              </Col>
              <Col>
                <figcaption class="blockquote-footer2">
                  Discount:{" "}
                  <cite title="Source Title">{sums[0]?.discount_AMOUNT}</cite>
                </figcaption>
              </Col>
              <Col>
                <figcaption class="blockquote-footer2">
                  Total Payable:{" "}
                  <cite title="Source Title">{`${sums
                    .reduce(
                      (accumulator, current) =>
                        accumulator +
                        current.total_CASH_SALE_PRICE * current.quantity,
                      0
                    )
                    .toLocaleString(undefined, {
                      maximumFractionDigits: 2,
                      minimumFractionDigits: 2,
                    })}`}</cite>
                </figcaption>
              </Col>
              <Col md={12}>
                <hr className="mt-0" />
              </Col>
            </Row>
          </Row>
          <Row>
            {jointStockCodes.length > 0 && selectedItems.length === 0 ? (
              <Col sm={4}>
                <Button
                  variant={"outline-info"}
                  className="text-capitalize"
                  size="sm"
                  style={{ fontSize: "10px", marginRight: 5 }}
                  onClick={() => {
                    setIsOpen2(true);
                  }}
                >
                  Add Combined Items
                </Button>
              </Col>
            ) : (
              <Col sm={4}>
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
                  value={loading ? "Posting..." : "Post Sale"}
                  disabled={selectedItems.length === 0}
                  onClick={(e) => {
                    checkpos(e);
                  }}
                />
              </Col>
            )}

            <Col sm={4}>
              <input
                style={{
                  fontSize: "14px",
                  backgroundColor: "#436396",
                  color: "white",
                  minWidth: "150px",
                }}
                variant={"outline-primary"}
                type="button"
                className={`text-capitalize text-small`}
                value="New Sale"
                onClick={() => {
                  clearDetails();
                }}
              />
            </Col>
            <Col sm={4}>
              {receiptRhdId !== 0 ? <ReceiptReport data={receiptData} /> : ""}
            </Col>
          </Row>
        </Col>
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
              // conditionalRowStyles={rowStyle}
              // subHeader
              // subHeaderComponent={

              // }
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
                    // required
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
                  paginationPerPage={5}
                  paginationRowsPerPageOptions={[5, 10, 20]}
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
    </div>
  );
};

export default Sale;
