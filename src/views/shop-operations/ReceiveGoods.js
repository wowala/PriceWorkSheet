import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Row, Card, Button, Col, Form, Modal, Table } from "react-bootstrap";
import DataTable from "react-data-table-component";
import { estilos } from "../../components/Widgets/estilos";
import moment from "moment";
import Swal from "sweetalert2";
import Select from "react-select";
import UserService from "../../services/user-service";
import ShopService from "../../services/shop-service";
import useAuth from "../../hooks/useAuth";
import "../../views/custom.scss";
import "../../views/custom.css";
import { uid } from "uid";
import OrderItem from "./OrderItem";
import OrderItem2 from "./OrderItem2";
import Spinner from "react-bootstrap/Spinner";
import Session from "../../components/Widgets/Session";

const gaaInitials = {
  deliveryNoteNumber: "",
  deliveryNoteDate: "",
  consignmentNoteNumber: "",
  consignmentDate: "",
  transporter: "",
  remarks: "",
};

const ReceiveGoods = () => {
  const { user } = useAuth();
  const cmpId = JSON.parse(localStorage.getItem("cmpId"));
  const [activeProfileTab, setActiveProfileTab] = useState("home");

  const profileTabClass = "nav-link text-reset";
  const profileTabActiveClass = "nav-link text-reset active";

  const profilePanClass = "tab-pane fade";
  const profilePanActiveClass = "tab-pane fade show active";

  const [appOrders, setAppOrders] = useState([]);
  const [appOrdersH, setAppOrdersH] = useState([]);
  const [searchAppPOHInfo, setAppPOHInfo] = useState("");
  const [searchGaaRInfo, setSearchGaaRInfo] = useState("");
  const [currPOH, setCurrPOH] = useState([]);
  const [currTrans, setCurrTrans] = useState([]);
  const [orderDetails, setOrderDetails] = useState([]);
  const [gaaH, setGaaH] = useState(gaaInitials);
  const [open, setOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [openGP, setOpenGP] = useState(false);
  const [loading, setLoading] = useState(false);
  const [receivedGaa, setReceivedGaa] = useState([]);
  const [receivedGaaH, setReceivedGaaH] = useState([]);
  const [currRow, setCurrRow] = useState([]);
  const [idz, setIdz] = useState(1);
  const [supplierInfo, setSupplierInfo] = useState([]);
  const [supplierProduct, setSupplierProduct] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState([]);
  const [supplierName, setSuppliername] = useState("");
  const [branchName, setBranchName] = useState("");
  const [branchCode, setBranchCode] = useState("");
  const [branches, setBranches] = useState([]);
  const [items, setItems] = useState([
    {
      id: uid(6),
      idx: 1,
      stockCode: "",
      rqdId: 0,
      stockDescription: "",
      itemSerialNumber: "",
      branchCode: "",
      branchName: "",
      supplierCode: "",
      supplierName: "",
      datePurchased: "",
    },
  ]);
  const [cnUrl, setCnUrl] = useState("");
  const [dnUrl, setDnUrl] = useState("");
  const [isDiv, setIsDiv] = useState(true);
  const [isDiv2, setIsDiv2] = useState(false);
  const [isDiv3, setIsDiv3] = useState(false);
  const [shopTransfer, setShopTransfer] = useState([]);
  const [shopTransferH, setShopTransferH] = useState([]);
  const [shopTransferDetail, setShopTransferDetail] = useState([]);
  const [sums, setSums] = useState([]);
  const [checkedItems, setCheckedItems] = useState([]);
  const [transParticularItems, setTransParticularItems] = useState([]);
  const [relatedGAA, setRelatedGAA] = useState([]);
  const [rejectedPosModal, setRejectedPosModal] = useState(false);
  const [rejectedPos, setRejectedPos] = useState([]);
  const [rejectedTransfersModal, setRejectedTransfersModal] = useState(false);
  const [rejectedTransfers, setRejectedTransfers] = useState([]);
  const [relatedGAAParticulars, setRelatedGAAParticulars] = useState([]);
  const [toggle, setToggle] = useState("home-tab");

  const rejectedGaasColumns = [
    {
      name: "Order #",
      selector: (row) => row.poNumber,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Type",
      selector: (row) => row.purchaseType,
      sortable: true,
      width: "7rem",
    },
    {
      name: "Stock Code",
      selector: (row) => row.stockCode,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Stock Name",
      selector: (row) => row.stockName,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Serial Number",
      selector: (row) => row.itemSerialNumber,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Narration",
      selector: (row) => row.narration,
      sortable: true,
      width: "18rem",
    },
    {
      name: "Delivery Note#",
      selector: (row) => row.deliveryNoteNumber,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Delivery Note Date",
      selector: (row) => moment(row.deliveryNoteDate).format("DD/MM/YYYY"),
      sortable: true,
      width: "8rem",
    },
    {
      name: "Consignment Note#",
      selector: (row) => row.consignmentNumber,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Consignment Date",
      selector: (row) => moment(row.consignmentDate).format("DD/MM/YYYY"),
      sortable: true,
      width: "8rem",
    },
    {
      name: "Rejected By",
      selector: (row) => row.createdBy,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Rejected Date",
      selector: (row) => moment(row.createdDate).format("DD/MM/YYYY"),
      sortable: true,
      width: "8rem",
    },
    {
      name: "Approved By",
      selector: (row) => row.statusBy,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Approved Date",
      selector: (row) => moment(row.statusDate).format("DD/MM/YYYY"),
      sortable: true,
      width: "8rem",
    },
  ];

  const approvedpo = [
    {
      name: "Purchase Order#",
      selector: (row) => row.po_NUMBER,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Order Date",
      selector: (row) => moment(row?.order_DATE).format("DD-MM-YYYY"),
      sortable: true,
      width: "8rem",
    },
    {
      name: "Type",
      selector: (row) => (row.po_TYPE === "LPO" ? "Purchase" : ""),
      sortable: true,
      width: "5rem",
    },
    {
      name: "Shop No#",
      selector: (row) => row.branch_CODE,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Shop",
      selector: (row) => row.branch_NAME,
      sortable: true,
      width: "10rem",
    },
    {
      name: "Vendor",
      selector: (row) => row.supplier_NAME,
      sortable: true,
      width: "18rem",
    },
    {
      name: "Created By",
      selector: (row) => row.created_BY,
      sortable: true,
    },
    {
      name: "Creation Date",
      selector: (row) =>
        row.created_DATE ? moment(row?.created_DATE).format("DD-MM-YYYY") : "",
      sortable: true,
    },
    {
      name: "Status",
      selector: (row) => <div className="text-warning">{"PENDING"}</div>,
      sortable: true,
    },
  ];
  const colOrderItems = [
    {
      name: "Req#",
      selector: (row) => row.rqh_ID,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Item Code",
      selector: (row) => row.stock_CODE,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Item Name",
      selector: (row) => row.stock_NAME,
      sortable: true,
      width: "18rem",
    },
    // {
    //   name: 'Unit Cost',
    //   selector: (row) =>
    //     row.unit_COST ? row.unit_COST.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }) : '',
    //   sortable: true,
    //   width: '5rem'
    // },
    {
      name: "Quantity Ordered",
      selector: (row) => row.quantity,
      sortable: true,
    },
    {
      name: "Quantity Approved",
      selector: (row) => row.quantity_APPROVED,
      sortable: true,
    },
    {
      name: "Quantity Received",
      selector: (row) => row.quantity_RECEIVED,
      sortable: true,
    },
    {
      name: "Quantity Rejected",
      selector: (row) => row.quantity_REJECTED,
      sortable: true,
    },
    {
      name: "Quantity Pending",
      selector: (row) =>
        row.quantity_APPROVED - (row.quantity_RECEIVED + row.quantity_REJECTED),
      sortable: true,
    },
    // {
    //   name: 'Total Cost',
    //   selector: (row) =>
    //     row.unit_COST
    //       ? (row.unit_COST * row.quantity).toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 })
    //       : '',
    //   sortable: true,
    //   width: '6rem'
    // }
  ];

  const colCreateGaa = [
    {
      name: "Req#",
      selector: (row) => row.rqh_ID,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Item Code",
      selector: (row) => row.stock_CODE,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Item Name",
      selector: (row) => row.stock_NAME,
      sortable: true,
      width: "16rem",
    },
    {
      name: "Quantity Approved",
      selector: (row) => row.quantity_APPROVED,
      sortable: true,
      width: "9rem",
    },
    {
      name: "Quantity Pending",
      selector: (row) =>
        row.quantity_APPROVED - (row.quantity_RECEIVED + row.quantity_REJECTED),
      sortable: true,
      width: "9rem",
    },
    {
      name: "Quantity Delivered",
      selector: (row) => (
        <div>
          {" "}
          <input
            autoFocus
            type="text"
            className="form-control form-control-sm"
            style={{ border: "1px", borderColor: "#436396" }}
            name="total_COST"
            value={orderDetails.total_COST}
            onChange={(e) => handleInputChange1(e, row)}
            placeholder="0"
          />
        </div>
      ),
      sortable: true,
      width: "9rem",
    },
    {
      name: "Quantity Rejected",
      selector: (row) => (
        <div>
          <input
            type="text"
            className="form-control form-control-sm"
            style={{ border: "1px", borderColor: "#436396" }}
            name="total_AMOUNT"
            value={orderDetails.total_AMOUNT}
            onChange={(e) => handleInputChange1(e, row)}
            placeholder="0"
          />
        </div>
      ),
      sortable: true,
      width: "9rem",
    },
  ];

  const receivedG = [
    {
      name: "Ref#",
      selector: (row) => row.po_NUMBER,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Order Date",
      selector: (row) => moment(row?.order_DATE).format("DD-MM-YYYY"),
      sortable: true,
      width: "6rem",
    },
    {
      name: "Type",
      selector: (row) =>
        row.po_NUMBER?.startsWith("LPO") ? "PURCHASE" : "TRANSFER",
      sortable: true,
      width: "5rem",
    },
    {
      name: "Shop",
      selector: (row) => row.branch_NAME,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Vendor",
      selector: (row) => row.supplier_NAME,
      sortable: true,
      width: "13rem",
    },
    {
      name: "Quantity Approved",
      selector: (row) => row.quantity_APPROVED,
      sortable: true,
      width: "9rem",
    },
    {
      name: "Quantity received",
      selector: (row) => row.quantity_RECEIVED,
      sortable: true,
      width: "9rem",
    },
    {
      name: "Quantity rejected",
      selector: (row) => row.quantity_REJECTED,
      sortable: true,
      width: "9rem",
    },
    {
      name: "Quantity Pending",
      selector: (row) =>
        row.quantity_APPROVED - (row.quantity_RECEIVED + row.quantity_REJECTED),
      sortable: true,
      width: "9rem",
    },
    {
      name: "Status",
      selector: (row) =>
        row.quantity_APPROVED -
          (row.quantity_RECEIVED + row.quantity_REJECTED) >
          0 &&
        row.quantity_APPROVED -
          (row.quantity_RECEIVED + row.quantity_REJECTED) <
          row.quantity_APPROVED ? (
          <div className="text-warning">{"PARTIALLY RECEIVED"}</div>
        ) : row.quantity_APPROVED -
            (row.quantity_RECEIVED + row.quantity_REJECTED) ===
          row.quantity_APPROVED ? (
          <div className="text-warning">{"NOT RECEIVED"}</div>
        ) : (
          <div className="text-success">{"RECEIVED"}</div>
        ),
      sortable: true,
      width: "8rem",
    },
  ];

  const receivedRG = [
    {
      name: "GAA No#",
      selector: (row) => row.gaa_NO,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Shop",
      selector: (row) => row.branch_NAME,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Vendor",
      selector: (row) => row.supplier_NAME,
      sortable: true,
      width: "13rem",
    },
    {
      name: "Item",
      selector: (row) => row.stock_NAME,
      sortable: true,
      width: "18rem",
    },
    {
      name: "Quantity Approved",
      selector: (row) => row.quantity_APPROVED,
      sortable: true,
      width: "9rem",
    },
    {
      name: "Quantity received",
      selector: (row) => row.quantity_RECEIVED,
      sortable: true,
      width: "9rem",
    },
    {
      name: "Quantity rejected",
      selector: (row) => row.quantity_REJECTED,
      sortable: true,
      width: "9rem",
    },
    {
      name: "Quantity Pending",
      selector: (row) =>
        row.quantity_APPROVED - (row.quantity_RECEIVED + row.quantity_REJECTED),
      sortable: true,
      width: "9rem",
    },
    {
      name: "Status",
      selector: (row) =>
        row.quantity_APPROVED -
          (row.quantity_RECEIVED + row.quantity_REJECTED) >
          0 &&
        row.quantity_APPROVED -
          (row.quantity_RECEIVED + row.quantity_REJECTED) <
          row.quantity_APPROVED ? (
          <div className="text-warning">{"PARTIALLY RECEIVED"}</div>
        ) : row.quantity_APPROVED -
            (row.quantity_RECEIVED + row.quantity_REJECTED) ===
          row.quantity_APPROVED ? (
          <div className="text-warning">{"NOT RECEIVED"}</div>
        ) : (
          <div className="text-success">{"RECEIVED"}</div>
        ),
      sortable: true,
      width: "8rem",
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
              showGaaParticulars(row);
            }}
          >
            View Details
          </Button>
        </div>
      ),
      // width: '10rem'
    },
  ];

  const receivedRGP = [
    {
      name: "GAA No#",
      selector: (row) => row.gaaNo,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Shop",
      selector: (row) => row.branchCode,
      sortable: true,
      width: "4rem",
    },
    {
      name: "Name",
      selector: (row) => row.branchName,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Vendor",
      selector: (row) => row.supplierCode,
      sortable: true,
      width: "4rem",
    },
    {
      name: "Name",
      selector: (row) => row.supplierName,
      sortable: true,
      width: "12rem",
    },
    {
      name: "Item",
      selector: (row) => row.stockCode,
      sortable: true,
      width: "4rem",
    },
    {
      name: "Name",
      selector: (row) => row.stockDescription,
      sortable: true,
      width: "20rem",
    },
    {
      name: "Serial No#",
      selector: (row) => row.itemSerialNumber,
      sortable: true,
      width: "8rem",
    },
    {
      name: "SS No#",
      selector: (row) => row.itemSystemSerialNo,
      sortable: true,
      width: "6rem",
    },
  ];

  const TransferCol = [
    {
      name: "Invoice No#",
      selector: (row) => row.invoice_NUMBER,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Process Date",
      selector: (row) =>
        row.process_DATE ? moment(row?.process_DATE).format("DD-MM-YYYY") : "",
      sortable: true,
      width: "7rem",
    },
    {
      name: "Ex. Delivery Date",
      selector: (row) =>
        row.expected_DELIVERY_DATE
          ? moment(row?.expected_DELIVERY_DATE).format("DD-MM-YYYY")
          : "",
      sortable: true,
      width: "8rem",
    },
    {
      name: "From Shop",
      selector: (row) => row.from_BRANCH_NAME,
      sortable: true,
    },
    {
      name: "To Shop",
      selector: (row) => row.to_BRANCH_NAME,
      sortable: true,
    },
    // {
    //   name: 'Total Cost',
    //   selector: (row) =>
    //     row.total_COST ? row.total_COST.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }) : '',
    //   sortable: true
    // },
    {
      name: "Requested By",
      selector: (row) => row.requested_BY,
      sortable: true,
    },
    {
      name: "Requested DATE",
      selector: (row) =>
        row.requested_DATE
          ? moment(row?.requested_DATE).format("DD-MM-YYYY")
          : "",
      sortable: true,
    },
    {
      name: "Approved By",
      selector: (row) => row.approved_BY,
      sortable: true,
    },
    {
      name: "Approved DATE",
      selector: (row) =>
        row.approved_DATE
          ? moment(row?.approved_DATE).format("DD-MM-YYYY")
          : "",
      sortable: true,
    },
    {
      name: "Status",
      selector: (row) => <div className="text-warning">{"IN TRANSIT"}</div>,
      sortable: true,
    },
  ];

  const TransferDetailSumCol = [
    {
      name: "Item Code",
      selector: (row) => row.stock_CODE,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Item Name",
      selector: (row) => row.stock_NAME,
      sortable: true,
      width: "20rem",
    },
    {
      name: "Serial Number",
      selector: (row) => row.item_SERIAL_NUMBER,
      sortable: true,
      width: "10rem",
    },
    {
      name: "Quantity Approved",
      selector: (row) => row.quantity,
      sortable: true,
      width: "10rem",
    },
    // {
    //   name: 'Total Cost',
    //   selector: (row) =>
    //     row.unit_COST
    //       ? (row.unit_COST * row.quantity).toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 })
    //       : '',
    //   sortable: true,
    //   width: '6rem'
    // }
  ];
  const TransferDetailsCol = [
    {
      name: "Item Code",
      selector: (row) => row.stock_CODE,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Item Name",
      selector: (row) => row.stock_NAME,
      sortable: true,
      width: "20rem",
    },
    {
      name: "Item Serial No#",
      selector: (row) => row.item_SERIAL_NUMBER,
      sortable: true,
      width: "10rem",
    },
    {
      name: "Quantity Received",
      selector: (row) => row.quantity,
      sortable: true,
      width: "10rem",
    },
    // {
    //   name: 'Total Cost',
    //   selector: (row) =>
    //     row.unit_COST
    //       ? (row.unit_COST * row.quantity).toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 })
    //       : '',
    //   sortable: true,
    //   width: '6rem'
    // }
  ];

  const TransferDetailsColItems = [
    {
      name: "Id#",
      selector: (row) => row.std_ID,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Item Code",
      selector: (row) => row.stock_CODE,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Item Name",
      selector: (row) => row.stock_NAME,
      sortable: true,
      width: "18rem",
    },
    {
      name: "Serial No#",
      selector: (row) => row.item_SERIAL_NUMBER,
      sortable: true,
      width: "8rem",
    },
    // {
    //   name: 'Unit Cost',
    //   selector: (row) =>
    //     row.unit_COST ? row.unit_COST.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }) : '',
    //   sortable: true,
    //   width: '5rem'
    // }
  ];

  useEffect(() => {
    const result = appOrders.filter((item) => {
      if (!searchAppPOHInfo.includes("\\")) {
        return (
          (item.po_NUMBER &&
            item.po_NUMBER
              .toString()
              .toLowerCase()
              .match(searchAppPOHInfo.toLowerCase())) ||
          moment(item?.order_DATE)
            .format("DD-MM-YYYY")
            .toLowerCase()
            .match(searchAppPOHInfo.toLowerCase()) ||
          (item.branch_NAME &&
            item.branch_CODE
              .toLowerCase()
              .match(searchAppPOHInfo.toLowerCase())) ||
          (item.supplier_NAME &&
            item.supplier_CODE
              .toLowerCase()
              .match(searchAppPOHInfo.toLowerCase())) ||
          (item.branch_NAME &&
            item.branch_NAME
              .toLowerCase()
              .match(searchAppPOHInfo.toLowerCase())) ||
          (item.branch_CODE &&
            item.branch_CODE
              .toString()
              .toLowerCase()
              .match(searchAppPOHInfo.toLowerCase())) ||
          (item.supplier_NAME &&
            item.supplier_NAME
              .toLowerCase()
              .match(searchAppPOHInfo.toLowerCase()))
        );
      } else return "";
    });
    setAppOrdersH(result);
  }, [appOrders, searchAppPOHInfo]);

  useEffect(() => {
    const result = shopTransfer.filter((item) => {
      if (!searchAppPOHInfo.includes("\\")) {
        return (
          (item.invoice_NUMBER &&
            item.invoice_NUMBER
              .toString()
              .toLowerCase()
              .match(searchAppPOHInfo.toLowerCase())) ||
          moment(item?.process_DATE)
            .format("DD-MM-YYYY")
            .toLowerCase()
            .match(searchAppPOHInfo.toLowerCase()) ||
          (item.from_BRANCH_CODE &&
            item.from_BRANCH_CODE
              .toLowerCase()
              .match(searchAppPOHInfo.toLowerCase())) ||
          (item.to_BRANCH_CODE &&
            item.to_BRANCH_CODE
              .toLowerCase()
              .match(searchAppPOHInfo.toLowerCase())) ||
          (item.from_BRANCH_NAME &&
            item.from_BRANCH_NAME
              .toLowerCase()
              .match(searchAppPOHInfo.toLowerCase())) ||
          (item.to_BRANCH_NAME &&
            item.to_BRANCH_NAME
              .toLowerCase()
              .match(searchAppPOHInfo.toLowerCase()))
        );
      } else return "";
    });
    setShopTransferH(result);
  }, [shopTransfer, searchAppPOHInfo]);

  useEffect(() => {
    const result = receivedGaa.filter((item) => {
      if (!searchGaaRInfo.includes("\\")) {
        return (
          (item.po_NUMBER &&
            item.po_NUMBER
              .toString()
              .toLowerCase()
              .match(searchGaaRInfo.toLowerCase())) ||
          moment(item?.order_DATE)
            .format("DD-MM-YYYY")
            .toLowerCase()
            .match(searchGaaRInfo.toLowerCase()) ||
          (item.branch_CODE &&
            item.branch_CODE
              .toLowerCase()
              .match(searchGaaRInfo.toLowerCase())) ||
          (item.supplier_CODE &&
            item.supplier_CODE
              .toLowerCase()
              .match(searchGaaRInfo.toLowerCase())) ||
          (item.branch_NAME &&
            item.branch_NAME
              .toLowerCase()
              .match(searchGaaRInfo.toLowerCase())) ||
          (item.supplier_NAME &&
            item.supplier_NAME
              .toLowerCase()
              .match(searchGaaRInfo.toLowerCase())) ||
          (item.stock_NAME &&
            item.stock_NAME.toLowerCase().match(searchGaaRInfo.toLowerCase()))
        );
      } else return "";
    });
    setReceivedGaaH(result);
  }, [receivedGaa, searchGaaRInfo]);

  useEffect(() => {
    fetchPosNotInGaa(cmpId, user?.id);
    fetchGAAHVW(cmpId, user?.id);
    fetchShopTransfers(cmpId, user?.id);
    showSuppliers(cmpId);
    showProducts(91, cmpId);
    getUserShops(user?.id, cmpId);
  }, [cmpId, user?.id]);

  const defaultSelectedRows = useCallback((row, index) => {
    return row[0] === index;
  }, []);

  const handleInputChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setCurrPOH({ ...currPOH, [name]: value });
  };

  const handleInputChange1 = (e, row) => {
    e.preventDefault();
    const { name, value } = e.target;
    setOrderDetails(
      orderDetails.map((p) =>
        p.stock_CODE === row.stock_CODE && p.rqd_ID === row.rqd_ID
          ? { ...p, [name]: value }
          : p
      )
    );
  };

  const handleInputChange2 = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setGaaH({ ...gaaH, [name]: value });
  };

  const fetchPosNotInGaa = (id, id2) => {
    var data = { cmpId: id, userId: id2, approvalStatus: "APPROVED" };
    UserService.getPoNotInGaa(data)
      .then((response) => {
        setAppOrders(response.data);
        setAppOrdersH(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const sweetAlertHandler = (T, func, e) => {
    e.preventDefault();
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
        if (func === "APR") {
          setCurrTrans([]);
          fetchPolNo(e, currPOH.branch_CODE, currPOH.po_NUMBER, func);
        } else if (func === "TAPR") {
          setCurrPOH([]);
          fetchPolNo(
            e,
            currTrans.to_BRANCH_CODE,
            currTrans.invoice_NUMBER,
            func
          );
        } else if (func === "SS") {
          setCurrTrans([]);
          setCurrPOH([]);
          fetchPolNo(e, branchCode, "SHOP-SOILED", func);
        } else return;
      }
    });
  };

  const getShopOrderD = (id) => {
    if (!id) {
      return;
    } else {
      UserService.getPoD(id)
        .then((response) => {
          setOrderDetails(response.data);
        })
        .catch((e) => {
          console.log(e);
        });
    }
  };

  const queryPoInfo = ({ selectedRows }) => {
    setCurrPOH(selectedRows[0]);
    getShopOrderD(selectedRows[0]?.phd_ID);
  };

  const queryTransInfo = ({ selectedRows }) => {
    setCurrTrans(selectedRows[0]);
    fetchShopTransferDetails(selectedRows[0]?.sth_ID);
  };

  const fetchPolNo = (e, code, refNo, func) => {
    e.preventDefault();
    if (!gaaH.deliveryNoteDate && !gaaH.consignmentDate && refNo !== "SHOP-SOILED") {
      customAlert(
        "Delivery Note Date and consignment Date can not be null, Please fill atleast one",
        "warning"
      );
    } else {
      setLoading(false);
      var data = {
        cmpId: cmpId,
        transType: "GAA",
        branchCode: code,
        transDate: moment(new Date()).format("YYYY-MM-DD"),
      };
      UserService.getPolNo(data)
        .then((res) => {
          createGAA(res.data, code, refNo, func);
        })
        .catch((e) => {
          console.log(e);
        });
    }
  };

  const fetchSystemId = (k, j, func) => {
    var data = {
      cmpId: cmpId,
      transType: "ISN",
      branchCode: k.stockCode,
      transDate: moment(new Date()).format("YYYY-MM-DD"),
    };
    UserService.getPolNo(data)
      .then((res) => {
        var data = {
          gaadNo: j.gaadNo,
          cmpId: cmpId,
          ioType: "I",
          itemSerialNumber: k.itemSerialNumber,
          branchCode: k.branchCode,
          branchName: k.branchName,
          stockCode: k.stockCode,
          stockDescription: k.stockDescription,
          datePurchased: k.datePurchased,
          supplierCode: k.supplierCode,
          supplierName: k.supplierName,
          gaaNo: j.gaaNo,
          itemSystemSerialNo: res.data,
        };
        UserService.postGap(data)
          .then((response) => {
            console.log(response.data);
          })
          .catch((e) => {
            console.log(e);
            setLoading(false);
            customAlert("GAA particulars could not be Generated", "error");
          });
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const createGAA = (num, code, refNo, func) => {
    var data = {
      cmpId: cmpId,
      gaaNo: num,
      gaaDate: gaaH.oldGaaDate ? gaaH.oldGaaDate : moment(new Date()).format("YYYY-MM-DD"),
      phdId: func === "APR" ? currPOH.phd_ID : "",
      poNumber: refNo,
      deliveryNoteNumber: gaaH.deliveryNoteNumber,
      deliveryNoteDate: gaaH.deliveryNoteDate
        ? moment(gaaH.deliveryNoteDate).format("YYYY-MM-DD")
        : "",
      consignmentNoteNumber: gaaH.consignmentNoteNumber,
      consignmentDate: gaaH.consignmentDate
        ? moment(gaaH.consignmentDate).format("YYYY-MM-DD")
        : "",
      remarks: gaaH.remarks,
      oldGaaNumber: gaaH.oldGaaNumber,
      createdBy: user.username,
      consignmentNoteUrl: cnUrl,
      deliveryNoteUrl: dnUrl,
      branchCode: code,
      sthId: func === "TAPR" ? currTrans.sth_ID : "",
    };
    UserService.postGaaH(data)
      .then((res) => {
        if (func === "APR") {
          attachGaaItems(res.data.gaaNo);
        } else if (func === "TAPR") {
          attachGaaTransItems(res.data.gaaNo);
        } else if (func === "SS") {
          attachGaaSSItems(res.data.gaaNo);
        } else return;
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
        customAlert("GAA header could not Generated", "error");
      });
  };

  const attachGaaItems = (id) => {
    orderDetails.map(async (d, index, row) => {
      var data = {
        gaaNo: id,
        cmpId: cmpId,
        rqdId: d.rqd_ID,
        stockCode: d.stock_CODE,
        quantityDelivered: d.quantity,
        quantityRecieved: d.total_COST,
        quantityRejected: d.total_AMOUNT,
        remarks: d.comments,
        createdBy: user.username,
      };
      await UserService.postGaaD(data)
        .then((response) => {
          if (index + 1 === row.length) {
            UserService.getGaaDByGaaNo(response.data.gaaNo)
              .then((res) => {
                attachGapItems(res.data);
              })
              .catch((e) => {
                console.log(e);
                setLoading(false);
                customAlert("GAA Details could not be fetched", "error");
              });
          }
        })
        .catch((e) => {
          console.log(e);
          setLoading(false);
          customAlert("GAA Details could not be Generated", "error");
        });
    });
  };

  const attachGaaTransItems = (id) => {
    checkedItems.map(async (d, index, row) => {
      var data = {
        gaaNo: id,
        cmpId: cmpId,
        stockCode: d.stock_CODE,
        quantityDelivered: sums.filter((q) => q.stock_CODE === d.stock_CODE)[0]
          ?.quantity,
        quantityRecieved: d.quantity,
        quantityRejected: d.total_AMOUNT,
        remarks: d.comments,
        createdBy: user.username,
      };
      await UserService.postGaaD(data)
        .then((response) => {
          if (index + 1 === row.length) {
            UserService.getGaaDByGaaNo(response.data.gaaNo)
              .then((res) => {
                attachGapTransItems(res.data);
              })
              .catch((e) => {
                console.log(e);
                setLoading(false);
                customAlert("GAA Details could not be fetched", "error");
              });
          }
        })
        .catch((e) => {
          console.log(e);
          setLoading(false);
          customAlert("GAA Details could not be Generated", "error");
        });
    });
  };

  const attachGaaSSItems = async (id) => {
    var data = {
      gaaNo: id,
      cmpId: cmpId,
      stockCode: items[0].stockCode,
      quantityDelivered: 1,
      quantityRecieved: 1,
      quantityRejected: 0,
      remarks: "SHOP-SOILED FOR STOCK CODE - " + items[0].stockCode,
      createdBy: user.username,
    };
    await UserService.postGaaD(data)
      .then((response) => {
        UserService.getGaaDByGaaNo(response.data.gaaNo)
          .then((res) => {
            attachGapSSItems(res.data);
          })
          .catch((e) => {
            console.log(e);
            setLoading(false);
            customAlert("GAA Details could not be fetched", "error");
          });
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
        customAlert("GAA Details could not be Generated", "error");
      });
  };

  const attachGapItems = (resData) => {
    let lastItems = items.slice(0, -1);
    let i = 0;
    for (var j = 0; j < resData.length; j++) {
      for (var k = 0; k < lastItems.length; k++) {
        i = i + 1;
        if (lastItems[k].rqdId === resData[j].rqdId) {
          fetchSystemId(lastItems[k], resData[j], "APR");
        }
      }
    }
    if (i >= lastItems.length) {
      const timeout = setTimeout(() => {
        createStkTransH("NEW PURCHASE", "APR", resData[0].gaaNo);
      }, 1000);
      return () => clearTimeout(timeout);
    }
  };

  const attachGapTransItems = (resData) => {
    let i = 0;
    for (var j = 0; j < resData.length; j++) {
      for (var k = 0; k < transParticularItems.length; k++) {
        i = i + 1;
        if (transParticularItems[k].stock_CODE === resData[j].stockCode) {
          var data = {
            gaadNo: resData[j].gaadNo,
            cmpId: cmpId,
            ioType: "I",
            itemSerialNumber: transParticularItems[k].item_SERIAL_NUMBER,
            branchCode: transParticularItems[k].to_BRANCH_CODE,
            branchName: transParticularItems[k].to_BRANCH_NAME,
            stockCode: transParticularItems[k].stock_CODE,
            stockDescription: transParticularItems[k].stock_NAME,
            itemSystemSerialNo: transParticularItems[k].item_SYSTEM_SERIAL_NO,
            gaaNo: resData[j].gaaNo,
          };

          UserService.postGap(data)
            .then((response) => {
              console.log(response);
            })
            .catch((e) => {
              console.log(e);
              setLoading(false);
              customAlert("GAA particulars could not Generated", "error");
            });
        }
      }
    }

    if (i >= transParticularItems.length) {
      const timeout = setTimeout(() => {
        createStkTransH("INTERSHOP TRANSFER", "TAPR", resData[0].gaaNo);
      }, 1000);
      return () => clearTimeout(timeout);
    }
  };

  const attachGapSSItems = (resData) => {
    let lastItems = items.slice(0, -1);
    lastItems.map(async (i, index, row) => {
      var ssno = {
        cmpId: cmpId,
        transType: "ISN",
        branchCode: i.stockCode,
        transDate: moment(new Date()).format("YYYY-MM-DD"),
      };
      UserService.getPolNo(ssno).then((res) => {
        var data = {
          gaadNo: resData[0].gaadNo,
          cmpId: cmpId,
          ioType: "I",
          itemSerialNumber: i.itemSerialNumber,
          branchCode: branchCode,
          branchName: branchName,
          stockCode: i.stockCode,
          stockDescription: i.stockDescription,
          itemSystemSerialNo: res.data,
          gaaNo: resData[0].gaaNo,
          supplierCode: i.supplierCode,
          supplierName: i.supplierName,
        };

        UserService.postGap(data)
          .then((response) => {
            if (index + 1 === row.length) {
              console.log(response.data);
              createStkTransH("SHOP SOILED", "SS", resData[0].gaaNo);
            }
          })
          .catch((e) => {
            console.log(e);
            setLoading(false);
            customAlert("GAA particulars could not Generated", "error");
          });
      });
    });
  };

  const createStkTransH = async (source, func, gaaN) => {
    var data = {
      transReference: gaaN,
      cmpId: cmpId,
      transSource: source,
      remarks: gaaH.remarks,
      createdBy: user.username,
    };
    await UserService.postStkTransH(data)
      .then((response) => {
        UserService.getGapItemsByGaaNo(gaaN)
          .then((res) => {
            if (func === "APR") {
              attachStkTrans(response.data.sthId, res.data, source);
            } else if (func === "TAPR") {
              attachStkTrans(response.data.sthId, res.data, source);
            } else if (func === "SS") {
              attachStkTrans(response.data.sthId, res.data, source);
            } else return;
          })
          .catch((e) => {
            console.log(e);
            alert(e);
            setLoading(false);
          });
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
        customAlert("GAA Stock transaction could not be Generated", "error");
      });
  };

  const attachStkTrans = (sthId, resData, source) => {
    resData.map(async (i, index, row) => {
      var data = {
        sthId: sthId,
        cmpId: cmpId,
        ioType: "I",
        itemSerialNumber: i.itemSerialNumber,
        branchCode: i.branchCode,
        stockCode: i.stockCode,
        transReference: i.gaaNo,
        transSource: source,
        units: 1,
        currencyCode: "KES",
        createdBy: user.username,
        itemSystemSerialNo: i.itemSystemSerialNo,
      };

      await UserService.postStkTransD(data)
        .then((response) => {
          console.log(response.data);
          if (index + 1 === row.length) {
            setGaaH([]);
            customAlert("GAA Generated Successfully", "success");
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
    fetchPosNotInGaa(cmpId, user?.id);
    fetchGAAHVW(cmpId, user?.id);
    fetchShopTransfers(cmpId, user?.id);
    setOrderDetails([]);
    setItems([]);
  };

  const customAlert = (v, w) => {
    Swal.fire({
      text: v,
      icon: w,
    });
  };
  const customAlertEvn = (v, w, e) => {
    e.preventDefault();
    Swal.fire({
      text: v,
      icon: w,
    });
  };

  const checkVal = (e) => {
    e.preventDefault();
    var cmpare;
    var arri = orderDetails.filter(
      (a) =>
        Number(a.total_COST) >
        a.quantity_APPROVED -
          (a.quantity_RECEIVED + a.quantity_REJECTED + Number(a.total_AMOUNT))
    );
    cmpare = orderDetails.filter(
      (a) => Number(a.total_COST) > items.length - 1
    );
    arri.length > 0 || items.length - 1 === 0 || cmpare.length
      ? customAlert(
          "quantity delivered and quantity rejected can not be greater than quantity Pending",
          "warning"
        )
      : sweetAlertHandler("Click ok to generate GAA for this Order", "APR", e);
  };

  const checkVal2 = (e) => {
    e.preventDefault();
    if (items.length < 1) {
      customAlert("No item added", "warning");
    } else if (items.filter((i) => i.itemSerialNumber === "").length > 1) {
      customAlert("Some Serial numbers are blank", "warning");
    } else
      sweetAlertHandler("Click ok to generate GAA for this Order", "SS", e);
  };

  const fetchGAAHVW = (id, id1) => {
    var data = {
      cmpId: id,
      userId: id1,
    };
    UserService.getGaaHVW(data)
      .then((res) => {
        setReceivedGaa(res.data);
        setReceivedGaaH(res.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchGAAHVWItems = ({ selectedRows }) => {
    var data = {
      cmpId: cmpId,
      userId: user?.id,
      poNumber: selectedRows[0]?.po_NUMBER,
    };
    UserService.getGaaHVWItems(data)
      .then((res) => {
        setRelatedGAA(res.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const addItemHandler = () => {
    const id = uid(6);
    setItems((prevItem) => [
      ...prevItem,
      {
        id: id,
        idx: idz + 1,
        stockCode: "",
        rqdId: 0,
        stockDescription: "",
        itemSerialNumber: "",
        branchName: currPOH.branch_NAME,
        supplierName: currPOH.supplier_NAME,
        datePurchased: currPOH.order_DATE,
        branchCode: currPOH.branch_CODE,
        supplierCode: currPOH.supplier_CODE,
      },
    ]);
  };

  const addItemHandler2 = () => {
    const id = uid(6);
    setItems((prevItem) => [
      ...prevItem,
      {
        id: id,
        idx: idz + 1,
        stockCode: "",
        rqdId: 0,
        stockDescription: "",
        itemSerialNumber: "",
        branchName: "",
        supplierName: "",
        branchCode: "",
        supplierCode: "",
      },
    ]);
  };

  const deleteItemHandler = (id) => {
    setItems((prevItem) => prevItem.filter((item) => item.id !== id));
    setIdz(idz - 1);
  };

  const edtiItemHandler = (event) => {
    const editedItem = {
      id: event.target.id,
      name: event.target.name,
      value: event.target.value,
    };

    const newItems = items.map((items) => {
      for (const key in items) {
        if (key === editedItem.name && items.id === editedItem.id) {
          items[key] = editedItem.value;
        }
      }
      return items;
    });
    setItems(newItems);
  };

  const setNewValues = ({ selectedRows }) => {
    let thItems = items.slice(0, -1);
    if (
      Number(selectedRows[0]?.total_COST) >
      thItems.filter(
        (p) =>
          p.stockCode === selectedRows[0]?.stock_CODE &&
          p.rqdId === selectedRows[0]?.rqd_ID
      ).length
    ) {
      const newState = items;
      let el = newState.map((item) => {
        if (item.stockCode === "") {
          item.rqdId = selectedRows[0]?.rqd_ID;
          item.stockCode = selectedRows[0]?.stock_CODE;
          item.stockDescription = selectedRows[0]?.stock_NAME;
          item.branchName = currPOH.branch_NAME;
          item.supplierName = currPOH.supplier_NAME;
          item.datePurchased = currPOH.order_DATE;
          item.branchCode = currPOH.branch_CODE;
          item.supplierCode = currPOH.supplier_CODE;
        }
        return item;
      });
      setItems(el);

      addItemHandler();
    } else {
      customAlert(
        "Check quantity received to attach more items for this stock or select another stock",
        "warning"
      );
    }
  };
  const setNewValues2 = (row) => {
    const newState = items;
    let el = newState.map((item) => {
      if (selectedProduct) {
        item.stockCode = row.stockCode;
        item.stockDescription = row.stockName;
        item.branchName = branchName;
        item.supplierName = supplierName;
        item.supplierCode = row.supplierCode;
      }
      return item;
    });
    setItems(el);

    addItemHandler2();
  };

  const uploadAttachment = (e, s) => {
    UserService.uploadFile(e.target.files[0])
      .then((response) => {
        s(response.data.fileDownloadUri);
      })
      .catch((e) => {
        console.log(e);
        customAlert("could not upload the document", "warning");
      });
  };

  const fetchShopTransfers = (id, id2) => {
    var data = { cmpId: id, userId: id2, approvalStatus: "APPROVED" };
    UserService.getShopTransfers(data)
      .then((response) => {
        setShopTransfer(response.data);
        setShopTransferH(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchShopTransferDetails = (id) => {
    var data = { cmpId: cmpId, sthId: id };
    if (!id) {
      return;
    } else {
      UserService.getShopTransferDetails(data)
        .then((response) => {
          setShopTransferDetail(response.data);
          setSums([
            ...response.data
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
        })
        .catch((e) => {
          console.log(e);
        });
    }
  };

  const setCurrTr = ({ selectedRows }) => {
    setTransParticularItems(selectedRows);
    setCheckedItems([
      ...selectedRows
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
  };

  const filterOrderDetails = () => {
    setOrderDetails(
      orderDetails.filter(
        (d) =>
          d.quantity_APPROVED - (d.quantity_RECEIVED + d.quantity_REJECTED) > 0
      )
    );
  };

  const showRejectedPos = () => {
    var data = {
      cmpId: cmpId,
      phdId: currPOH?.phd_ID,
      purchaseType: "Purchase",
      status: "APPROVED",
    };
    UserService.getRejectedPoGaas(data)
      .then((res) => {
        setRejectedPos(res.data);
        setRejectedPosModal(true);
      })
      .catch((e) => {});
  };

  const showRejectedTransfers = () => {
    var data = {
      cmpId: cmpId,
      phdId: currTrans?.sth_ID,
      purchaseType: "Transfer",
      status: "APPROVED",
    };
    UserService.getRejectedPoGaas(data)
      .then((res) => {
        setRejectedTransfers(res.data);
        setRejectedTransfersModal(true);
      })
      .catch((e) => {});
  };

  const fetchGapByGaadNo = (gaadNo) => {
    UserService.getGapByGaadNo(gaadNo)
      .then((res) => {
        setRelatedGAAParticulars(res.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const showGaaParticulars = (row) => {
    fetchGapByGaadNo(row.gaad_NO);
    setOpenGP(true);
  };

  const showProducts = (id, id2) => {
    UserService.getSupplierStocks(id, id2)
      .then((response) => {
        setSupplierProduct(response.data);
      })
      .catch((e) => {
        console.log(e);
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

  const getUserShops = (id, id2) => {
    ShopService.getReqShops(id, id2)
      .then((response) => {
        setBranches(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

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
    <>
      <Session />
      <Card className={`user-profile mb-1`}>
        <>
          <Row>
            <ul
              className="nav nav-tabs profile-tabs nav-fill mt-0"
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
                    setToggle("home-tab");
                  }}
                  id="home-tab"
                >
                  <i className="feather icon-package mr-2 px-2 text-primary" />
                  Not Received
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  to="#"
                  className={
                    activeProfileTab === "approved"
                      ? profileTabActiveClass
                      : profileTabClass
                  }
                  style={{ color: "red" }}
                  onClick={() => {
                    setActiveProfileTab("approved");
                    setToggle("approved");
                  }}
                  id="approved-tab"
                >
                  <i className="feather icon-arrow-down mr-2 px-2 text-success" />
                  Received
                </Link>
              </li>
            </ul>
          </Row>
        </>
      </Card>
      <div className="tab-content">
        <div
          className={
            activeProfileTab === "home"
              ? profilePanActiveClass
              : profilePanClass
          }
          id="home"
        >
          <Row>
            <div className="fieldset-frame-g2">
              <Row className="p-1">
                <Col
                  className={`legend text-secondary mt-3 p-2 mx-3 text-center ${
                    isDiv ? "ins-capsule-g1" : "ins-capsule-g2"
                  }`}
                  style={{ cursor: "pointer" }}
                  onClick={() => {
                    setIsDiv(true);
                    setIsDiv2(false);
                    setIsDiv3(false);
                  }}
                >
                  New Purchase Orders
                </Col>
                <Col
                  className={`legend text-secondary mt-3 p-2 mx-3 text-center ${
                    isDiv2 ? "ins-capsule-g1" : "ins-capsule-g2"
                  }`}
                  style={{ cursor: "pointer" }}
                  onClick={() => {
                    setIsDiv(false);
                    setIsDiv2(true);
                    setIsDiv3(false);
                  }}
                >
                  Inter-Shop Transfer Orders
                </Col>
                <Col
                  className={`legend text-secondary mt-3 p-2 mx-3 text-center ${
                    isDiv3 ? "ins-capsule-g1" : "ins-capsule-g2"
                  }`}
                  style={{ cursor: "pointer" }}
                  onClick={() => {
                    setIsDiv(false);
                    setIsDiv2(false);
                    setIsDiv3(true);
                    setItems([]);
                  }}
                >
                  Shop Soiled items
                </Col>
                <Col>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search..."
                    autoFocus
                    value={searchAppPOHInfo}
                    onChange={(e) => setAppPOHInfo(e.target.value)}
                  />
                </Col>
              </Row>
              {isDiv ? (
                <Row>
                  <DataTable
                    columns={approvedpo}
                    data={appOrdersH}
                    dense
                    fixedHeader
                    pagination
                    striped
                    bordered
                    selectableRows
                    selectableRowsSingle
                    selectableRowsHighlight
                    selectableRowSelected={defaultSelectedRows}
                    onSelectedRowsChange={(row) => queryPoInfo(row)}
                    // onRowClicked={(row) => {setCurrId(row.hdeskId); setCurrPending(row)}}
                    highlightOnHover
                    size="sm"
                    paginationPerPage={5}
                    paginationRowsPerPageOptions={[5, 10, 15]}
                    // subHeader
                    // subHeaderComponent={
                    //   <input
                    //     type="text"
                    //     className="form-control w-25"
                    //     placeholder="Search..."
                    //     autoFocus
                    //     value={searchAppPOHInfo}
                    //     onChange={(e) => setAppPOHInfo(e.target.value)}
                    //   />
                    // }
                    customStyles={estilos}
                    // conditionalRowStyles={rowStyle}
                    // subHeader
                    // subHeaderComponent={

                    // }
                  ></DataTable>
                </Row>
              ) : (
                <></>
              )}
              {isDiv2 ? (
                <Row>
                  <DataTable
                    columns={TransferCol}
                    data={shopTransferH}
                    dense
                    fixedHeader
                    pagination
                    striped
                    bordered
                    selectableRows
                    selectableRowsSingle
                    selectableRowsHighlight
                    selectableRowSelected={defaultSelectedRows}
                    onSelectedRowsChange={(row) => queryTransInfo(row)}
                    // onRowClicked={(row) => {setCurrId(row.hdeskId); setCurrPending(row)}}
                    highlightOnHover
                    size="sm"
                    paginationPerPage={5}
                    paginationRowsPerPageOptions={[5, 10, 15]}
                    // subHeader
                    // subHeaderComponent={
                    //   <input
                    //     type="text"
                    //     className="form-control w-25"
                    //     placeholder="Search..."
                    //     autoFocus
                    //     value={searchAppPOHInfo}
                    //     onChange={(e) => setAppPOHInfo(e.target.value)}
                    //   />
                    // }
                    customStyles={estilos}
                    // conditionalRowStyles={rowStyle}
                    // subHeader
                    // subHeaderComponent={

                    // }
                  ></DataTable>
                </Row>
              ) : (
                <></>
              )}
            </div>
          </Row>
          {isDiv ? (
            <Row>
              <Row>
                <Col>
                  <hr className="my-2" />
                </Col>
              </Row>
              <Row>
                <Col md={2}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="applicationDate">
                      <small className="text-danger">* </small>Order Number
                    </label>
                    <input
                      type="text"
                      className="form-ins-input-s"
                      name="eventDate"
                      value={currPOH ? currPOH.po_NUMBER : ""}
                      readOnly
                    />
                  </div>
                </Col>
                <Col md={2}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="applicationDate">
                      <small className="text-danger">* </small>Order Date
                    </label>
                    <input
                      type="text"
                      className="form-ins-input-s"
                      name="orderDate"
                      value={
                        currPOH?.order_DATE
                          ? moment(currPOH?.order_DATE).format("MM/DD/YYYY")
                          : ""
                      }
                      onChange={handleInputChange}
                      readOnly
                    />
                  </div>
                </Col>
                <Col md={4}>
                  <Row>
                    <label className="lb-md">
                      <small className="text-danger">* </small>Supplier
                    </label>
                    <Col md={3}>
                      <input
                        className="form-ins-input-s"
                        id="supplierCode"
                        name="supplierCode"
                        value={currPOH ? currPOH.supplier_CODE : ""}
                        readOnly
                      />
                    </Col>
                    <Col md={9}>
                      <input
                        className="form-ins-input-s"
                        id="supplierName"
                        name="supplierName"
                        value={currPOH ? currPOH.supplier_NAME : ""}
                        readOnly
                      />
                    </Col>
                  </Row>
                </Col>

                <Col md={4}>
                  <Row>
                    <label className="lb-md">
                      <small className="text-danger">* </small>Shop
                    </label>
                    <Col md={3}>
                      <input
                        className="form-ins-input-s"
                        id="branchCode"
                        name="branchCode"
                        value={currPOH ? currPOH.branch_CODE : ""}
                        readOnly
                      />
                    </Col>
                    <Col md={9}>
                      <input
                        className="form-ins-input-s"
                        id="branchName"
                        name="branchName"
                        value={currPOH ? currPOH.branch_NAME : ""}
                        readOnly
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row>
                <Col>
                  <hr className="my-2" />
                </Col>
              </Row>
              <Row className="">
                <Col>
                  <div className="fieldset mt-2">
                    <div
                      className="legend text-secondary"
                      style={{ fontSize: "10px" }}
                    >
                      ORDERED PRODUCTS
                    </div>
                    <DataTable
                      columns={colOrderItems}
                      data={orderDetails}
                      dense
                      fixedHeader
                      pagination
                      striped
                      bordered
                      // selectableRows
                      // selectableRowsSingle
                      // selectableRowsHighlight
                      // selectableRowSelected={defaultSelectedRows}
                      // onSelectedRowsChange={(row) => setCurr(row)}
                      // onRowClicked={(row) => {setCurrId(row.hdeskId); setCurrPending(row)}}
                      highlightOnHover
                      size="sm"
                      paginationPerPage={5}
                      paginationRowsPerPageOptions={[5, 10, 15]}
                      customStyles={estilos}
                      subHeader
                      subHeaderComponent={
                        orderDetails.length ? (
                          <div>
                            {currPOH?.rejections_YN === "YES" && (
                              <Button
                                variant={"outline-primary"}
                                className={`text-capitalize text-small mx-1`}
                                size="sm"
                                style={{
                                  fontSize: "10px",
                                  backgroundColor: "#a30f20",
                                  color: "white",
                                }}
                                onClick={() => {
                                  showRejectedPos();
                                }}
                              >
                                View Rejections
                              </Button>
                            )}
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
                                setOpen(true);
                                filterOrderDetails();
                              }}
                            >
                              Receive Products
                            </Button>
                          </div>
                        ) : (
                          ""
                        )
                      }
                    ></DataTable>
                  </div>
                </Col>
              </Row>
            </Row>
          ) : (
            <></>
          )}
          {isDiv2 ? (
            <Row>
              <Row>
                <Col>
                  <hr className="my-2" />
                </Col>
              </Row>
              <Row>
                <Col md={2}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="applicationDate">
                      <small className="text-danger">* </small>Transfer Invoice
                      Number
                    </label>
                    <input
                      type="text"
                      className="form-ins-input-s"
                      name="eventDate"
                      value={currTrans ? currTrans.invoice_NUMBER : ""}
                      readOnly
                    />
                  </div>
                </Col>
                <Col md={2}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="applicationDate">
                      <small className="text-danger">* </small>Process Date
                    </label>
                    <input
                      type="text"
                      className="form-ins-input-s"
                      name="orderDate"
                      value={
                        currTrans?.process_DATE
                          ? moment(currTrans?.process_DATE).format("MM/DD/YYYY")
                          : ""
                      }
                      onChange={handleInputChange}
                      readOnly
                    />
                  </div>
                </Col>
                <Col md={4}>
                  <Row>
                    <label className="lb-md">
                      <small className="text-danger">* </small>From Shop
                    </label>
                    <Col md={3}>
                      <input
                        className="form-ins-input-s"
                        id="supplierCode"
                        name="supplierCode"
                        value={currTrans ? currTrans.from_BRANCH_CODE : ""}
                        readOnly
                      />
                    </Col>
                    <Col md={9}>
                      <input
                        className="form-ins-input-s"
                        id="supplierName"
                        name="supplierName"
                        value={currTrans ? currTrans.from_BRANCH_NAME : ""}
                        readOnly
                      />
                    </Col>
                  </Row>
                </Col>

                <Col md={4}>
                  <Row>
                    <label className="lb-md">
                      <small className="text-danger">* </small>To Shop
                    </label>
                    <Col md={3}>
                      <input
                        className="form-ins-input-s"
                        id="branchCode"
                        name="branchCode"
                        value={currTrans ? currTrans.to_BRANCH_CODE : ""}
                        readOnly
                      />
                    </Col>
                    <Col md={9}>
                      <input
                        className="form-ins-input-s"
                        id="branchName"
                        name="branchName"
                        value={currTrans ? currTrans.to_BRANCH_NAME : ""}
                        readOnly
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row>
                <Col>
                  <hr className="my-2" />
                </Col>
              </Row>
              <Row className="">
                <Col>
                  <div className="fieldset mt-2">
                    <div
                      className="legend text-secondary"
                      style={{ fontSize: "10px" }}
                    >
                      TRANSFERED PRODUCTS
                    </div>
                    <DataTable
                      columns={TransferDetailSumCol}
                      data={sums}
                      dense
                      fixedHeader
                      pagination
                      striped
                      bordered
                      // selectableRows
                      // selectableRowsSingle
                      // selectableRowsHighlight
                      // selectableRowSelected={defaultSelectedRows}
                      // onSelectedRowsChange={(row) => setCurr(row)}
                      // onRowClicked={(row) => {setCurrId(row.hdeskId); setCurrPending(row)}}
                      highlightOnHover
                      size="sm"
                      paginationPerPage={5}
                      paginationRowsPerPageOptions={[5, 10, 15]}
                      customStyles={estilos}
                      subHeader
                      subHeaderComponent={
                        sums.length ? (
                          <div>
                            {currTrans?.rejections_YN === "YES" && (
                              <Button
                                variant={"outline-primary"}
                                className={`text-capitalize text-small mx-1`}
                                size="sm"
                                style={{
                                  fontSize: "10px",
                                  backgroundColor: "#a30f20",
                                  color: "white",
                                }}
                                onClick={() => {
                                  showRejectedTransfers();
                                }}
                              >
                                View Rejections
                              </Button>
                            )}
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
                                setIsOpen(true);
                              }}
                            >
                              Receive Products
                            </Button>
                          </div>
                        ) : (
                          ""
                        )
                      }
                    ></DataTable>
                  </div>
                </Col>
              </Row>
            </Row>
          ) : (
            <></>
          )}
          {isDiv3 ? (
            <Row>
              <form onSubmit={(e) => checkVal2(e)}>
                <Row>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">Delivery Note Number</label>
                      <input
                        type="text"
                        className="form-ins-input-s"
                        name="deliveryNoteNumber"
                        onChange={handleInputChange2}
                      />
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">Delivery Note Date</label>
                      <input
                        type="date"
                        className="form-ins-input-s"
                        name="deliveryNoteDate"
                        onChange={handleInputChange2}
                      />
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">Consignment Number</label>
                      <input
                        type="text"
                        className="form-ins-input-s"
                        name="consignmentNoteNumber"
                        onChange={handleInputChange2}
                      />
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">Consignment Date</label>
                      <input
                        type="date"
                        className="form-ins-input-s"
                        name="consignmentDate"
                        onChange={handleInputChange2}
                      />
                    </div>
                  </Col>
                </Row>
                <Row className="form-group pb-2 fill">
                  <Col md={6}>
                    <Row>
                      <div className="form-group pb-2 fill">
                        <label className="lb-md">Remarks</label>
                        <textarea
                          className="form-ins-input-s"
                          name="remarks"
                          rows="5"
                          placeholder="remarks"
                          onChange={handleInputChange2}
                        />
                      </div>
                    </Row>
                    <Row>
                      <div className="form-group pb-2 fill col">
                        <label className="lb-md">Old GAA Number</label>
                        <input
                          type="text"
                          className="form-ins-input-s"
                          name="oldGaaNumber"
                          onChange={handleInputChange2}
                        />
                      </div>
                      <div className="form-group pb-2 fill col">
                        <label className="lb-md">Old GAA Date</label>
                        <input
                          type="date"
                          className="form-ins-input-s"
                          name="oldGaaDate"
                          onChange={handleInputChange2}
                        />
                      </div>
                      <div className="form-group fill pb-2 headerwrap col">
                        <label className="lb-md">Select Stock</label>
                        <Select
                          styles={styles}
                          className="react-select-container form-ins-input-s2 headerwrap"
                          classNamePrefix="react-select"
                          name="userName"
                          id="userName"
                          options={[
                            { value: "", label: "Type to Search" },
                            ...supplierProduct.map((option) => ({
                              value: option,
                              label: `${option.stockCode} - ${option.stockName}`,
                            })),
                          ]}
                          onChange={(e) => {
                            try {
                              setSelectedProduct(e.value);
                              setNewValues2(e.value);
                              setIdz(idz + 1);
                              setSuppliername(
                                supplierInfo.find(
                                  (s) => s.supplierCode === e.value.supplierCode
                                )?.supplierName
                              );
                            } catch (error) {
                              console.error(
                                "Error parsing selected option:",
                                error
                              );
                            }
                          }}
                          isDisabled={items.length > 1}
                          placeholder="Select stock"
                        />
                      </div>
                    </Row>
                  </Col>

                  <Col md={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md">Attach Consignment Note</label>
                      <input
                        type="file"
                        className="form-ins-input-s"
                        id="consignmentNoteUrl"
                        name="consignmentNoteUrl"
                        onChange={(e) => uploadAttachment(e, setCnUrl)}
                      />
                    </div>
                    <div className="form-group fill pb-2">
                      <label className="lb-md">Attach Delivery Note</label>
                      <input
                        type="file"
                        className="form-ins-input-s"
                        id="deliveryNoteUrl"
                        name="deliveryNoteUrl"
                        onChange={(e) => uploadAttachment(e, setDnUrl)}
                      />
                    </div>
                    <div className="form-group fill pb-2 headerwrap col mt-2">
                      {/* <label className="lb-md">Select Stock</label> */}
                      <Select
                        styles={styles}
                        className="react-select-container form-ins-input-s2 headerwrap"
                        classNamePrefix="react-select"
                        name="userName"
                        id="userName"
                        options={[
                          { value: "", label: "Type to Search" },
                          ...branches.map((option) => ({
                            value: option,
                            label: `${option.branch_CODE} - ${option.branch_NAME}`,
                          })),
                        ]}
                        onChange={(e) => {
                          try {
                            setBranchName(e.value.branch_NAME);
                            setBranchCode(e.value.branch_CODE);
                          } catch (error) {
                            console.error(
                              "Error parsing selected option:",
                              error
                            );
                          }
                        }}
                        isDisabled={items.length > 1}
                        placeholder={
                          <div className="text-danger">Select a branch</div>
                        }
                      />
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">
                        Means of Dispatch
                      </label>
                      <Form.Select
                        className="form-ins-input-s"
                        name="dispatcherCode"
                        onChange={handleInputChange2}
                      >
                        <option value={""}>Select</option>
                        <option value={"DK Kimani"}>DK Kimani</option>
                        <option value={"G4S"}>G4S</option>
                        <option value={"SPEEDAF"}>SPEEDAF</option>
                        <option value={"OTHERS"}>OTHERS</option>
                      </Form.Select>
                    </div>
                    <div className="form-group fill pb-2">
                      <label className="lb-md">Other Attachments</label>
                      <input
                        type="file"
                        className="form-ins-input-s"
                        id="otherAttachUrl"
                        name="otherAttachUrl"
                        onChange={(e) => uploadAttachment(e, setDnUrl)}
                      />
                    </div>
                  </Col>
                </Row>
                <Row className="mb-2">
                  <Col>
                    <div className="fieldset mt-2">
                      <div
                        className="legend text-secondary"
                        style={{ fontSize: "10px" }}
                      >
                        <small className="text-danger">* </small>STOCK ITEMS
                      </div>
                      <hr className="my-2" />
                      <div>
                        <Table responsive>
                          <thead>
                            <tr>
                              {/* <th className="text-center">Id</th> */}
                              <th>Item Code</th>
                              <th>Item Description</th>
                              <th>Item Serial Number</th>
                              <th>Shop</th>
                              <th>Supplier</th>
                              <th className="text-center">ACTION</th>
                            </tr>
                          </thead>
                          <tbody>
                            {items.map((item) =>
                              item.stockCode ? (
                                <OrderItem2
                                  key={item.id}
                                  id={item.id}
                                  idx={item.idx}
                                  branchName={item.branchName}
                                  stockCode={item.stockCode}
                                  stockDescription={item.stockDescription}
                                  itemSerialNumber={item.itemSerialNumber}
                                  supplierName={item.supplierName}
                                  onDeleteItem={deleteItemHandler}
                                  onEdtiItem={edtiItemHandler}
                                />
                              ) : null
                            )}
                          </tbody>
                        </Table>
                      </div>
                      <div className="sticky-top py-md-2 pt-xl-4 text-primary">
                        <i
                          className="feather icon-plus"
                          style={{ cursor: "pointer" }}
                          onClick={() => {
                            if (selectedProduct && branchName) {
                              setNewValues2(selectedProduct);
                              setIdz(idz + 1);
                            } else
                              customAlert(
                                "Either the stock or branch is not selected",
                                "error"
                              );
                          }}
                        >
                          {" "}
                          <span className="txt">Add Item</span>
                        </i>
                      </div>
                    </div>
                  </Col>
                </Row>

                <Row>
                  <Col md={5}></Col>
                  <Col md={3}>
                    <Button
                      type="submit"
                      className="ins-btn-main-blue-lt"
                      disabled={loading}
                    >
                      {loading ? "Receiving Goods..." : "Receive Goods"}
                    </Button>
                  </Col>
                  <Col md={4}></Col>
                </Row>
              </form>
            </Row>
          ) : (
            <></>
          )}
        </div>
        <div
          className={
            activeProfileTab === "approved"
              ? profilePanActiveClass
              : profilePanClass
          }
          id="approved"
        >
          <div className="fieldset">
            <DataTable
              columns={receivedG}
              data={receivedGaaH}
              dense
              fixedHeader
              pagination
              striped
              bordered
              highlightOnHover
              size="sm"
              selectableRows
              selectableRowsSingle
              selectableRowsHighlight
              selectableRowSelected={defaultSelectedRows}
              onSelectedRowsChange={(row) => fetchGAAHVWItems(row)}
              // onRowClicked={(row) => {setCurrId(row.hdeskId); setCurrPending(row)}}
              // paginationPerPage={15}
              // paginationRowsPerPageOptions={[15, 20, 25]}
              subHeader
              subHeaderComponent={
                <input
                  type="text"
                  className="form-control w-25"
                  placeholder="Search..."
                  autoFocus
                  value={searchGaaRInfo}
                  onChange={(e) => setSearchGaaRInfo(e.target.value)}
                />
              }
              customStyles={estilos}
              // conditionalRowStyles={rowStyle}
              // subHeader
              // subHeaderComponent={

              // }
            ></DataTable>
          </div>

          <div className="fieldset mt-3">
            <div className="legend text-secondary" style={{ fontSize: "10px" }}>
              RELATED GAAS
            </div>
            <DataTable
              columns={receivedRG}
              data={relatedGAA}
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
        </div>
      </div>
      {/* ----modal starts here---- */}
      <Modal
        size="xl"
        show={open}
        backdrop="static"
        onHide={() => {
          setOpen(false);
          setItems([]);
          setGaaH([]);
          fetchPosNotInGaa(cmpId, user?.id);
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">{"Receiving Order"}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          {loading && <Spinner animation="border" variant="info" />}
          <form onSubmit={(e) => checkVal(e)}>
            <Row>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">Delivery Note Number</label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="deliveryNoteNumber"
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">Delivery Note Date</label>
                  <input
                    type="date"
                    className="form-ins-input-s"
                    name="deliveryNoteDate"
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">Consignment Number</label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="consignmentNoteNumber"
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">Consignment Date</label>
                  <input
                    type="date"
                    className="form-ins-input-s"
                    name="consignmentDate"
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>
            </Row>
            <Row className="form-group pb-2 fill">
              <Col md={6}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">Remarks</label>
                  <textarea
                    className="form-ins-input-s"
                    name="remarks"
                    rows="5"
                    placeholder="remarks"
                    onChange={handleInputChange2}
                  />
                </div>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">Old GAA Number</label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="oldGaaNumber"
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>

              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md">Attach Consignment Note</label>
                  <input
                    type="file"
                    className="form-ins-input-s"
                    id="consignmentNoteUrl"
                    name="consignmentNoteUrl"
                    onChange={(e) => uploadAttachment(e, setCnUrl)}
                  />
                </div>
                <div className="form-group fill pb-2">
                  <label className="lb-md">Attach Delivery Note</label>
                  <input
                    type="file"
                    className="form-ins-input-s"
                    id="deliveryNoteUrl"
                    name="deliveryNoteUrl"
                    onChange={(e) => uploadAttachment(e, setDnUrl)}
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Transporter
                  </label>
                  <Form.Select
                    className="form-ins-input-s"
                    name="transporter"
                    onChange={handleInputChange2}
                    required
                  >
                    <option value={currPOH?.dispatcher_CODE}>
                      {currPOH?.dispatcher_CODE}
                    </option>
                  </Form.Select>
                </div>
                <div className="form-group fill pb-2">
                  <label className="lb-md">Other Attachments</label>
                  <input
                    type="file"
                    className="form-ins-input-s"
                    id="otherAttachUrl"
                    name="otherAttachUrl"
                    onChange={(e) => uploadAttachment(e, setDnUrl)}
                  />
                </div>
              </Col>
            </Row>

            <Row className="mb-2">
              <Col>
                <div className="fieldset mt-2">
                  <div
                    className="legend text-secondary"
                    style={{ fontSize: "10px" }}
                  >
                    PRODUCTS ORDERED
                  </div>
                  <DataTable
                    columns={colCreateGaa}
                    data={orderDetails}
                    dense
                    fixedHeader
                    // pagination
                    striped
                    bordered
                    selectableRows
                    selectableRowsSingle
                    selectableRowsHighlight
                    selectableRowSelected={defaultSelectedRows}
                    onSelectedRowsChange={(row) => setCurrRow(row)}
                    // onRowClicked={(row) => {setCurrId(row.hdeskId); setCurrPending(row)}}
                    highlightOnHover
                    size="sm"
                    // paginationPerPage={5}
                    // paginationRowsPerPageOptions={[5, 10, 15]}
                    customStyles={estilos}
                    // conditionalRowStyles={rowStyle}
                  ></DataTable>
                </div>
              </Col>
            </Row>

            <Row className="mb-2">
              <Col>
                <div className="fieldset mt-2">
                  <div
                    className="legend text-secondary"
                    style={{ fontSize: "10px" }}
                  >
                    STOCK ITEMS
                  </div>
                  <hr className="my-2" />
                  <div>
                    <Table responsive>
                      <thead>
                        <tr>
                          {/* <th className="text-center">Id</th> */}
                          <th>Item Code</th>
                          <th>Item Description</th>
                          <th>Item Serial Number</th>
                          <th>Shop</th>
                          <th>Supplier</th>
                          <th>Date Purchased</th>
                          <th className="text-center">ACTION</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((item) =>
                          item.stockCode ? (
                            <OrderItem
                              key={item.id}
                              id={item.id}
                              idx={item.idx}
                              stockCode={item.stockCode}
                              stockDescription={item.stockDescription}
                              itemSerialNumber={item.itemSerialNumber}
                              branchName={currPOH?.branch_NAME}
                              supplierName={currPOH?.supplier_NAME}
                              datePurchased={
                                currPOH?.order_DATE
                                  ? moment(currPOH?.order_DATE).format(
                                      "MM/DD/YYYY"
                                    )
                                  : ""
                              }
                              onDeleteItem={deleteItemHandler}
                              onEdtiItem={edtiItemHandler}
                            />
                          ) : null
                        )}
                      </tbody>
                    </Table>
                  </div>
                  <div className="sticky-top py-md-2 pt-xl-4 text-primary">
                    <i
                      className="feather icon-plus"
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        setNewValues(currRow);
                        setIdz(idz + 1);
                      }}
                    >
                      {" "}
                      <span className="txt">Add Item</span>
                    </i>
                  </div>
                </div>
              </Col>
            </Row>

            <Row>
              <Col md={5}></Col>
              <Col md={3}>
                <Button
                  type="submit"
                  className="ins-btn-main-blue-lt"
                  disabled={loading}
                >
                  {loading ? "Receiving Goods..." : "Receive Goods"}
                </Button>
              </Col>
              <Col md={4}></Col>
            </Row>
          </form>
        </Modal.Body>
      </Modal>

      {/* ----second modal starts here---- */}
      <Modal
        size="xl"
        show={isOpen}
        backdrop="static"
        onHide={() => {
          setIsOpen(false);
          setCheckedItems([]);
          setGaaH([]);
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">{"Receiving Order"}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          {loading && <Spinner animation="border" variant="info" />}
          <form
            onSubmit={(e) =>
              checkedItems.length > 0
                ? sweetAlertHandler(
                    "Click ok to generate GAA for this Order",
                    "TAPR",
                    e
                  )
                : customAlertEvn(
                    "You must check the items to receive",
                    "warning",
                    e
                  )
            }
          >
            <Row>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">Delivery Note Number</label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="deliveryNoteNumber"
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">Delivery Note Date</label>
                  <input
                    type="date"
                    className="form-ins-input-s"
                    name="deliveryNoteDate"
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">Consignment Number</label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="consignmentNoteNumber"
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">Consignment Date</label>
                  <input
                    type="date"
                    className="form-ins-input-s"
                    name="consignmentDate"
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>
            </Row>
            <Row className="form-group pb-2 fill">
              <Col md={6}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">Remarks</label>
                  <textarea
                    className="form-ins-input-s"
                    name="remarks"
                    rows="5"
                    placeholder="remarks"
                    onChange={handleInputChange2}
                  />
                </div>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">Old GAA Number</label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="oldGaaNumber"
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>

              <Col sm={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md">Attach Consignment Note</label>
                  <input
                    type="file"
                    className="form-ins-input-s"
                    id="consignmentNoteUrl"
                    name="consignmentNoteUrl"
                    onChange={(e) => uploadAttachment(e, setCnUrl)}
                  />
                </div>
                <div className="form-group fill pb-2">
                  <label className="lb-md">Attach Delivery Note</label>
                  <input
                    type="file"
                    className="form-ins-input-s"
                    id="deliveryNoteUrl"
                    name="deliveryNoteUrl"
                    onChange={(e) => uploadAttachment(e, setDnUrl)}
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Transporter
                  </label>
                  <Form.Select
                    className="form-ins-input-s"
                    name="transporter"
                    onChange={handleInputChange2}
                    required
                  >
                    <option value={currTrans?.dispatch_METHOD}>
                      {currTrans?.dispatch_METHOD}
                    </option>
                  </Form.Select>
                </div>
                <div className="form-group fill pb-2">
                  <label className="lb-md">Other Attachments</label>
                  <input
                    type="file"
                    className="form-ins-input-s"
                    id="otherAttachUrl"
                    name="otherAttachUrl"
                    onChange={(e) => uploadAttachment(e, setDnUrl)}
                  />
                </div>
              </Col>
            </Row>

            <Row className="mb-2">
              <Col>
                <div className="fieldset mt-2">
                  <div
                    className="legend text-secondary"
                    style={{ fontSize: "10px" }}
                  >
                    STOCK ITEMS
                  </div>
                  <hr className="my-2" />
                  <DataTable
                    columns={TransferDetailsColItems}
                    data={shopTransferDetail}
                    dense
                    fixedHeader
                    pagination
                    striped
                    bordered
                    selectableRows
                    selectableRowsHighlight
                    onSelectedRowsChange={(row) => setCurrTr(row)}
                    highlightOnHover
                    size="sm"
                    paginationPerPage={5}
                    paginationRowsPerPageOptions={[5, 10, 15]}
                    customStyles={estilos}
                  ></DataTable>
                </div>
              </Col>
            </Row>

            <Row className="mb-2">
              <Col>
                <div className="fieldset mt-2">
                  <div
                    className="legend text-secondary"
                    style={{ fontSize: "10px" }}
                  >
                    STOCKS
                  </div>
                  <DataTable
                    columns={TransferDetailsCol}
                    data={checkedItems}
                    dense
                    fixedHeader
                    pagination
                    striped
                    bordered
                    // selectableRows
                    // selectableRowsSingle
                    // selectableRowsHighlight
                    // selectableRowSelected={defaultSelectedRows}
                    // onSelectedRowsChange={(row) => setCurrTr(row)}
                    highlightOnHover
                    size="sm"
                    paginationPerPage={5}
                    paginationRowsPerPageOptions={[5, 10, 15]}
                    customStyles={estilos}
                  ></DataTable>
                </div>
              </Col>
            </Row>

            <Row>
              <Col md={9}></Col>
              <Col>
                <Button
                  type="submit"
                  className="ins-btn-main-blue-lt"
                  disabled={loading}
                >
                  {loading ? "Receiving Goods..." : "Receive Goods"}
                </Button>
              </Col>
            </Row>
          </form>
        </Modal.Body>
      </Modal>
      {/* ----gaa particulars here---- */}
      <Modal
        size="xl"
        show={openGP}
        onHide={() => {
          setRejectedPosModal(false);
          setRejectedPos([]);
          setOpenGP(false);
        }}
        backdrop="static"
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">GAA Items</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div>
            <div className="">
              <Card className="user-profile-list">
                <Card.Body className="p-2">
                  <Row>
                    <Col sm={12}>
                      <DataTable
                        columns={receivedRGP}
                        data={relatedGAAParticulars}
                        dense
                        fixedHeader
                        pagination
                        // paginationPerPage={5}
                        // paginationRowsPerPageOptions={[5, 10, 15]}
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
        </Modal.Body>
      </Modal>

      {rejectedPosModal === true ? (
        <Modal
          size="xl"
          show={rejectedPosModal}
          onHide={() => {
            setRejectedPosModal(false);
            setRejectedPos([]);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">Rejected Items</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div>
              <div className=" card p-3">
                <Card className="user-profile-list">
                  <Card.Body className="p-2">
                    <Row>
                      <Col sm={12}>
                        <DataTable
                          columns={rejectedGaasColumns}
                          data={rejectedPos}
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
            </div>
          </Modal.Body>
        </Modal>
      ) : (
        ""
      )}

      {rejectedTransfersModal === true ? (
        <Modal
          size="xl"
          show={rejectedTransfersModal}
          onHide={() => {
            setRejectedTransfersModal(false);
            setRejectedTransfers([]);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">Rejected Transfers</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div>
              <div className=" card p-3">
                <Card className="user-profile-list">
                  <Card.Body className="p-2">
                    <Row>
                      <Col sm={12}>
                        <DataTable
                          columns={rejectedGaasColumns}
                          data={rejectedTransfers}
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
            </div>
          </Modal.Body>
        </Modal>
      ) : (
        ""
      )}
    </>
  );
};

export default ReceiveGoods;
