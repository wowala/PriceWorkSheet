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
import { ArrowBarDown, CloudArrowDownFill } from "react-bootstrap-icons";
import { estilos } from "../../components/Widgets/estilos";

const DiscountRequests = () => {
  const cmpId = JSON.parse(localStorage.getItem("cmpId"));
  const { user } = useAuth();

  const discountInitialState = {
    discId: "",
    cmpId: cmpId,
    branchCode: "",
    branchName: "",
    custCode: "",
    custName: "",
    description: "",
    stockCode: "",
    stockDescription: "",
    cashSaleAmount: "",
    approvedAmount: "",
    createdBy: user?.username,
    createdDate: new Date(),
    modifiedBy: user?.username,
    modifiedDate: new Date(),
    status: "P",
    statusBy: user?.username,
    statusComments: "",
    statusDate: new Date(),
    utilizedYn: "N",
    utilizedBy: "",
    utilizationSaleId: "",
    utilizationDate: "",
  };

  const [activeProfileTab, setActiveProfileTab] = useState("home");
  const profileTabClass = "nav-link text-reset";
  const profileTabActiveClass = "nav-link text-reset active";
  const profilePanClass = "tab-pane fade";
  const profilePanActiveClass = "tab-pane fade show active";
  const [customerModal, setCustomerModal] = useState(false);
  const [branchModal, setBranchModal] = useState(false);
  const [userBranches, setUserBranches] = useState([]);
  const [filteredUserBranches, setFilteredUserBranches] = useState([]);
  const [searchBranch, setSearchBranch] = useState("");
  const [availableStocks, setAvailableStocks] = useState([]);
  const [filteredAvailableStocks, setFilteredAvailableStocks] = useState([]);
  const [searchAvailableStocks, setSearchAvailableStocks] = useState("");
  const [availableStocksModal, setAvailableStocksModal] = useState(false);
  const [customerData, setCustomerData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalRows, setTotalRows] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [discountRequests, setDiscountRequests] =
    useState(discountInitialState);
  const [discountModal, setDiscountModal] = useState(false);
  const [pendingDiscountRequests, setPendingDiscountRequests] = useState([]);
  const [approvedDiscountRequests, setApprovedDiscountRequests] = useState([]);
  const [filterApprovedDiscountRequests, setFilterApprovedDiscountRequests] =
    useState([]);
  const [searchApprovedDIscountRequests, setSearchApprovedDiscountRequets] =
    useState("");
  const [discountRequestStartDate, setDiscountRequestStartDate] = useState(
    new Date()
  );
  const [discountRequestEndDate, setDiscountRequestEndDate] = useState(
    new Date()
  );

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

  const selectCustomer = (row) => {
    let customerName =
      (row.first_NAME ? row.first_NAME : "") +
      " " +
      (row.middle_NAME ? row.middle_NAME : "") +
      " " +
      (row.last_NAME ? row.last_NAME : "");

    setDiscountRequests({
      ...discountRequests,
      custCode: row.cust_CODE,
      custName: customerName,
    });

    setCustomerModal(false);
  };

  const showBranchModal = () => {
    setBranchModal(true);
  };

  const selectBranch = (row) => {
    if (row.branch_CODE !== discountRequests?.branchCode) {
      setDiscountRequests({
        ...discountRequests,
        branchCode: row.branch_CODE,
        branchName: row.branch_NAME,
        stockCode: "",
        stockDescription: "",
        cashSaleAmount: "",
      });
    } else {
      setDiscountRequests({
        ...discountRequests,
        branchCode: row.branch_CODE,
        branchName: row.branch_NAME,
      });
    }
    setBranchModal(false);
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
  }, []);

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
    setDiscountRequests({ ...discountRequests, [name]: value });
  };

  const showDiscountDetails = (row) => {
    setDiscountRequests(row);
    setDiscountModal(true);
  };

  useEffect(() => {
    var d3 = {
      cmpId: cmpId,
      branchCode: discountRequests?.branchCode,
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
  }, [cmpId, discountRequests?.branchCode]);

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

  const selectAvailableStock = (row) => {
    setDiscountRequests({
      ...discountRequests,
      stockCode: row.stockcode,
      stockDescription: row.stockname,
      cashSaleAmount: row.cashsaleamount,
    });

    setAvailableStocksModal(false);
  };

  const getAvailableStocks = () => {
    setAvailableStocksModal(true);
  };

  const fetchPendingDiscountRequests = (id) => {
    userService
      .getPendingDiscountRequests(id)
      .then((res) => {
        let yFilter = userBranches.map(itemY => { return itemY.branch_CODE; });
        setPendingDiscountRequests(res.data.filter(itemX => !yFilter.includes(itemX.branchCode)));
      })
      .catch((e) => {});
  };

  useEffect(() => {
    fetchPendingDiscountRequests(cmpId);
    fetchApprovedDiscountRequests();
  }, [cmpId]);

  const submitDiscountRequest = (e) => {
    e.preventDefault();

    if (
      discountRequests?.branchCode === "" ||
      discountRequests?.branchCode === null ||
      discountRequests?.branchCode === undefined
    ) {
      failureHandler({ title: "Shop Needed", text: "You must select a shop." });
      return;
    }
    if (
      discountRequests?.custCode === "" ||
      discountRequests?.custCode === null ||
      discountRequests?.custCode === undefined
    ) {
      failureHandler({
        title: "Customer Needed",
        text: "You must select a customer.",
      });
      return;
    }
    if (
      discountRequests?.stockCode === "" ||
      discountRequests?.stockCode === null ||
      discountRequests?.stockCode === undefined
    ) {
      failureHandler({
        title: "Stock Needed",
        text: "You must select a stock item.",
      });
      return;
    }
    if (
      discountRequests?.description === "" ||
      discountRequests?.description === null ||
      discountRequests?.description === undefined
    ) {
      failureHandler({
        title: "Description Needed",
        text: "You must provide the description.",
      });
      return;
    }

    userService
      .postCustomerDiscountRequests(discountRequests)
      .then((res) => {
        setDiscountModal(false);
        successHandler({
          title: "Submitted",
          text: "Discount request has been submitted successfully for approval",
        });
        fetchPendingDiscountRequests(cmpId);
      })
      .catch((e) => {
        failureHandler({ title: "Error", text: e });
      });
  };

  const getApproveCancel = (e, pAction) => {
    e.preventDefault();
    if (
      pAction === "A" &&
      (discountRequests?.approvedAmount === "" ||
        discountRequests?.approvedAmount === null ||
        discountRequests?.approvedAmount === undefined)
    ) {
      failureHandler({
        title: "Amount Needed",
        text: "Approved amount is needed to proceed with the approval of this discount request",
      });
      return;
    }
    if (
      pAction === "C" &&
      discountRequests?.approvedAmount !== "" &&
      discountRequests?.approvedAmount !== null &&
      discountRequests?.approvedAmount !== undefined
    ) {
      failureHandler({
        title: "Amount Not Needed",
        text: "Approved amount is not needed whe cancelling a discount request. Please remove",
      });
      return;
    }
    if (
      discountRequests?.statusComments === "" ||
      discountRequests?.statusComments === null ||
      discountRequests?.statusComments === undefined
    ) {
      failureHandler({
        title: "Comments Needed",
        text: "Comments are needed when approving/cancelling discount requests. ",
      });
      return;
    }

    if (
      discountRequests?.branchCode === "" ||
      discountRequests?.branchCode === null ||
      discountRequests?.branchCode === undefined
    ) {
      failureHandler({ title: "Shop Needed", text: "You must select a shop." });
      return;
    }
    if (
      discountRequests?.custCode === "" ||
      discountRequests?.custCode === null ||
      discountRequests?.custCode === undefined
    ) {
      failureHandler({
        title: "Customer Needed",
        text: "You must select a customer.",
      });
      return;
    }
    if (
      discountRequests?.stockCode === "" ||
      discountRequests?.stockCode === null ||
      discountRequests?.stockCode === undefined
    ) {
      failureHandler({
        title: "Stock Needed",
        text: "You must select a stock item.",
      });
      return;
    }
    if (
      discountRequests?.description === "" ||
      discountRequests?.description === null ||
      discountRequests?.description === undefined
    ) {
      failureHandler({
        title: "Description Needed",
        text: "You must provide the description.",
      });
      return;
    }
    var data = {
      cmpId: discountRequests?.cmpId,
      branchCode: discountRequests?.branchCode,
      branchName: discountRequests?.branchName,
      custCode: discountRequests?.custCode,
      custName: discountRequests?.custName,
      description: discountRequests?.description,
      stockCode: discountRequests?.stockCode,
      stockDescription: discountRequests?.stockDescription,
      cashSaleAmount: discountRequests?.cashSaleAmount,
      approvedAmount: discountRequests?.approvedAmount,
      createdBy: discountRequests?.createdBy,
      createdDate: new Date(discountRequests?.createdDate),
      modifiedBy: user?.username,
      modifiedDate: new Date(),
      status: pAction,
      statusBy: user?.username,
      statusComments: discountRequests?.statusComments,
      statusDate: new Date(),
      utilizedYn: "N",
      utilizedBy: "",
      utilizationSaleId: "",
      utilizationDate: "",
    };
    userService
      .putCustomerDiscountRequests(discountRequests?.discId, data)
      .then((res) => {
        setDiscountModal(false);
        let action = pAction === "A" ? "Approved" : "Cancelled"
        successHandler({
          title: action,
          text:
            "Discount request has successfully been " + action,
        });
        fetchPendingDiscountRequests(cmpId);
        fetchApprovedDiscountRequests();
      })
      .catch((e) => {
        failureHandler({ title: "Error", text: e });
      });
  };

  const updateDiscountRequest = (e) => {
    e.preventDefault();
    if (
      discountRequests?.approvedAmount !== "" &&
      discountRequests?.approvedAmount !== null &&
      discountRequests?.approvedAmount !== undefined
    ) {
      failureHandler({
        title: "Amount Not Needed",
        text: "Approved amount is only needed when approving discount request. Please clear it before you save changes.",
      });
      return;
    }
    if (
      discountRequests?.statusComments !== "" &&
      discountRequests?.statusComments !== null &&
      discountRequests?.statusComments !== undefined
    ) {
      failureHandler({
        title: "Comments Not Needed",
        text: "Comments are only needed when approving/cancelling discount requests. Please clear comments before you save changes.",
      });
      return;
    }

    if (
      discountRequests?.branchCode === "" ||
      discountRequests?.branchCode === null ||
      discountRequests?.branchCode === undefined
    ) {
      failureHandler({ title: "Shop Needed", text: "You must select a shop." });
      return;
    }
    if (
      discountRequests?.custCode === "" ||
      discountRequests?.custCode === null ||
      discountRequests?.custCode === undefined
    ) {
      failureHandler({
        title: "Customer Needed",
        text: "You must select a customer.",
      });
      return;
    }
    if (
      discountRequests?.stockCode === "" ||
      discountRequests?.stockCode === null ||
      discountRequests?.stockCode === undefined
    ) {
      failureHandler({
        title: "Stock Needed",
        text: "You must select a stock item.",
      });
      return;
    }
    if (
      discountRequests?.description === "" ||
      discountRequests?.description === null ||
      discountRequests?.description === undefined
    ) {
      failureHandler({
        title: "Description Needed",
        text: "You must provide the description.",
      });
      return;
    }

    userService
      .putCustomerDiscountRequests(discountRequests?.discId, discountRequests)
      .then((res) => {
        setDiscountModal(false);
        successHandler({
          title: "Updated",
          text: "Changes in the discount request have been updated successfully.",
        });
        fetchPendingDiscountRequests(cmpId);
      })
      .catch((e) => {
        failureHandler({ title: "Error", text: e });
      });
  };

  const fetchApprovedDiscountRequests = () => {
    let date1 = moment(discountRequestStartDate).set({
      hour: 0,
      minute: 0,
      second: 0,
    });
    let date2 = moment(discountRequestEndDate).set({
      hour: 24,
      minute: 0,
      second: 0,
    });
    let date11 = date1.format("DD-MMM-YYYY HH:mm:ss");
    let date22 = date2.format("DD-MMM-YYYY HH:mm:ss");
    userService
      .getApprovedDiscountRequests(cmpId, date11, date22)
      .then((res) => {
        let yFilter = userBranches.map(itemY => { return itemY.branch_CODE; });
        let filteredX = res.data.filter(itemX => !yFilter.includes(itemX.branchCode));
        setApprovedDiscountRequests(filteredX);
        setFilterApprovedDiscountRequests(filteredX)
      })
      .catch((e) => {
        console.log(e);
      });
  };

  useEffect(() => {
    const result = approvedDiscountRequests.filter((item) => {
      if (!searchApprovedDIscountRequests.includes("\\")) {
        return (
          (item?.custCode &&
            item?.custCode
              .toLowerCase()
              .match(searchApprovedDIscountRequests.toLowerCase())) ||
          (item?.custName &&
            item?.custName
              .toLowerCase()
              .match(searchApprovedDIscountRequests.toLowerCase())) ||
          (item?.branchCode &&
            item?.branchCode
              .toString()
              .match(searchApprovedDIscountRequests.toLowerCase()))
        );
      } else return "";
    });
    setFilterApprovedDiscountRequests(result);
  }, [searchApprovedDIscountRequests, approvedDiscountRequests]);

  const rectifyReceiptDate = (date) => {
    if (date > discountRequestEndDate) {
      setDiscountRequestEndDate(date);
    }
  };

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

  const pendingDiscountColumns = [
    {
      name: "Customer  Code",
      selector: (row) => row.custCode,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },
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
      selector: (row) => row.branchName,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Stock Code",
      selector: (row) => row.stockCode,
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Stock  Name",
      selector: (row) => row.stockDescription,
      sortable: true,
      width: "12rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Cash Value",
      selector: (row) => row.cashSaleAmount,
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
            onClick={() => showDiscountDetails(row)}
          >
            Details
          </Button>
        </div>
      ),
    },
  ];

  const approvedDiscountColumns = [
    {
      name: "Customer  Code",
      selector: (row) => row.custCode,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },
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
      selector: (row) => row.branchName,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Stock Code",
      selector: (row) => row.stockCode,
      sortable: true,
      width: "6rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Stock  Name",
      selector: (row) => row.stockDescription,
      sortable: true,
      width: "12rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Cash Value",
      selector: (row) => row.cashSaleAmount,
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
            onClick={() => showDiscountDetails(row)}
          >
            Details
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
      name: "Cash Value",
      selector: (row) => row.cashsaleamount,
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
                          New Discount Requests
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
                          Approved/Cancelled Discount Requests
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
                      id="discountReuest"
                      name="discountReuest"
                      value="New Discount Request"
                      onClick={() => setDiscountModal(true)}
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
                      Pending DIscount Requests
                    </div>
                    <DataTable
                      columns={pendingDiscountColumns}
                      data={pendingDiscountRequests}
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
              {/* <Row>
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
                          selected={discountRequestStartDate}
                          onChange={(date) => {
                            setDiscountRequestStartDate(date);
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
                          minDate={discountRequestStartDate}
                          maxDate={maximumDate}
                          selected={
                            discountRequestStartDate > discountRequestEndDate
                              ? discountRequestStartDate
                              : discountRequestEndDate
                          }
                          onChange={(date) => {
                            setDiscountRequestEndDate(date);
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
                      onClick={() => fetchApprovedDiscountRequests()}
                    />
                  </div>
                </Col>
              </Row> */}
              <hr />
              <Row>
                <Col sm={12}>
                  <div className="fieldset">
                    <div
                      className="legend text-dark"
                      style={{ fontSize: "13px" }}
                    >
                      Approved/Cancelled Discount Requests
                    </div>
                    <DataTable
                      columns={approvedDiscountColumns}
                      data={filterApprovedDiscountRequests}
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
                          value={searchApprovedDIscountRequests}
                          onChange={(e) =>
                            setSearchApprovedDiscountRequets(e.target.value)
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
      </>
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
        ""
      )}
      {discountModal === true ? (
        <Modal
          size="xl"
          show={discountModal}
          onHide={() => {
            setDiscountModal(false);
            setDiscountRequests(discountInitialState);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">Discount Request</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div>
              <div className=" card p-3">
                <Card className="user-profile-list">
                  <Card.Body className="p-2">
                    <Row>
                      <Col sm={3}>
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
                              discountRequests?.status !== "P"
                                ? "readonly"
                                : discountRequests?.discId !== "" &&
                                  discountRequests?.createdBy !== user?.username
                                ? "readonly"
                                : ""
                            }`}
                            name="branchName"
                            placeholder="Click to Search"
                            value={discountRequests?.branchName}
                            required
                            onClick={() => showBranchModal()}
                            disabled={
                              discountRequests?.status !== "P"
                                ? true
                                : discountRequests?.discId !== "" &&
                                  discountRequests?.createdBy !== user?.username
                                ? true
                                : false
                            }
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <label
                          className="lb-md small-fonts"
                          htmlFor="customer"
                        ></label>
                        <Form.Select
                          className="form-ins-input-s capitalize"
                          name="customer"
                          onClick={() => {
                            discountRequests?.branchCode === ""
                              ? failureHandler({
                                  title: "Branch Needed",
                                  text: "You must select branch first",
                                })
                              : setCustomerModal(true);
                          }}
                          placeholder={"Select Customer"}
                          disabled={
                            discountRequests?.status !== "P"
                              ? true
                              : discountRequests?.discId !== "" &&
                                discountRequests?.createdBy !== user?.username
                              ? true
                              : false
                          }
                        >
                          <option value={discountRequests?.custCode}>{`${
                            discountRequests?.custCode !== ""
                              ? discountRequests?.custName
                              : "Select Customer"
                          }`}</option>
                        </Form.Select>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group pb-2 fill">
                          <label
                            className="lb-md small-fonts"
                            htmlFor="stockName"
                          >
                            Stock Item
                          </label>
                          <input
                            type="text"
                            className="form-ins-input-s input1 readonly"
                            name="stockName"
                            placeholder={
                              discountRequests?.status !== "P"
                                ? ""
                                : discountRequests?.discId !== "" &&
                                  discountRequests?.createdBy !== user?.username
                                ? ""
                                : "Click to Search"
                            }
                            value={discountRequests?.stockDescription}
                            onClick={() => getAvailableStocks()}
                            disabled={
                              discountRequests?.status !== "P"
                                ? true
                                : discountRequests?.discId !== "" &&
                                  discountRequests?.createdBy !== user?.username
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
                            htmlFor="cashSaleAmount"
                          >
                            Cash Sale Amount
                          </label>
                          <input
                            type="number"
                            className="form-ins-input-s input1 readonly"
                            name="cashSaleAmount"
                            value={discountRequests?.cashSaleAmount}
                            readOnly
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={4}>
                        <div className="form-group fill pb-2">
                          <label
                            className="lb-md small-fonts"
                            htmlFor="approvalComments"
                          >
                            <small className="text-danger"></small>Narration
                          </label>
                          <textarea
                            className={`form-ins-input-s input1 ${
                              discountRequests?.status !== "P"
                                ? "readonly"
                                : discountRequests?.discId !== "" &&
                                  discountRequests?.createdBy !== user?.username
                                ? "readonly"
                                : ""
                            }`}
                            id="description"
                            name="description"
                            rows="2"
                            placeholder={
                              discountRequests?.status !== "P"
                                ? ""
                                : discountRequests?.discId !== "" &&
                                  discountRequests?.createdBy !== user?.username
                                ? ""
                                : "Description ...."
                            }
                            value={discountRequests?.description}
                            onChange={(e) => handleInputChange(e)}
                            readOnly={
                              discountRequests?.status !== "P"
                                ? true
                                : discountRequests?.discId !== "" &&
                                  discountRequests?.createdBy !== user?.username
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
                            htmlFor="approvedAmount"
                          >
                            {!discountRequests?.approvedBy
                              ? "Requested Amount"
                              : "Approved Amount"}
                          </label>
                          <input
                            type="number"
                            className={`form-ins-input-s input1 ${
                              discountRequests?.status !== "P"
                                ? "readonly"
                                : discountRequests?.discId !== "" &&
                                  discountRequests?.createdBy === user?.username
                                ? "readonly"
                                : ""
                            }`}
                            name="approvedAmount"
                            placeholder={
                              discountRequests?.status !== "P"
                                ? ""
                                : discountRequests?.discId !== "" &&
                                  discountRequests?.createdBy === user?.username
                                ? ""
                                : "Enter amount....."
                            }
                            value={discountRequests?.approvedAmount}
                            onChange={(e) => handleInputChange(e)}
                            readOnly={
                              discountRequests?.status !== "P"
                                ? true
                                : discountRequests?.discId !== "" &&
                                  discountRequests?.createdBy === user?.username
                                ? true
                                : false
                            }
                          />
                        </div>
                      </Col>

                      {discountRequests?.discId !== "" && (
                        <Col sm={5}>
                          <div className="form-group fill pb-2">
                            <label
                              className="lb-md small-fonts"
                              htmlFor="approvalComments"
                            >
                              <small className="text-danger"></small>Comments
                            </label>
                            <textarea
                              className={`form-ins-input-s input1 ${
                                discountRequests?.status !== "P"
                                  ? "readonly"
                                  : ""
                              }`}
                              id="statusComments"
                              name="statusComments"
                              rows="2"
                              placeholder="comments......"
                              value={discountRequests?.statusComments}
                              onChange={(e) => handleInputChange(e)}
                              readOnly={
                                discountRequests?.status !== "P" ? true : false
                              }
                            />
                          </div>
                        </Col>
                      )}
                    </Row>
                    <Row>
                      {discountRequests?.discId === "" && (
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
                              onClick={(e) => submitDiscountRequest(e)}
                            />
                          </div>
                        </Col>
                      )}
                      {discountRequests?.status === "P" &&
                        discountRequests?.discId !== "" && (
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
                                onClick={(e) => updateDiscountRequest(e)}
                              />
                            </div>
                          </Col>
                        )}
                      {discountRequests?.status === "P" &&
                        discountRequests?.createdBy !== user?.username &&
                        discountRequests?.discId !== "" && (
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
                      {discountRequests?.status === "P" &&
                        discountRequests?.discId !== "" && (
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
                      <Col sm={2}>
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
                              setDiscountModal(false);
                              setDiscountRequests(discountInitialState)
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
    </React.Fragment>
  );
};

export default DiscountRequests;
