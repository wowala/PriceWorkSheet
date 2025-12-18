/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { Row, Col, Card, Button, Modal } from "react-bootstrap";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import "../custom.scss";
import moment from "moment";
import useAuth from "../../hooks/useAuth";
import userService from "../../services/user-service";
import DataTable from "react-data-table-component";
import DatePicker from "react-datepicker";
import initialStockInfo from "./QuoteInfo";
import supplierInitialState from "./QuoteInfo";
import { estilos } from "../../components/Widgets/estilos";
import { Trash } from "react-bootstrap-icons";
import validator from "validator";

const SupplierSettings = () => {
  const sweetAlertHandler = (alert) => {
    const MySwal = withReactContent(Swal);
    MySwal.fire({
      title: alert.title,
      text: alert.text,
      type: alert.type,
      width: 600,
      heightAuto: true,
      color: "red",
      size: "10px",
      icon: "error",
    });
  };

  const successHandler = (alert) => {
    const MySwal = withReactContent(Swal);
    MySwal.fire({
      title: alert.title,
      text: alert.text,
      type: alert.type,
      width: 600,
      heightAuto: true,
      color: "green",
      icon: "success",
    });
  };

  const initialProductsState = [
    {
      productCode: "",
      cmpId: 0,
      productName: "",
      unitOfMeasure: "",
      tariffCategory: "A1",
      vatableYn: "",
      vatRate: "",
      solarYn: "",
      catCode: "",
    },
  ];

  const initialSupplierPrice = [
    {
      stockcode: "",
      stockname: "",
      computercost: 0,
      startdate: new Date(),
      enddate: new Date(),
    },
  ];

  const inistialStockInfo = {
    stockcode: "",
    stockname: "",
  };
  const { R } = useParams();
  const [activeProfileTab, setActiveProfileTab] = useState("home");
  const profileTabClass = "nav-link text-reset";
  const profileTabActiveClass = "nav-link text-reset active";
  const profilePanClass = "tab-pane fade";
  const profilePanActiveClass = "tab-pane fade show active";
  const [addSupplier, setAddSupplier] = useState("NEW");
  const cmpId = JSON.parse(localStorage.getItem("cmpId"));
  const sst_Id = JSON.parse(localStorage.getItem("sstId"));
  const { user, logout } = useAuth();
  const [suppliers, setSuppliers] = useState([supplierInitialState]);
  const [selectedSupplier, setSelectedSupplier] = useState([
    supplierInitialState,
  ]);
  const [codeReadonly, setCodeReadonly] = useState(false);
  const [searchSupplierModal, setSearchSupplierModal] = useState(false);
  const [supplierInfo, setSupplierInfo] = useState([supplierInitialState]);
  const [fillSupplierInfo, setFillSupplierInfo] = useState([
    supplierInitialState,
  ]);
  const [searchSupplierInfo, setSearchSupplierInfo] = useState("");
  const [supplierCode, setSupplierCode] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [supProducts, setSupProducts] = useState([initialStockInfo]);
  const [fillSupplierStocks, setFillSupplierStocks] = useState([
    initialStockInfo,
  ]);
  const [fillSupplerPrice, setFillSupplerPrice] = useState([
    initialSupplierPrice,
  ]);
  const [selectedProduct, setSelectedProduct] = useState([initialStockInfo]);
  const [productDetailsModal, setProductDetailsModal] = useState(false);
  const [productCode, setProductCode] = useState("");
  const [combSing, setComSing] = useState("");
  const [startDate, setStartDate] = useState(new Date());
  const [updateQuoteModal, setUpdateQuoteModal] = useState(false);
  const [addStockModal, setAddStockModal] = useState(false);
  const [productInfo, setProductInfo] = useState([initialProductsState]);
  const [fillProductInfo, setFillProductInfo] = useState([
    initialProductsState,
  ]);
  const [searchProductInfo, setSearchProductInfo] = useState("");
  const [selectProductModal, setSelectProductModal] = useState(false);
  const [pcode, setPCode] = useState("");
  const [pname, setPname] = useState("");
  const [newStockCode, setNewStockCode] = useState("");
  const [supplierPriceListModal, setSupplierPriceListModal] = useState(false);
  const [pastSupplierPrices, setPastSupplierPrices] = useState([
    initialSupplierPrice,
  ]);
  const [minDate, setMinDate] = useState(new Date());
  const [jointStockCodes, setJointStockCodes] = useState([]);
  const [jointStockCodesModal, setJointStockCodesModal] = useState(false);
  const [searchStockInfo, setSearchStockInfo] = useState("");
  const [stockCodeModal, setStockCodeModal] = useState(false);
  const [stockInfo, setStockInfo] = useState([inistialStockInfo]);
  const [fillStockInfo, setFillStockInfo] = useState([inistialStockInfo]);
  const [combinedStock, setCombinedStock] = useState("");
  const [hideError, setHidError] = useState(true);
  const [hideSuccess, setHideSuccess] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [deleteCode, setDeleteCode] = useState("");
  const [deleteCodeModal, setDeleteCodeModal] = useState(false);
  const [searchProduct, setSearchProdcut] = useState("");
  const [firstDate, setFirstDate] = useState(new Date());
  const [initiate, setInitiate] = useState(false);
  const [approve, setApprove] = useState(false);
  const [viewOnly, setViewOnly] = useState(true);
  const [supplierEmails, setSupplierEmails] = useState([]);
  const [originalSupplierEmails, setOriginalSupplierEmails] = useState([]);
  const [rowHidden, setRowHidden] = useState(true);
  const [currUser, setCurrUser] = useState([]);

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
      userService
        .getUserById(user?.id)
        .then((response) => {
          setCurrUser(response.data);
        })
        .catch((e) => {
          console.log(e);
        });
    } else return;
  }, [user]);

  let maximumDate = new Date();

  console.log(R);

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

  const handleInputChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setSelectedSupplier({ ...selectedSupplier, [name]: value });
    alert(selectedProduct?.combinedSingle)
  };

  const showStockModal = () => {
    if (currUser && currUser?.id) {
      setSelectedProduct(initialStockInfo);
      if (supplierId === "") {
        sweetAlertHandler({
          title: "Error!!",
          type: "danger",
          text: "No supplier selected",
        });
      } else {
        setAddStockModal(true);
      }
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const pickProduct = (pcode, pname) => {
    if (currUser && currUser?.id) {
      setPCode(pcode);
      setPname(pname);
      setSelectProductModal(false);
      setNewStockCode(supplierCode + pcode);
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const showStockCodes = (code) => {
    if (currUser && currUser?.id) {
      let stockDate = moment(new Date()).format("DD-MMM-YYYY");
      userService
        .getJointStocks(cmpId, stockDate, code)
        .then((response) => {
          // setStockInfo(response.data);
          // setFillStockInfo(response.data);
        })
        .catch((e) => {
          console.log(e);
        });
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const fetchMinDate = () => {
    userService
      .getMinDate(cmpId)
      .then((response) => {
        setMinDate(new Date(response.data));
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const showProductsModal = () => {
    if (currUser && currUser?.id) {
      setSelectProductModal(true);
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const handleStockChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setSelectedProduct({ ...selectedProduct, [name]: value });
  };

  const clearStatus = () => {
    window.location.reload();
    //setCodeReadonly(false);
  };

  const showProducts = () => {
    userService
      .getCompanyProducts(cmpId)
      .then((response) => {
        setProductInfo(response.data);
        setFillProductInfo(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const showSearchSupplierModal = () => {
    if (currUser && currUser?.id) {
      setSearchSupplierModal(true);
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const showSuppliers = () => {
    userService
      .getCompanySuppliers(cmpId)
      .then((response) => {
        setSupplierInfo(response.data);
        setFillSupplierInfo(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };
  useEffect(() => {
    showSuppliers();
    showProducts();
    fetchMinDate();
    getActiveEndDate();
    fetchUserRights();
  }, []);

  useEffect(() => {
    const result = stockInfo.filter((item) => {
      if (!searchStockInfo.includes("\\")) {
        return (
          (item.stock_CODE &&
            item.stock_CODE
              .toLowerCase()
              .match(searchStockInfo.toLowerCase())) ||
          (item.stock_NAME &&
            item.stock_NAME.toLowerCase().match(searchStockInfo.toLowerCase()))
        );
      } else return "";
    });
    setFillStockInfo(result);
  }, [searchStockInfo, stockInfo]);

  useEffect(() => {
    const result = supplierInfo.filter((item) => {
      if (!searchSupplierInfo.includes("\\")) {
        return (
          (item.supplierCode &&
            item.supplierCode
              .toLowerCase()
              .match(searchSupplierInfo.toLowerCase())) ||
          (item.supplierName &&
            item.supplierName
              .toLowerCase()
              .match(searchSupplierInfo.toLowerCase()))
        );
      } else return "";
    });
    setFillSupplierInfo(result);
  }, [searchSupplierInfo, supplierInfo]);

  useEffect(() => {
    const result = supProducts.filter((item) => {
      if (!searchProduct.includes("\\")) {
        return (
          item.stockCode &&
          item.stockCode.toLowerCase().match(searchProduct.toLowerCase())
        );
      } else return "";
    });
    setFillSupplierStocks(result);
  }, [searchProduct, supProducts]);

  useEffect(() => {
    userService
      .getSupplierStocks(supplierCode, cmpId)
      .then((response) => {
        setSupProducts(response.data);
        setFillSupplierStocks(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  }, [supplierCode]);

  useEffect(() => {
    userService
      .getSupplierEmails(cmpId, supplierCode)
      .then((response) => {
        let arr = response.data;
        const origSupEmails = response.data.map((item, index) => {
          return {
            seId: item.seId,
            origEmail: item.email,
            origMainYn: item.mainYn,
          };
        });
        setOriginalSupplierEmails(origSupEmails);
        setSupplierEmails(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  }, [cmpId, supplierCode]);

  const refreshSupplierEMails = () => {
    userService
      .getSupplierEmails(cmpId, supplierCode)
      .then((response) => {
        let arr = response.data;
        const origSupEmails = response.data.map((item, index) => {
          return {
            seId: item.seId,
            origEmail: item.email,
            origMainYn: item.mainYn,
          };
        });
        setOriginalSupplierEmails(origSupEmails);
        setSupplierEmails(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const refreshStocks = () => {
    userService
      .getSupplierStocks(supplierCode, cmpId)
      .then((response) => {
        setSupProducts(response.data);
        setFillSupplierStocks(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };
  useEffect(() => {
    userService
      .getSupplierPriceList(cmpId, supplierCode)
      .then((response) => {
        setFillSupplerPrice(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
      fetchCataloguePeriods(cmpId);
  }, [cmpId, supplierCode]);

  useEffect(() => {
    userService
      .getSupplierDetailsByCmp(cmpId, supplierCode)
      .then((response) => {
        console.log(response.data);
        setSelectedSupplier(response.data[0]);
      })
      .catch((e) => {
        console.log(e);
      });
  }, [supplierCode]);

  useEffect(() => {
    userService
      .getCombinedSingle(productCode)
      .then((response) => {
        setComSing(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  }, [productCode]);

  const loadSupplierDetails = (row) => {
    console.log(row);
    if (currUser && currUser?.id) {
      setSupplierCode(row.supplierCode);
      setSupplierId(row.supId);
      setCodeReadonly(true);
      setSearchSupplierModal(false);
      setAddSupplier("OLD");
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const saveSupplier = (e) => {
    e.preventDefault();
    if (currUser && currUser?.id) {
      if (addSupplier === "NEW") {
        var data = {
          supplierCode: selectedSupplier.supplierCode,
          cmpId: cmpId,
          supplierName: selectedSupplier.supplierName,
          addr1: selectedSupplier.addr1,
          addr2: selectedSupplier.addr2,
          town: selectedSupplier.town,
          pinNo: selectedSupplier.pinNo,
          vatregno: selectedSupplier.vatregno,
          createdBy: user?.id,
          status: "ACTIVE",
          glno: selectedSupplier.glno,
        };

        userService
          .postIstSuppliers(data)
          .then((response) => {
            successHandler({
              title: "New Supplier Added!!",
              type: "success",
              text: "Details of the new supplier have been saved",
            });
            setSupplierCode(selectedSupplier.supplierCode);
            setSupplierId(data.data.supId);
            setAddSupplier("OLD");
            setCodeReadonly(true);
            showSuppliers();
          })
          .catch((e) => {
            sweetAlertHandler({ title: "Error!!", type: "danger", text: e });
          });
      } else {
        var data1 = {
          supplierCode: selectedSupplier.supplierCode,
          cmpId: cmpId,
          supplierName: selectedSupplier.supplierName,
          addr1: selectedSupplier.addr1,
          addr2: selectedSupplier.addr2,
          town: selectedSupplier.town,
          pinNo: selectedSupplier.pinNo,
          vatregno: selectedSupplier.vatregno,
          createdBy: user?.id,
          status: selectedSupplier.status,
          glno: selectedSupplier.glno,
          modifiedBy: user?.id,
        };

        userService
          .putIstSuppliers(selectedSupplier.supId, data1)
          .then((response) => {
            successHandler({
              title: "Changes Saved!!",
              type: "success",
              text: "Your changes have been saved successfully",
            });
            setSupplierCode(selectedSupplier.supplierCode);
            setSupplierId(selectedSupplier?.supId);
            showSuppliers();
          })
          .catch((e) => {
            sweetAlertHandler({ title: "Error!!", type: "danger", text: e });
          });
      }

      userService
        .inteGrateWithKct(cmpId)
        .then((response) => {})
        .catch((e) => {});
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const updateStockQuote = () => {
    if (currUser && currUser?.id) {
      let effectiveDate = moment(firstDate).format("DD-MMM-YYYY");

      userService
        .updatePriceList(productCode, effectiveDate, cmpId)
        .then((response) => {
          successHandler({
            title: "Price Updated!!",
            type: "success",
            text: "Price In the Price List Updated Successfully",
          });
          setUpdateQuoteModal(false);
        })
        .catch((e) => {
          setUpdateQuoteModal(false);
          sweetAlertHandler({ title: "Error!!", type: "danger", text: e });
        });
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const getActiveEndDate = () => {
    userService
      .getActiveEndDate(cmpId)
      .then((response) => {
        setFirstDate(new Date(response.data));
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const updateStock = (e) => {
    e.preventDefault();

    if (currUser && currUser?.id) {
      var data = {
        stockCode: selectedProduct?.stockCode,
        stockName: selectedProduct?.stockName,
        cmpId: cmpId,
        supplierCode: selectedProduct?.supplierCode,
        productCode: selectedProduct?.productCode,
        computerCost: selectedProduct?.computerCost,
        hpCost: selectedProduct?.hpCost,
        cashCost: selectedProduct?.cashCost,
        adminCost: selectedProduct?.adminCost,
        depositAmount: selectedProduct?.depositAmount,
        instPeriod: selectedProduct?.instPeriod,
        vatRate: selectedProduct?.vatRate,
        vatStatus:
          selectedProduct?.vatRate === 0
            ? "N"
            : selectedProduct?.vatRate === null
            ? "N"
            : "Y",
        hppriceChk: selectedProduct?.hppriceChk,
        depositChk: selectedProduct?.depositChk,
        instalPrdChk: selectedProduct?.instalPrdChk,
        newcommMode: selectedProduct?.newcommMode,
        catCode: selectedProduct?.catCode,
        actualCashPrice: selectedProduct?.actualCashPrice,
        vatIn: selectedProduct?.vatIn,
        vatout: selectedProduct?.vatout,
        lastUnitCost: selectedProduct?.lastUnitCost,
        transDate: selectedProduct?.transDate
          ? new Date(selectedProduct?.transDate)
          : null,
        combinedSingle: selectedProduct?.combinedSingle,
        vatrateInn: selectedProduct?.vatrateInn,
        vatinn: selectedProduct?.vatinn,
        vatOut: selectedProduct?.vatOut,
        stockCatCode: selectedProduct?.catCode === "L" ? 10 : 20,
        vatInnn: selectedProduct?.vatInnn,
        cashClassCode: selectedProduct?.cashClassCode,
        hpClassCode: selectedProduct?.hpClassCode,
        csClassCode: selectedProduct?.csClassCode,
        msClassCode: selectedProduct?.msClassCode,
        panel: selectedProduct?.panel,
        accYear: selectedProduct?.accYear,
        accMonth: selectedProduct?.accMonth,
        processDate: new Date(),
        ourCost: selectedProduct?.ourCost,
        vatPj: selectedProduct?.vatPj,
        prevCost: selectedProduct?.prevCost,
        activeDormant: selectedProduct.activeDormant,
        inoutStock: selectedProduct?.inoutStock,
        shnsh: selectedProduct?.shnsh,
        multipleSingle: selectedProduct?.multipleSingle,
        vatableYn:
          selectedProduct?.vatRate === 0
            ? "N"
            : selectedProduct?.vatRate === null
            ? "N"
            : "Y",
        supplierDiscount: selectedProduct?.supplierDiscount,
        actualSupplierPrice: selectedProduct?.actualSupplierPrice,
        saleDiscountType: selectedProduct?.saleDiscountType,
        saleDiscountValue: selectedProduct?.saleDiscountValue,
        createdBy: selectedProduct?.createdBy,
        createdDate: selectedProduct?.createdDate,
        modifiedBy: user?.username,
        approvedBy: "",
        approvedYN: "",
        subcatCode: selectedProduct?.subcatCode,
        forOfficeUserYn: selectedProduct?.forOfficeUserYn,
      };

      userService
        .putIstSupplierProducts(selectedProduct?.supProdId, data)
        .then((response) => {
          setProductDetailsModal(false);
          insertTempStockItem(selectedProduct.stockCode);
          successHandler({
            title: "Stock Updated!!",
            type: "success",
            text: "Stock Item Updated Successfully",
          });
          setProductCode(selectedProduct.stockCode);
          refreshStocks();

          var priceData = {
            cmpId: cmpId,
            stockCode: selectedProduct.stockCode,
            pDate: selectedProduct.transDate
              ? moment(selectedProduct.transDate).format("DD-MMM-YYYY")
              : moment(new Date(firstDate)).format("DD-MMM-YYYY"),
            combinedSingle: selectedProduct.combinedSingle ,
            pUser: user?.username,
          };

          userService
            .addNewPriceListItem(priceData)
            .then((response) => {
              fetchInteGrateWithKct();
              successHandler({
                title: "Item Updated!!",
                type: "success",
                text: "New Stock Item Successfully Updated",
              });
            })
            .catch((e) => {
              setProductDetailsModal(false);
              sweetAlertHandler({
                title: "Error!!",
                type: "danger",
                text: "Failed to update Stock item. Please, consult the administrator",
              });
            });
        })
        .catch((e) => {
          setProductDetailsModal(false);
          sweetAlertHandler({ title: "Error!!", type: "danger", text: e });
          setProductCode(selectedProduct.stockCode);
        });
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const insertTempStockItem = (id) => {
    userService
      .getAddTempItem(id)
      .then((response) => {})
      .catch((e) => {});
  };

  const fetchInteGrateWithKct = () => {
    userService
      .inteGrateWithKct(cmpId)
      .then((response) => {})
      .catch((e) => {});
  };

  const addStockItem = (e) => {
    e.preventDefault();

    if (currUser && currUser?.id) {
      var data = {
        stockCode: newStockCode,
        stockName: selectedProduct?.stockName,
        cmpId: cmpId,
        supplierCode: supplierCode,
        productCode: pcode,
        computerCost: selectedProduct?.computerCost,
        hpCost: selectedProduct?.hpCost,
        cashCost: selectedProduct?.cashCost,
        adminCost: selectedProduct?.adminCost,
        depositAmount: selectedProduct?.depositAmount,
        instPeriod: selectedProduct?.instPeriod,
        vatRate: selectedProduct?.vatRate,
        vatStatus:
          selectedProduct?.vatRate === 0
            ? "N"
            : selectedProduct?.vatRate === undefined
            ? "N"
            : "Y",
        hppriceChk: selectedProduct?.hppriceChk,
        depositChk: selectedProduct?.depositChk,
        instalPrdChk: selectedProduct?.instalPrdChk,
        newcommMode: selectedProduct?.newcommMode,
        catCode:
          selectedProduct?.catCode === undefined
            ? "H"
            : selectedProduct.catCode,
        actualCashPrice: selectedProduct?.actualCashPrice,
        vatIn: selectedProduct?.vatIn,
        vatout: selectedProduct?.vatout,
        lastUnitCost: selectedProduct?.lastUnitCost,
        transDate: new Date(firstDate),
        combinedSingle:
          selectedProduct?.combinedSingle === undefined
            ? "S"
            : selectedProduct?.combinedSingle,
        vatrateInn: selectedProduct?.vatrateInn,
        vatinn: selectedProduct?.vatinn,
        vatOut: selectedProduct?.vatOut,
        stockCatCode:
          selectedProduct?.catCode === undefined
            ? 20
            : selectedProduct?.catCode === "L"
            ? 10
            : 20,
        vatInnn: selectedProduct?.vatInnn,
        cashClassCode:
          selectedProduct?.cashClassCode === undefined
            ? 10
            : selectedProduct?.cashClassCode,
        hpClassCode:
          selectedProduct?.hpClassCode === undefined
            ? 10
            : selectedProduct?.hpClassCode,
        csClassCode:
          selectedProduct?.csClassCode === undefined
            ? 10
            : selectedProduct?.csClassCode,
        msClassCode:
          selectedProduct?.msClassCode === undefined
            ? 10
            : selectedProduct?.msClassCode,
        panel:
          selectedProduct?.panel === undefined ? "O" : selectedProduct?.panel,
        accYear: selectedProduct?.accYear,
        accMonth: selectedProduct?.accMonth,
        processDate: new Date(firstDate),
        ourCost: selectedProduct?.ourCost,
        vatPj: selectedProduct?.vatPj,
        prevCost: selectedProduct?.prevCost,
        activeDormant:
          selectedProduct?.activeDormant === undefined
            ? "A"
            : selectedProduct?.activeDormant,
        inoutStock:
          selectedProduct?.inoutStock === undefined
            ? "I"
            : selectedProduct?.inoutStock,
        shnsh:
          selectedProduct?.shnsh === undefined ? "N" : selectedProduct?.shnsh,
        multipleSingle:
          selectedProduct?.multipleSingle === undefined
            ? "S"
            : selectedProduct?.multipleSingle,
        vatableYn:
          selectedProduct?.vatRate === 0
            ? "N"
            : selectedProduct?.vatRate === undefined
            ? "N"
            : "Y",
        supplierDiscount: selectedProduct?.supplierDiscount,
        actualSupplierPrice: selectedProduct?.actualSupplierPrice,
        saleDiscountType: selectedProduct?.saleDiscountType,
        saleDiscountValue: selectedProduct?.saleDiscountValue,
        createdBy: user?.username,
        modifiedBy: "",
        approvedBy: "",
        approvedYN: "",
        subcatCode: selectedProduct?.subcatCode,
        forOfficeUserYn: selectedProduct?.forOfficeUserYn,
      };

      userService
        .postIstSupplierProducts(data)
        .then((response) => {
          setAddStockModal(false);
          insertTempStockItem(newStockCode);
          successHandler({
            title: "Item Added!!",
            type: "success",
            text: "Stock Item Updated Successfully",
          });
          setProductCode(newStockCode);
          refreshStocks();

          var priceData = {
            cmpId: cmpId,
            stockCode: newStockCode,
            pDate: moment(new Date(firstDate)).format("DD-MMM-YYYY"),
            combinedSingle:
              selectedProduct?.combinedSingle == null
                ? "S"
                : selectedProduct?.combinedSingle,
            pUser: user?.username,
          };

          userService
            .addNewPriceListItem(priceData)
            .then((response) => {
              fetchInteGrateWithKct();
              successHandler({
                title: "Item Added!!",
                type: "success",
                text: "New Stock Item Successfully Added to Price List",
              });
            })
            .catch((e) => {
              sweetAlertHandler({
                title: "Error!!",
                type: "danger",
                text: "Failed to add new Stock item to price list. Please, consult the administrator",
              });
            });
        })
        .catch((e) => {
          setProductDetailsModal(false);
          sweetAlertHandler({ title: "Error!!", type: "danger", text: e });
          // setProductCode(newStockCode);
        });
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const refreshProductDetails = (row) => {
    console.log(row);

    if (currUser && currUser?.id) {
      setSelectedProduct(row);
      setProductCode(row.stockCode);
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const refreshSupPriceList = (code) => {
    if (currUser && currUser?.id) {
      setPastSupplierPrices([initialSupplierPrice]);
      userService
        .getSupplierPastPriceList(cmpId, supplierCode, code)
        .then((response) => {
          setPastSupplierPrices(response.data);
        })
        .catch((e) => {
          sweetAlertHandler({
            title: "Error!!",
            type: "danger",
            text: "Could not load past prices.",
          });
        });
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const showProductDetailsModal = () => {
    if (currUser && currUser?.id) {
      setProductDetailsModal(true);
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const showPriceListModal = () => {
    if (currUser && currUser?.id) {
      if (supplierCode === "") {
        sweetAlertHandler({
          title: "Error!!",
          type: "danger",
          text: "No Supplier Selected.",
        });
      } else {
        setSupplierPriceListModal(true);
      }
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const showUpdateQuoteModal = () => {
    if (currUser && currUser?.id) {
      setUpdateQuoteModal(true);
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  useEffect(() => {
    const result = productInfo.filter((item) => {
      if (!searchProductInfo.includes("\\")) {
        return (
          (item.productCode &&
            item.productCode
              .toLowerCase()
              .match(searchProductInfo.toLowerCase())) ||
          (item.productName &&
            item.productName
              .toLowerCase()
              .match(searchProductInfo.toLowerCase()))
        );
      } else return "";
    });
    setFillProductInfo(result);
  }, [searchProductInfo, productInfo]);

  const viewStocks = (code) => {
    userService
      .getJointStockCodes(code, cmpId)
      .then((response) => {
        setJointStockCodes(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };
  const deleteJointStockCode = () => {
    if (currUser && currUser?.id) {
      setHidError(true);
      setHidError(true);
      setErrorMessage("");
      setSuccessMessage("");
      userService
        .addJointStocks(cmpId, deleteCode, combinedStock, "D")
        .then((response) => {
          setHideSuccess(false);
          setSuccessMessage("Stock Item deleted from the Joint Stock Code");
          viewStocks(combinedStock);
          showStockCodes(combinedStock);
        })
        .catch((e) => {
          setHidError(false);
          setErrorMessage(
            "Failed to delete stock Item from the joint stock code. Consult administrator"
          );
        });
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const insertJointStock = (code) => {
    if (currUser && currUser?.id) {
      setHidError(true);
      setHidError(true);
      setErrorMessage("");
      setSuccessMessage("");
      userService
        .addJointStocks(cmpId, code, combinedStock, "A")
        .then((response) => {
          setHideSuccess(false);
          setSuccessMessage("New Stock Item Added to the Joint Stock Code");
          viewStocks(combinedStock);
          showStockCodes(combinedStock);
        })
        .catch((e) => {
          setHidError(false);
          setErrorMessage(
            "Failed to add new stock Item to the joint stock code. Consult administrator"
          );
        });
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const checkCombinedStock = (comb, code) => {
    if (currUser && currUser?.id) {
      if (comb && comb.trim() === "S") {
        sweetAlertHandler({
          title: "Error!!",
          type: "danger",
          text: "You can only perform this action for combined stock items",
        });
      } else if (comb === null) {
        sweetAlertHandler({
          title: "Error!!",
          type: "danger",
          text: "You can only perform this action for combined stock items",
        });
      } else {
        viewStocks(code);
        setCombinedStock(code);
        showStockCodes(code);
        setJointStockCodesModal(true);
      }
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const changeDeleteCode = (code) => {
    if (currUser && currUser?.id) {
      setDeleteCode(code);
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const showDeleteModal = () => {
    if (currUser && currUser?.id) {
      setHidError(true);
      setHideSuccess(true);
      setErrorMessage("");
      setSuccessMessage("");
      setDeleteCodeModal(true);
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const showStockCodeModal = () => {
    if (currUser && currUser?.id) {
      setHidError(true);
      setHideSuccess(true);
      setErrorMessage("");
      setSuccessMessage("");
      setSearchStockInfo("");
      setStockCodeModal(true);
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const fetchUserRights = () => {
    var data = { sstId: sst_Id, username: user?.username, cmpId: cmpId };
    userService
      .getUserRights(data)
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
    if (data && data.initiateParamChangeYN === "Y") {
      setInitiate(true);
    } else setViewOnly(true);
  };

  const sweetAlertHandler2 = (id, T) => {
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
        approveS(id);
      }
    });
  };

  const approveS = (id) => {
    if (currUser && currUser?.id) {
      var data = {
        approvedYN: "Y",
        approvedBy: user?.username,
        approvedDate: moment(new Date()).format("YYYY-MM-DD"),
        id: id,
        cmpId: cmpId,
      };
      userService
        .approveStock(data)
        .then((response) => {
          customAlertS("Changes Approved successfully");
          refreshStocks();
        })
        .catch((e) => {
          console.log(e);
        });
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const customAlert = (v) => {
    Swal.fire({
      text: v,
      icon: "warning",
    });
  };

  const customAlertS = (v) => {
    Swal.fire({
      text: v,
      icon: "success",
    });
  };

  const addSupplierEMails = () => {
    if (currUser && currUser?.id) {
      let arr2 = supplierEmails.filter((item) => item.email === "");
      let arr3 = supplierEmails.filter((item) => item.mainYn === "Y");
      let num = 0;
      let ems = "";
      let invalidEmail = "";
      let notMail = 0;

      for (var i = 0; i < supplierEmails?.length; i++) {
        for (var j = 0; j < supplierEmails?.length; j++) {
          if (i !== j) {
            if (supplierEmails[i]?.email === supplierEmails[j]?.email) {
              num = num + 1;
              ems = ems + "" + supplierEmails[j].email + ",";
            }
          }
        }

        if (validator.isEmail(supplierEmails[i].email)) {
        } else {
          notMail = notMail + 1;

          invalidEmail = invalidEmail + " " + supplierEmails[i].email + ", ";
        }
      }

      if (arr2?.length > 0) {
        failureHandler({
          title: "E-Mail Blank!",
          type: "danger",
          text: "There is a record with in an empty email in the supplier emails.Please fill that record before you can add another email account",
        });
      } else if (arr3?.length > 1) {
        failureHandler({
          title: "More than One Main E-Mail!",
          type: "danger",
          text: "There is more than one record in the supplier emails declared as main e-mail. You can only have one main email",
        });
      } else if (num !== 0) {
        failureHandler({
          title: "Duplicate E-Mails!",
          type: "danger",
          text:
            "The following emails habe been duplicated: " +
            ems +
            " . Please correct them before you can add new emails",
        });
      } else if (notMail !== 0) {
        failureHandler({
          title: "Invalid E-Mails!",
          type: "danger",
          text:
            "The following email(s) is/are invalid: " +
            invalidEmail +
            " . Please correct them before you can add new emails",
        });
      } else {
        let seId = supplierEmails?.length + 1;
        if (seId > 1) {
          for (var k = 0; k < supplierEmails?.length; k++) {
            if (supplierEmails[k]?.seId === seId) {
              seId = seId + 1;
            }
          }
        }

        setSupplierEmails([
          {
            seId: seId,
            supplierCode: supplierCode,
            email: "",
            cmpId: cmpId,
            mainYn: "",
          },
          ...supplierEmails,
        ]);
        setRowHidden(false);
      }
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const removeSustEmail = (row) => {
    if (currUser && currUser?.id) {
      let arrE = supplierEmails.filter((item) => item.seId !== row.seId);
      setSupplierEmails(
        supplierEmails.filter((item) => item.seId !== row.seId)
      );
      let newEmails = supplierEmails.filter((item) => item.seId !== row.seId);

      if (originalSupplierEmails?.length !== 0) {
        let arr = originalSupplierEmails.filter(
          (item) => item.seId === row.seId
        );

        if (arr.length > 0) {
          setRowHidden(false);
        } else {
          setRowHidden(true);
        }
        const newItems = newEmails.filter(
          (item1) =>
            !originalSupplierEmails.some((item2) => item1.seId === item2.seId)
        );
        const removed = originalSupplierEmails.filter(
          (item1) => !newEmails.some((item2) => item1.seId === item2.seId)
        );

        if (newItems?.length > 0 || removed?.length > 0) {
          setRowHidden(false);
        }
      } else {
        if (arrE.length === 0) {
          setRowHidden(true);
        }
      }
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const saveSupplierEmails = () => {
    if (currUser && currUser?.id) {
      let arr2 = supplierEmails.filter((item) => item.email === "");
      let arr3 = supplierEmails.filter((item) => item.mainYn === "Y");
      let num = 0;
      let ems = "";
      let invalidEmail = "";
      let notMail = 0;

      for (var i = 0; i < supplierEmails?.length; i++) {
        for (var j = 0; j < supplierEmails?.length; j++) {
          if (i !== j) {
            if (supplierEmails[i]?.email === supplierEmails[j]?.email) {
              num = num + 1;
              ems = ems + "" + supplierEmails[j]?.email + ",";
            }
          }
        }

        if (validator.isEmail(supplierEmails[i]?.email)) {
        } else {
          notMail = notMail + 1;

          invalidEmail = invalidEmail + " " + supplierEmails[i].email + ", ";
        }
      }

      if (arr2?.length > 0) {
        failureHandler({
          title: "E-Mail Blank!",
          type: "danger",
          text: "There is a record with in an empty email in the supplier emails.Please fill that record before you can add another email account",
        });
      } else if (arr3?.length > 1) {
        failureHandler({
          title: "More than One Main E-Mail!",
          type: "danger",
          text: "There is more than one record in the supplier emails declared as main e-mail. You can only have one main email",
        });
      } else if (num !== 0) {
        failureHandler({
          title: "Duplicate E-Mails!",
          type: "danger",
          text:
            "The following emails habe been duplicated: " +
            ems +
            " . Please correct them before you can add new emails",
        });
      } else if (notMail !== 0) {
        failureHandler({
          title: "Invalid E-Mails!",
          type: "danger",
          text:
            "The following email(s) is/are invalid: " +
            invalidEmail +
            " . Please correct them before you can add new emails",
        });
      } else {
        if (originalSupplierEmails?.length === 0) {
          if (supplierEmails?.length > 0) {
            const newItems = supplierEmails.filter(
              (item1) =>
                !originalSupplierEmails.some(
                  (item2) => item1.seId === item2.seId
                )
            );
            if (newItems?.length > 0) {
              postNewDetails(newItems);
            }
          } else {
            failureHandler({
              title: "No Emails!!",
              type: "danger",
              text: "There are no emails to save",
            });
          }
        } else {
          const retained = supplierEmails.filter((item1) =>
            originalSupplierEmails.some((item2) => item1.seId === item2.seId)
          );
          if (retained?.length > 0) {
            updateDetails(retained);
          }

          const newItems = supplierEmails.filter(
            (item1) =>
              !originalSupplierEmails.some((item2) => item1.seId === item2.seId)
          );
          if (newItems?.length > 0) {
            postNewDetails(newItems);
          }

          const removed = originalSupplierEmails.filter(
            (item1) =>
              !supplierEmails.some((item2) => item1.seId === item2.seId)
          );
          console.log(removed);
          if (removed?.length > 0) {
            deleteDetails(removed);
          }
        }

        successHandler({
          title: "Changes Saved!!",
          type: "success",
          text: "Your changes have been saved successfully",
        });
        setRowHidden(true);
      }
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const postNewDetails = (newDetails) => {
    if (currUser && currUser?.id) {
      newDetails.map((item, index) => {
        var d1 = {
          supplierCode: supplierCode,
          email: item.email,
          cmpId: cmpId,
          mainYn: item.mainYn === "Y" ? "Y" : "",
        };
        userService
          .postSupplierEmails(d1)
          .then((r1) => {
            refreshSupplierEMails();
          })
          .catch((e) => {
            console.log(e);
            failureHandler({
              title: "Error",
              type: "danger",
              text: "Failed to Post Supplier Eamils due to: " + e,
            });
          });
      });
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const updateDetails = (arr) => {
    if (currUser && currUser?.id) {
      arr.map((item, index) => {
        var d1 = {
          supplierCode: supplierCode,
          email: item.email,
          cmpId: cmpId,
          mainYn: item.mainYn === "Y" ? "Y" : "",
        };

        userService
          .putSupplierEmails(item.seId, d1)
          .then((r1) => {
            refreshSupplierEMails();
          })
          .catch((e) => {
            // console.log(e);
            failureHandler({
              title: "Error",
              type: "danger",
              text: "Failed to update Supplier E-Mails due to: " + e,
            });
          });
      });
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const deleteDetails = (arr) => {
    if (currUser && currUser?.id) {
      arr.map((item, index) => {
        userService
          .delSupplierEmails(item.seId)
          .then((re) => {
            refreshSupplierEMails();
          })
          .catch((e) => {
            //console.log(e);
            failureHandler({ title: "Error", type: "danger", text: e });
          });
      });
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const checkEmailChanges = (updatedEmail, seId) => {
    setRowHidden(true);
    if (originalSupplierEmails?.length === 0) {
      setRowHidden(false);
    } else {
      let arr = originalSupplierEmails.filter((item) => item.seId === seId);
      if (arr?.length === 0) {
        setRowHidden(false);
      } else {
        let newItems = updatedEmail.filter(
          (item1) =>
            !originalSupplierEmails.some(
              (item2) => item1.email === item2.origEmail
            )
        );
        if (newItems?.length > 0) {
          setRowHidden(false);
        }
        //Will be used to check if main email has changed
        let numE = 0;

        for (var k = 0; k < updatedEmail.length; k++) {
          console.log(originalSupplierEmails);
          console.log(updatedEmail);
          let origMain = originalSupplierEmails.filter(
            (item) => item.seId === updatedEmail[k].seId
          );
          let currMain = updatedEmail.filter(
            (item) => item.seId === origMain[0].seId
          );
          let emMain = currMain[0].mainYn === null ? "" : currMain[0].mainYn;
          let orMail =
            origMain[0].origMainYn === null ? "" : origMain[0].origMainYn;

          if (emMain !== orMail) {
            numE = numE + 1;
          }
        }
        console.log(numE);
        if (numE !== 0) {
          setRowHidden(false);
        }
      }
    }
  };

  const cancelEmailChanges = () => {
    if (currUser && currUser?.id) {
      Swal.fire({
        title: "Cancel Changes",
        text: "Are you sure you want to cancel the changes made?",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#917917",
        confirmButtonText: "Cancel!",
        cancelButtonText: "No, Go Back!",
        closeOnConfirm: false,
        closeOnCancel: false,
      }).then((result) => {
        if (result.isConfirmed) {
          refreshSupplierEMails();
          setRowHidden(true);
        }
      });
    } else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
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
          setStockInfo(response.data);
          setFillStockInfo(response.data);
          })
          .catch((e) => {
            console.log(e);
          });
      };

  const supplierColumns = [
    {
      name: "Supplier Code",
      selector: (row) => row.supplierCode,
      sortable: true,
      // width: '8rem',
      style: { justifyContent: "left" },
    },
    {
      name: "Supplier Name",
      selector: (row) => row.supplierName,
      sortable: true,
      // width: '10rem',
      style: { justifyContent: "left" },
    },

    {
      name: "Edit",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-primary"}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: "10px" }}
            onClick={() => loadSupplierDetails(row)}
          >
            Edit
          </Button>
        </div>
      ),
    },
  ];

  const supplierProductsColumns = [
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
      width: "10rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Product Code",
      selector: (row) => row.productCode,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Supplier Cost",
      selector: (row) => row.computerCost,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    // {
    //   name: 'Admin Cost',
    //   selector: (row) => row.adminCost,
    //   sortable: true,
    //   width: '8rem',
    //   style: { justifyContent: 'left' }
    // },
    {
      name: "Our Cost",
      selector: (row) => row.ourCost,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    {
      name: "More Details",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-primary"}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: "10px" }}
            onClick={() => {
              refreshProductDetails(row);
              showProductDetailsModal();
            }}
          >
            More Details
          </Button>
        </div>
      ),
    },
    {
      name: "Approval",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-primary"}
            className={`text-capitalize text-small mx-1 ${
              row.approvedYN === "Y" ? "disabled" : ""
            }`}
            size="sm"
            style={{
              fontSize: "10px",
              backgroundColor: "#17a2b8",
              color: "white",
            }}
            onClick={() =>
              approve && user?.username !== row.modifiedBy
                ? sweetAlertHandler2(
                    row.stockCode,
                    "This will approve the stock changes, click ok to proceed"
                  )
                : customAlert(
                    `${
                      !approve
                        ? "Insufficient privileges"
                        : user?.username === row.modifiedBy
                        ? "You can not approve your own changes"
                        : "something went wrong"
                    }`
                  )
            }
          >
            {row.approvedYN === "Y" ? "Approved" : "Approve"}
          </Button>
        </div>
      ),
    },
    {
      name: "Update Price List",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-primary"}
            className={`text-capitalize text-small mx-1 ${
              row.approvedYN !== "Y" ? "disabled" : ""
            }`}
            size="sm"
            style={{ fontSize: "10px" }}
            onClick={() => {
              refreshProductDetails(row);
              showUpdateQuoteModal();
            }}
          >
            Update Price List
          </Button>
        </div>
      ),
    },
    {
      name: "Attach Stock",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-primary"}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: "10px" }}
            onClick={() => {
              checkCombinedStock(row.combinedSingle, row.stockCode);
              //  showUpdateQuoteModal();
            }}
          >
            View/Edit Stock Items
          </Button>
        </div>
      ),
    },
    {
      name: "View History",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-primary"}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: "10px" }}
            onClick={() => {
              refreshSupPriceList(row.stockCode);
              showPriceListModal();
            }}
          >
            Price History
          </Button>
        </div>
      ),
    },
  ];

  const jointStockCodeColumns = [
    {
      name: "Stock Code",
      selector: (row) => row.stockcode,
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Stock Name",
      selector: (row) => row.stockname,
      sortable: true,
      width: "10rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Supplier Cost",
      selector: (row) => row.suppliercost,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },
    {
      name: "VAT Rate",
      selector: (row) => row.vatrate,
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Vatable?",
      selector: (row) => row.vatableyn,
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Remove",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-danger"}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: "10px" }}
            onClick={() => {
              changeDeleteCode(row.stockcode);
              showDeleteModal();
            }}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  const productsColumns = [
    {
      name: "Product Code",
      selector: (row) => row.productCode,
      sortable: true,
      width: "10rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Product Name",
      selector: (row) => row.productName,
      sortable: true,
      width: "10rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Select Product",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-primary"}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{
              fontSize: "10px",
              backgroundColor: "green",
              color: "white",
            }}
            onClick={() => {
              pickProduct(row.productCode, row.productName);
            }}
          >
            Select Product
          </Button>
        </div>
      ),
    },
  ];

  const supPriceListColumns = [
    {
      name: "Stock Code",
      selector: (row) => row.stockcode,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Stock Name",
      selector: (row) => row.stockname,
      sortable: true,
      width: "12rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Supplier Cost",
      selector: (row) => row.computercost,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "right", paddingRight: "50px" },
    },
    {
      name: "Start Date",
      selector: (row) => moment(row.startdate).format("DD/MM/YYYY"),
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    {
      name: "End Date",
      selector: (row) => moment(row.enddate).format("DD/MM/YYYY"),
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },
    {
      name: "View History",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-primary"}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: "10px" }}
            onClick={() => {
              refreshSupPriceList(row.stockcode);
              showPriceListModal();
            }}
          >
            Price History
          </Button>
        </div>
      ),
    },
  ];

  const supplierEmailsColumns = [
    {
      name: "E-Mail",
      selector: (row) => row.email,
      sortable: true,
      width: "18rem",
      cell: (row, index) => (
        <Row>
          <div className="form-group fill pb-2">
            <input
              type="email"
              style={{ minWidth: "16rem" }}
              className="form-ins-input-s input1"
              key={"ctn" + row.id}
              name={"ctn" + row.id}
              id={"ctn" + row.id}
              value={row.email}
              onChange={(event) => {
                var updateEmail = supplierEmails.slice();
                updateEmail[index].email = event.target.value;
                setSupplierEmails(updateEmail);
                checkEmailChanges(updateEmail, updateEmail[index].seId);
              }}
            />
          </div>
        </Row>
      ),
      style: { justifyContent: "left" },
    },
    {
      name: "Main Email",
      selector: (row) => (row.mainYn === "Y" ? "YES" : "NO"),
      sortable: true,
      width: "8rem",
      cell: (row, index) => (
        <div className="form-group fill pb-2">
          <select
            name="mainYn"
            id="mainYn"
            className={`form-ins-input-s input1 `}
            Value={row.mainYn === "Y" ? "YES" : "NO"}
            onChange={(event) => {
              var updateMain = supplierEmails.slice();
              updateMain[index].mainYn = event.target.value;
              setSupplierEmails(updateMain);
              checkEmailChanges(updateMain, updateMain[index].seId);
            }}
          >
            <option selected={row.mainYn === "Y"} value="Y">
              YES
            </option>
            <option
              selected={row.mainYn === "" || row.mainYn === null}
              value=""
            >
              NO
            </option>
          </select>
        </div>
      ),
      style: { justifyContent: "left" },
    },
    {
      name: "",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-danger"}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: "14px" }}
            onClick={() => removeSustEmail(row)}
            // hidden={disableAllFields}
          >
            <i>
              <Trash size={10} />{" "}
            </i>{" "}
            Remove{" "}
          </Button>
        </div>
      ),
    },
  ];

  const supPriceDetailsColumns = [
    {
      name: "Stock Code",
      selector: (row) => row.stockcode,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Stock Name",
      selector: (row) => row.stockname,
      sortable: true,
      width: "12rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Supplier Cost",
      selector: (row) => row.computercost,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "right", paddingRight: "50px" },
    },
    {
      name: "Start Date",
      selector: (row) => moment(row.startdate).format("DD/MM/YYYY"),
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    {
      name: "End Date",
      selector: (row) => moment(row.enddate).format("DD/MM/YYYY"),
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },
  ];

  const StockCodeColumns = [
    {
      name: "Stock Code",
      selector: (row) => row.stock_CODE,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Stock Name",
      selector: (row) => row.stock_NAME,
      sortable: true,
      width: "25rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Select",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-primary"}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: "10px" }}
            onClick={() => insertJointStock(row.stock_CODE)}
          >
            Attach Stock Item
          </Button>
        </div>
      ),
    },
  ];

  return (
    <React.Fragment>
      {currUser && currUser?.id ? (
        <>
          <Card className="user-profile-list mt-0">
            <Card.Body className="p-0">
              <Row>
                <Col sm={3}></Col>
                <Col sm={3}>
                  <div className="form-group fill pb-2">
                    <label
                      className="lb-md"
                      htmlFor="searSupplierButton"
                    ></label>
                    <input
                      style={{
                        backgroundColor: "#48b559",
                        color: "white",
                        fontSize: "14px",
                      }}
                      type="button"
                      className="form form-control form-control-sm btn-sm btn-round"
                      id="searSupplierButton"
                      name="searSupplierButton"
                      value="Search Supplier"
                      onClick={() => showSearchSupplierModal()}
                    />
                  </div>
                </Col>
                <Col sm={3}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="generateButton"></label>
                    <input
                      style={{
                        backgroundColor: "#454bad",
                        color: "white",
                        fontSize: "14px",
                      }}
                      type="button"
                      className="form form-control form-control-sm btn-sm btn-round"
                      id="genQuote"
                      name="genQuote"
                      value="Add New"
                      onClick={() => clearStatus()}
                    />
                  </div>
                </Col>
                <Col sm={3}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="generateButton"></label>
                    <input
                      style={{
                        backgroundColor: "#454bad",
                        color: "white",
                        fontSize: "14px",
                      }}
                      type="button"
                      className="form form-control form-control-sm btn-sm btn-round"
                      id="genQuote"
                      name="genQuote"
                      value="Save"
                      onClick={(e) => saveSupplier(e)}
                    />
                  </div>
                </Col>
              </Row>
              <Row>
                <Col sm={12}>
                  <div className="fieldset">
                    <div
                      className="legend text-dark"
                      style={{ fontSize: "13px" }}
                    >
                      Supplier Details
                    </div>
                    <Row>
                      <Col sm={2}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md" htmlFor="supplierCode">
                            Supplier Code
                          </label>
                          <input
                            type="text"
                            className="form form-control form-control-sm"
                            id="supplierCode"
                            name="supplierCode"
                            readOnly={codeReadonly}
                            value={selectedSupplier.supplierCode}
                            onChange={(e) => {
                              handleInputChange(e);
                            }}
                          />
                        </div>
                      </Col>
                      <Col sm={4}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md" htmlFor="supplierName">
                            Supplier Name
                          </label>
                          <input
                            type="text"
                            className="form form-control form-control-sm"
                            id="supplierName"
                            name="supplierName"
                            value={selectedSupplier.supplierName}
                            onChange={(e) => {
                              handleInputChange(e);
                            }}
                          />
                        </div>
                      </Col>
                      <Col sm={2}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md" htmlFor="addr1">
                            Address L1
                          </label>
                          <input
                            type="text"
                            className="form form-control form-control-sm"
                            id="addr1"
                            name="addr1"
                            value={selectedSupplier.addr1}
                            onChange={(e) => {
                              handleInputChange(e);
                            }}
                          />
                        </div>
                      </Col>
                      <Col sm={2}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md" htmlFor="addr2">
                            Address L2
                          </label>
                          <input
                            type="text"
                            className="form form-control form-control-sm"
                            id="addr2"
                            name="addr2"
                            value={selectedSupplier.addr2}
                            onChange={(e) => {
                              handleInputChange(e);
                            }}
                          />
                        </div>
                      </Col>
                      <Col sm={2}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md" htmlFor="town">
                            Town
                          </label>
                          <input
                            type="text"
                            className="form form-control form-control-sm"
                            id="town"
                            name="town"
                            value={selectedSupplier.town}
                            onChange={(e) => {
                              handleInputChange(e);
                            }}
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={2}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md" htmlFor="pinNo">
                            Pin No
                          </label>
                          <input
                            type="text"
                            className="form form-control form-control-sm"
                            id="pinNo"
                            name="pinNo"
                            value={selectedSupplier.pinno}
                            onChange={(e) => {
                              handleInputChange(e);
                            }}
                          />
                        </div>
                      </Col>
                      <Col sm={2}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md" htmlFor="vatregno">
                            VAT Reg No
                          </label>
                          <input
                            type="text"
                            className="form form-control form-control-sm"
                            id="vatregno"
                            name="vatregno"
                            value={selectedSupplier.vatregno}
                            onChange={(e) => {
                              handleInputChange(e);
                            }}
                          />
                        </div>
                      </Col>
                      <Col sm={2}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md" htmlFor="glno">
                            GL A/C No
                          </label>
                          <input
                            type="text"
                            className="form form-control form-control-sm"
                            id="glno"
                            name="glno"
                            value={selectedSupplier.glno}
                            onChange={(e) => {
                              handleInputChange(e);
                            }}
                          />
                        </div>
                      </Col>
                      <Col sm={2}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md" htmlFor="status">
                            Status
                          </label>
                          <input
                            type="text"
                            className="form form-control form-control-sm"
                            id="status"
                            name="status"
                            value={selectedSupplier.status}
                            onChange={(e) => {
                              handleInputChange(e);
                            }}
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row></Row>
                  </div>
                </Col>
              </Row>
              <Row className="mt-3">
                <Col md={12}>
                  <Card className="user-profile my-1 mx-2 ">
                    <ul
                      className="nav nav-tabs profile-tabs nav-fill"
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
                          <i className="feather mr-2 px-2  " />
                          Supplier Products
                        </Link>
                      </li>
                      <li className="nav-item">
                        <Link
                          to="#"
                          className={
                            activeProfileTab === "emails"
                              ? profileTabActiveClass
                              : profileTabClass
                          }
                          onClick={() => {
                            setActiveProfileTab("emails");
                          }}
                          id="emails"
                        >
                          <i className="feather mr-2 px-2" />
                          Supplier Emails
                        </Link>
                      </li>
                    </ul>
                  </Card>
                </Col>
              </Row>
              <Row>
                {/* <Col md={3} className="order-md-2"> */}
                <div className="tab-content">
                  <div
                    className={
                      activeProfileTab === "home"
                        ? profilePanActiveClass
                        : profilePanClass
                    }
                    id="home"
                  >
                    <div className="fieldset mx-1 mt-2">
                      <Row>
                        <Col>
                          <DataTable
                            columns={supplierProductsColumns}
                            data={fillSupplierStocks}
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
                              <>
                                <Col></Col>
                                <Col>
                                  <Button
                                    className="btn btn-sm btn-primary mr-5"
                                    style={{ fontSize: "15px" }}
                                    onClick={() => {
                                      showStockModal();
                                    }}
                                  >
                                    + Add New Stock Item
                                  </Button>
                                </Col>

                                <input
                                  type="text"
                                  className="form-control w-25"
                                  placeholder="Search..."
                                  autoFocus
                                  value={searchProduct}
                                  onChange={(e) =>
                                    setSearchProdcut(e.target.value)
                                  }
                                />
                              </>
                            }
                            customStyles={estilos}
                          ></DataTable>
                        </Col>
                      </Row>
                    </div>
                  </div>

                  <div
                    className={
                      activeProfileTab === "emails"
                        ? profilePanActiveClass
                        : profilePanClass
                    }
                    id="emails"
                  >
                    <div className="fieldset mx-1 mt-2">
                      <Row>
                        <Col md={6}>
                          <DataTable
                            columns={supplierEmailsColumns}
                            data={supplierEmails}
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

                        <Col sm={3}>
                          <Row hidden={rowHidden}>
                            <Row>
                              <Col sm={12}>
                                <div className="form-group pb-2 fill">
                                  <label
                                    className="lb-md"
                                    htmlFor="OtherEMail "
                                  >
                                    <small className="text-danger"> </small>
                                  </label>
                                  <input
                                    style={{
                                      backgroundColor: "#293d5e",
                                      color: "white",
                                    }}
                                    type="button"
                                    className="form form-control form-control-sm btn-sm btn-round"
                                    id="searchToShopButton"
                                    name="searchToShopButton"
                                    value="Save Changes"
                                    onClick={() => saveSupplierEmails()}
                                  />
                                </div>
                              </Col>
                            </Row>
                            <Row>
                              <Col sm={12}>
                                <div className="form-group pb-2 fill">
                                  <label
                                    className="lb-md"
                                    htmlFor="OtherEMail "
                                  >
                                    <small className="text-danger"> </small>
                                  </label>
                                  <input
                                    style={{
                                      backgroundColor: "#870c16",
                                      color: "white",
                                    }}
                                    type="button"
                                    className="form form-control form-control-sm btn-sm btn-round"
                                    id="searchToShopButton"
                                    name="searchToShopButton"
                                    value="Cancel"
                                    onClick={() => cancelEmailChanges()}
                                  />
                                </div>
                              </Col>
                            </Row>
                          </Row>
                          <Row>
                            <Row>
                              <Col sm={12}>
                                <div className="form-group pb-2 fill">
                                  <label
                                    className="lb-md"
                                    htmlFor="OtherEMail "
                                  >
                                    <small className="text-danger"> </small>
                                  </label>
                                  <input
                                    style={{
                                      backgroundColor: "#21a366",
                                      color: "white",
                                    }}
                                    type="button"
                                    className="form form-control form-control-sm btn-sm btn-round"
                                    id="searchToShopButton"
                                    name="searchToShopButton"
                                    value="Add New"
                                    onClick={() => addSupplierEMails()}
                                  />
                                </div>
                              </Col>
                            </Row>
                          </Row>
                        </Col>
                      </Row>
                    </div>
                  </div>
                </div>
                {/* </Col> */}
              </Row>
            </Card.Body>
          </Card>
        </>
      ) : (
        <></>
      )}

      {searchSupplierModal === true ? (
        <Modal
          size="lg"
          show={searchSupplierModal}
          onHide={() => {
            setSearchSupplierModal(false);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">Company Suppliers</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row>
              <DataTable
                columns={supplierColumns}
                data={fillSupplierInfo}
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
                    value={searchSupplierInfo}
                    onChange={(e) => setSearchSupplierInfo(e.target.value)}
                  />
                }
                customStyles={estilos}
              ></DataTable>
            </Row>
          </Modal.Body>
          <Modal.Footer></Modal.Footer>
        </Modal>
      ) : (
        ""
      )}

      {productDetailsModal === true ? (
        <Modal
          size="xl"
          show={productDetailsModal}
          onHide={() => {
            setProductDetailsModal(false);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">Product Details</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="stockCode">
                    Stock Code
                  </label>
                  <input
                    type="text"
                    className="form form-control form-control-sm"
                    id="stockCode"
                    name="stockCode"
                    value={selectedProduct?.stockCode}
                    //onChange={(e) => setVatRate(e.target.value)}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="stockName">
                    Stock Name*
                  </label>
                  <input
                    type="text"
                    className="form form-control form-control-sm"
                    id="stockName"
                    name="stockName"
                    readOnly={false}
                    value={selectedProduct?.stockName}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="computerCost">
                    Supplier Cost*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="computerCost"
                    name="computerCost"
                    value={selectedProduct?.computerCost}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="supplierDiscount">
                    Supplier Discount*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="supplierDiscount"
                    name="supplierDiscount"
                    value={selectedProduct?.supplierDiscount}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="actualSupplierPrice">
                    Actual Suppler Price*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="actualSupplierPrice"
                    name="actualSupplierPrice"
                    value={selectedProduct?.actualSupplierPrice}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="vatRate">
                    VAT Rate*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="vatRate"
                    name="vatRate"
                    value={selectedProduct?.vatRate}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="vatStatus">
                    VAT Status
                  </label>
                  <select
                    name="vatStatus"
                    className="form-control form-control-sm"
                    Value={
                      selectedProduct?.vatStatus
                        ? selectedProduct?.vatStatus
                        : ""
                    }
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option
                      value=""
                      selected={selectedProduct?.vatStatus === ""}
                    ></option>
                    <option
                      value=""
                      selected={selectedProduct?.vatStatus === "Y"}
                    >
                      Y
                    </option>
                  </select>
                </div>
              </Col>

              <Col sm={1}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="vatrateInn">
                    VAT In*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="vatrateInn"
                    name="vatrateInn"
                    value={selectedProduct?.vatrateInn}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>
              <Col sm={1}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="vatOut">
                    VAT Out*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="vatOut"
                    name="vatOut"
                    value={selectedProduct?.vatOut}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>

              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="combinedSingle">
                    Combined/Single?
                  </label>
                  <select
                    name="combinedSingle"
                    className="form-control form-control-sm"
                    Value={selectedProduct?.combinedSingle}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                  <option value={selectedProduct?.combinedSingle}>{selectedProduct?.combinedSingle}</option>
                    <option value="S">
                      Single
                    </option>
                    <option value="C">
                      Combined
                    </option>
                  </select>
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="catCode">
                    Weight*
                  </label>
                  <select
                    name="catCode"
                    className="form-control form-control-sm"
                    Value={selectedProduct?.catCode}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option
                      value="H"
                      selected={selectedProduct.catCode === "H"}
                    >
                      Heavy
                    </option>
                    <option
                      value="L"
                      selected={selectedProduct.catCode === "L"}
                    >
                      Light
                    </option>
                  </select>
                </div>
              </Col>
            </Row>
            <Row></Row>
            <Row>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="stockCatCode">
                    Stoke Category Code
                  </label>
                  <select
                    name="stockCatCode"
                    id="stockCatCode"
                    className="form-control form-control-sm"
                    Value={selectedProduct?.stockCatCode}
                  >
                    <option
                      value={10}
                      selected={selectedProduct?.stockCatCode === "10"}
                    >
                      10
                    </option>
                    <option
                      value={20}
                      selected={selectedProduct?.stockCatCode === "20"}
                    >
                      20
                    </option>
                  </select>
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="cashClassCode">
                    Cash Pricing Category*
                  </label>
                  <select
                    name="cashClassCode"
                    id="cashClassCode"
                    className="form-control form-control-sm"
                    Value={selectedProduct?.cashClassCode}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option
                      value={10}
                      selected={selectedProduct.cashClassCode === 10}
                    >
                      MOST ARTICLES
                    </option>
                    <option
                      value={20}
                      selected={selectedProduct.cashClassCode === 20}
                    >
                      SOLAR ARTICLES - COMBINATION SYSTEMS
                    </option>
                    <option
                      value={30}
                      selected={selectedProduct.cashClassCode === 30}
                    >
                      SOLAR ARTICLES - OTHER COMPONENTS
                    </option>
                    <option
                      value={40}
                      selected={selectedProduct.cashClassCode === 40}
                    >
                      SOLAR ARTICLES - PANELS
                    </option>
                  </select>
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="hpClassCode">
                    Norm Hp Pricing Cat*
                  </label>
                  <select
                    name="hpClassCode"
                    className="form-control form-control-sm"
                    Value={selectedProduct?.hpClassCode}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option
                      value={10}
                      selected={selectedProduct?.hpClassCode === 10}
                    >
                      RADIOS, RECORDERS, TVS & SMALL ITEMS
                    </option>
                    <option
                      value={20}
                      selected={selectedProduct?.hpClassCode === 20}
                    >
                      FURNITURE, FRIDGES & BULKY
                    </option>
                    <option
                      value={30}
                      selected={selectedProduct?.hpClassCode === 30}
                    >
                      SOLAR ARTICLES - COMBINATIONS40WATTS
                    </option>
                    <option
                      value={35}
                      selected={selectedProduct?.hpClassCode === 35}
                    >
                      SOLAR ARTICLES - COMBINATIONS 50WATTS+
                    </option>
                    <option
                      value={40}
                      selected={selectedProduct?.hpClassCode === 40}
                    >
                      SOLAR ARTICLES - COMPONENTS
                    </option>
                    <option
                      value={50}
                      selected={selectedProduct?.hpClassCode === 50}
                    >
                      SOLAR ARTICLES - PANELS
                    </option>
                  </select>
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="csClassCode">
                    Checkoff Hp Pricing Cat*
                  </label>
                  <select
                    name="csClassCode"
                    id=""
                    className="form-control form-control-sm"
                    Value={selectedProduct?.csClassCode}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option
                      value={10}
                      selected={selectedProduct?.csClassCode === 10}
                    >
                      RADIO, RECORDERS, TVS21 SHOP LEVEL
                    </option>
                    <option
                      value={20}
                      selected={selectedProduct?.csClassCode === 20}
                    >
                      FURNITURES, FRIDGES & BULKY SHOP LEVEL
                    </option>
                    <option
                      value={25}
                      selected={selectedProduct?.csClassCode === 25}
                    >
                      RADIO, RECORDERS, TVS21 MOBILE SHOP
                    </option>
                    <option
                      value={30}
                      selected={selectedProduct?.csClassCode === 30}
                    >
                      FURNITURES, FRIDGES & BULKY MOBILE SHOP
                    </option>
                    <option
                      value={35}
                      selected={selectedProduct?.csClassCode === 35}
                    >
                      SOLAR ARTICLES - COMBINATIONS 40WATTS
                    </option>
                    <option
                      value={40}
                      selected={selectedProduct?.csClassCode === 40}
                    >
                      SOLAR ARTICLES - COMBINATIONS 50+WATTS
                    </option>
                    <option
                      value={50}
                      selected={selectedProduct?.csClassCode === 50}
                    >
                      SOLAR ARTICLES COMPONENTS
                    </option>
                    <option
                      value={60}
                      selected={selectedProduct?.csClassCode === 60}
                    >
                      SOLAR ARTICLES PANELS
                    </option>
                  </select>
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="msClassCode">
                    Mobile Pricing Cat*
                  </label>
                  <select
                    name="msClassCode"
                    className="form-control form-control-sm"
                    Value={selectedProduct?.msClassCode}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option
                      value={10}
                      selected={selectedProduct?.msClassCode === 10}
                    >
                      RADIO,RECORDERS,TVS & SMALL ARTICLES
                    </option>
                    <option
                      value={20}
                      selected={selectedProduct?.msClassCode === 20}
                    >
                      FURNITURE,FRIDGES & BULKY ARTICLES
                    </option>
                    <option
                      value={30}
                      selected={selectedProduct?.msClassCode === 30}
                    >
                      SOLAR ARTICLES - COMBINATIONS SMALL
                    </option>
                    <option
                      value={40}
                      selected={selectedProduct?.msClassCode === 40}
                    >
                      SOLAR ARTICLES - COMBINATIONS HEAVY
                    </option>
                    <option
                      value={50}
                      selected={selectedProduct?.msClassCode === 50}
                    >
                      SOLAR ARTICLES - COMPONENTS
                    </option>
                    <option
                      value={60}
                      selected={selectedProduct?.msClassCode === 60}
                    >
                      SOLAR ARTICLES -PANELS
                    </option>
                  </select>
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="panel">
                    Panel/Solar Article/Other*
                  </label>
                  <select
                    name="panel"
                    className="form-control form-control-sm"
                    Value={selectedProduct?.panel}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option value="O" selected={selectedProduct?.panel === "O"}>
                      Other
                    </option>
                    <option value="P" selected={selectedProduct?.panel === "P"}>
                      Solar Panel
                    </option>
                    <option value="S" selected={selectedProduct?.panel === "S"}>
                      Solar Article
                    </option>
                  </select>
                </div>
              </Col>
              <Row>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="activeDormant">
                      Active/Dormant*
                    </label>
                    <select
                      name="activeDormant"
                      className="form-control form-control-sm"
                      Value={selectedProduct?.activeDormant}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    >
                      <option
                        value="A"
                        selected={selectedProduct?.activeDormant === "A"}
                      >
                        Active
                      </option>
                      <option
                        value="D"
                        selected={selectedProduct?.activeDormant === "D"}
                      >
                        Dormant
                      </option>
                    </select>
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="inoutStock">
                      In/Out of Stock*
                    </label>
                    <select
                      name="inoutStock"
                      className="form-control form-control-sm"
                      Value={selectedProduct?.inoutStock}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    >
                      <option
                        value="I"
                        selected={selectedProduct?.inoutStock === "I"}
                      >
                        In Stock
                      </option>
                      <option
                        value="O"
                        selected={selectedProduct?.inoutStock === "O"}
                      >
                        Out Of Stock
                      </option>
                    </select>
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="shnsh">
                      Stock Holding?*
                    </label>
                    <select
                      name="shnsh"
                      className="form-control form-control-sm"
                      Value={selectedProduct?.shnsh}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    >
                      <option
                        value="S"
                        selected={selectedProduct?.shnsh === "S"}
                      >
                        Yes
                      </option>
                      <option
                        value="N"
                        selected={selectedProduct?.shnsh === "N"}
                      >
                        No
                      </option>
                    </select>
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="multipleSingle">
                      Single/Multiple Supplier*
                    </label>
                    <select
                      name="multipleSingle"
                      className="form-control form-control-sm"
                      Value={selectedProduct?.multipleSingle}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    >
                      <option
                        value="S"
                        selected={selectedProduct?.multipleSingle === "S"}
                      >
                        Single
                      </option>
                      <option
                        value="M"
                        selected={selectedProduct?.multipleSingle === "M"}
                      >
                        Multiple
                      </option>
                    </select>
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="saleDiscountType">
                      Sale Discount Type*
                    </label>
                    <select
                      name="saleDiscountType"
                      className="form-control form-control-sm"
                      Value={selectedProduct?.saleDiscountType}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    >
                      <option
                        value="N/A"
                        selected={selectedProduct?.saleDiscountType === "N/A"}
                      >
                        Not Applicable
                      </option>
                      <option
                        value="P"
                        selected={selectedProduct?.saleDiscountType === "P"}
                      >
                        Percentage
                      </option>
                      <option
                        value="A"
                        selected={selectedProduct?.saleDiscountType === "A"}
                      >
                        Amount
                      </option>
                    </select>
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="saleDiscountValue">
                      Sale Discount Value*
                    </label>
                    <input
                      type="number"
                      className="form form-control form-control-sm"
                      id="saleDiscountValue"
                      name="saleDiscountValue"
                      value={selectedProduct?.saleDiscountValue}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    />
                  </div>
                </Col>
              </Row>
              <Row>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="subcatCode">
                      Sub-category code*
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="subcatCode"
                      name="subcatCode"
                      value={selectedProduct?.subcatCode}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    />
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="forOfficeUserYn">
                      For Office Use?
                    </label>
                    <select
                      name="forOfficeUserYn"
                      className="form-control form-control-sm"
                      Value={selectedProduct?.forOfficeUserYn}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    >
                      <option
                        selected={selectedProduct.forOfficeUserYn === ""}
                        value=""
                      >
                        --Select--
                      </option>
                      <option
                        selected={selectedProduct.forOfficeUserYn === "Y"}
                        value="Y"
                      >
                        Yes
                      </option>
                    </select>
                  </div>
                </Col>
                <Col sm={5}></Col>
                <Col sm={3}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="generateButton"></label>
                    <input
                      style={{
                        backgroundColor: "#48b559",
                        color: "white",
                        fontSize: "14px",
                      }}
                      type="button"
                      className="form form-control form-control-sm btn-sm btn-round"
                      id="genQuote"
                      name="genQuote"
                      value="Save Changes"
                      onClick={(e) => updateStock(e)}
                    />
                  </div>
                </Col>
              </Row>
            </Row>
          </Modal.Body>
          <Modal.Footer></Modal.Footer>
        </Modal>
      ) : (
        ""
      )}

      {addStockModal === true ? (
        <Modal
          size="xl"
          show={addStockModal}
          onHide={() => {
            setAddStockModal(false);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">Product Details</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="searSupplierButton"></label>
                  <input
                    style={{
                      backgroundColor: "#48b559",
                      color: "white",
                      fontSize: "14px",
                    }}
                    type="button"
                    className="form form-control form-control-sm btn-sm btn-round"
                    id="searSupplierButton"
                    name="searSupplierButton"
                    value="Search Product"
                    onClick={() => showProductsModal()}
                  />
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="stockCode">
                    Product Code
                  </label>
                  <input
                    type="text"
                    className="form form-control form-control-sm"
                    id="pcode"
                    name="pcode"
                    value={pcode}
                    onChange={(e) => setPCode(e.target.value)}
                  />
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="pname">
                    Product Name
                  </label>
                  <input
                    type="text"
                    className="form form-control form-control-sm"
                    id="pname"
                    name="pname"
                    value={pname}
                    //onChange={(e) => setPname(e.target.value)}
                  />
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="stockCode">
                    Stock Code
                  </label>
                  <input
                    type="text"
                    className="form form-control form-control-sm"
                    id="stockCode"
                    name="stockCode"
                    value={newStockCode}
                    onChange={(e) => {
                      setNewStockCode(e.target.value);
                    }}
                  />
                </div>
              </Col>
              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="stockName">
                    Stock Name*
                  </label>
                  <input
                    type="text"
                    className="form form-control form-control-sm"
                    id="stockName"
                    name="stockName"
                    readOnly={false}
                    value={selectedProduct.stockName}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="computerCost">
                    Supplier Cost*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="computerCost"
                    name="computerCost"
                    value={selectedProduct.computerCost}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="supplierDiscount">
                    Supplier Discount*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="supplierDiscount"
                    name="supplierDiscount"
                    value={selectedProduct.supplierDiscount}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="actualSupplierPrice">
                    Actual Supplier Price*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="actualSupplierPrice"
                    name="actualSupplierPrice"
                    value={selectedProduct.actualSupplierPrice}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>
              <Col sm={1}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="vatRate">
                    VAT Rate*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="vatRate"
                    name="vatRate"
                    value={selectedProduct.vatRate}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>

              <Col sm={1}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="vatrateInn">
                    VAT In*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="vatrateInn"
                    name="vatrateInn"
                    value={selectedProduct.vatrateInn}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>
              <Col sm={1}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="vatOut">
                    VAT Out*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="vatOut"
                    name="vatOut"
                    value={selectedProduct.vatOut}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="cashClassCode">
                    Cash Pricing Category*
                  </label>
                  <select
                    name="cashClassCode"
                    id="cashClassCode"
                    className="form-control form-control-sm"
                    Value={selectedProduct.cashClassCode}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option value={10}>MOST ARTICLES</option>
                    <option value={20}>
                      SOLAR ARTICLES - COMBINATION SYSTEMS
                    </option>
                    <option value={30}>
                      SOLAR ARTICLES - OTHER COMPONENTS
                    </option>
                    <option value={40}>SOLAR ARTICLES - PANELS</option>
                  </select>
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="hpClassCode">
                    Norm Hp Pricing Cat*
                  </label>
                  <select
                    name="hpClassCode"
                    className="form-control form-control-sm"
                    Value={selectedProduct.hpClassCode}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option value={10}>
                      RADIOS, RECORDERS, TVS & SMALL ITEMS
                    </option>
                    <option value={20}>FURNITURE, FRIDGES & BULKY</option>
                    <option value={30}>
                      SOLAR ARTICLES - COMBINATIONS40WATTS
                    </option>
                    <option value={35}>
                      SOLAR ARTICLES - COMBINATIONS 50WATTS+
                    </option>
                    <option value={40}>SOLAR ARTICLES - COMPONENTS</option>
                    <option value={50}>SOLAR ARTICLES - PANELS</option>
                  </select>
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="csClassCode">
                    Checkoff Pricing Cat*
                  </label>
                  <select
                    name="csClassCode"
                    id=""
                    className="form-control form-control-sm"
                    Value={selectedProduct.csClassCode}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option value={10}>
                      RADIO, RECORDERS, TVS21 SHOP LEVEL
                    </option>
                    <option value={20}>
                      FURNITURES, FRIDGES & BULKY SHOP LEVEL
                    </option>
                    <option value={25}>
                      RADIO, RECORDERS, TVS21 MOBILE SHOP
                    </option>
                    <option value={30}>
                      FURNITURES, FRIDGES & BULKY MOBILE SHOP
                    </option>
                    <option value={35}>
                      SOLAR ARTICLES - COMBINATIONS 40WATTS
                    </option>
                    <option value={40}>
                      SOLAR ARTICLES - COMBINATIONS 50+WATTS
                    </option>
                    <option value={50}>SOLAR ARTICLES COMPONENTS</option>
                    <option value={60}>SOLAR ARTICLES PANELS</option>
                  </select>
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="msClassCode">
                    Mobile Pricing Cat*
                  </label>
                  <select
                    name="msClassCode"
                    className="form-control form-control-sm"
                    Value={selectedProduct.msClassCode}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option value={10}>
                      RADIO,RECORDERS,TVS & SMALL ARTICLES
                    </option>
                    <option value={20}>
                      FURNITURE,FRIDGES & BULKY ARTICLES
                    </option>
                    <option value={30}>
                      SOLAR ARTICLES - COMBINATIONS SMALL
                    </option>
                    <option value={40}>
                      SOLAR ARTICLES - COMBINATIONS HEAVY
                    </option>
                    <option value={50}>SOLAR ARTICLES - COMPONENTS</option>
                    <option value={60}>SOLAR ARTICLES -PANELS</option>
                  </select>
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="panel">
                    Panel/Solar Article/Other*
                  </label>
                  <select
                    name="panel"
                    className="form-control form-control-sm"
                    Value={selectedProduct.panel}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option value="O">Other</option>
                    <option value="P">Solar Panel</option>
                    <option value="S">Solar Article</option>
                  </select>
                </div>
              </Col>
              <Row>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="combinedSingle">
                      Combined/Single?
                    </label>
                    <select
                      name="combinedSingle"
                      className="form-control form-control-sm"
                      Value={selectedProduct.combinedSingle}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    >
                      <option value={selectedProduct?.combinedSingle}>{selectedProduct?.combinedSingle}</option>
                      <option value="S">Single</option>
                      <option value="C">Combined</option>
                    </select>
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="catCode">
                      Weight*
                    </label>
                    <select
                      name="catCode"
                      className="form-control form-control-sm"
                      Value={selectedProduct.catCode}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    >
                      <option value="H">Heavy</option>
                      <option value="L">Light</option>
                    </select>
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="activeDormant">
                      Active/Dormant*
                    </label>
                    <select
                      name="activeDormant"
                      className="form-control form-control-sm"
                      Value={selectedProduct.activeDormant}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    >
                      <option value="A">Active</option>
                      <option value="D">Dormant</option>
                    </select>
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="inoutStock">
                      In/Out of Stock*
                    </label>
                    <select
                      name="inoutStock"
                      className="form-control form-control-sm"
                      Value={selectedProduct.inoutStock}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    >
                      <option value="I">In Stock</option>
                      <option value="O">Out Of Stock</option>
                    </select>
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="shnsh">
                      Stock Holding?*
                    </label>
                    <select
                      name="shnsh"
                      className="form-control form-control-sm"
                      Value={selectedProduct.shnsh}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    >
                      <option value="N">No</option>
                      <option value="S">Yes</option>
                    </select>
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="multipleSingle">
                      Single/Multiple Supplier*
                    </label>
                    <select
                      name="multipleSingle"
                      className="form-control form-control-sm"
                      Value={selectedProduct?.multipleSingle}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    >
                      <option value="S">Single</option>
                      <option value="M">Multiple</option>
                    </select>
                  </div>
                </Col>
              </Row>
              <Row>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="saleDiscountType">
                      Sale Discount Type*
                    </label>
                    <select
                      name="saleDiscountType"
                      className="form-control form-control-sm"
                      Value={selectedProduct.saleDiscountType}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    >
                      <option value="N/A">Not Applicable</option>
                      <option value="P">Percentage</option>
                      <option value="A">Amount</option>
                    </select>
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="saleDiscountValue">
                      Sale Discount Value*
                    </label>
                    <input
                      type="number"
                      className="form form-control form-control-sm"
                      id="saleDiscountValue"
                      name="saleDiscountValue"
                      value={selectedProduct.saleDiscountValue}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    />
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="subcatCode">
                      Sub-category code*
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="subcatCode"
                      name="subcatCode"
                      value={selectedProduct.subcatCode}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    />
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="forOfficeUserYn">
                      For Office Use?
                    </label>
                    <select
                      name="forOfficeUserYn"
                      className="form-control form-control-sm"
                      Value={selectedProduct.forOfficeUserYn}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    >
                      <option
                        selected={selectedProduct.forOfficeUserYn === ""}
                        value=""
                      >
                        --Select--
                      </option>
                      <option
                        selected={selectedProduct.forOfficeUserYn === "Y"}
                        value="Y"
                      >
                        Yes
                      </option>
                    </select>
                  </div>
                </Col>
                <Col sm={2}></Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="generateButton"></label>
                    <input
                      style={{
                        backgroundColor: "#48b559",
                        color: "white",
                        fontSize: "14px",
                      }}
                      type="button"
                      className="form form-control form-control-sm btn-sm btn-round"
                      id="genQuote"
                      name="genQuote"
                      value="Add Stock Item"
                      onClick={(e) => addStockItem(e)}
                    />
                  </div>
                </Col>
              </Row>
            </Row>
          </Modal.Body>
          <Modal.Footer></Modal.Footer>
        </Modal>
      ) : (
        ""
      )}

      {updateQuoteModal === true ? (
        <Modal
          size="lg"
          show={updateQuoteModal}
          onHide={() => {
            setUpdateQuoteModal(false);
            // setCustomer(initialState);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">Update Price List</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div>
              <div className=" card p-3">
                <Card className="user-profile-list">
                  <Card.Body className="p-2">
                    <Row>
                      <Col sm={12}>
                        <div className="form-group fill pb-2">
                          <Row>
                            <Col sm={12}>
                              <label className="lb-md" htmlFor="quoteDate">
                                Effective From Date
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
                                selected={firstDate}
                                onChange={(date, e) => {
                                  setFirstDate(date);
                                }}
                              />
                            </Col>
                          </Row>
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={9}></Col>
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label
                            className="lb-md"
                            htmlFor="generateButton"
                          ></label>
                          <input
                            style={{
                              backgroundColor: "#454bad",
                              color: "white",
                              fontSize: "20px",
                            }}
                            type="button"
                            className="form form-control form-control-sm btn-sm btn-round"
                            id="genQuote"
                            name="genQuote"
                            value="UPDATE PRICE"
                            onClick={() => updateStockQuote()}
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

      {selectProductModal === true ? (
        <Modal
          size="lg"
          show={selectProductModal}
          onHide={() => {
            setSelectProductModal(false);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6"></Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row>
              <Col md={10} className="mt-md-4">
                <DataTable
                  columns={productsColumns}
                  data={fillProductInfo}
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
                      value={searchProductInfo}
                      onChange={(e) => setSearchProductInfo(e.target.value)}
                    />
                  }
                  //customStyles={estilos}
                ></DataTable>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer></Modal.Footer>
        </Modal>
      ) : (
        ""
      )}

      {supplierPriceListModal === true ? (
        <Modal
          size="xl"
          show={supplierPriceListModal}
          onHide={() => {
            setSupplierPriceListModal(false);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6"></Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row>
              <Col md={10} className="mt-md-4">
                <DataTable
                  columns={supPriceDetailsColumns}
                  data={pastSupplierPrices}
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
            </Row>
          </Modal.Body>
          <Modal.Footer></Modal.Footer>
        </Modal>
      ) : (
        ""
      )}

      {jointStockCodesModal === true ? (
        <Modal
          size="xl"
          show={jointStockCodesModal}
          onHide={() => {
            setJointStockCodesModal(false);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">Stocks</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row>
              <Col md={8} className="mt-md-4">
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
                  customStyles={estilos}
                ></DataTable>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="generateButton"></label>
                  <input
                    style={{
                      backgroundColor: "#48b559",
                      color: "white",
                      fontSize: "20px",
                    }}
                    type="button"
                    className="form form-control form-control-sm btn-sm btn-round"
                    id="genQuote"
                    name="genQuote"
                    value="Add Stock Item"
                    onClick={() => showStockCodeModal()}
                  />
                </div>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer></Modal.Footer>
        </Modal>
      ) : (
        ""
      )}

      {stockCodeModal === true ? (
        <Modal
          size="lg"
          show={stockCodeModal}
          onHide={() => {
            setStockCodeModal(false);
            // setCustomer(initialState);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">Stock Codes</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div>
              <div className=" card p-3">
                <Card className="user-profile-list">
                  <Card.Body className="p-2">
                    <Row>
                      <Col sm={12}>
                        <DataTable
                          columns={StockCodeColumns}
                          data={fillStockInfo}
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
                              value={searchStockInfo}
                              onChange={(e) =>
                                setSearchStockInfo(e.target.value)
                              }
                            />
                          }
                        ></DataTable>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={12}>
                        <p
                          hidden={hideError}
                          style={{ color: "red", fontSize: "10px" }}
                        >
                          {errorMessage}
                        </p>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={12}>
                        <p
                          hidden={hideSuccess}
                          style={{ color: "green", fontSize: "10px" }}
                        >
                          {successMessage}
                        </p>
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

      {deleteCodeModal === true ? (
        <Modal
          size="md"
          show={deleteCodeModal}
          onHide={() => {
            setDeleteCodeModal(false);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">Delete Code from Joint Stock Code</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row>
              <Col sm={12}>
                <div className="form-group fill pb-2">
                  <p>
                    Are you Sure you want to delete the Stock Code from this
                    Joint Stock Code?
                  </p>
                </div>
              </Col>
            </Row>
            <Row>
              <Col sm={12}>
                <p
                  hidden={hideError}
                  style={{ color: "red", fontSize: "10px" }}
                >
                  {errorMessage}
                </p>
              </Col>
            </Row>
            <Row>
              <Col sm={12}>
                <p
                  hidden={hideSuccess}
                  style={{ color: "green", fontSize: "10px" }}
                >
                  {successMessage}
                </p>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button
              className="btn-danger"
              onClick={() => {
                deleteJointStockCode();
              }}
            >
              Yes, Proceed
            </Button>
          </Modal.Footer>
        </Modal>
      ) : (
        ""
      )}
    </React.Fragment>
  );
};

export default SupplierSettings;
