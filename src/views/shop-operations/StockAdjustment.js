import React, { useState, useEffect } from "react";
import { Row, Col, Card, Button, Modal, Form } from "react-bootstrap";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import moment from "moment";
import userService from "../../services/user-service";
import shopService from "../../services/shop-service";
import useAuth from "../../hooks/useAuth";
import { ArrowBarDown, ArrowBarRight } from "react-bootstrap-icons";
import "../../views/custom.scss";
import { estilos } from "../../components/Widgets/estilos";
import DataTable from "react-data-table-component";

const StockAdjustment = () => {
  const categories = [
    {
      catCode: "04",
      catDescription: "SHOP SOILED ITEMS",
      isSaleRelated: "Y",
    },
    {
      catCode: "06",
      catDescription: "CANCELLED HP's",
      isSaleRelated: "Y",
    },
    {
      catCode: "07",
      catDescription: "CANCELLED CASH SALES",
      isSaleRelated: "Y",
    },
    {
      catCode: "08",
      catDescription: "FREE ISSUES",
      isSaleRelated: "N",
    },
    {
      catCode: "10",
      catDescription: "PILFERED AND/OR LOST STOCK",
      isSaleRelated: "N",
    },
    {
      catCode: "11",
      catDescription: "STOCK ADJ IN(MIS POSTING/CODING)",
      isSaleRelated: "N",
    },
    {
      catCode: "12",
      catDescription: "STOCK ADJ OUT (MIS POSTING/CODING)",
      isSaleRelated: "N",
    },
    {
      catCode: "13",
      catDescription: "MISCELLANEOUS ADJUSTMENTS (IN)",
      isSaleRelated: "N",
    },

    {
      catCode: "14",
      catDescription: "MISCELLANEOUS ADJUSTMENTS (OUT)",
      isSaleRelated: "N",
    },

    {
      catCode: "15",
      catDescription: "ADJ OUT (NIL COLLECTION PRIZES)",
      isSaleRelated: "N",
    },
  ];

  const { user } = useAuth();
  const cmpId = JSON.parse(localStorage.getItem("cmpId"));

  const initialAdjustmentHeadersState = {
    sahId: 0,
    tranCode: "",
    tranDescription: "",
    sshId: "",
    stockCode: "",
    itemSerialNumber: "",
    itemSystemSerialNumber: "",
    cmpId: cmpId,
    branchCode: "",
    custCode: "",
    inOut: "",
    description: "",
    createdBy: user?.username,
    createdDate: new Date(),
    modifiedBy: user?.username,
    modifiedDate: new Date(),
    status: "PENDING",
    statusBy: user?.username,
    statusDate: new Date(),
    statusComments: "",
    adjustmentStockCode: "",
    adjustmentSerialNumber: "",
  };

  const [activeProfileTab, setActiveProfileTab] = useState("home");
  const profileTabClass = "nav-link text-reset";
  const profileTabActiveClass = "nav-link text-reset active";
  const profilePanClass = "tab-pane fade";
  const profilePanActiveClass = "tab-pane fade show active";
  const [currUser, setCurrUser] = useState([]);
  const [selectedStockAdjHeader, setSelectedStockAdjHeader] = useState(
    initialAdjustmentHeadersState
  );
  const [pendingStockAdjustmentHeaders, setPendingStockAdjustmentHeaders] =
    useState([]);
  const [
    filteredPendingStockAdjustmentHeaders,
    setFilteredPendingStockAdjustmentHeaders,
  ] = useState([]);
  const [searchStockAdjustmentHeaders, setSearchStockAdjustmentHeaders] =
    useState("");
  const [categoryModal, setCategoryModal] = useState(false);
  const [branchName, setBranchName] = useState("");
  const [isSale, setIsSale] = useState(false);
  const [branchModal, setBranchModal] = useState(false);
  const [userBranches, setUserBranches] = useState([]);
  const [filteredUserBranches, setFilteredUserBranches] = useState([]);
  const [searchBranch, setSearchBranch] = useState("");
  const [custName, setCustName] = useState("");
  const [customerModal, setCustomerModal] = useState(false);
  const [customerData, setCustomerData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalRows, setTotalRows] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [custSaleItems, setCustSaleItems] = useState([]);
  const [custSaleItemsModal, setCustSaleItemsModal] = useState(false);
  const [stkName, setStkName] = useState("");
  const [availableStocks, setAvailableStocks] = useState([]);
  const [filteredAvailableStocks, setFilteredAvailableStocks] = useState([]);
  const [searchAvailableStocks, setSearchAvailableStocks] = useState("");
  const [availableStocksModal, setAvailableStocksModal] = useState(false);
  const [adjustMentHeadersModal, setAdjustmentHeadersModal] = useState(false);
  const [selectedAdjustmentDetails, setSelectedAdjustmentDetails] = useState(
    []
  );
  const [approvedStockAdjustmentHeaders, setApprovedStockAdjustmentHeaders] =
    useState([]);
  const [
    filteredApprovedStockAdjustmentHeaders,
    setFilteredApprovedStockAdjustmentHeaders,
  ] = useState([]);
  const [searchApprovedAdjustmentHeaders, setSearchApprovedAdjustmentHeaders] =
    useState("");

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

  //This is for displaying the error messages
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

  useEffect(() => {
    const result = pendingStockAdjustmentHeaders.filter((item) => {
      if (!searchStockAdjustmentHeaders.includes("\\")) {
        return (
          (item &&
            item?.sahId
              .toString()
              .match(searchStockAdjustmentHeaders.toLowerCase())) ||
          (item &&
            item?.tranCode
              .toString()
              .match(searchStockAdjustmentHeaders.toLowerCase())) ||
          (item &&
            item?.sshId
              .toString()
              .match(searchStockAdjustmentHeaders.toLowerCase())) ||
          (item &&
            item?.stockCode
              .toString()
              .match(searchStockAdjustmentHeaders.toLowerCase())) ||
          (item &&
            item?.itemSerialNumber
              .toLowerCase()
              .match(searchStockAdjustmentHeaders.toLowerCase())) ||
          (item &&
            item?.itemSystemSerialNumber
              .toString()
              .match(searchStockAdjustmentHeaders.toLowerCase())) ||
          (item &&
            item?.custCode
              .toLowerCase()
              .match(searchStockAdjustmentHeaders.toLowerCase())) ||
          (item &&
            item?.branchCode
              .toString()
              .match(searchStockAdjustmentHeaders.toLowerCase())) ||
          (item &&
            item?.branchName
              .toLowerCase()
              .match(searchStockAdjustmentHeaders.toLowerCase())) ||
          (item &&
            item?.tranDescription
              .toLowerCase()
              .match(searchStockAdjustmentHeaders.toLowerCase()))
        );
      } else return "";
    });
    setFilteredPendingStockAdjustmentHeaders(result);
  }, [searchStockAdjustmentHeaders, pendingStockAdjustmentHeaders]);

  useEffect(() => {
    const result = approvedStockAdjustmentHeaders.filter((item) => {
      if (!searchApprovedAdjustmentHeaders.includes("\\")) {
        return (
          (item &&
            item?.sahId
              .toString()
              .match(searchApprovedAdjustmentHeaders.toLowerCase())) ||
          (item &&
            item?.tranCode
              .toString()
              .match(searchApprovedAdjustmentHeaders.toLowerCase())) ||
          (item &&
            item?.sshId
              .toString()
              .match(searchApprovedAdjustmentHeaders.toLowerCase())) ||
          (item &&
            item?.stockCode
              .toString()
              .match(searchApprovedAdjustmentHeaders.toLowerCase())) ||
          (item &&
            item?.itemSerialNumber
              .toLowerCase()
              .match(searchApprovedAdjustmentHeaders.toLowerCase())) ||
          (item &&
            item?.itemSystemSerialNumber
              .toString()
              .match(searchApprovedAdjustmentHeaders.toLowerCase())) ||
          (item &&
            item?.custCode
              .toLowerCase()
              .match(searchApprovedAdjustmentHeaders.toLowerCase())) ||
          (item &&
            item?.branchCode
              .toString()
              .match(searchApprovedAdjustmentHeaders.toLowerCase())) ||
          (item &&
            item?.branchName
              .toLowerCase()
              .match(searchApprovedAdjustmentHeaders.toLowerCase())) ||
          (item &&
            item?.tranDescription
              .toLowerCase()
              .match(searchApprovedAdjustmentHeaders.toLowerCase()))
        );
      } else return "";
    });
    setFilteredApprovedStockAdjustmentHeaders(result);
  }, [searchApprovedAdjustmentHeaders, approvedStockAdjustmentHeaders]);

  useEffect(() => {
    const result = availableStocks.filter((item) => {
      if (!searchAvailableStocks.includes("\\")) {
        return (
          (item &&
            item?.stockcode
              .toString()
              .match(searchAvailableStocks.toLowerCase())) ||
          (item &&
            item?.stockname
              .toString()
              .match(searchAvailableStocks.toLowerCase())) ||
          (item &&
            item?.itemserialnumber
              .toLowerCase()
              .match(searchAvailableStocks.toLowerCase())) ||
          (item &&
            item?.itemsystemserialno
              .toString()
              .match(searchAvailableStocks.toLowerCase()))
        );
      } else return "";
    });
    setFilteredAvailableStocks(result);
  }, [searchAvailableStocks, availableStocks]);

  const getPendingAdjustments = (id, status, name) => {
    var data = {
      cmpId: cmpId,
      status: "PENDING",
      username: user?.username,
    };
   
    userService
      .getStockAdjustmentsByStatus(data)
      .then((res) => {
        setPendingStockAdjustmentHeaders(res.data);
        setFilteredPendingStockAdjustmentHeaders(res.data);
      })
      .catch((e) => {
        //   failureHandler({ title: 'Error!!', text: e });
      });
  };

  const getApprovedAdjustments = () => {
    var data = {
      cmpId: cmpId,
      status: "APPROVED",
      username: user?.username,
    };
    userService
      .getStockAdjustmentsByStatus(data)
      .then((res) => {
        setApprovedStockAdjustmentHeaders(res.data);
        setFilteredApprovedStockAdjustmentHeaders(res.data);
      })
      .catch((e) => {
        //   failureHandler({ title: 'Error!!', text: e });
      });
  };

  const showCategoryModal = () => {
    setCategoryModal(true);
  };

  const showBranchModal = () => {
    setBranchModal(true);
  };

  const getUserShops = () => {
    //let isAdmin = approve === false ? 'N' : 'Y';

    shopService
      .getReqShops(user?.id, cmpId)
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
    getUserShops();
    getPendingAdjustments();
    getApprovedAdjustments();
  }, []);

  useEffect(() => {
    const result = userBranches.filter((item) => {
      if (!searchBranch.includes("\\")) {
        return (
          (item.branch_CODE &&
            item.branch_CODE.toLowerCase().match(searchBranch.toLowerCase())) ||
          (item.branch_NAME &&
            item.branch_NAME.toLowerCase().match(searchBranch.toLowerCase()))
        );
      } else return "";
    });
    setFilteredUserBranches(result);
  }, [searchBranch, userBranches]);

  const selectCategory = (row) => {
    setIsSale(false);
    setBranchName("");
    setCustName("");
    setStkName("");
    if (row.isSaleRelated === "Y") {
      setIsSale(true);
    }
    if (selectedStockAdjHeader?.tranCode !== row.catCode) {
      setSelectedStockAdjHeader({
        ...selectedStockAdjHeader,
        tranCode: row.catCode,
        tranDescription: row.catDescription,
        sshId: "",
        stockCode: "",
        itemSerialNumber: "",
        itemSystemSerialNumber: "",
        cmpId: cmpId,
        branchCode: "",
        custCode: "",
        description: "",
        inOut:
          row.catCode === "04" ||
          row.catCode === "08" ||
          row.catCode === "10" ||
          row.catCode === "15"
            ? "O"
            : row.catCode === "06" || row.catCode === "07"
            ? "I"
            : "B",
        adjustmentStockCode: "",
        adjustmentSerialNumber: "",
      });
    }
    setCategoryModal(false);
  };

  const selectBranch = (row) => {
    if (selectedStockAdjHeader?.tranCode === "") {
      failureHandler({
        title: "Cateory Needed",
        text: "You must first select the category",
      });
    } else {
      if (selectedStockAdjHeader?.branchCode !== row.branch_CODE) {
        setBranchName(row.branch_NAME);
        setCustName("");
        setStkName("");
        setSelectedStockAdjHeader({
          ...selectedStockAdjHeader,
          sshId: "",
          stockCode: "",
          itemSerialNumber: "",
          itemSystemSerialNumber: "",
          branchCode: row.branch_CODE,
          custCode: "",
          description: "",
        });
      }
    }
    setBranchModal(false);
  };

  const selectCustomer = (row) => {
    if (selectedStockAdjHeader?.branchCode === "") {
      failureHandler({
        title: "Branch Needed",
        text: "You must first select the branch",
      });
    } else {
      if (selectedStockAdjHeader?.custCode !== row.cust_CODE) {
        setCustName(
          (row.first_NAME ? row.first_NAME : "") +
            " " +
            (row.middle_NAME ? row.middle_NAME : "") +
            " " +
            (row.last_NAME ? row.last_NAME : "")
        );
        setStkName("");
        setSelectedStockAdjHeader({
          ...selectedStockAdjHeader,
          sshId: "",
          stockCode: "",
          itemSerialNumber: "",
          itemSystemSerialNumber: "",
          custCode: row.cust_CODE,
          description: "",
        });
      }
    }
    setCustomerModal(false);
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
  const getCustomerItems = () => {
    if (selectedStockAdjHeader?.custCode === "") {
      failureHandler({
        title: "No Customer",
        text: "You must first select customer",
      });
    } else {
      let saleType =
        selectedStockAdjHeader?.tranCode === "07" ? "CASH_SALE" : "HP_SALE";
      var data = {
        custCode: selectedStockAdjHeader?.custCode,
        cmpId: cmpId,
        branchCode: selectedStockAdjHeader?.branchCode,
        saleType: saleType,
      };

      userService
        .getCustomerSaleItems(data)
        .then((re) => {
          setCustSaleItems(re.data);
          setCustSaleItemsModal(true);
        })
        .catch((e) => {
          failureHandler({ title: "Error", text: e });
        });
    }
  };

  const getAvailableStocks = () => {
    if (selectedStockAdjHeader?.branchCode === "") {
      failureHandler({
        title: "No Branch",
        text: "You must first select a branch",
      });
    } else {
      var data = {
        cmpId: cmpId,
        branchCode: selectedStockAdjHeader?.branchCode,
      };

      userService
        .saleItems(data)
        .then((re) => {
          setAvailableStocks(re.data);
          setFilteredAvailableStocks(re.data);
          setAvailableStocksModal(true);
        })
        .catch((e) => {
          failureHandler({ title: "Error", text: e });
        });
    }
  };

  const selectSaleItem = (row) => {
    if (
      row.stockCode !== selectedStockAdjHeader?.stockCode &&
      row.itemSerialNumber !== selectedStockAdjHeader?.itemSerialNumber &&
      row.itemSystemSerialNumber !==
        selectedStockAdjHeader?.itemSystemSerialNumber
    ) {
      setStkName(row.stockName);
      setSelectedStockAdjHeader({
        ...selectedStockAdjHeader,
        sshId: row.sshId,
        stockCode: row.stockCode,
        itemSerialNumber: row.itemSerialNumber,
        itemSystemSerialNumber: row.itemSystemSerialNumber,
        description: "",
      });
    }
    setCustSaleItemsModal(false);
  };

  const selectAvailableStock = (row) => {
    if (
      row.stockCode !== selectedStockAdjHeader?.stockCode &&
      row.itemSerialNumber !== selectedStockAdjHeader?.itemSerialNumber &&
      row.itemSystemSerialNumber !==
        selectedStockAdjHeader?.itemSystemSerialNumber
    ) {
      setStkName(row.stockname);
      setSelectedStockAdjHeader({
        ...selectedStockAdjHeader,
        sshId: "",
        stockCode: row.stockcode,
        itemSerialNumber: row.itemserialnumber,
        itemSystemSerialNumber: row.itemsystemserialno,
        cmpId: row.cmpid,
        description: "",
      });
    }
    setAvailableStocksModal(false);
  };
  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setSelectedStockAdjHeader({
      ...selectedStockAdjHeader,
      [name]: value,
      status:
        selectedStockAdjHeader?.createdBy === user?.username ? "CANCELLED" : "",
      statusDate: new Date(),
      statusBy: user?.username,
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSelectedStockAdjHeader({ ...selectedStockAdjHeader, [name]: value });
  };

  const resetFields = () => {
    setSelectedStockAdjHeader(initialAdjustmentHeadersState);
    setSelectedAdjustmentDetails([]);
    setBranchName("");
    setSearchBranch("");
    setCustName("");
    setStkName("");
    setSearchAvailableStocks("");
    setIsSale(false);
  };
  const handleSubmit = (event) => {
    event.preventDefault();

    Swal.fire({
      title: "Confirm",
      text: "Are you sure you want to submit the stock adjustment details?",
      type: "warning",
      showCancelButton: true,
      confirmButtonColor: "#917917",
      confirmButtonText: "Ok",
      cancelButtonText: "Cancel",
      closeOnConfirm: false,
      closeOnCancel: false,
    }).then((result) => {
      if (result.isConfirmed) {
        userService
          .postStockAdjustmentHeaders(selectedStockAdjHeader)
          .then((res) => {
            if (isSale) {
              var d = {
                sahId: res.data.sahId,
                tranCode: selectedStockAdjHeader?.tranCode,
                stockCode: selectedStockAdjHeader?.stockCode,
                cmpId: cmpId,
                sshId: selectedStockAdjHeader?.sshId,
                custCode: selectedStockAdjHeader?.custCode,
                description: selectedStockAdjHeader?.description,
                branchCode: selectedStockAdjHeader?.branchCode,
                user: user?.username,
              };
              userService
                .insertAdjustmentDetails(d)
                .then((respose) => {
                  successHandler({
                    title: "Success",
                    text: "Details have been submitted successfully",
                  });
                })
                .catch((e) => {
                  failureHandler({ title: "Error", text: e });
                });
            } else {
              successHandler({
                title: "Success",
                text: "Details have been submitted successfully",
              });
            }
            getPendingAdjustments();
            resetFields();
          })
          .catch((e) => {
            failureHandler({ title: "Error", text: e });
          });
      }
    });
  };

  const handleEdit = (event) => {
    event.preventDefault();
    Swal.fire({
      title: "Confirm",
      text: "Are you sure you want to save the changes?",
      type: "warning",
      showCancelButton: true,
      confirmButtonColor: "#917917",
      confirmButtonText: "Ok",
      cancelButtonText: "Cancel",
      closeOnConfirm: false,
      closeOnCancel: false,
    }).then((result) => {
      if (result.isConfirmed) {
        userService
          .putStockAdjustmentHeaders(
            selectedStockAdjHeader?.sahId,
            selectedStockAdjHeader
          )
          .then((res) => {
            setAdjustmentHeadersModal(false);
            getPendingAdjustments();
            resetFields();
          })
          .catch((e) => {
            failureHandler({ title: "Error", text: e });
          });
      }
    });
  };

  const selectPendingAdjustment = (row) => {
    setSelectedStockAdjHeader(row);
    if (row.sshId !== "" && row.sshId !== null && row.sshId !== undefined) {
      userService
        .getStockAdjustmentDetails(row.sahId)
        .then((res) => {
          setSelectedAdjustmentDetails(res.data);
        })
        .catch((e) => {
          failureHandler({ title: "Error", text: e });
        });
    }

    setAdjustmentHeadersModal(true);
  };

  const cancelAdjustment = (event) => {
    event.preventDefault();
    console.log(selectedAdjustmentDetails?.description);
    if (
      selectedStockAdjHeader?.statusComments === "" ||
      selectedStockAdjHeader?.statusComments === null
    ) {
      failureHandler({
        title: "Error",
        text: "You must provide cancellation comments",
      });
      return;
    }
    if (
      selectedStockAdjHeader?.description === "" ||
      selectedStockAdjHeader?.description === null
    ) {
      failureHandler({ title: "Error", text: "You must provide description" });
      return;
    }
    Swal.fire({
      title: "Confirm",
      text: "Are you sure you want to Cancel this stock adjustment?",
      type: "warning",
      showCancelButton: true,
      confirmButtonColor: "#917917",
      confirmButtonText: "Ok",
      cancelButtonText: "Cancel",
      closeOnConfirm: false,
      closeOnCancel: false,
    }).then((result) => {
      if (result.isConfirmed) {
        userService
          .putStockAdjustmentHeaders(
            selectedStockAdjHeader?.sahId,
            selectedStockAdjHeader
          )
          .then((res) => {
            setAdjustmentHeadersModal(false);
            getPendingAdjustments();
            resetFields();
          })
          .catch((e) => {
            failureHandler({ title: "Error", text: e });
          });
      }
    });
  };

  const approveAdjustment = (event) => {
    event.preventDefault();
    if (
      selectedStockAdjHeader?.statusComments === "" ||
      selectedStockAdjHeader?.statusComments === null
    ) {
      failureHandler({
        title: "Error",
        text: "You must provide approval comments",
      });
      return;
    }
    if (
      selectedStockAdjHeader?.description === "" ||
      selectedStockAdjHeader?.description === null
    ) {
      failureHandler({ title: "Error", text: "You must provide description" });
      return;
    }
    Swal.fire({
      title: "Confirm",
      text: "Are you sure you want to approve this stock adjustment?",
      type: "warning",
      showCancelButton: true,
      confirmButtonColor: "#917917",
      confirmButtonText: "Ok",
      cancelButtonText: "Cancel",
      closeOnConfirm: false,
      closeOnCancel: false,
    }).then((result) => {
      if (result.isConfirmed) {
        var d2 = {
          cmpId: cmpId,
          sahId: selectedStockAdjHeader?.sahId,
          docDate: moment(selectedStockAdjHeader?.createdDate).format(
            "DD-MMM-YYYY"
          ),
          custName: selectedStockAdjHeader?.custName,
          docType: selectedStockAdjHeader?.tranDescription,
          sshId:
            selectedStockAdjHeader?.sshId === null
              ? 0
              : selectedStockAdjHeader?.sshId,
          user: user?.username,
          statusComments: selectedStockAdjHeader?.statusComments,
        };
        userService
          .approveAdjustments(d2)
          .then((res) => {
            let validity = res.data.trim();
            if (validity === "VALID") {
              setAdjustmentHeadersModal(false);
              getPendingAdjustments();
              resetFields();
              getApprovedAdjustments();
              successHandler({
                title: "Approved",
                text: "Stock Adjustment approved successfully",
              });
            } else {
              failureHandler({
                title: "Error",
                text: "Failed to approve stock adjustment due to : " + validity,
              });
            }
          })
          .catch((e) => {
            failureHandler({ title: "Error", text: e });
          });
      }
    });
  };

  const adjustmentCategoriesColumns = [
    {
      name: "Account Code",
      selector: (row) => row.catCode,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Description",
      selector: (row) => row.catDescription,
      sortable: true,
      width: "12rem",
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
            onClick={() => selectCategory(row)}
          >
            Select Category
          </Button>
        </div>
      ),
    },
  ];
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

  const saleItemsColumns = [
    {
      name: "Sale Id",
      selector: (row) => row.sshId,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Stock Code",
      selector: (row) => row.stockCode,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Stock Name",
      selector: (row) => row.stockName,
      sortable: true,
      width: "9rem",
    },
    {
      name: "Item Serial#",
      selector: (row) => row.itemSerialNumber,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Item System Serial#",
      selector: (row) => row.itemSystemSerialNumber,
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
              selectSaleItem(row);
            }}
          >
            Select Sale Item
          </Button>
        </div>
      ),
      sortable: true,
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

  const pendingAdjustmentColumns = [
    {
      name: "Tran Code",
      selector: (row) => row.tranCode,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Tran Description",
      selector: (row) => row.tranDescription,
      sortable: true,
      width: "9rem",
    },
    {
      name: "Stock Code",
      selector: (row) => row.stockCode,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Stock Name",
      selector: (row) => row.stockName,
      sortable: true,
      width: "9rem",
    },
    {
      name: "Item Serial#",
      selector: (row) => row.itemSerialNumber,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Item System Serial#",
      selector: (row) => row.itemSystemSerialNumber,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Customer",
      selector: (row) => row.custName,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Branch",
      selector: (row) => row.branchName,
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
              selectPendingAdjustment(row);
            }}
          >
            Details
          </Button>
        </div>
      ),
      sortable: true,
    },
  ];

  const detailsColumns = [
    {
      name: "Tran Code",
      selector: (row) => row.tranCode,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Doc Number",
      selector: (row) => row.docNumber,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Description",
      selector: (row) => row.description,
      sortable: true,
      width: "12rem",
    },

    {
      name: "Account Code",
      selector: (row) => row.accountCode,
      sortable: true,
      width: "7rem",
    },

    {
      name: "Account Name",
      selector: (row) => row.accountName,
      sortable: true,
      width: "9rem",
    },

    {
      name: "Debit/Credit",
      selector: (row) => row.debitCreditFlag,
      sortable: true,
      width: "9rem",
    },

    {
      name: "Amount",
      selector: (row) => row.lcAmount,
      sortable: true,
      width: "9rem",
    },
  ];

  return (
    <React.Fragment>
      {currUser && currUser?.id ? (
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
                            New Stock Adjustment
                          </Link>
                        </li>

                        <li className="nav-item">
                          <Link
                            to="#"
                            className={`tab-fonts ${
                              activeProfileTab === "approved"
                                ? profileTabActiveClass
                                : profileTabClass
                            }`}
                            onClick={() => {
                              setActiveProfileTab("approved");
                            }}
                            id="approved"
                          >
                            <i className="mr-2 px-2">
                              <ArrowBarRight size={20} />
                            </i>
                            Approved Adjustments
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
                <Row className="mt-4">
                  <Col sm={12}>
                    <div className="fieldset">
                      <div
                        className="legend text-dark"
                        style={{ fontSize: "13px" }}
                      ></div>

                      <form autocomplete="off" onSubmit={handleSubmit}>
                        <Row>
                          <Col sm={2}>
                            <div className="form-group pb-2 fill">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="tranCode"
                              >
                                Catetory
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s input1 readonly"
                                name="tranCode"
                                placeholder="Click to Search"
                                value={selectedStockAdjHeader?.tranCode}
                                required
                                onClick={() => showCategoryModal()}
                              />
                            </div>
                          </Col>
                          <Col sm={3}>
                            <div className="form-group pb-2 fill">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="description"
                              >
                                Description
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s input1 readonly"
                                name="description"
                                value={selectedStockAdjHeader?.tranDescription}
                                readOnly
                              />
                            </div>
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
                                className="form-ins-input-s input1 readonly"
                                name="branchName"
                                placeholder="Click to Search"
                                value={branchName}
                                required
                                onClick={() => showBranchModal()}
                              />
                            </div>
                          </Col>
                          <Col sm={3} hidden={isSale ? "" : "hidden"}>
                            <label
                              className="lb-md small-fonts"
                              htmlFor="branchName"
                            ></label>
                            <Form.Select
                              className="form-ins-input-s capitalize"
                              name="customer"
                              onClick={() => setCustomerModal(true)}
                              placeholder={"Select Customer"}
                              required={isSale}
                            >
                              <option
                                value={selectedStockAdjHeader?.custCode}
                              >{`${
                                selectedStockAdjHeader?.custCode !== ""
                                  ? custName
                                  : "Select Customer"
                              }`}</option>
                            </Form.Select>
                          </Col>

                          <Col sm={2} hidden={isSale ? "" : "hidden"}>
                            <div className="form-group pb-2 fill">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="branchName"
                              >
                                {selectedStockAdjHeader?.tranCode === "07"
                                  ? "Cash "
                                  : "HP "}{" "}
                                Item Sold
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s input1 readonly"
                                name="branchName"
                                placeholder="Click to Search"
                                value={selectedStockAdjHeader?.sshId}
                                required={isSale}
                                onClick={() => getCustomerItems()}
                              />
                            </div>
                          </Col>
                          <Col sm={2} hidden={isSale ? "hidden" : ""}>
                            <div className="form-group pb-2 fill">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="stockCode"
                              >
                                Stock Item
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s input1 readonly"
                                name="stockCode"
                                placeholder="Click to Search"
                                value={selectedStockAdjHeader?.stockCode}
                                required={!isSale}
                                onClick={() => getAvailableStocks()}
                              />
                            </div>
                          </Col>
                        </Row>
                        <Row>
                          <Col sm={2} hidden={isSale ? "" : "hidden"}>
                            <div className="form-group pb-2 fill">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="stockCode"
                              >
                                Stock Code
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s input1 readonly"
                                name="stockCode"
                                value={selectedStockAdjHeader?.stockCode}
                                readOnly
                              />
                            </div>
                          </Col>
                          <Col sm={3}>
                            <div className="form-group pb-2 fill">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="stockName"
                              >
                                Stock Name
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s input1 readonly"
                                name="stockName"
                                value={stkName}
                                readOnly
                              />
                            </div>
                          </Col>
                          <Col sm={3}>
                            <div className="form-group pb-2 fill">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="itemSerialNumber"
                              >
                                Item Serial#
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s input1 readonly"
                                name="itemSerialNumber"
                                value={selectedStockAdjHeader?.itemSerialNumber}
                                readOnly
                              />
                            </div>
                          </Col>
                          <Col sm={3}>
                            <div className="form-group pb-2 fill">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="itemSystemSerialNumber"
                              >
                                Item System Serial#
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s input1 readonly"
                                name="itemSystemSerialNumber"
                                value={
                                  selectedStockAdjHeader?.itemSystemSerialNumber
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
                                htmlFor="approvalComments"
                              >
                                <small className="text-danger"></small>
                                Description
                              </label>
                              <textarea
                                className="form-ins-input-s"
                                id="description"
                                name="description"
                                rows="2"
                                placeholder="description"
                                value={selectedStockAdjHeader?.description}
                                onChange={(e) => handleInputChange(e)}
                                required
                              />
                            </div>
                          </Col>
                          <Col sm={2}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="OtherEMail ">
                                <small className="text-danger"> </small>
                              </label>
                              <input
                                style={{
                                  backgroundColor: "#15a15b",
                                  color: "white",
                                }}
                                type="submit"
                                className="form form-control form-control-sm btn-sm btn-round"
                                id="Submit"
                                name="Submit"
                                value="Submit"
                                // onClick={() => handReceipts()}
                              />
                            </div>
                          </Col>
                          <Col sm={2}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="OtherEMail ">
                                <small className="text-danger"> </small>
                              </label>
                              <input
                                style={{
                                  backgroundColor: "#94221c",
                                  color: "white",
                                }}
                                type="button"
                                className="form form-control form-control-sm btn-sm btn-round"
                                id="reset"
                                name="reset"
                                value="Reset"
                                onClick={() => resetFields()}
                              />
                            </div>
                          </Col>
                        </Row>
                      </form>
                    </div>
                  </Col>
                </Row>
              </div>
              <div>
                <Row className="mt-4">
                  <Col sm={12}>
                    <div className="fieldset">
                      <div
                        className="legend text-dark"
                        style={{ fontSize: "13px" }}
                      >
                        Unapproved Adjustments
                      </div>
                      <DataTable
                        columns={pendingAdjustmentColumns}
                        data={filteredPendingStockAdjustmentHeaders}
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
                            value={searchStockAdjustmentHeaders}
                            onChange={(e) =>
                              setSearchStockAdjustmentHeaders(e.target.value)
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
                activeProfileTab === "approved"
                  ? profilePanActiveClass
                  : profilePanClass
              }
              id="approved"
            >
              <div></div>
              <div>
                <Row className="mt-4">
                  <Col sm={12}>
                    <div className="fieldset">
                      <div
                        className="legend text-dark"
                        style={{ fontSize: "13px" }}
                      >
                        Approved Adjustments
                      </div>
                      <DataTable
                        columns={pendingAdjustmentColumns}
                        data={filteredApprovedStockAdjustmentHeaders}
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
                            value={searchApprovedAdjustmentHeaders}
                            onChange={(e) =>
                              setSearchApprovedAdjustmentHeaders(e.target.value)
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
          </div>

          {categoryModal === true ? (
            <Modal
              size="lg"
              show={categoryModal}
              onHide={() => {
                setCategoryModal(false);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">Adjustment Categories</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <div className=" card p-3">
                  <Card className="user-profile-list">
                    <Card.Body className="p-2">
                      <Row>
                        <Col sm={12}>
                          <DataTable
                            columns={adjustmentCategoriesColumns}
                            data={categories}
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
                    </Card.Body>
                  </Card>
                </div>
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

          {custSaleItemsModal === true ? (
            <Modal
              size="lg"
              show={custSaleItemsModal}
              onHide={() => {
                setCustSaleItemsModal(false);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">Sale Items</Modal.Title>
              </Modal.Header>
              <Modal.Body className="pagelblue">
                <div className="fieldset-frame-g2">
                  <DataTable
                    columns={saleItemsColumns}
                    data={custSaleItems}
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
                        onChange={(e) =>
                          setSearchAvailableStocks(e.target.value)
                        }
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

          {adjustMentHeadersModal === true ? (
            <Modal
              size="xl"
              show={adjustMentHeadersModal}
              onHide={() => {
                setAdjustmentHeadersModal(false);
                resetFields();
                getPendingAdjustments();
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">Adjustment Details</Modal.Title>
              </Modal.Header>
              <Modal.Body className="pagelblue">
                <Row className="mt-4">
                  <Col sm={12}>
                    <div className="fieldset">
                      <div
                        className="legend text-dark"
                        style={{ fontSize: "13px" }}
                      ></div>
                      <form autocomplete="off" onSubmit={handleEdit}>
                        <Row>
                          <Col sm={2}>
                            <div className="form-group pb-2 fill">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="tranCode"
                              >
                                Catetory
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s input1 readonly"
                                name="tranCode"
                                placeholder="Click to Search"
                                value={selectedStockAdjHeader?.tranCode}
                                required
                              />
                            </div>
                          </Col>
                          <Col sm={2}>
                            <div className="form-group pb-2 fill">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="description"
                              >
                                Description
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s input1 readonly"
                                name="description"
                                value={selectedStockAdjHeader?.tranDescription}
                                readOnly
                              />
                            </div>
                          </Col>
                          <Col sm={1}>
                            <div className="form-group pb-2 fill">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="branchCode"
                              >
                                Shop#
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s input1 readonly"
                                name="branchCode"
                                value={selectedStockAdjHeader?.branchCode}
                                required
                              />
                            </div>
                          </Col>
                          <Col sm={2}>
                            <div className="form-group pb-2 fill">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="branchName"
                              >
                                Shop Name
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s input1 readonly"
                                name="branchName"
                                value={selectedStockAdjHeader?.branchName}
                                required
                              />
                            </div>
                          </Col>
                          {selectedStockAdjHeader?.custCode !== "" &&
                          selectedStockAdjHeader?.custCode !== null &&
                          selectedStockAdjHeader?.custCode !== undefined ? (
                            <Col sm={3}>
                              <div className="form-group pb-2 fill">
                                <label
                                  className="lb-md small-fonts"
                                  htmlFor="custName"
                                >
                                  Cust Name
                                </label>
                                <input
                                  type="text"
                                  className="form-ins-input-s input1 readonly"
                                  name="custName"
                                  value={selectedStockAdjHeader?.custName}
                                />
                              </div>
                            </Col>
                          ) : (
                            ""
                          )}
                          <Col
                            sm={2}
                            hidden={
                              selectedStockAdjHeader?.custCode !== "" &&
                              selectedStockAdjHeader?.custCode !== null &&
                              selectedStockAdjHeader?.custCode !== undefined
                                ? ""
                                : "hidden"
                            }
                          >
                            <div className="form-group pb-2 fill">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="branchName"
                              >
                                {selectedStockAdjHeader?.tranCode === "07"
                                  ? "Cash "
                                  : "HP "}{" "}
                                Item Sold
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s input1 readonly"
                                name="branchName"
                                value={selectedStockAdjHeader?.sshId}
                              />
                            </div>
                          </Col>
                          <Col
                            sm={2}
                            hidden={
                              selectedStockAdjHeader?.custCode !== "" &&
                              selectedStockAdjHeader?.custCode !== null &&
                              selectedStockAdjHeader?.custCode !== undefined
                                ? "hidden"
                                : ""
                            }
                          >
                            <div className="form-group pb-2 fill">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="stockCode"
                              >
                                Stock Item
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s input1 readonly"
                                name="stockCode"
                                value={selectedStockAdjHeader?.stockCode}
                              />
                            </div>
                          </Col>
                        </Row>
                        <Row>
                          <Col
                            sm={2}
                            hidden={
                              selectedStockAdjHeader?.custCode !== "" &&
                              selectedStockAdjHeader?.custCode !== null &&
                              selectedStockAdjHeader?.custCode !== undefined
                                ? ""
                                : "hidden"
                            }
                          >
                            <div className="form-group pb-2 fill">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="stockCode"
                              >
                                Stock Code
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s input1 readonly"
                                name="stockCode"
                                value={selectedStockAdjHeader?.stockCode}
                                readOnly
                              />
                            </div>
                          </Col>
                          <Col sm={3}>
                            <div className="form-group pb-2 fill">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="stockName"
                              >
                                Stock Name
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s input1 readonly"
                                name="stockName"
                                value={selectedStockAdjHeader?.stockName}
                                readOnly
                              />
                            </div>
                          </Col>
                          <Col sm={3}>
                            <div className="form-group pb-2 fill">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="itemSerialNumber"
                              >
                                Item Serial#
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s input1 readonly"
                                name="itemSerialNumber"
                                value={selectedStockAdjHeader?.itemSerialNumber}
                                readOnly
                              />
                            </div>
                          </Col>
                          <Col sm={3}>
                            <div className="form-group pb-2 fill">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="itemSystemSerialNumber"
                              >
                                Item System Serial#
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s input1 readonly"
                                name="itemSystemSerialNumber"
                                value={
                                  selectedStockAdjHeader?.itemSystemSerialNumber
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
                                htmlFor="approvalComments"
                              >
                                <small className="text-danger"></small>
                                Description
                              </label>
                              <textarea
                                className="form-ins-input-s"
                                id="description"
                                name="description"
                                rows="2"
                                placeholder="description"
                                value={selectedStockAdjHeader?.description}
                                onChange={(e) => handleInputChange(e)}
                                required
                                readOnly={
                                  selectedStockAdjHeader?.createdBy ===
                                  user?.username
                                    ? false
                                    : true
                                }
                              />
                            </div>
                          </Col>
                          <Col sm={3}>
                            <div className="form-group fill pb-2">
                              <label
                                className="lb-md small-fonts"
                                htmlFor="statusComments"
                              >
                                <small className="text-danger"></small>Comments
                              </label>
                              <textarea
                                className="form-ins-input-s"
                                id="statusComments"
                                name="statusComments"
                                rows="2"
                                placeholder="comments ...."
                                value={selectedStockAdjHeader?.statusComments}
                                onChange={(e) => handleEditChange(e)}
                                required={
                                  selectedStockAdjHeader?.createdBy ===
                                  user?.username
                                    ? false
                                    : true
                                }
                                readOnly={
                                  selectedStockAdjHeader?.status === "APPROVED"
                                    ? true
                                    : false
                                }
                              />
                            </div>
                          </Col>
                        </Row>
                        <Row>
                          {selectedStockAdjHeader?.createdBy ===
                            user?.username &&
                          selectedStockAdjHeader?.status !== "APPROVED" ? (
                            <Col sm={2}>
                              <div className="form-group pb-2 fill">
                                <label className="lb-md" htmlFor="OtherEMail ">
                                  <small className="text-danger"> </small>
                                </label>
                                <input
                                  style={{
                                    backgroundColor: "#15a15b",
                                    color: "white",
                                  }}
                                  type="submit"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="Submit"
                                  name="Submit"
                                  value="Save Changes"
                                  // onClick={() => handReceipts()}
                                />
                              </div>
                            </Col>
                          ) : (
                            ""
                          )}

                          {selectedStockAdjHeader?.createdBy ===
                            user?.username &&
                          selectedStockAdjHeader?.status !== "APPROVED" ? (
                            <Col sm={2}>
                              <div className="form-group pb-2 fill">
                                <label className="lb-md" htmlFor="OtherEMail ">
                                  <small className="text-danger"> </small>
                                </label>
                                <input
                                  style={{
                                    backgroundColor: "red",
                                    color: "white",
                                  }}
                                  type="button"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="cancel"
                                  name="cancel"
                                  value="Cancel"
                                  onClick={(e) => {
                                    cancelAdjustment(e);
                                  }}
                                />
                              </div>
                            </Col>
                          ) : (
                            ""
                          )}
                          {selectedStockAdjHeader?.createdBy !==
                            user?.username &&
                          selectedStockAdjHeader?.status !== "APPROVED" ? (
                            <Col sm={2}>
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
                                  id="approve"
                                  name="approve"
                                  value="Approve"
                                  onClick={(e) => approveAdjustment(e)}
                                />
                              </div>
                            </Col>
                          ) : (
                            ""
                          )}
                          <Col sm={2}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="OtherEMail ">
                                <small className="text-danger"> </small>
                              </label>
                              <input
                                style={{
                                  backgroundColor: "#94221c",
                                  color: "white",
                                }}
                                type="button"
                                className="form form-control form-control-sm btn-sm btn-round"
                                id="close"
                                name="close"
                                value="Close"
                                onClick={() => {
                                  resetFields();
                                  setAdjustmentHeadersModal(false);
                                  getPendingAdjustments();
                                }}
                              />
                            </div>
                          </Col>
                        </Row>
                      </form>
                    </div>
                    <Row>
                      <Col sm={3}>
                        <label className="lb-md" htmlFor="OtherEMail ">
                          Created By: {selectedStockAdjHeader?.createdBy}
                        </label>
                      </Col>
                      <Col sm={3}>
                        <label className="lb-md" htmlFor="OtherEMail ">
                          Created Date:{" "}
                          {moment(selectedStockAdjHeader?.createdDate).format(
                            "DD/MM/YYYY"
                          )}
                        </label>
                      </Col>
                      {selectedStockAdjHeader?.status === "APPROVED" ? (
                        <Col sm={3}>
                          <label className="lb-md" htmlFor="OtherEMail ">
                            Approved By: {selectedStockAdjHeader?.statusBy}
                          </label>
                        </Col>
                      ) : (
                        ""
                      )}
                      {selectedStockAdjHeader?.status === "APPROVED" ? (
                        <Col sm={3}>
                          <label className="lb-md" htmlFor="OtherEMail ">
                            Approved Date:{" "}
                            {moment(selectedStockAdjHeader?.statusDate).format(
                              "DD/MM/YYYY"
                            )}
                          </label>
                        </Col>
                      ) : (
                        ""
                      )}
                    </Row>
                  </Col>
                </Row>
                {selectedStockAdjHeader?.custCode !== "" &&
                selectedStockAdjHeader?.custCode !== null &&
                selectedStockAdjHeader?.custCode !== undefined ? (
                  <Row className="mt-4">
                    <Col sm={12}>
                      <div className="fieldset">
                        <div
                          className="legend text-dark"
                          style={{ fontSize: "13px" }}
                        >
                          Detailed Financials
                        </div>
                        <DataTable
                          columns={detailsColumns}
                          data={selectedAdjustmentDetails}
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
                  </Row>
                ) : (
                  ""
                )}
              </Modal.Body>
            </Modal>
          ) : (
            ""
          )}
        </>
      ) : (
        <></>
      )}
    </React.Fragment>
  );
};

export default StockAdjustment;
