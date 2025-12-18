import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Row, Col, Card, Button, Form, Modal } from 'react-bootstrap';
import UserService from '../../services/user-service';
import ShopService from '../../services/shop-service';
import UService from '../../services/cmast-service';
import useAuth from '../../hooks/useAuth';
import DataTable from 'react-data-table-component';
import moment from 'moment';
import Swal from 'sweetalert2';
import axios from 'axios';
import filesaver from 'file-saver';
import PerfectScrollbar from 'react-perfect-scrollbar';
import 'react-perfect-scrollbar/dist/css/styles.css';
import { estilos } from '../../components/Widgets/estilos';
import { API_URLU } from '../../config/constant';
// import { IMGURL } from '../../config/constant';
import '../../views/custom.scss';
import '../../views/custom.css';
import SearchableDropdown from '../../components/Widgets/SearchableDropdown';
import CsvDownloader from 'react-csv-downloader';
import userService from '../../services/user-service';
import shopService from '../../services/shop-service';
import Session from "../../components/Widgets/Session";


const PurchaseOrders = () => {
  const [activeProfileTab, setActiveProfileTab] = useState('home');

  const profileTabClass = 'nav-link text-reset';
  const profileTabActiveClass = 'nav-link text-reset active';

  const profilePanClass = 'tab-pane fade';
  const profilePanActiveClass = 'tab-pane fade show active';
  const { user } = useAuth();
  const navigate = useNavigate();
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const sst_Id = JSON.parse(localStorage.getItem('sstId'));
  const [open, setOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [openM, setOpenM] = useState(false);
  const [openMX, setOpenMX] = useState(false);
  const [openMY, setOpenMY] = useState(false);
  const [openX, setOpenX] = useState(false);
  // const [shops, setShops] = useState([]);
  const [orders, setOrders] = useState([]);
  const [ordersH, setOrdersH] = useState([]);
  const [appOrders, setAppOrders] = useState([]);
  const [appOrdersH, setAppOrdersH] = useState([]);
  const [appOrderSent, setAppOrderSent] = useState([]);
  const [appOrderSentH, setAppOrderSentH] = useState([]);
  const [rejOrders, setRejOrders] = useState([]);
  const [rejOrdersH, setRejOrdersH] = useState([]);
  const [cancelledOrders, setCancelledOrders] = useState([]);
  const [cancelledOrdersH, setCancelledOrdersH] = useState([]);
  const [orderDetails, setOrderDetails] = useState([]);

  const [searchReqInfo, setReqInfo] = useState('');
  const [searchPOHInfo, setPOHInfo] = useState('');
  const [searchAppPOHInfo, setAppPOHInfo] = useState('');
  const [searchAppSentPOHInfo, setAppSentPOHInfo] = useState('');
  const [searchAppRejectPOHInfo, setAppRejectPOHInfo] = useState('');
  const [searchAppCancelPOHInfo, setAppCancelPOHInfo] = useState('');
  const [searchReqSummary, setSearchReqSummary] = useState('');
  const [searchPoSummary, setSearchPoSummary] = useState('');
  const [reqs, setReq] = useState([]);
  const [ReqH, setReqH] = useState([]);
  const [currReqH, setCurrReq] = useState([]);
  const [currPOH, setCurrPOH] = useState([]);
  const [reqD, setReqD] = useState([]);
  const [isDiv, setIsDiv] = useState(true);
  const [isDiv2, setIsDiv2] = useState(false);
  const [searchVisible, setSearchVisible] = useState(true);
  const [reqSummary, setReqSummary] = useState([]);
  const [reqSummaryH, setReqSummaryH] = useState([]);
  const [poSummary, setPoSummary] = useState([]);
  const [poSummaryH, setPoSummaryH] = useState([]);
  const [checkedReq, setCheckedReq] = useState([]);
  const [checkedPos, setCheckedPos] = useState([]);
  const [activeAPPBtn, setactiveAPPBtn] = useState('');
  const [val1, setVal1] = useState('ALL');
  const [val2, setVal2] = useState('ALL');
  const [supplierInfo, setSupplierInfo] = useState([]);
  const [branchInfo, setBranchInfo] = useState([]);
  const [suppName, setSuppName] = useState('');
  const [stockSummary, setStockSummary] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loading2, setLoading2] = useState(false);
  const [newMail, setNewMail] = useState('');
  const [reports, setPoReports] = useState([]);
  const [reportDetails, setReportDetails] = useState([]);
  const [reportDetailsH, setReportDetailsH] = useState([]);
  const [isSelected, setIsSelected] = useState(true);
  const [selectedItems, setSelectedItems] = useState([]);
  const [supplierEmails, setSupplierEmails] = useState([]);
  const [approverDetails, setApproverDetails] = useState([]);
  const [selectedEmails, setSelectedEmails] = useState([]);
  const [reason, setNewCancelReason] = useState('');
  const [poEmails, setPoEmails] = useState([]);
  const [initiate, setInitiate] = useState(false);
  const [approve, setApprove] = useState(false);
  const [viewOnly, setViewOnly] = useState(true);
  const [verify, setVerify] = useState(false);
  const [stockBranchBalances, setStockBranchBalances] = useState([]);
  const [stockBalanceModal, setStockBalanceModal] = useState(false);
  // const [loading, setLoading] = useState(false);

  // const rowStyle = [
  //   {
  //     when: (row) => (id ? row.hdeskId === id : row.hdeskId === firstId),
  //     style: (row) => ({
  //       backgroundColor: row.isSpecial ? 'pink' : '#ccf5ff',
  //       // color: 'white',
  //       '&:hover': {
  //         cursor: 'pointer',
  //         backgroundColor: '#ccf5ff'
  //       }
  //     })
  //   }
  // ];

  const colOrder = [
    {
      name: 'Purchase Order#',
      selector: (row) => row.po_NUMBER,
      sortable: true,
      width: '8rem'
    },
    {
      name: 'Requistion No#',
      selector: (row) => row.rqh_ID,
      sortable: true,
      width: '8rem'
    },
    {
      name: 'Order Date',
      selector: (row) => moment(row?.order_DATE).format('DD-MM-YYYY'),
      sortable: true
    },
    {
      name: 'Order Type',
      selector: (row) => row.po_TYPE,
      sortable: true
    },
    {
      name: 'Shop No.',
      selector: (row) => row.branch_CODE,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Shop Name',
      selector: (row) => row.branch_NAME,
      sortable: true
    },
    {
      name: 'Vendor',
      selector: (row) => row.supplier_NAME,
      sortable: true,
      width: '10rem'
    },
    {
      name: 'Status',
      selector: (row) => <div className="text-warning">{row.approval_STATUS}</div>,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Total PO Amount',
      selector: (row) =>
        row.total_COST ? row.total_COST.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }) : '',
      sortable: true
    },
    {
      name: 'Created By',
      selector: (row) => row.created_BY,
      sortable: true
    },
    {
      name: 'Action',
      selector: (row) => (
        <div>
          {/* <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.approvStatus === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: '#d3e3fd', color: 'white' }}
            onClick={() => {
              queryPoInfo(row, '');
            }}
          >
            Details
          </Button> */}
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.approvStatus === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: '#2dce89', color: 'white' }}
            onClick={() => {
              queryPoInfo(row, 'APR');
            }}
          >
            View Details
          </Button>
        </div>
      )
      // width: '10rem'
    }
  ];

  const setEmailsColumns = [
    {
      name: 'PO Number',
      selector: (row) => row.poNumber,
      sortable: true,
      width: '6rem'
    },
    {
      name: 'E-Mail',
      selector: (row) => row.email,
      sortable: true,
      width: '8rem'
    },
    {
      name: 'Sent On',
      selector: (row) => moment(row.sentDate).format('DD-MM-YYYY HH:mm:ss'),
      sortable: true,
      width: '8rem'
    },

    {
      name: 'Sent By',
      selector: (row) => row.sentBy,
      sortable: true,
      width: '8rem'
    }
  ];

  const colOrderItems = [
    {
      name: 'Req#',
      selector: (row) => row.rqh_ID,
      sortable: true,
      width: '4rem'
    },
    {
      name: 'Item Code',
      selector: (row) => row.stock_CODE,
      sortable: true,
      width: '6rem'
    },
    {
      name: 'Item Name',
      selector: (row) => row.stock_NAME,
      sortable: true,
      width: '15rem'
    },
    {
      name: 'Comments',
      selector: (row) => row.comments,
      sortable: true,
      width: '6rem'
    },
    {
      name: 'Qty',
      selector: (row) => row.quantity,
      sortable: true,
      width: '4rem'
    },
    {
      name: 'Qty Approved',
      selector: (row) => (
        <div>
          {' '}
          <input
            autoFocus
            type="number"
            min={0}
            max={row.quantity}
            className="form-control form-control-sm"
            style={{ border: '1px', borderColor: '#436396' }}
            name="quantity_APPROVED"
            value={
              row.multStatus === 'REJECTED' ? 0 : orderDetails.quantity_APPROVED ? orderDetails.quantity_APPROVED : row.quantity_APPROVED
            }
            onChange={(e) => handleInputChange2(e, row)}
            placeholder="0"
            readOnly={!activeAPPBtn || row.multStatus === 'REJECTED'}
          />
        </div>
      ),
      sortable: true,
      width: '7rem'
    },
    !activeAPPBtn
      ? {
        name: 'Approval Status',
        selector: (row) => (
          <div className={`${row.approval_STATUS === 'APPROVED' ? 'text-success' : 'text-danger'}`}>{row.approval_STATUS}</div>
        ),
        sortable: true,
        width: '8rem'
      }
      : {},
    {
      name: 'Approval Comments',
      selector: (row) => (
        <div>
          {' '}
          <textarea
            autoFocus
            type="text"
            className="form-control form-control-sm"
            style={{ border: '1px', borderColor: '#436396' }}
            name="approval_COMMENTS"
            value={orderDetails.approval_COMMENTS ? orderDetails.approval_COMMENTS : row.approval_COMMENTS}
            onChange={(e) => handleInputChange2(e, row)}
            placeholder="comment here..."
            readOnly={!activeAPPBtn}
          />
        </div>
      ),
      sortable: true,
      width: '12rem'
    },
    {
      name: 'Action',
      selector: (row) => (
        <div>
          {activeAPPBtn ? (
            <Form.Select
              className="form-ins-input-s"
              style={{ width: '90px', backgroundColor: '#9c48eb', color: '#ffff' }}
              name="multStatus"
              onChange={(e) => handleInputChange2(e, row)}
              required
            >
              <option value={''}>Select</option>
              <option value={'APPROVED'}>Approve</option>
              <option value={'REJECTED'}>Reject</option>
            </Form.Select>
          ) : null}
        </div>
      ),
      width: '6rem'
    }
    // {
    //   name: 'Unit Cost',
    //   selector: (row) =>
    //     row.unit_COST ? row.unit_COST.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }) : '',
    //   sortable: true,
    //   width: '5rem'
    // },

    // {
    //   name: 'Total Cost',
    //   selector: (row) =>
    //     row.unit_COST
    //       ? (row.unit_COST * row.quantity).toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 })
    //       : '',
    //   sortable: true,
    //   width: '6rem'
    // },
    // {
    //   name: 'Created By',
    //   selector: (row) => row.created_BY,
    //   sortable: true,
    //   width: '7rem'
    // },
    // {
    //   name: 'Created Date',
    //   selector: (row) => row?.created_DATE ? moment(row?.created_DATE).format('DD-MM-YYYY') : '',
    //   sortable: true,
    //   width: '7rem'
    // }
  ];

  const OrderReq = [
    {
      name: 'Req#',
      selector: (row) => row.rqh_ID,
      sortable: true,
      width: '4rem'
    },
    {
      name: 'Req. Date',
      selector: (row) => moment(row.req_DATE).format('DD-MMM-YYYY : HH:MM'),
      sortable: true,
      width: '7rem'
    },
    {
      name: 'Shop No.',
      selector: (row) => row.branch_CODE,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Shop Name',
      selector: (row) => row.branch_NAME,
      sortable: true,
      width: '8rem'
    },
    {
      name: 'Vendor',
      selector: (row) => row.supplier_NAME,
      sortable: true,
      width: '10rem'
    },
    {
      name: 'Item',
      selector: (row) => row.stock_NAME,
      sortable: true,
      width: '16rem'
    },
    {
      name: 'Qty',
      selector: (row) => row.quantity_REQUESTED,
      sortable: true,
      width: '3rem'
    },
    {
      name: 'Created By',
      selector: (row) => row.created_BY,
      sortable: true
    },
    {
      name: 'Approved By',
      selector: (row) => row.approved_BY,
      sortable: true
    },
    {
      name: 'Approval Date',
      selector: (row) => (row.approved_DATE ? moment(row.approved_DATE).format('DD-MMM-YYYY : HH:MM') : ''),
      sortable: true
    },
    {
      name: 'Action',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.approvStatus === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: '#2dce89', color: 'white' }}
            onClick={() => {
              queryReqInfo(row);
            }}
          >
            View Details
          </Button>
        </div>
      )
    }
  ];

  const OrderReqDetails = [
    {
      name: 'Req#',
      selector: (row) => row.rqh_ID,
      sortable: true,
      width: '4rem'
    },
    {
      name: 'Item Code',
      selector: (row) => row.stock_CODE,
      sortable: true,
      width: '6rem'
    },
    {
      name: 'Item Name',
      selector: (row) => row.stock_NAME,
      sortable: true,
      width: '13rem'
    },
    {
      name: 'Comments',
      selector: (row) => row.req_REASON,
      sortable: true,
      width: '8rem'
    },
    {
      name: 'Quantity',
      selector: (row) => (
        <div>
          {' '}
          <input
            autoFocus
            type="text"
            className="form-control form-control-sm"
            style={{ border: '1px', borderColor: '#436396' }}
            name="quantity_REQUESTED"
            value={reqD.quantity_REQUESTED ? reqD.quantity_REQUESTED : row.quantity_REQUESTED}
            onChange={(e) => handleInputChange1(e, row)}
            placeholder="0"
            readOnly
          />
        </div>
      ),
      sortable: true,
      width: '10rem'
      // style: { justifyContent: 'center' }
    },
    {
      name: 'Cost Price',
      selector: (row) =>
        row.cost_PRICE ? row.cost_PRICE.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }) : '',
      sortable: true
    },

    {
      name: 'Total Price',
      selector: (row) =>
        row.cost_PRICE
          ? (row.cost_PRICE * row.quantity_REQUESTED).toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 })
          : '',
      sortable: true
    }
  ];

  const OrderReqSummary = [
    {
      name: 'Shop Id',
      selector: (row) => row.branchcode,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Shop Name',
      selector: (row) => row.branchname,
      sortable: true
    },
    {
      name: 'Raised',
      selector: (row) => row.raised,
      sortable: true
    },
    {
      name: 'Pending',
      selector: (row) => row.pending,
      sortable: true
    },
    {
      name: 'Approved',
      selector: (row) => row.approved,
      sortable: true
    },

    {
      name: 'Rejected',
      selector: (row) => row.rejected,
      sortable: true
    }
  ];

  const approvedpo = [
    {
      name: 'Purchase Order#',
      selector: (row) => row.po_NUMBER,
      sortable: true,
      width: '8rem'
    },
    {
      name: 'Requisition No#',
      selector: (row) => row.rqh_ID,
      sortable: true,
      width: '8rem'
    },
    {
      name: 'Order Date',
      selector: (row) => moment(row?.order_DATE).format('DD-MM-YYYY'),
      sortable: true,
      width: '6rem'
    },
    {
      name: 'Type',
      selector: (row) => row.po_TYPE,
      sortable: true,
      width: '4rem'
    },
    {
      name: 'Shop',
      selector: (row) => row.branch_NAME,
      sortable: true,
      width: '6rem'
    },
    {
      name: 'Vendor',
      selector: (row) => row.supplier_NAME,
      sortable: true,
      width: '12rem'
    },
    {
      name: 'Total PO Amount',
      selector: (row) =>
        row.total_COST ? row.total_COST.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }) : '',
      sortable: true,
      width: '8rem'
    },
    {
      name: 'Status',
      selector: (row) => <div className="text-success">{row.approval_STATUS}</div>,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Approved Date',
      selector: (row) => (row.approved_DATE ? moment(row?.approved_DATE).format('DD-MM-YYYY HH:mm') : ''),
      sortable: true
    },
    {
      name: 'Approved By',
      selector: (row) => row.approved_BY,
      sortable: true
    },
    {
      name: 'Action',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.approvStatus === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: '#2dce89', color: 'white' }}
            onClick={() => {
              queryPoInfo(row, '');
            }}
          >
            View Details
          </Button>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: '#d3e3fd', color: '#000000' }}
            onClick={(e) => {
              fetchUserByName(e, row, 'Purchase_Order', 'P');
            }}
            disabled={loading}
          >
            Print LPO
          </Button>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 `}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: '#f34040', color: '#ffff' }}
            onClick={(e) => {
              cancelLPO(row, e);
            }}
            disabled={loading}
          >
            Cancel LPO
          </Button>
        </div>
      ),
      width: '15rem'
    }
  ];

  const rejectedpo = [
    {
      name: 'Purchase Order#',
      selector: (row) => row.po_NUMBER,
      sortable: true,
      width: '8rem'
    },
    {
      name: 'Requisition No#',
      selector: (row) => row.rqh_ID,
      sortable: true,
      width: '8rem'
    },
    {
      name: 'Order Date',
      selector: (row) => moment(row?.order_DATE).format('DD-MM-YYYY'),
      sortable: true,
      width: '6rem'
    },
    {
      name: 'Type',
      selector: (row) => row.po_TYPE,
      sortable: true,
      width: '4rem'
    },
    {
      name: 'Shop',
      selector: (row) => row.branch_NAME,
      sortable: true,
      width: '6rem'
    },
    {
      name: 'Vendor',
      selector: (row) => row.supplier_NAME,
      sortable: true,
      width: '12rem'
    },
    {
      name: 'Total PO Amount',
      selector: (row) =>
        row.total_COST ? row.total_COST.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }) : '',
      sortable: true,
      width: '8rem'
    },
    {
      name: 'Status',
      selector: (row) => <div className="text-danger">{row.approval_STATUS}</div>,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Rejected On',
      selector: (row) => (row.approved_DATE ? moment(row?.approved_DATE).format('DD-MM-YYYY HH:mm') : ''),
      sortable: true
    },
    {
      name: 'Rejected By',
      selector: (row) => row.approved_BY,
      sortable: true
    },
    {
      name: 'Action',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.approvStatus === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: '#2dce89', color: 'white' }}
            onClick={() => {
              queryPoInfo(row, '');
            }}
          >
            View Details
          </Button>
        </div>
      ),
      width: '10rem'
    }
  ];

  const summaryColumns = [
    {
      name: 'Stock at hand',
      selector: (row) => row.stockathand,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Total stock at hand',
      selector: (row) => row.totalstockathand,
      sortable: true,
      width: '9rem',
      style: { justifyContent: 'left' }
    },

    {
      name: 'Last Delivery Date',
      selector: (row) => row.lastdeliverydate,
      sortable: true,
      width: '9rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Quantity of last delivery',
      selector: (row) => row.lastdeliveryqty,
      sortable: true,
      width: '11rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Quantity sold last month',
      selector: (row) => row.saleslastmonth,
      sortable: true,
      width: '11rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Quantity sold this month',
      selector: (row) => row.salesthismonth,
      sortable: true,
      width: '11rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Action',
      selector: (row) => (
        <div>
          <Row>
            <Col>
              <input
                style={{
                  backgroundColor: '#48b559',
                  color: 'white',
                  fontSize: '12px',
                  width: '120px',
                  borderRadius: '14px'
                }}
                type="button"
                className="form form-control form-control-sm btn-sm btn-round"
                id="cashp"
                name="cashp"
                value="View Details"
                onClick={() => viewStockDetails(row)}
              />
            </Col>
          </Row>
        </div>
      )
    }
  ];

  const branchSummaryColumns = [
    {
      name: 'Shop#',
      selector: (row) => row.branchCode,
      sortable: true,
      width: '6rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Shop Name',
      selector: (row) => row.branchName,
      sortable: true,
      width: '9rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Quantity',
      selector: (row) => row.quantity,
      sortable: true,
      width: '6rem',
      style: { justifyContent: 'left' }
    },
  ]

  const poReportsCol = [
    {
      name: 'Report Id',
      selector: (row) => row.rep_ID,
      sortable: true,
      width: '6rem'
    },
    {
      name: 'Report Description',
      selector: (row) => row.report_DESCRIPTION,
      sortable: true,
      width: '10rem'
    },
    {
      name: 'Action',
      selector: (row) => (
        <div>
          <Row>
            <Col>
              <input
                style={{
                  backgroundColor: '#48b559',
                  color: 'white',
                  fontSize: '12px',
                  width: '120px',
                  borderRadius: '14px'
                }}
                type="button"
                className="form form-control form-control-sm btn-sm btn-round"
                id="cashp"
                name="cashp"
                value="View Details"
                onClick={(e) => setOpenX(true)}
              />
            </Col>
          </Row>
        </div>
      )
    }
  ];

  const columnscsv1 = [
    {
      id: 'rqh_ID',
      displayName: 'REQUISITION NO#'
    },
    {
      id: 'req_DATE',
      displayName: 'REQUISITION DATE'
    },
    {
      id: 'old_ORDER_NUMBER',
      displayName: 'ORDER NO#'
    },
    {
      id: 'order_DATE_BK',
      displayName: 'ORDER DATE'
    },
    {
      id: 'stock_CODE',
      displayName: 'ITEM CODE'
    },
    {
      id: 'stock_NAME',
      displayName: 'ITEM'
    },
    {
      id: 'quantity_APPROVED',
      displayName: 'QTY APPROVED'
    },
    {
      id: 'approved_DATE_BK',
      displayName: 'APPROVED ON'
    },
    {
      id: 'po_NUMBER',
      displayName: 'PO NUMBER'
    },
    {
      id: 'process_DATE_BK',
      displayName: 'PO DATE'
    },
    {
      id: 'total_COST',
      displayName: 'ITEM COST'
    },
    {
      id: 'branch_CODE',
      displayName: 'SHOP'
    },
    {
      id: 'supplier_NAME',
      displayName: 'SUPPLIER NAME'
    }
  ];
  const poDetailsCol = [
    {
      name: 'RQN NO#',
      selector: (row) => row.rqh_ID,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'REQUISITION DATE',
      selector: (row) => row.req_DATE,
      sortable: true,
      width: '8rem'
    },
    {
      name: 'ORDER NO#',
      selector: (row) => row.old_ORDER_NUMBER,
      sortable: true,
      width: '6rem'
    },
    {
      name: 'ORDER DATE',
      selector: (row) => row.order_DATE_BK,
      sortable: true,
      width: '6rem'
    },
    {
      name: 'ITEM CODE',
      selector: (row) => row.stock_CODE,
      sortable: true,
      width: '6rem'
    },
    {
      name: 'ITEM',
      selector: (row) => row.stock_NAME,
      sortable: true,
      width: '15rem'
    },
    {
      name: 'QTY APPROVED',
      selector: (row) => row.quantity_APPROVED,
      sortable: true,
      width: '7rem'
    },
    {
      name: 'APPROVED ON',
      selector: (row) => row.approved_DATE_BK,
      sortable: true,
      width: '7rem'
    },
    {
      name: 'PO NUMBER',
      selector: (row) => row.po_NUMBER,
      sortable: true,
      width: '6rem'
    },
    {
      name: 'PO DATE',
      selector: (row) => row.process_DATE_BK,
      sortable: true,
      width: '6rem'
    },
    {
      name: 'ITEM COST',
      selector: (row) => row.total_COST,
      sortable: true,
      width: '6rem'
    },
    {
      name: 'SHOP NO#',
      selector: (row) => row.branch_CODE,
      sortable: true,
      width: '6rem'
    },
    {
      name: 'VENDOR',
      selector: (row) => row.supplier_NAME,
      sortable: true,
      width: '10rem'
    }
  ];

  const supEmailsCol = [
    {
      name: 'Supplier Code',
      selector: (row) => row.supplier_CODE,
      sortable: true,
      width: '8rem'
    },
    {
      name: 'Supplier Email',
      selector: (row) => row.email,
      sortable: true,
      width: '10rem'
    }
  ];

  const cancelledpo = [
    {
      name: 'Purchase Order#',
      selector: (row) => row.po_NUMBER,
      sortable: true,
      width: '8rem'
    },
    {
      name: 'Requisition No#',
      selector: (row) => row.rqh_ID,
      sortable: true,
      width: '8rem'
    },
    {
      name: 'Order Date',
      selector: (row) => moment(row?.order_DATE).format('DD-MM-YYYY'),
      sortable: true,
      width: '6rem'
    },
    {
      name: 'Type',
      selector: (row) => row.po_TYPE,
      sortable: true,
      width: '4rem'
    },
    {
      name: 'Shop',
      selector: (row) => row.branch_NAME,
      sortable: true,
      width: '6rem'
    },
    {
      name: 'Vendor',
      selector: (row) => row.supplier_NAME,
      sortable: true,
      width: '12rem'
    },
    {
      name: 'Total PO Amount',
      selector: (row) =>
        row.total_COST ? row.total_COST.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }) : '',
      sortable: true,
      width: '8rem'
    },
    {
      name: 'Status',
      selector: (row) => <div className="text-danger">{row.approval_STATUS}</div>,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Cancellation Reason',
      selector: (row) => row.cancellation_REASON,
      sortable: true,
      width: '10rem'
    },
    {
      name: 'Cancelled On',
      selector: (row) => (row.cancelled_DATE ? moment(row?.cancelled_DATE).format('DD-MM-YYYY HH:mm') : ''),
      sortable: true,
      width: '7rem'
    },
    {
      name: 'Cancelled By',
      selector: (row) => row.cancelled_BY,
      sortable: true
    },
    {
      name: 'Action',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.approvStatus === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: '#2dce89', color: 'white' }}
            onClick={() => {
              queryPoInfo(row, '');
            }}
          >
            View Details
          </Button>
        </div>
      ),
      width: '10rem'
    }
  ];

  const sweetAlertHandler = (T, func, name, e) => {
    setLoading(false);
    Swal.fire({
      // title: "Are you sure?",
      text: T,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'OK'
    }).then((result) => {
      if (result.isConfirmed) {
        if (func === 'APRO') {
          setLoading(false);
        } else if (func === 'APPROVED') {
          fetchPoApproval(func);
        } else if (func === 'SSM') {
          sendViaMail(e, name);
        } else return;
      }
    });
  };

  const handleInputChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setCurrReq({ ...currReqH, [name]: value });
  };

  const handleInputChange1 = (e, row) => {
    e.preventDefault();
    const { name, value } = e.target;
    setReqD(reqD.map((p) => (p.stock_CODE === row.stock_CODE ? { ...p, [name]: value } : p)));
  };

  const handleInputChange2 = (e, row) => {
    e.preventDefault();
    const { name, value } = e.target;
    setOrderDetails(orderDetails.map((p) => (p.stock_CODE === row.stock_CODE && p.rqd_ID === row.rqd_ID ? { ...p, [name]: value } : p)));
  };

  const fetchShopPos = (id, id2) => {
    var data = { cmpId: id, userId: id2, approvalStatus: 'PENDING' };
    UserService.getPoHVW(data)
      .then((response) => {
        setOrders(response.data);
        setOrdersH(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchShopApprovedPos = (id, id2) => {
    var data = { cmpId: id, userId: id2, approvalStatus: 'APPROVED' };
    UserService.getPoHVW(data)
      .then((response) => {
        setAppOrders(response.data.filter((p) => p.mail_SENT_YN !== 'Y'));
        setAppOrdersH(response.data.filter((p) => p.mail_SENT_YN !== 'Y'));
        setAppOrderSent(response.data.filter((p) => p.mail_SENT_YN === 'Y'));
        setAppOrderSentH(response.data.filter((p) => p.mail_SENT_YN === 'Y'));
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const viewStockDetails = (row) => {
    //setStockBranchBalances([]);
    console.log(row);
    shopService.getGlobalStockSummary(cmpId, row.stockcode).then((resp) => {
      setStockBranchBalances(resp.data);
      setStockBalanceModal(true);
    }).catch((e) => {

    });
  }

  const fetchShopRejectedPos = (id, id2) => {
    var data = { cmpId: id, userId: id2, approvalStatus: 'REJECTED' };
    UserService.getPoHVW(data)
      .then((response) => {
        setRejOrders(response.data);
        setRejOrdersH(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchShopCancelledPos = (id, id2) => {
    var data = { cmpId: id, userId: id2, approvalStatus: 'CANCELLED' };
    UserService.getPoHVW(data)
      .then((response) => {
        setCancelledOrders(response.data);
        setCancelledOrdersH(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchShopReqs = (id, id2) => {
    var data = { userId: id, cmpId: id2 };
    UserService.getReqH(data)
      .then((response) => {
        setReq(response.data);
        setReqH(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchPoReports = (id) => {
    UserService.poReports(id)
      .then((response) => {
        setPoReports(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const getShopOrderD = (id) => {
    UserService.getPoD(id)
      .then((response) => {
        setOrderDetails(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const getShopReqD = (rqhId) => {
    UserService.getReqD(rqhId)
      .then((response) => {
        setReqD(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  useEffect(() => {
    fetchShopReqs(user?.id, cmpId);
    fetchShopPos(cmpId, user?.id);
    fetchShopApprovedPos(cmpId, user?.id);
    fetchPoReportDetails(cmpId, user?.id);
    fetchShopRejectedPos(cmpId, user?.id);
    fetchShopCancelledPos(cmpId, user?.id);
    fetchReqSummary(user?.id, cmpId);
    fetchPoSummary(user?.id);
    showSuppliers(cmpId);
    fetchUserBranches(cmpId, user?.id);
    fetchPoReports(cmpId);
    fetchUserRights(sst_Id, user?.username, cmpId);
  }, [cmpId, sst_Id, user?.id, user?.username]);

  useEffect(() => {
    const result = poSummary.filter((item) => {
      if (!searchPoSummary.includes('\\')) {
        return (
          (item.branchcode && item.branchcode.toLowerCase().match(searchPoSummary.toLowerCase())) ||
          (item.branchname && item.branchname.toLowerCase().match(searchPoSummary.toLowerCase()))
        );
      } else return '';
    });
    setPoSummaryH(result);
  }, [poSummary, searchPoSummary]);

  useEffect(() => {
    const result = reqSummary.filter((item) => {
      if (!searchReqSummary.includes('\\')) {
        return (
          (item.branchcode && item.branchcode.toLowerCase().match(searchReqSummary.toLowerCase())) ||
          (item.branchname && item.branchname.toLowerCase().match(searchReqSummary.toLowerCase()))
        );
      } else return '';
    });
    setReqSummaryH(result);
  }, [reqSummary, searchReqSummary]);

  useEffect(() => {
    const result = orders.filter((item) => {
      if (!searchPOHInfo.includes('\\')) {
        return (
          (item.po_NUMBER && item.po_NUMBER.toString().toLowerCase().match(searchPOHInfo.toLowerCase())) ||
          moment(item?.order_DATE).format('DD-MM-YYYY').toLowerCase().match(searchPOHInfo.toLowerCase()) ||
          (item.rqh_ID && item.rqh_ID.toLowerCase().match(searchPOHInfo.toLowerCase())) ||
          (item.branch_CODE && item.branch_CODE.toLowerCase().match(searchPOHInfo.toLowerCase())) ||
          (item.supplier_CODE && item.supplier_CODE.toLowerCase().match(searchPOHInfo.toLowerCase())) ||
          (item.branch_NAME && item.branch_NAME.toLowerCase().match(searchPOHInfo.toLowerCase())) ||
          (item.supplier_NAME && item.supplier_NAME.toLowerCase().match(searchPOHInfo.toLowerCase()))
        );
      } else return '';
    });
    setOrdersH(result);
  }, [orders, searchPOHInfo]);

  useEffect(() => {
    const result = appOrders.filter((item) => {
      if (!searchAppPOHInfo.includes('\\')) {
        return (
          (item.po_NUMBER && item.po_NUMBER.toString().toLowerCase().match(searchAppPOHInfo.toLowerCase())) ||
          moment(item?.order_DATE).format('DD-MM-YYYY').toLowerCase().match(searchAppPOHInfo.toLowerCase()) ||
          (item.rqh_ID && item.rqh_ID.toLowerCase().match(searchAppPOHInfo.toLowerCase())) ||
          (item.branch_CODE && item.branch_CODE.toLowerCase().match(searchAppPOHInfo.toLowerCase())) ||
          (item.supplier_CODE && item.supplier_CODE.toLowerCase().match(searchAppPOHInfo.toLowerCase())) ||
          (item.branch_NAME && item.branch_NAME.toLowerCase().match(searchAppPOHInfo.toLowerCase())) ||
          (item.supplier_NAME && item.supplier_NAME.toLowerCase().match(searchAppPOHInfo.toLowerCase()))
        );
      } else return '';
    });
    setAppOrdersH(result);
  }, [appOrders, searchAppPOHInfo]);

  useEffect(() => {
    const result = appOrderSent.filter((item) => {
      if (!searchAppSentPOHInfo.includes('\\')) {
        return (
          (item.po_NUMBER && item.po_NUMBER.toString().toLowerCase().match(searchAppSentPOHInfo.toLowerCase())) ||
          moment(item?.order_DATE).format('DD-MM-YYYY').toLowerCase().match(searchAppSentPOHInfo.toLowerCase()) ||
          (item.rqh_ID && item.rqh_ID.toLowerCase().match(searchAppSentPOHInfo.toLowerCase())) ||
          (item.branch_CODE && item.branch_CODE.toLowerCase().match(searchAppSentPOHInfo.toLowerCase())) ||
          (item.supplier_CODE && item.supplier_CODE.toLowerCase().match(searchAppSentPOHInfo.toLowerCase())) ||
          (item.branch_NAME && item.branch_NAME.toLowerCase().match(searchAppSentPOHInfo.toLowerCase())) ||
          (item.supplier_NAME && item.supplier_NAME.toLowerCase().match(searchAppSentPOHInfo.toLowerCase()))
        );
      } else return '';
    });
    setAppOrderSentH(result);
  }, [appOrderSent, searchAppSentPOHInfo]);

  useEffect(() => {
    const result = rejOrders.filter((item) => {
      if (!searchAppRejectPOHInfo.includes('\\')) {
        return (
          (item.po_NUMBER && item.po_NUMBER.toString().toLowerCase().match(searchAppRejectPOHInfo.toLowerCase())) ||
          moment(item?.order_DATE).format('DD-MM-YYYY').toLowerCase().match(searchAppRejectPOHInfo.toLowerCase()) ||
          (item.rqh_ID && item.rqh_ID.toLowerCase().match(searchAppRejectPOHInfo.toLowerCase())) ||
          (item.branch_CODE && item.branch_CODE.toLowerCase().match(searchAppRejectPOHInfo.toLowerCase())) ||
          (item.supplier_CODE && item.supplier_CODE.toLowerCase().match(searchAppRejectPOHInfo.toLowerCase())) ||
          (item.branch_NAME && item.branch_NAME.toLowerCase().match(searchAppRejectPOHInfo.toLowerCase())) ||
          (item.supplier_NAME && item.supplier_NAME.toLowerCase().match(searchAppRejectPOHInfo.toLowerCase()))
        );
      } else return '';
    });
    setRejOrdersH(result);
  }, [rejOrders, searchAppRejectPOHInfo]);

  useEffect(() => {
    const result = cancelledOrders.filter((item) => {
      if (!searchAppCancelPOHInfo.includes('\\')) {
        return (
          (item.po_NUMBER && item.po_NUMBER.toString().toLowerCase().match(searchAppCancelPOHInfo.toLowerCase())) ||
          moment(item?.order_DATE).format('DD-MM-YYYY').toLowerCase().match(searchAppCancelPOHInfo.toLowerCase()) ||
          (item.rqh_ID && item.rqh_ID.toLowerCase().match(searchAppCancelPOHInfo.toLowerCase())) ||
          (item.branch_CODE && item.branch_CODE.toLowerCase().match(searchAppCancelPOHInfo.toLowerCase())) ||
          (item.supplier_CODE && item.supplier_CODE.toLowerCase().match(searchAppCancelPOHInfo.toLowerCase())) ||
          (item.branch_NAME && item.branch_NAME.toLowerCase().match(searchAppCancelPOHInfo.toLowerCase())) ||
          (item.supplier_NAME && item.supplier_NAME.toLowerCase().match(searchAppCancelPOHInfo.toLowerCase()))
        );
      } else return '';
    });
    setCancelledOrdersH(result);
  }, [cancelledOrders, searchAppCancelPOHInfo]);

  useEffect(() => {
    const result = reqs.filter((item) => {
      if (!searchReqInfo.includes('\\')) {
        return (
          (item.rqh_ID && item.rqh_ID.toString().toLowerCase().match(searchReqInfo.toLowerCase())) ||
          moment(item?.req_DATE).format('DD-MM-YYYY').toLowerCase().match(searchReqInfo.toLowerCase()) ||
          (item.branch_CODE && item.branch_CODE.toLowerCase().match(searchReqInfo.toLowerCase())) ||
          (item.branch_NAME && item.branch_NAME.toLowerCase().match(searchReqInfo.toLowerCase())) ||
          (item.supplier_NAME && item.supplier_NAME.toLowerCase().match(searchReqInfo.toLowerCase()))
        );
      } else return '';
    });
    setReqH(result);
  }, [reqs, searchReqInfo]);

  useEffect(() => {
    const result = reportDetails.filter((item) => {
      if (!searchReqInfo.includes('\\')) {
        return (
          (item.rqh_ID && item.rqh_ID.toString().toLowerCase().match(searchReqInfo.toLowerCase())) ||
          (item.req_DATE_BK && item.req_DATE_BK.toString().toLowerCase().match(searchReqInfo.toLowerCase())) ||
          (item.order_DATE_BK && item.order_DATE_BK.toString().toLowerCase().match(searchReqInfo.toLowerCase())) ||
          (item.approved_DATE_BK && item.approved_DATE_BK.toString().toLowerCase().match(searchReqInfo.toLowerCase())) ||
          (item.branch_CODE && item.branch_CODE.toLowerCase().match(searchReqInfo.toLowerCase())) ||
          (item.stock_CODE && item.stock_CODE.toLowerCase().match(searchReqInfo.toLowerCase())) ||
          (item.stock_NAME && item.stock_NAME.toLowerCase().match(searchReqInfo.toLowerCase())) ||
          (item.po_NUMBER && item.po_NUMBER.toLowerCase().match(searchReqInfo.toLowerCase())) ||
          (item.old_ORDER_NUMBER && item.old_ORDER_NUMBER.toLowerCase().match(searchReqInfo.toLowerCase())) ||
          (item.supplier_NAME && item.supplier_NAME.toLowerCase().match(searchReqInfo.toLowerCase()))
        );
      } else return '';
    });
    setReportDetailsH(result);
  }, [reportDetails, searchReqInfo]);

  const queryReqInfo = (row) => {
    setCurrReq(row);
    getShopReqD(row.rqh_ID);
    setIsOpen(true);
  };

  const queryMultipleReqInfo = () => {
    setCurrReq(checkedReq[0]);
    setReqD(checkedReq);
    setIsOpen(true);
  };

  const queryPoInfo = (row, s) => {
    setPoEmails([]);
    setCurrPOH(row);
    getShopOrderD(row.phd_ID);
    setactiveAPPBtn(s);
    getEmailedPoDetails(row.phd_ID);
    setOpen(true);
  };

  const getEmailedPoDetails = (phdId) => {
    userService
      .getEmailedPoLPOs(cmpId, phdId)
      .then((re) => {
        setPoEmails(re.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const checkSupplier = (e) => {
    e.preventDefault();
    if (currReqH.supplier_CODE === '20' && currReqH.supplierCode === undefined) {
      customAlert('MISCELLANEOUS SUPPLIER!!, Please change the supplier', 'warning');
    } else {
      fetchPolNo(e);
    }
  };

  const fetchPolNo = (e) => {
    e.preventDefault();
    var data = {
      cmpId: cmpId,
      transType: 'LPO',
      branchCode: currReqH.branch_CODE,
      transDate: moment(new Date()).format('YYYY-MM-DD')
    };
    UserService.getPolNo(data)
      .then((res) => {
        createPurchaseOrder(res.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const createPurchaseOrder = (lpoNo) => {
    setLoading(true);
    var data = {
      cmpId: cmpId,
      poType: currReqH.po_TYPE ? currReqH.po_TYPE : 'LPO',
      poNumber: lpoNo,
      orderDate: currReqH.order_DATE
        ? moment(currReqH.order_DATE.toLocaleString() + '').format('YYYY-MM-DD')
        : moment(new Date().toLocaleString() + '').format('YYYY-MM-DD'),
      processDate: moment(new Date().toLocaleString() + '').format('YYYY-MM-DD'),
      branchCode: currReqH.branch_CODE,
      dispatchMethod: currReqH.dispatchMethod,
      dispatcherCode: currReqH.dispatcherCode === 'OTHERS' ? currReqH.otherDispatcherCode : currReqH.dispatcherCode,
      supplierCode: currReqH.supplierCode ? currReqH.supplierCode : currReqH.supplier_CODE,
      mainSupplierCode: currReqH.supplier_CODE,
      expectedDeliveryDate: moment(new Date().toLocaleString() + '').format('YYYY-MM-DD'),
      conditions: currReqH.priority ? currReqH.priority : 'NORMAL',
      currencyMode: 'Ksh.',
      approvalStatus: 'PENDING',
      createdBy: user.username,
      supplierName: suppName ? suppName : currReqH.supplier_NAME
    };
    UserService.postPoH(data)
      .then((res) => {
        attachPOItems(res.data.phdId);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
        customAlert('could not post po headers', 'error');
      });
  };

  const attachPOItems = (id) => {
    reqD.map(async (d) => {
      var data = {
        phdId: id,
        cmpId: cmpId,
        rqdId: d.rqd_ID,
        stockCode: d.stock_CODE,
        quantity: d.quantity_REQUESTED,
        unitCost: d.cost_PRICE,
        totalCost: d.cost_PRICE * d.quantity_REQUESTED,
        comments: d.req_REASON,
        createdBy: user.username
      };
      await UserService.postPoD(data)
        .then((response) => {
          setIsOpen(false);
          setIsDiv(false);
          setLoading(false);
          setIsDiv2(true);
          fetchShopPos(cmpId, user?.id);
          fetchShopApprovedPos(cmpId, user?.id);
          fetchShopRejectedPos(cmpId, user?.id);
          fetchShopReqs(user?.id, cmpId);
          setSuppName('');
          customAlert('Purchase Order Generated Successfully', 'success');
        })
        .catch((e) => {
          console.log(e);
          setLoading(false);
          customAlert('Purchase Order could not Generated', 'error');
        });
    });
  };

  const defaultSelectedRows = useCallback((row, index) => {
    return row[0] === index;
  }, []);

  const fetchReqSummary = (id, id2) => {
    var data = { year: 2025, usrId: id, cmpId: id2 };
    UserService.getReqSummary(data)
      .then((response) => {
        setReqSummary(response.data);
        setReqSummaryH(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchPoSummary = (id) => {
    var data = { year: 2025, usrId: id };
    UserService.getPoSummary(data)
      .then((response) => {
        setPoSummary(response.data);
        setPoSummaryH(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const customAlert = (v, w) => {
    Swal.fire({
      text: v,
      icon: w
    });
  };

  const setCheckedREQ = ({ selectedRows }) => {
    setCheckedReq(selectedRows);
  };

  // const setCheckedPO = ({ selectedRows }) => {
  //   setCheckedPos(selectedRows);
  // };

  const checkVal = () => {
    var arri = orderDetails.filter(
      (a) =>
        a.multStatus === 'APPROVED' &&
        (a.quantity_APPROVED > a.quantity || a.quantity_APPROVED === '' || a.quantity_APPROVED === null || a.quantity_APPROVED === '0')
    );
    var arri2 = orderDetails.filter((s) => s.multStatus === '' || s.multStatus === undefined);

    if (arri.length > 0) {
      customAlert('quantity to be approved can not be zero or greater than quantity requested', 'warning');
    } else if (arri2.length > 0) {
      customAlert('Please select either to approve or reject the stock from the action above', 'warning');
    } else sweetAlertHandler('Click ok to proceed', 'APPROVED', '', '');

    //else customAlert(`Please specify whether you are approving or rejecting stock ${p.stock_CODE}`, 'warning');
  };

  // const checkVal2 = () => {
  //   var arri = orderDetails.filter((a) => a.quantity_APPROVED > '0');
  //   arri.length > 0
  //     ? customAlert('Please use the approved button if you do not want to reject all items', 'warning')
  //     : sweetAlertHandler('Click ok to reject this Order', 'REJECTED', '', '');
  // };

  const fetchPoApproval = () => {
    var arr = [];
    arr = orderDetails.filter((p) => p.multStatus.includes('APPROVED'));
    setLoading(true);
    var data = {
      username: user.username,
      approvedDate: moment(new Date()).format('YYYY-MM-DD HH:mm'),
      phdId: currPOH.phd_ID,
      cmpId: cmpId,
      approvalStatus: arr.length > 0 ? 'APPROVED' : 'REJECTED'
    };
    if (data.approvalStatus === '' || data.approvalStatus === undefined) {
      customAlert(`Please specify whether you are approving or rejecting one the stocks`, 'warning');
      setLoading(false);
    } else {
      UserService.getPohApproval(data)
        .then((res) => {
          updateStockDetails(arr);
        })
        .catch((e) => {
          console.log(e);
          setOrderDetails([]);
          setLoading(false);
          customAlert('Purchase Order could not be Approved', 'error');
        });
    }
  };

  const updateMailSentYn = (message, resData, phdId, poNumber, flag) => {
    var data = {
      phdId: currPOH.phd_ID,
      cmpId: cmpId
    };
    UserService.updateMialSent(data)
      .then((res) => {
        console.log(res);
        updateMailHistory(message, resData, phdId, poNumber, flag);
      })
      .catch((e) => {
        console.log(e);
        setOrderDetails([]);
        setLoading(false);
        setLoading2(false);
        customAlert('Purchase Order Mail Sent Status Could not be updated', 'error');
      });
  };

  const updateMailHistory = (message, resData, phdId, poNumber, flag) => {
    if (flag === 'M') {
      resData.map(async (m) => {
        var d1 = {
          phdId: phdId,
          cmpId: cmpId,
          poNumber: poNumber,
          email: m.email,
          sentBy: user.username
        };

        userService
          .postPoEmails(d1)
          .then((rsp) => {
            console.log(rsp);
            fetchShopPos(cmpId, user?.id);
            fetchShopApprovedPos(cmpId, user?.id);
            fetchShopRejectedPos(cmpId, user?.id);
            fetchShopCancelledPos(cmpId, user?.id);
            fetchShopReqs(user?.id, cmpId);
            setOrderDetails([]);
            setLoading(false);
            setLoading2(false);
            setOpenM(false);
            setOpenMX(false);
            setOpen(false);
            setNewMail('');
            setCurrPOH('');
            customAlert(message, 'success');
          })
          .catch((e) => {
            setLoading(false);
            setLoading2(false);
            console.log(e);
          });
      });
    } else if (flag === 'S') {
      var d2 = {
        phdId: phdId,
        cmpId: cmpId,
        poNumber: poNumber,
        email: resData.email,
        sentBy: user.username
      };

      userService
        .postPoEmails(d2)
        .then((rsp) => {
          console.log(rsp);
          fetchShopPos(cmpId, user?.id);
          fetchShopApprovedPos(cmpId, user?.id);
          fetchShopRejectedPos(cmpId, user?.id);
          fetchShopCancelledPos(cmpId, user?.id);
          fetchShopReqs(user?.id, cmpId);
          setOrderDetails([]);
          setLoading(false);
          setLoading2(false);
          setOpenM(false);
          setOpenMX(false);
          setOpen(false);
          setNewMail('');
          setCurrPOH('');
          customAlert(message, 'success');
        })
        .catch((e) => {
          setLoading(false);
          setLoading2(false);
          console.log(e);
        });
    } else return;
  };

  // const batchPoApproval = () => {
  //   checkedPos.map(async (p) => {
  //     setLoading(true);
  //     var data = {
  //       username: user.username,
  //       approvedDate: moment(new Date()).format('YYYY-MM-DD'),
  //       phdId: p.phd_ID,
  //       cmpId: cmpId
  //     };
  //     UserService.getPohApproval(data)
  //       .then((res) => {
  //         console.log(res.data);
  //         setOpen(false);
  //         setIsDiv(false);
  //         setLoading(false);
  //         fetchShopPos(cmpId, user?.id);
  //         fetchShopApprovedPos(cmpId, user?.id, 'APPROVED');
  //         fetchShopReqs(user?.id, cmpId);
  //         customAlert('Purchase Orders Approved Successfully', 'success');
  //       })
  //       .catch((e) => {
  //         console.log(e);
  //         setLoading(false);
  //         customAlert('Purchase Orders could not be Approved', 'error');
  //       });
  //   });
  // };

  const updateStockDetails = (arr) => {
    orderDetails.map(async (d) => {
      var data = {
        rqdId: d.rqd_ID,
        cmpId: cmpId,
        quantityApproved: d.multStatus === 'REJECTED' ? 0 : d.quantity_APPROVED === null ? 0 : d.quantity_APPROVED,
        approvalComments: d.approval_COMMENTS,
        approvalStatus: d.multStatus,
        username: user.username,
        approvedDate: moment(new Date()).format('YYYY-MM-DD HH:mm')
      };
      await UserService.getUpdatePoDetails(data)
        .then((response) => {
          setOpen(false);
          setOpen(false);
          setIsDiv(false);
          setLoading(false);
          fetchShopPos(cmpId, user?.id);
          fetchShopApprovedPos(cmpId, user?.id);
          fetchShopRejectedPos(cmpId, user?.id);
          fetchShopCancelledPos(cmpId, user?.id);
          fetchShopReqs(user?.id, cmpId);
          setOrderDetails([]);
          customAlert(`Purchase Order ${arr.length > 0 ? 'APPROVED' : 'REJECTED'} Successfully`, 'success');
        })
        .catch((e) => {
          console.log(e);
          setOrderDetails([]);
          setLoading(false);
          customAlert('Purchase Order Details could not be Updated', 'error');
        });
    });
  };

  function similarity(arr, z) {
    let s = 0;
    for (var k = 0; k < arr.length; k++) {
      for (var j = 0; j < arr.length; j++) {
        if (arr[k].branch_CODE !== arr[j].branch_CODE) {
          s = s + 1;
        }
      }
    }

    if (s === 0) {
      let m = 0;
      for (var l = 0; l < arr.length; l++) {
        for (var n = 0; n < arr.length; n++) {
          if (arr[l].supplier_CODE !== arr[n].supplier_CODE) {
            m = m + 1;
          }
        }
      }
      if (m === 0) {
        if (z === 'REQ') {
          queryMultipleReqInfo();
        } else if (z === 'PO') {
          sweetAlertHandler('This will approve the selected Purchase Orders, Click ok to proceed', 'APRO', '', '');
        } else return;
      } else {
        customAlert('you have more than one supplier selected', 'warning');
      }
    } else {
      customAlert('you have more than one shop selected', 'warning');
    }
  }

  const printOrderPDF = async (e, row, name, newAppr, arr) => {
    // alert(IMGURL + arr.signatureUrl)
    var data = {
      reportFormat: 'pdf',
      repName: name,
      cmpId: cmpId,
      phdId: row.phd_ID,
      approvedBy: arr.initials + ' ' + newAppr,
      vendor: row.supplier_NAME,
      poNumber: row.po_NUMBER,
      poDate: row.order_DATE ? moment(row.order_DATE.toLocaleString() + '').format('YYYY-MM-DD') : '',
      shop: row.branch_NAME + '--' + row.branch_CODE,
      dispatchCode: row.dispatcher_CODE,
      signUrl: arr.signatureUrl ? arr.signatureUrl : 'null',
      oldOrderNumber: row.old_ORDER_NUMBER === null ? '' : row.old_ORDER_NUMBER
    };
    await UserService.getPurchaseReport(data)
      .then(async (response) => {
        if (response.data) {
          e.preventDefault();
          data.reportFormat === 'xlsx'
            ? await axios.get(API_URLU + `downloadpdf/${data.repName}.xlsx`, { responseType: 'arraybuffer' }).then((response) => {
              var blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
              filesaver.saveAs(blob, `${data.repName}.xlsx`);
              customAlert('Your report has been generated successfully', 'success');
              setLoading(false);
            })
            : window.open(API_URLU + `downloadpdf/${data.repName}.pdf`, '__blank');
          setLoading(false);
        } else navigate(0);
        // navigate('/app/dashboard/analytics', { replace: true });
      })
      .catch((e) => {
        setLoading(false);
        customAlert('Failed to download the required report', 'error');
      });
  };

  const sendViaMail = async (e, name) => {
    e.preventDefault();
    setLoading2(true);
    var data = {
      reportFormat: 'pdf',
      repName: name,
      cmpId: cmpId,
      phdId: currPOH.phd_ID,
      approvedBy: approverDetails.initials + ' ' + approverDetails.longName?.split(' ')[approverDetails.longName?.split(' ').length - 1],
      vendor: currPOH.supplier_NAME,
      poNumber: currPOH.po_NUMBER,
      poDate: currPOH.order_DATE ? moment(currPOH.order_DATE.toLocaleString() + '').format('YYYY-MM-DD') : '',
      shop: currPOH.branch_NAME + '--' + currPOH.branch_CODE,
      dispatchCode: currPOH.dispatcher_CODE,
      signUrl: approverDetails.signatureUrl ? approverDetails.signatureUrl : 'null',
      oldOrderNumber: currPOH.old_ORDER_NUMBER === null ? '' : currPOH.old_ORDER_NUMBER
    };
    await UserService.getPurchaseReport(data)
      .then(async (response) => {
        sendMailNow(e, name, currPOH.phd_ID, currPOH.po_NUMBER);
      })
      .catch((e) => {
        setLoading(false);
        setLoading2(false);
        customAlert('Failed to download the required report', 'error');
      });
  };

  const toggleClass = () => {
    setSearchVisible(!searchVisible);
  };

  const showSuppliers = (id) => {
    UserService.getCompanySuppliers(id)
      .then((response) => {
        setSupplierInfo(response.data);
        // setFillSupplierInfo(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchUserBranches = (id, id2) => {
    UserService.getUserBranches(id, id2)
      .then((response) => {
        setBranchInfo(response.data);
        // setFillSupplierInfo(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const filterReqByBranch = (val) => {
    var data = { userId: user.id, cmpId: cmpId };
    UserService.getReqH(data)
      .then((response) => {
        val === 'ALL' || val === null ? setReqH(response.data) : setReqH(response.data.filter((a) => a.branch_NAME === val));
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const filterReqBySupp = (val) => {
    var data = { userId: user.id, cmpId: cmpId };
    UserService.getReqH(data)
      .then((response) => {
        val === 'ALL' || val === null
          ? setReqH(response.data)
          : setReqH(response.data.filter((a) => a.branch_NAME === val1 && a.supplier_NAME === val));
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const setSupplierName = (e) => {
    setSuppName(supplierInfo.filter((s) => s.supplierCode === e.target.value)[0]?.supplierName);
  };

  const getStockSummary = (row) => {
    let curr_month = Number(moment(new Date()).format('MM'));
    let curr_year = Number(moment(new Date()).format('YYYY'));
    let past_month = curr_month - 1;
    let past_year = curr_year;
    if (curr_month === 1) {
      past_month = 12;
      past_year = curr_year - 1;
    }
    var data1 = {
      stockCode: row.selectedRows[0]?.stock_CODE,
      shopNo: currPOH?.branch_CODE,
      pastMonth: past_month,
      pastYear: past_year,
      month: curr_month,
      year: curr_year,
      cmpId: cmpId
    };

    ShopService.getStockSummary(data1)
      .then((response) => {
        setStockSummary(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchUserByName = (e, row, name, k) => {
    setLoading(true);
    UService.getUserByName(row.approved_BY)
      .then((response) => {
        setApproverDetails(response.data);
        if (k === 'P') {
          printOrderPDF(e, row, name, response.data.longName?.split(' ')[response.data.longName?.split(' ').length - 1], response.data);
        } else if (k === 'E') {
          fetchSupplierEmail();
        } else return;
      })
      .catch((e) => {
        setLoading(false);
        customAlert('user not found', 'error');
      });
  };

  const fetchSupplierEmail = () => {
    var data = { supplierCode: currPOH.supplier_CODE, cmpId: cmpId };
    UserService.getSupplierEmail(data)
      .then((res) => {
        setSupplierEmails(res.data);
        res.data.length > 0 ? setOpenMX(true) : setOpenM(true);
      })
      .catch((e) => {
        setLoading(false);
        customAlert('Supplier email not found', 'error');
      });
  };

  const sendMailNow = (e, name, phdId, poNumber) => {
    e.preventDefault();
    var data2 = { email: newMail, repName: name };
    selectedEmails.length > 0
      ? selectedEmails.map(async (m, index, row) => {
        var data = { email: m.email, repName: name };
        UserService.sendLpoMail(data)
          .then((res) => {
            if (index + 1 === row.length) {
              updateMailSentYn(res.data.message, selectedEmails, phdId, poNumber, 'M');
            }
          })
          .catch((e) => {
            setLoading(false);
            setLoading2(false);
            customAlert('Purchase Order not Sent', 'error');
          });
      })
      : UserService.sendLpoMail(data2)
        .then((res) => {
          updateMailSentYn(res.data.message, data2, phdId, poNumber, 'S');
        })
        .catch((e) => {
          setLoading(false);
          setLoading2(false);
          customAlert('Purchase Order not Sent', 'error');
        });
  };

  const fetchPoReportDetails = (id, id2) => {
    var data = { cmpId: id, userId: id2, approvalStatus: 'APPROVED' };
    UserService.getPoReportDetails(data)
      .then((response) => {
        setReportDetails(response.data);
        setReportDetailsH(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const filterPoReportDetails = (e) => {
    e.preventDefault();
    if (e.target.value) {
      let sd = moment(currReqH.firstTime).format('YYYY-MM-DD');
      let ed = moment(e.target.value).format('YYYY-MM-DD'); 
      var data = { cmpId: cmpId, userId: user?.id, approvalStatus: 'APPROVED', startDate: sd, endDate: ed };
      UserService.getPoReportDetailsRange(data)
        .then((response) => {
          setReportDetails(response.data);
          setReportDetailsH(response.data);
        })
        .catch((e) => {
          console.log(e);
        });
    } else { fetchPoReportDetails(cmpId, user?.id) }
  };



  const selectRow = (row) => {
    if (row.selectedRows.length < 1) {
      setIsSelected(true);
    } else {
      setSelectedItems(row.selectedRows);
      setIsSelected(false);
    }
  };

  const printOrderDetailsPDF = async (e, name) => {
    var data = {
      reportFormat: 'pdf',
      repName: name,
      cmpId: cmpId,
      userId: user.id
    };
    await UserService.getPurchaseReport2(data)
      .then(async (response) => {
        if (response.data) {
          e.preventDefault();
          data.reportFormat === 'xlsx'
            ? await axios.get(API_URLU + `downloadpdf/${data.repName}.xlsx`, { responseType: 'arraybuffer' }).then((response) => {
              var blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
              filesaver.saveAs(blob, `${data.repName}.xlsx`);
              customAlert('Your report has been generated successfully', 'success');
              setLoading(false);
            })
            : window.open(API_URLU + `downloadpdf/${data.repName}.pdf`, '__blank');
          setLoading(false);
        } else navigate(0);
        // navigate('/app/dashboard/analytics', { replace: true });
      })
      .catch((e) => {
        setLoading(false);
        customAlert('Failed to download the required report', 'error');
      });
  };

  const selectedMails = ({ selectedRows }) => {
    setSelectedEmails(selectedRows);
  };

  const cancelLPO = (row) => {
    setCurrPOH(row);
    setOpenMY(true);
  };

  const updateCancel = () => {
    setLoading2(true);
    var data = {
      phdId: currPOH.phd_ID,
      cmpId: cmpId,
      cancellationReason: reason,
      username: user.username,
      cancelledDate: moment(new Date()).format('YYYY-MM-DD HH:mm')
    };

    UserService.cancelPO(data)
      .then((res) => {
        fetchShopPos(cmpId, user?.id);
        fetchShopApprovedPos(cmpId, user?.id);
        fetchShopRejectedPos(cmpId, user?.id);
        fetchShopCancelledPos(cmpId, user?.id);
        fetchShopReqs(user?.id, cmpId);
        setOrderDetails([]);
        setLoading(false);
        setLoading2(false);
        setOpenMY(false);
        setOpen(false);
        customAlert('Purchase Order Cancelled Successfully', 'success');
      })
      .catch((e) => {
        console.log(e);
        setOrderDetails([]);
        setLoading(false);
        setLoading2(false);
        customAlert('Purchase Order Mail Sent Status Could not be updated', 'error');
        setCheckedPos([]);
      });
  };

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
    if (data && data.approveParamChangeYN === 'Y') {
      setApprove(true);
    }
    if (data && data.verifyParamChangeYN === 'Y') {
      setVerify(true);
    }
    if (data && data.initiateParamChangeYN === 'Y') {
      setInitiate(true);
    } else setViewOnly(true);
  };

  return (
    <React.Fragment>
      <Session />
      <Card className="user-profile user-card mb-2">
        <Card.Body>
          <div className="user-about-block m-0">
            <div className="fieldset-frame-g2">
              <Row className="p-1">
                <Col
                  className={`legend text-secondary mt-3 p-2 mx-3 ${isDiv ? 'ins-capsule-g1' : 'ins-capsule-g2'}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    setIsDiv(true);
                    setIsDiv2(false);
                    setActiveProfileTab('home');
                  }}
                >
                  Pending Purchase Requisitions
                </Col>
                <Col
                  className={`legend text-secondary mt-3 p-2 mx-3 ${isDiv2 ? 'ins-capsule-g1' : 'ins-capsule-g2'}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    setIsDiv2(true);
                    setIsDiv(false);
                  }}
                >
                  Pending Purchase Orders
                </Col>
                <Col className="text-end" md={4} hidden={isDiv}>
                  {checkedPos[0] ? (
                    <Row>
                      <Col>
                        <input
                          type="text"
                          className={`form-control form-control-sm`}
                          style={{ height: '5px' }}
                          placeholder="Search..."
                          autoFocus
                          value={searchPOHInfo}
                          onChange={(e) => setPOHInfo(e.target.value)}
                        />
                      </Col>
                      <Col>
                        <Button className="ins-btn-main-blue-lt" onClick={() => similarity(checkedPos, 'PO')}>
                          P.O Batch Approval
                        </Button>
                      </Col>
                    </Row>
                  ) : (
                    <Row>
                      <Col md={9}>
                        <input
                          type="text"
                          className={`form-control form-control-sm`}
                          style={{ height: '5px' }}
                          placeholder="Search..."
                          autoFocus
                          value={searchPOHInfo}
                          onChange={(e) => setPOHInfo(e.target.value)}
                        />
                      </Col>
                      <Col md={3}>
                        <span className="pcoded-micon" style={{ fontSize: '20px', color: '#b1cefc', paddingTop: 0, cursor: 'pointer' }}>
                          <i className={'feather icon-filter'} onClick={() => toggleClass()} />
                        </span>
                      </Col>
                    </Row>
                  )}
                </Col>
                <Col className="text-end" md={4} hidden={isDiv2}>
                  {checkedReq[0] ? (
                    <Row>
                      <Col>
                        <input
                          type="text"
                          className={`form-control form-control-sm`}
                          style={{ height: '5px' }}
                          placeholder="Search..."
                          autoFocus
                          value={searchReqInfo}
                          onChange={(e) => setReqInfo(e.target.value)}
                        />
                      </Col>
                      <Col>
                        <Button className="ins-btn-main-blue-lt" onClick={() => similarity(checkedReq, 'REQ')}>
                          Create Order
                        </Button>
                      </Col>
                    </Row>
                  ) : (
                    <Row>
                      <Col md={9}>
                        <input
                          type="text"
                          className={`form-control form-control-sm`}
                          placeholder="Search..."
                          autoFocus
                          value={searchReqInfo}
                          onChange={(e) => setReqInfo(e.target.value)}
                        />
                      </Col>
                      <Col md={3}>
                        <span className="pcoded-micon" style={{ fontSize: '20px', color: '#b1cefc', paddingTop: 0, cursor: 'pointer' }}>
                          <i className={'feather icon-filter'} onClick={() => toggleClass()} />
                        </span>
                      </Col>
                    </Row>
                  )}
                </Col>
              </Row>
              <div hidden={isDiv}>
                <DataTable
                  columns={colOrder}
                  data={ordersH}
                  dense
                  fixedHeader
                  pagination
                  striped
                  bordered
                  // selectableRows
                  // selectableRowsSingle
                  // selectableRowsHighlight
                  // selectableRowSelected={defaultSelectedRows}
                  // onSelectedRowsChange={(row) => setCheckedPO(row)}
                  // onRowClicked={(row) => {setCurrId(row.hdeskId); setCurrPending(row)}}
                  highlightOnHover
                  size="sm"
                  paginationPerPage={5}
                  paginationRowsPerPageOptions={[5, 10, 15]}
                  defaultSortField="order_DATE"
                  customStyles={estilos}
                // conditionalRowStyles={rowStyle}
                // subHeader
                // subHeaderComponent={

                // }
                ></DataTable>
              </div>
              <div hidden={!isDiv}>
                <Row hidden={searchVisible}>
                  <Col>
                    <div className="dr text-start">
                      <SearchableDropdown
                        options={branchInfo}
                        label="branch_NAME"
                        id="branch_CODE"
                        selectedVal={val1}
                        handleChange={(val) => {
                          setVal1(val);
                          setVal2('');
                          filterReqByBranch(val);
                        }}
                      />
                    </div>
                  </Col>
                  <Col>
                    <div className="dr text-start">
                      <SearchableDropdown
                        options={supplierInfo}
                        label="supplierName"
                        id="supplierCode"
                        selectedVal={val2}
                        handleChange={(val) => {
                          setVal2(val);
                          filterReqBySupp(val);
                        }}
                      />
                    </div>
                  </Col>
                  <Col></Col>
                </Row>
                <Row>
                  <DataTable
                    columns={OrderReq}
                    data={ReqH}
                    dense
                    fixedHeader
                    pagination
                    striped
                    bordered
                    selectableRows
                    // selectableRowsSingle
                    selectableRowsHighlight
                    // selectableRowSelected={defaultSelectedRows}
                    onSelectedRowsChange={(row) => setCheckedREQ(row)}
                    // onRowClicked={(row) => {setCurrId(row.hdeskId); setCurrPending(row)}}
                    highlightOnHover
                    size="sm"
                    paginationPerPage={5}
                    paginationRowsPerPageOptions={[5, 10, 15]}
                    customStyles={estilos}
                  // conditionalRowStyles={rowStyle}
                  ></DataTable>
                </Row>
              </div>
            </div>
          </div>
          <Row>
            <ul className="nav nav-tabs profile-tabs nav-fill mt-1" id="myTab" role="tablist">
              <li className="nav-item">
                <Link
                  to="#"
                  className={activeProfileTab === 'home' ? profileTabActiveClass : profileTabClass}
                  onClick={() => {
                    setActiveProfileTab('home');
                  }}
                  id="home-tab"
                >
                  <i className="feather icon-file mr-2 px-2" />
                  Summaries
                </Link>
              </li>
              {!isDiv ? (
                <>
                  <li className="nav-item">
                    <Link
                      to="#"
                      className={activeProfileTab === 'approved' ? profileTabActiveClass : profileTabClass}
                      onClick={() => {
                        setActiveProfileTab('approved');
                      }}
                      id="approved-tab"
                    >
                      <i className="feather icon-file mr-2 px-2" />
                      Approved Not Sent
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      to="#"
                      className={activeProfileTab === 'approvedSent' ? profileTabActiveClass : profileTabClass}
                      onClick={() => {
                        setActiveProfileTab('approvedSent');
                      }}
                      id="approvedSent-tab"
                    >
                      <i className="feather icon-file mr-2 px-2" />
                      Approved & Sent
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      to="#"
                      className={activeProfileTab === 'rejected' ? profileTabActiveClass : profileTabClass}
                      onClick={() => {
                        setActiveProfileTab('rejected');
                      }}
                      id="rejected-tab"
                    >
                      <i className="feather icon-file mr-2 px-2" />
                      Rejected
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      to="#"
                      className={activeProfileTab === 'cancelled' ? profileTabActiveClass : profileTabClass}
                      onClick={() => {
                        setActiveProfileTab('cancelled');
                      }}
                      id="cancelled-tab"
                    >
                      <i className="feather icon-file mr-2 px-2" />
                      Cancelled
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      to="#"
                      className={activeProfileTab === 'report' ? profileTabActiveClass : profileTabClass}
                      onClick={() => {
                        setActiveProfileTab('report');
                      }}
                      id="report-tab"
                    >
                      <i className="feather icon-file mr-2 px-2" />
                      Reports
                    </Link>
                  </li>
                </>
              ) : null}
            </ul>
          </Row>
        </Card.Body>
      </Card>
      <div className="tab-content" hidden={!isDiv}>
        <div className={activeProfileTab === 'home' ? profilePanActiveClass : profilePanClass} id="home">
          <Card>
            <Card.Body>
              <Row className="">
                <div className="fieldset">
                  <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                    PURCHASE REQUISITION SUMMARY
                  </div>

                  <DataTable
                    columns={OrderReqSummary}
                    data={reqSummaryH}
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
                      <input
                        type="text"
                        className="form-control w-25"
                        placeholder="Search..."
                        autoFocus
                        value={searchReqSummary}
                        onChange={(e) => setSearchReqSummary(e.target.value)}
                      />
                    }
                  ></DataTable>
                </div>
              </Row>
            </Card.Body>
            <Card.Footer className="bg-primary"></Card.Footer>
          </Card>
        </div>
        {/* <div className={activeProfileTab === 'approved' ? profilePanActiveClass : profilePanClass} id="approved"></div>
        <div className={activeProfileTab === 'report' ? profilePanActiveClass : profilePanClass} id="report"></div> */}
      </div>

      <div className="tab-content mt-1" hidden={isDiv}>
        <div className={activeProfileTab === 'home' ? profilePanActiveClass : profilePanClass} id="home">
          <Card>
            <Card.Body>
              <Row className="">
                <div className="fieldset">
                  <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                    PURCHASE ORDER SUMMARY
                  </div>

                  <DataTable
                    columns={OrderReqSummary}
                    data={poSummaryH}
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
                      <input
                        type="text"
                        className="form-control w-25"
                        placeholder="Search..."
                        autoFocus
                        value={searchPoSummary}
                        onChange={(e) => setSearchPoSummary(e.target.value)}
                      />
                    }
                  ></DataTable>
                </div>
              </Row>
            </Card.Body>
            <Card.Footer className="bg-primary"></Card.Footer>
          </Card>
        </div>
        <div className={activeProfileTab === 'approved' ? profilePanActiveClass : profilePanClass} id="approved">
          <Card>
            <Card.Body>
              <Row className="">
                <div className="fieldset">
                  <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                    APPROVED PURCHASE ORDERS
                  </div>
                  <DataTable
                    columns={approvedpo}
                    data={appOrdersH}
                    dense
                    fixedHeader
                    pagination
                    striped
                    bordered
                    // selectableRows
                    // selectableRowsSingle
                    // selectableRowsHighlight
                    // selectableRowSelected={defaultSelectedRows}
                    // onSelectedRowsChange={(row) => setCheckedPO(row)}
                    // onRowClicked={(row) => {setCurrId(row.hdeskId); setCurrPending(row)}}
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
                        value={searchAppPOHInfo}
                        onChange={(e) => setAppPOHInfo(e.target.value)}
                      />
                    }
                    customStyles={estilos}
                  // conditionalRowStyles={rowStyle}
                  // subHeader
                  // subHeaderComponent={

                  // }
                  ></DataTable>
                </div>
              </Row>
            </Card.Body>
            <Card.Footer className="bg-primary"></Card.Footer>
          </Card>
        </div>
        <div className={activeProfileTab === 'approvedSent' ? profilePanActiveClass : profilePanClass} id="approvedSent">
          <Card>
            <Card.Body>
              <Row className="">
                <div className="fieldset">
                  <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                    APPROVED AND SENT PURCHASE ORDERS
                  </div>
                  <DataTable
                    columns={approvedpo}
                    data={appOrderSentH}
                    dense
                    fixedHeader
                    pagination
                    striped
                    bordered
                    // selectableRows
                    // selectableRowsSingle
                    // selectableRowsHighlight
                    // selectableRowSelected={defaultSelectedRows}
                    // onSelectedRowsChange={(row) => setCheckedPO(row)}
                    // onRowClicked={(row) => {setCurrId(row.hdeskId); setCurrPending(row)}}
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
                        value={searchAppSentPOHInfo}
                        onChange={(e) => setAppSentPOHInfo(e.target.value)}
                      />
                    }
                    customStyles={estilos}
                  // conditionalRowStyles={rowStyle}
                  // subHeader
                  // subHeaderComponent={

                  // }
                  ></DataTable>
                </div>
              </Row>
            </Card.Body>
            <Card.Footer className="bg-primary"></Card.Footer>
          </Card>
        </div>
        <div className={activeProfileTab === 'rejected' ? profilePanActiveClass : profilePanClass} id="rejected">
          <Card>
            <Card.Body>
              <Row className="">
                <div className="fieldset">
                  <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                    REJECTED PURCHASE ORDERS
                  </div>
                  <DataTable
                    columns={rejectedpo}
                    data={rejOrdersH}
                    dense
                    fixedHeader
                    pagination
                    striped
                    bordered
                    // selectableRows
                    // selectableRowsSingle
                    // selectableRowsHighlight
                    // selectableRowSelected={defaultSelectedRows}
                    // onSelectedRowsChange={(row) => setCheckedPO(row)}
                    // onRowClicked={(row) => {setCurrId(row.hdeskId); setCurrPending(row)}}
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
                        value={searchAppRejectPOHInfo}
                        onChange={(e) => setAppRejectPOHInfo(e.target.value)}
                      />
                    }
                    customStyles={estilos}
                  // conditionalRowStyles={rowStyle}
                  // subHeader
                  // subHeaderComponent={

                  // }
                  ></DataTable>
                </div>
              </Row>
            </Card.Body>
            <Card.Footer className="bg-primary"></Card.Footer>
          </Card>
        </div>
        <div className={activeProfileTab === 'cancelled' ? profilePanActiveClass : profilePanClass} id="cancelled">
          <Card>
            <Card.Body>
              <Row className="">
                <div className="fieldset">
                  <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                    CANCELLED PURCHASE ORDERS
                  </div>
                  <DataTable
                    columns={cancelledpo}
                    data={cancelledOrdersH}
                    dense
                    fixedHeader
                    pagination
                    striped
                    bordered
                    // selectableRows
                    // selectableRowsSingle
                    // selectableRowsHighlight
                    // selectableRowSelected={defaultSelectedRows}
                    // onSelectedRowsChange={(row) => setCheckedPO(row)}
                    // onRowClicked={(row) => {setCurrId(row.hdeskId); setCurrPending(row)}}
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
                        value={searchAppCancelPOHInfo}
                        onChange={(e) => setAppCancelPOHInfo(e.target.value)}
                      />
                    }
                    customStyles={estilos}
                  // conditionalRowStyles={rowStyle}
                  // subHeader
                  // subHeaderComponent={

                  // }
                  ></DataTable>
                </div>
              </Row>
            </Card.Body>
            <Card.Footer className="bg-primary"></Card.Footer>
          </Card>
        </div>
        <div className={activeProfileTab === 'report' ? profilePanActiveClass : profilePanClass} id="report">
          <Card>
            <Card.Body>
              <Row className="">
                <div className="fieldset">
                  <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                    ORDER REPORTS
                  </div>
                  <DataTable
                    columns={poReportsCol}
                    data={reports}
                    dense
                    fixedHeader
                    pagination
                    striped
                    bordered
                    // selectableRows
                    // selectableRowsSingle
                    // selectableRowsHighlight
                    // selectableRowSelected={defaultSelectedRows}
                    // onSelectedRowsChange={(row) => setCheckedPO(row)}
                    // onRowClicked={(row) => {setCurrId(row.hdeskId); setCurrPending(row)}}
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
                        value={searchAppPOHInfo}
                        onChange={(e) => setAppPOHInfo(e.target.value)}
                      />
                    }
                    customStyles={estilos}
                  // conditionalRowStyles={rowStyle}
                  // subHeader
                  // subHeaderComponent={

                  // }
                  ></DataTable>
                </div>
              </Row>
            </Card.Body>
            <Card.Footer className="bg-primary"></Card.Footer>
          </Card>
        </div>
      </div>

      <Modal
        size="xl"
        show={isOpen}
        backdrop="static"
        onHide={() => {
          setIsOpen(false);
          setCurrReq([]);
          setSuppName('');
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Create Purchase Order</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <form onSubmit={(e) => checkSupplier(e)}>
            <Row>
              <Col md={4}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Order Number
                  </label>
                  <input type="text" className="form-ins-input-s" name="eventDate" placeholder="#" readOnly />
                </div>
              </Col>
              <Col md={4}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Order Date
                  </label>
                  <input
                    type="date"
                    className="form-ins-input-s"
                    name="order_DATE"
                    value={currReqH.order_DATE ? currReqH.order_DATE : moment(new Date()).format('YYYY-MM-DD')}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </Col>
              <Col md={4}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Order Type
                  </label>
                  <Form.Select className="form-ins-input-s" name="poType" onChange={handleInputChange}>
                    <option value={'LPO'}>Local Purchase Order</option>
                  </Form.Select>
                </div>
              </Col>
            </Row>
            <Row className="form-group pb-2 fill">
              <Col md={6}>
                <Row>
                  <label className="lb-md">
                    <small className="text-danger">* </small>Supplier
                  </label>
                  <Col md={3}>
                    {/* <input className="form-ins-input-s" id="supplierCode" name="supplierCode" value={currReqH?.supplier_CODE} readOnly /> */}
                    <div className="form-group pb-2 fill">
                      <Form.Select
                        className="form-ins-input-s"
                        id="supplierCode"
                        name="supplierCode"
                        onChange={(e) => {
                          handleInputChange(e);
                          setSupplierName(e);
                        }}
                        disabled={currReqH.supplier_CODE === '20' ? false : true}
                      >
                        <option value={currReqH?.supplier_CODE}>{currReqH?.supplier_CODE}</option>
                        {supplierInfo.map((s) => (
                          <option value={s.supplierCode}>
                            {s.supplierCode}
                            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                            {s.supplierName}
                          </option>
                        ))}
                      </Form.Select>
                    </div>
                  </Col>
                  <Col md={9}>
                    <input
                      className="form-ins-input-s"
                      id="supplier_NAME"
                      name="supplier_NAME"
                      value={suppName ? suppName : currReqH?.supplier_NAME}
                      readOnly
                    />
                  </Col>
                </Row>
              </Col>
              <Col md={6}>
                <Row>
                  <label className="lb-md">
                    <small className="text-danger">* </small>Shop
                  </label>
                  <Col md={3}>
                    <input className="form-ins-input-s" id="branchCode" name="branchCode" value={currReqH?.branch_CODE} readOnly />
                  </Col>
                  <Col md={9}>
                    <input className="form-ins-input-s" id="branchName" name="branchName" value={currReqH?.branch_NAME} readOnly />
                  </Col>
                </Row>
              </Col>
            </Row>
            <Row>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Despatch Method
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="dispatchMethod"
                    value={currReqH?.dispatch_METHOD}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Means of Dispatch
                  </label>
                  <Form.Select className="form-ins-input-s" name="dispatcherCode" onChange={handleInputChange} required>
                    <option value={''}>Select</option>
                    <option value={'DK Kimani'}>DK Kimani</option>
                    <option value={'G4S'}>G4S</option>
                    <option value={'SPEEDAF'}>SPEEDAF</option>
                    <option value={'OTHERS'}>OTHERS</option>
                  </Form.Select>
                </div>
              </Col>
              {currReqH.dispatcherCode === 'OTHERS' ? (
                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="applicationDate">
                      Other Means of Dispatch
                    </label>
                    <input
                      type="text"
                      className="form-ins-input-s"
                      name="otherDispatcherCode"
                      onChange={handleInputChange}
                      placeholder="specify other means"
                    />
                  </div>
                </Col>
              ) : (
                ''
              )}
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Priority
                  </label>
                  <Form.Select className="form-ins-input-s" name="priority" onChange={handleInputChange}>
                    <option value={'NORMAL'}>Normal</option>
                    <option value={'URGENT'}>Urgent</option>
                  </Form.Select>
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>process date
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="processDate"
                    value={moment(new Date()).format('MM/DD/YYYY')}
                    // onChange={handleInputChange}
                    readOnly
                  />
                </div>
              </Col>
            </Row>
            <hr className="my-2" />
            <Row className="mb-2">
              <Col>
                <div className="fieldset">
                  <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                    ORDER REQUISITION DETAILS
                  </div>
                  <DataTable
                    columns={OrderReqDetails}
                    data={reqD}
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
                  // conditionalRowStyles={rowStyle}
                  ></DataTable>
                </div>
              </Col>
            </Row>
            <Row>
              <Col md={5}></Col>
              <Col md={4}>
                <Button type="submit" className="ins-btn-main-blue-lt" disabled={loading}>
                  {loading ? 'Creating order...' : 'Create Purchase Order'}
                </Button>
              </Col>
              <Col md={3}></Col>
            </Row>
          </form>
        </Modal.Body>
      </Modal>

      {/* po details */}

      <Modal
        size="xl"
        show={open}
        backdrop="static"
        onHide={() => {
          setOrderDetails([]);
          setSupplierEmails([]);
          setOpen(false);
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">{activeAPPBtn ? 'Purchase Order Approval' : 'Purchase Order Details'}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <Row>
            <Col md={4}>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  <small className="text-danger">* </small>Order Number
                </label>
                <input type="text" className="form-ins-input-s" name="eventDate" value={currPOH.po_NUMBER} readOnly />
              </div>
            </Col>
            <Col md={4}>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  <small className="text-danger">* </small>Order Date
                </label>
                <input
                  type="text"
                  className="form-ins-input-s"
                  name="orderDate"
                  value={currPOH.order_DATE ? moment(currPOH.order_DATE).format('MM/DD/YYYY') : ''}
                  onChange={handleInputChange}
                  readOnly
                />
              </div>
            </Col>
            <Col md={4}>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  <small className="text-danger">* </small>Order Type
                </label>
                <Form.Select className="form-ins-input-s" name="poType" onChange={handleInputChange}>
                  <option value={'LPO'}>{currPOH.po_TYPE}</option>
                </Form.Select>
              </div>
            </Col>
          </Row>
          <Row className="form-group pb-2 fill">
            <Col md={6}>
              <Row>
                <label className="lb-md">
                  <small className="text-danger">* </small>Supplier
                </label>
                <Col md={3}>
                  <input className="form-ins-input-s" id="supplierCode" name="supplierCode" value={currPOH?.supplier_CODE} readOnly />
                </Col>
                <Col md={9}>
                  <input className="form-ins-input-s" id="supplierName" name="supplierName" value={currPOH?.supplier_NAME} readOnly />
                </Col>
              </Row>
            </Col>
            <Col md={6}>
              <Row>
                <label className="lb-md">
                  <small className="text-danger">* </small>Shop
                </label>
                <Col md={3}>
                  <input className="form-ins-input-s" id="branchCode" name="branchCode" value={currPOH?.branch_CODE} readOnly />
                </Col>
                <Col md={9}>
                  <input className="form-ins-input-s" id="branchName" name="branchName" value={currPOH?.branch_NAME} readOnly />
                </Col>
              </Row>
            </Col>
          </Row>
          <Row>
            <Col md={3}>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  <small className="text-danger">* </small>Dispatch Method
                </label>
                <input
                  type="text"
                  className="form-ins-input-s"
                  name="dispatchMethod"
                  value={currPOH?.dispatch_METHOD}
                  onChange={handleInputChange}
                  readOnly
                />
              </div>
            </Col>
            <Col md={3}>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  <small className="text-danger">* </small>Means of Dispatch
                </label>
                <input
                  type="text"
                  className="form-ins-input-s"
                  name="dispatcherCode"
                  value={currPOH?.dispatcher_CODE}
                  onChange={handleInputChange}
                  readOnly
                />
              </div>
            </Col>
            <Col md={3}>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  <small className="text-danger">* </small>Priority
                </label>
                <Form.Select className="form-ins-input-s" name="priority" onChange={handleInputChange}>
                  <option value={'NORMAL'}>{currPOH?.conditions}</option>
                </Form.Select>
              </div>
            </Col>
            <Col md={3}>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  <small className="text-danger">* </small>process date
                </label>
                <input
                  type="text"
                  className="form-ins-input-s"
                  name="processDate"
                  value={currPOH.process_DATE ? moment(currPOH.process_DATE).format('MM/DD/YYYY') : ''}
                  // onChange={handleInputChange}
                  readOnly
                />
              </div>
            </Col>
          </Row>
          <Row className="mb-2">
            <Col>
              <PerfectScrollbar>
                <div className="fieldset mt-2">
                  <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                    PURCHASE ORDER DETAILS
                  </div>
                  <DataTable
                    columns={colOrderItems}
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
                    onSelectedRowsChange={getStockSummary}
                    // onRowClicked={(row) => {setCurrId(row.hdeskId); setCurrPending(row)}}
                    highlightOnHover
                    size="sm"
                    // paginationPerPage={5}
                    // paginationRowsPerPageOptions={[5, 10, 15]}
                    customStyles={estilos}
                  // conditionalRowStyles={rowStyle}
                  ></DataTable>
                </div>
              </PerfectScrollbar>
            </Col>
          </Row>
          {activeAPPBtn ? (
            <Row>
              <Col md={3}>
                <Button className={`ins-btn-main-blue-lt ${approve ? '' : 'disabled'}`} onClick={() => checkVal()} disabled={loading}>
                  {loading ? 'Confirming P.O...' : 'Confirm P.O'}
                </Button>
              </Col>
              {/* <Col>
                <Button className="ins-btn-main-blue-lt2" onClick={() => checkVal2()} disabled={loading}>
                  {loading ? 'Rejecting P.O...' : 'Reject P.O'}
                </Button>
              </Col> */}
            </Row>
          ) : null}
          <Row>
            <Col>
              {currPOH.approval_STATUS === 'APPROVED' ? (
                <Button
                  variant={'outline-primary'}
                  className={`text-capitalize text-small mx-1 `}
                  size="sm"
                  style={{ fontSize: '10px', backgroundColor: '#d3e3fd', color: '#000000' }}
                  onClick={(e) => {
                    fetchUserByName(e, currPOH, 'Purchase_Order', 'E');
                  }}
                  disabled={loading}
                >
                  <i className={'feather icon-navigation'} style={{ color: '#4099ff' }} /> send via mail
                </Button>
              ) : (
                ''
              )}
            </Col>
            <Col></Col>
            <Col></Col>
          </Row>
          {currPOH.mail_SENT_YN === 'Y' ? (
            <Row className="mb-2">
              <Col>
                <div className="fieldset mt-2">
                  <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                    Mailing History
                  </div>
                  <DataTable
                    columns={setEmailsColumns}
                    data={poEmails}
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
                  // conditionalRowStyles={rowStyle}
                  ></DataTable>
                </div>
              </Col>
            </Row>
          ) : (
            ''
          )}
          {currPOH.approval_STATUS !== 'APPROVED' ? (
            <div className="fieldset mt-3">
              <div className="legend text-dark" style={{ fontSize: '13px' }}>
                Order History
              </div>
              <Row>
                <Col sm={12}>
                  <DataTable
                    columns={summaryColumns}
                    data={stockSummary}
                    dense
                    fixedHeader
                    // pagination
                    // paginationPerPage={5}
                    // paginationRowsPerPageOptions={[5, 10, 15]}
                    striped
                    highlightOnHover
                    bordered
                    size="sm"
                    subHeader
                    customStyles={estilos}
                  ></DataTable>
                </Col>
              </Row>
            </div>
          ) : null}
        </Modal.Body>
      </Modal>

      {stockBalanceModal === true ? (
        <Modal
          size="lg"
          show={stockBalanceModal}
          onHide={() => {
            setStockBalanceModal(false);
            // setCustomer(initialState);
            setStockBranchBalances([]);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">Detailed Stock Balance Breakdown</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div>
              <div className=" card p-3">
                <Card className="user-profile-list">
                  <Card.Body className="p-2">
                    <Row>
                      <Col sm={12}>
                        <DataTable
                          columns={branchSummaryColumns}
                          data={stockBranchBalances}
                          dense
                          fixedHeader
                          pagination
                          paginationPerPage={5}
                          paginationRowsPerPageOptions={[5, 10, 15]}
                          striped
                          highlightOnHover
                          bordered
                          size="sm"
                          // subHeader
                          // subHeaderComponent={
                          //   <input
                          //     type="text"
                          //     className="form-control w-25"
                          //     placeholder="Search..."
                          //     autoFocus
                          //     value={searchBranch}
                          //     onChange={(e) => setSearchBranch(e.target.value)}
                          //   />
                          // }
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
        ''
      )}

      {/* send mail */}

      <Modal
        size="md"
        show={openM}
        backdrop="static"
        onHide={() => {
          setOpenM(false);
          setLoading(false);
          setNewMail('');
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Enter Supplier Email</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <figcaption class="blockquote-footer">
            Supplier email does not exist, <cite title="Source Title">enter the email here...</cite>
          </figcaption>
          <form>
            <Row>
              <Col className="mx-5">
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Supplier Email
                  </label>
                  <input
                    type="email"
                    className="form-ins-input-s"
                    name="email"
                    placeholder="email"
                    onChange={(e) => setNewMail(e.target.value)}
                    autoFocus
                    required
                  />
                </div>
              </Col>
            </Row>

            <Row className="text-end">
              <Col md={6}></Col>
              <Col md={3}>
                <Button
                  className="ins-btn-main-blue-lt"
                  type="button"
                  disabled={loading2 || !newMail}
                  onClick={(e) => {
                    setSupplierEmails([]);
                    sweetAlertHandler('Click ok to proceed with send mail', 'SSM', 'Purchase_Order', e);
                  }}
                >
                  Send
                </Button>
              </Col>
            </Row>
          </form>
        </Modal.Body>
      </Modal>

      <Modal size="md" show={openMX} backdrop="static">
        <Modal.Body className="pagelblue3">
          <form>
            <div>
              <DataTable
                columns={supEmailsCol}
                data={supplierEmails}
                dense
                fixedHeader
                striped
                bordered
                selectableRows
                selectableRowsHighlight
                onSelectedRowsChange={selectedMails}
                highlightOnHover
                size="sm"
                customStyles={estilos}
              ></DataTable>
            </div>

            <Row className="text-end mt-2">
              <Col></Col>
              <Col>
                <Button
                  className="ins-btn-main-blue-lt"
                  type="button"
                  disabled={loading2}
                  style={{ backgroundColor: '#f34040' }}
                  onClick={() => {
                    setOpenMX(false);
                    setLoading(false);
                  }}
                >
                  Close
                </Button>
              </Col>
              <Col>
                <Button
                  className="ins-btn-main-blue-lt"
                  type="button"
                  disabled={loading2 || !selectedEmails.length}
                  onClick={(e) => sweetAlertHandler('Click ok to proceed with send mail', 'SSM', 'Purchase_Order', e)}
                >
                  Send
                </Button>
              </Col>
            </Row>
          </form>
        </Modal.Body>
      </Modal>

      {/* PO report details */}

      <Modal
        size="xl"
        show={openX}
        backdrop="static"
        onHide={() => {
          setOpenX(false);
          setLoading(false);
          setIsSelected(true);
          fetchPoReportDetails(cmpId, user?.id)
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Purchase Order Report</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <div className="fieldset">
            <div className="legend text-secondary" style={{ fontSize: '10px' }}>
              ORDER REPORT
            </div>
            <DataTable
              columns={poDetailsCol}
              data={reportDetailsH}
              dense
              fixedHeader
              pagination
              striped
              bordered
              selectableRows
              selectableRowsHighlight
              onSelectedRowsChange={selectRow}
              highlightOnHover
              size="sm"
              customStyles={estilos}
              subHeader
              subHeaderComponent={
                <div className="row w-100">
                  <div className="col-md-9 text-start">
                    <Row>
                      <Col>
                        <CsvDownloader
                          style={{
                            backgroundColor: '#454bad',
                            color: 'white',
                            fontSize: '12px',
                            borderRadius: '14px',
                            width: '120px'
                          }}
                          filename="Order Report"
                          extension=".csv"
                          separator=","
                          className="form form-control form-control-sm btn-sm btn-round"
                          columns={columnscsv1}
                          datas={reportDetailsH}
                          text="EXPORT CSV"
                        />
                      </Col>
                      <Col>
                        <input
                          style={{
                            backgroundColor: '#48b559',
                            color: 'white',
                            fontSize: '12px',
                            width: '120px',
                            borderRadius: '14px'
                          }}
                          type="button"
                          className="form form-control form-control-sm btn-sm btn-round"
                          id="cashp"
                          name="cashp"
                          value="EXPORT PDF"
                          onClick={(e) => printOrderDetailsPDF(e, 'Purchase_Orders_details')}
                        />
                      </Col>
                      <Col>
                        <div>
                          <input
                            type="date"
                            className="form-ins-input-s"
                            name="firstTime"
                            onChange={handleInputChange}
                            required
                          />
                        </div>
                      </Col>
                      <Col>
                        <div>
                          <input
                            type="date"
                            className="form-ins-input-s"
                            name="secondTime"
                            maxDate={new Date()}
                            onChange={(e) => filterPoReportDetails(e)}
                            required
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col hidden={isSelected}>
                        <CsvDownloader
                          style={{
                            backgroundColor: '#454bad',
                            color: 'white',
                            fontSize: '12px',
                            borderRadius: '14px',
                            width: '200px'
                          }}
                          filename="Order Report"
                          extension=".csv"
                          separator=","
                          columns={columnscsv1}
                          datas={selectedItems}
                          text="Exp. Selected records to CSV"
                          className="form form-control form-control-sm btn-sm btn-round"
                        />
                      </Col>
                    </Row>
                  </div>
                  <div className="col-md-3 text-end">
                    <input
                      type="text"
                      className="form-control text-end"
                      placeholder="Search..."
                      style={{}}
                      autoFocus
                      value={searchReqInfo}
                      onChange={(e) => setReqInfo(e.target.value)}
                    />
                  </div>
                </div>
              }
            ></DataTable>
          </div>
        </Modal.Body>
      </Modal>

      <Modal
        size="md"
        show={openMY}
        backdrop="static"
        onHide={() => {
          setOpenMY(false);
          setLoading(false);
          setNewCancelReason('');
        }}
      >
        <Modal.Header closeButton></Modal.Header>
        <Modal.Body className="pagelblue">
          <form>
            <Row>
              <Col className="mx-5">
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Reason
                  </label>

                  <textarea
                    autoFocus
                    type="text"
                    className="form-control form-control-sm form-ins-input-s"
                    style={{ border: '1px', borderColor: '#436396' }}
                    name="cancelReason"
                    onChange={(e) => setNewCancelReason(e.target.value)}
                    placeholder="reason for cancellation..."
                  />
                </div>
              </Col>
            </Row>

            <Row className="text-end">
              <Col md={6}></Col>
              <Col md={3}>
                <Button
                  className="ins-btn-main-blue-lt"
                  type="button"
                  disabled={loading2 || !reason}
                  onClick={(e) => {
                    setSupplierEmails([]);
                    updateCancel();
                  }}
                >
                  Send
                </Button>
              </Col>
            </Row>
          </form>
        </Modal.Body>
      </Modal>
    </React.Fragment>
  );
};

export default PurchaseOrders;
