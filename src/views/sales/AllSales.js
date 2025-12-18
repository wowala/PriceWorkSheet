import React, { useState, useEffect, useCallback } from "react";
import { Row, Col, Button, Card, Modal } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import moment from "moment";
import "../../views/custom.scss";
import DataTable from "react-data-table-component";
import DatePicker from "react-datepicker";
import { estilos } from "../../components/Widgets/estilos";

import UserService from "../../services/user-service";
import useAuth from "../../hooks/useAuth";
import userService from "../../services/user-service";
import ReceiptReport from "../accounts/ReceiptReport";
import shopService from "../../services/shop-service";

const CustmerList = () => {
  const [activeProfileTab, setActiveProfileTab] = useState("home");
  const profileTabClass = "nav-link text-reset";
  const profileTabActiveClass = "nav-link text-reset active";
  const profilePanClass = "tab-pane fade";
  const profilePanActiveClass = "tab-pane fade show active";
  const cmpId = JSON.parse(localStorage.getItem("cmpId"));
  const { user, logout } = useAuth();
  const [saleData, setSaleData] = useState([]);
  const [filteredSaleData, setFilteredSaleData] = useState([]);
  const [searchSales, setSearchSales] = useState("");
  const [finTrans, setFinTrans] = useState([]);
  const [saleDetails, setSaleDetails] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [receiptData, setReceiptData] = useState([]);
  const [printReceiptModal, setPrintReceiptModal] = useState(false);
  const [currUser, setCurrUser] = useState([]);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [userBranches, setUserBranches] = useState([]);
  const [suspValue, setSuspValue] = useState("");
  const [cashValue, setCashValue] = useState("");
  const [mpesaValue, setMpesaValue] = useState("");
  const [custTempBal, setCustTempBal] = useState("");
  const [discountAmount, setDiscountAmount] = useState("");
  const [totalValue, setTotalValue] = useState(0);
  const [selectedSale, setSelectedSale] = useState([]);
  const [tempBal, setTempBal] = useState("");
  const [approvalModal, setApprovalModal] = useState(false);
  const [stockParticulars, setStockParticulars] = useState([]);
  //   const [totalRows, setTotalRows] = useState(0);
  //   const [perPage, setPerPage] = useState(10);
  //   const [currentPage, setCurrentPage] = useState(1);

  let maximumDate = new Date();

  const today = new Date();
  const sevenDaysAgo = new Date(today.setDate(today.getDate() - 7));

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
          if (response.data.length === 0) {
           logout();
          }
        })
        .catch((e) => {
          console.log(e);
        });
    } else return;
  }, [logout, user]);

  const failureHandler = (alert) => {
    const MySwal = withReactContent(Swal);
    MySwal.fire({
      title: alert.title,
      text: alert.text,
      icon: "error",
      confirmButtonColor: "#f26d74",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Ok!",
    });
  };
  
  const successHandler = (alert) => {
    const MySwal = withReactContent(Swal);
    MySwal.fire({
      title: alert.title,
      text: alert.text,
      icon: "success",
      confirmButtonColor: "#917917",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Ok!",
    });
  };

  const ApprovePendingSale = (row) => {
    setSuspValue("");
    setCashValue("");
    setMpesaValue("");
    setCustTempBal("");
    setDiscountAmount("");
    setTotalValue(0);
    setTempBal("");
    setStockParticulars([]);
    setSelectedSale(row);

    userService
      .getPendingSaleParticulars(row.sshId)
      .then((data) => {
        setStockParticulars(data.data);
      })
      .catch((e) => {});

    userService
      .getPettyCashBal(row.cmpId, row.branchCode)
      .then((res) => {
        if (res.data.length > 0) {
          let temp = res.data.filter((item) => item.type === "TEMP");

          if (temp.length > 0) {
            setTempBal(temp[0]?.balance);
          }
        }
      })
      .catch((e) => {});

    userService
      .getPendingInfoSale(row.sshId)
      .then((re) => {
        console.log(re.data);

        let cashA = re.data.filter(
          (item) => item.description === "CASH AMOUNT"
        );
        let mpesaA = re.data.filter(
          (item) => item.description === "M-PESA AMOUNT"
        );
        let suspenseA = re.data.filter(
          (item) => item.description === "SUSPENSE AMOUNT"
        );
        let discountA = re.data.filter(
          (item) => item.description === "DISCOUNT AMOUNT"
        );
        if (cashA.length > 0) {
          setCashValue(cashA[0]?.amount);
        }
        if (mpesaA.length > 0) {
          setMpesaValue(mpesaA[0]?.amount);
        }
        if (suspenseA.length > 0) {
          setSuspValue(suspenseA[0]?.amount);
        }
        if (discountA.length > 0) {
          setDiscountAmount(Number(discountA[0]?.amount) * -1);
        }
      })
      .catch((e) => {});
    userService
      .getPendingSaleOut(row.sshId)
      .then((response) => {
        setCustTempBal(response.data[0]?.amount);
      })
      .catch((e) => {});

    setApprovalModal(true);
  };

  const getShopName = (code) => {
    let sh = userBranches.filter((item) => item.branch_CODE === code);

    return sh[0]?.branch_NAME;
  };

  useEffect(() => {
    let totalAmount =
      Number(suspValue) + Number(mpesaValue) + Number(cashValue);
    setTotalValue(totalAmount);
  }, [suspValue, cashValue, mpesaValue]);

  const saleCol = [
    {
      name: "Shop",
      selector: (row) => row.branchCode,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Sale ID",
      selector: (row) => row.sshId,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Sale Date",
      selector: (row) =>
        row.saleDate ? moment(row.saleDate).format("DD-MM-YYYY") : "",
      sortable: true,
      width: "6rem",
    },
    {
      name: "Sale Type",
      selector: (row) => (row.saleType === "CASH_SALE" ? "CASH SALE" : ""),
      sortable: true,
      width: "8rem",
    },
    // {
    //   name: "Payment Method",
    //   selector: (row) => row.paymentType,
    //   sortable: true,
    //   width: "8rem",
    // },
    {
      name: "Total Amount",
      selector: (row) =>
        row.totalCashSaleAmount
          ? row.totalCashSaleAmount.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "8rem",
      style: { justifyContent: "right", paddingRight: "45px" },
    },
    {
      name: "Cust. Code",
      selector: (row) => row.custCode,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Cust. Name",
      selector: (row) => row.custName,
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
      selector: (row) =>
        row.createdDate ? moment(row.createdDate).format("DD-MM-YYYY") : "",
      sortable: true,
      width: "6rem",
    },
    {
      name: "Action",
      selector: (row) => (
        <div>
          <Button
            variant={"outline-primary"}
            className={`text-capitalize text-small mx-1 ${
              row.approvalStatus === "A" ? "disabled" : ""
            }`}
            size="sm"
            style={{
              fontSize: "10px",
              backgroundColor:
                row.approvalStatus === "A" ? "#d3e3fd" : "#2dce89",
              color: "white",
            }}
            onClick={() => {
              ApprovePendingSale(row);
            }}
          >
            {row.approvalStatus === "A" ? "Approved" : "Approve"}
          </Button>
          <Button
            variant={"outline-primary"}
            className={`text-capitalize text-small mx-1`}
            size="sm"
            style={{
              fontSize: "10px",
              backgroundColor: "#c2970c",
              color: "white",
            }}
            onClick={() => {
              getOrinalSaleReceipt(row.sshId);
            }}
          >
            View Receipt
          </Button>
        </div>
      ),
      // width: '10rem'
    },
  ];

  const finTransCol = [
    {
      name: "Customer",
      selector: (row) => row.custName,
      sortable: true,
      width: "10rem",
    },
    {
      name: "Brn Code",
      selector: (row) => row.branchCode,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Tran Code",
      selector: (row) => row.tranCode,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Doc No#",
      selector: (row) => row.docNumber,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Doc Date",
      selector: (row) =>
        row.docDate ? moment(row.docDate).format("DD-MM-YYYY") : "",
      sortable: true,
      width: "6rem",
    },
    {
      name: "Acc. Code",
      selector: (row) => row.accountCode,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Sub-Acc.",
      selector: (row) => row.subaccountCode,
      sortable: true,
      width: "6rem",
    },
    {
      name: "DRCR",
      selector: (row) => (row.drcrFlag === "D" ? "DEBIT" : "CREDIT"),
      sortable: true,
      width: "5rem",
    },
    {
      name: "Amount",
      selector: (row) =>
        row.lcAmount
          ? row.lcAmount.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "5rem",
      style: { justifyContent: "right", paddingRight: "24px" },
    },
    {
      name: "Posted By",
      selector: (row) => row.postedBy,
      sortable: true,
      width: "10rem",
    },
    {
      name: "Posted On",
      selector: (row) =>
        row.postedDate ? moment(row.postedDate).format("DD-MM-YYYY") : "",
      sortable: true,
      width: "6rem",
    },
  ];

  const saleDetailsCol = [
    {
      name: "SNO#",
      selector: (row) => row.ssdId,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Item Code",
      selector: (row) => row.stockCode,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Item Name",
      selector: (row) => "",
      sortable: true,
      width: "10rem",
    },
    {
      name: "Qty",
      selector: (row) => row.quantity,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Unit Price",
      selector: (row) => row.unitCashLcprice,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Total Price",
      selector: (row) => row.totalCashLcPrice,
      sortable: true,
      width: "6rem",
    },
  ];

  const searchCustomerSales = () => {
    fetchSales();
  };

  const fetchSales = async () => {
    setLoading(true);
    // let date1 = moment(startDate).set({
    //   hour: 0,
    //   minute: 0,
    //   second: 0,
    // });
    // let date2 = moment(endDate).set({
    //   hour: 24,
    //   minute: 0,
    //   second: 0,
    // });

    // date1 = date1.format("DD-MMM-YYYY HH:mm:ss");
    // date2 = date2.format("DD-MMM-YYYY HH:mm:ss");
     let t = moment(startDate).format('YYYY-MM-DD');
     let t2 = moment(endDate).format('YYYY-MM-DD');
    await UserService.getAllSalesByDate(cmpId, "CASH_SALE", t, t2)
      .then((response) => {
        setSaleData(
          response.data.filter((item) =>
            userBranches.some((item1) => item.branchCode === item1.branch_CODE)
          )
        );

        setFilteredSaleData(
          response.data.filter((item) =>
            userBranches.some((item1) => item.branchCode === item1.branch_CODE)
          )
        );
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  useEffect(() => {
    const result = saleData.filter((item) => {
      if (!searchSales.includes("\\")) {
        return (
          (item?.sshId &&
            item?.sshId.toString().match(searchSales.toString())) ||
          (item?.branchCode &&
            item?.branchCode.toLowerCase().match(searchSales.toLowerCase())) ||
          (item?.custName &&
            item?.custName.toLowerCase().match(searchSales.toLowerCase())) ||
          (item?.custCode &&
            item?.custCode.toLowerCase().match(searchSales.toLowerCase()))
        );
      } else return "";
    });
    setFilteredSaleData(result);
  }, [searchSales, saleData]);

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
      })
      .catch((e) => {
        console.log(e);
      });
  };

  useEffect(() => {
    getUserShops();
  }, []);

  const rectifyDate = (date) => {
    if (date > endDate) {
      setEndDate(date);
    }
  };

  const fetchSaleFinTrans = async ({ selectedRows }) => {
    var data = { sshId: selectedRows[0]?.sshId, cmpId: cmpId };
    selectedRows[0]?.sshId &&
      (await UserService.getSaleFinTrans(data)
        .then((response) => {
          setFinTrans(response.data);
          setLoading(false);
        })
        .catch((e) => {
          console.log(e);
          setLoading(false);
        }));
  };

  const generateSaleFinTrans = async (row) => {
    var data = {
      sshId: row.sshId,
      cmpId: cmpId,
      saleDate: moment(row.saleData).format("YYYY-MM-DD"),
      username: user?.username,
    };
    await UserService.genSaleFinTrans(data)
      .then((response) => {
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const fetchSalesDetailsBySshId = async ({ selectedRows }) => {
    selectedRows[0]?.sshId &&
      (await UserService.getSalesDetailsBySshId(selectedRows[0]?.sshId)
        .then((response) => {
          setSaleDetails(response.data);
        })
        .catch((e) => {
          console.log(e);
        }));
  };

  const getOrinalSaleReceipt = (id) => {
    userService
      .getOriginalSaleReceipt(id)
      .then((re) => {
        let receip_id = re.data;
        if (receip_id === 0 || receip_id === null || receip_id === "") {
          failureHandler({
            title: "No Receipt",
            text: "There is no valid receipt attached to this sale",
          });
        } else {
          var rctdata = {
            cmpId: cmpId,
            rhdId: receip_id,
            type: "C",
          };
          console.log(rctdata);

          setReceiptData(rctdata);
          setPrintReceiptModal(true);
        }
      })
      .catch((e) => {});
  };

  const clearVals = () => {
    setSuspValue("");
    setCashValue("");
    setMpesaValue("");
    setCustTempBal("");
    setDiscountAmount("");
    setTotalValue(0);
    setTempBal("");
  };

  //   const handlePageChange = (page) => {
  //     var data = { id: cmpId, offset: page, pageSize: perPage };
  //     fetchCustomers(data);
  //     setCurrentPage(page);
  //   };

  //   const handlePerRowsChange = async (newPerPage, page) => {
  //     var data = { id: cmpId, offset: page, pageSize: newPerPage };
  //     fetchCustomers(data);
  //     setPerPage(newPerPage);
  //   };

  useEffect(() => {
    setStartDate(sevenDaysAgo);
    fetchSales();
  }, [userBranches]);

  const sweetAlertHandler = (alert) => {
    const MySwal = withReactContent(Swal);
    MySwal.fire({
      title: alert.title,
      text: alert.text,
      type: alert.type,
    });
  };

  const customAlert = (v, w) => {
    Swal.fire({
      text: v,
      icon: w,
    });
  };

  const defaultSelectedRows = useCallback((row, index) => {
    return row[0] === index;
  }, []);

  const approvePendingSale = (e) => {
    e.preventDefault();
    if (Number(tempBal) < Number(custTempBal)) {
      failureHandler({
        title: "Not enough balance",
        text: "The money available at the moment in temporary deposit cannot completely cover the customer amount to enable approval of this sale.",
      });
      return;
    }
    postReceiptDetails();
  };

  const postReceiptDetails = () => {
    let date = new Date();
    var receiptData = {
      cmpId: selectedSale?.cmpId,
      accountYear: date.getFullYear(),
      saleType: "CASH_SALE",
      docDate: moment(new Date()).format("DD-MMM-YYYY"),
      modeOfReceipt: selectedSale?.paymentType,
      custcode: selectedSale?.custCode,
      custName: selectedSale?.custName,
      branchCode: selectedSale?.branchCode,
      currencyCode: "KES",
      amount: totalValue,
      remarks:
        "CASH SALE FOR STOCK CODE " +
        stockParticulars[0]?.stockCode +
        " - " +
        stockParticulars[0]?.stockDescription +
        " SERIAL NUMBER: " +
        stockParticulars[0]?.itemSerialNumber,
      saleId: selectedSale?.sshId,
      custRef: "",
      payeeName: selectedSale?.custName,
      createdBy: user?.username,
      policyRiskReference: "",
      vatAmount: selectedSale?.vatAmount,
      totalCashAmount: Number(cashValue),
      mpesaAmount: mpesaValue,
      suspenseAmount: suspValue,
      balance: 0,
      oldReceiptNo: null,
      receiptType: "CASH",
      dicountAmont: discountAmount,
      payableAmount: totalValue - Number(discountAmount) - Number(suspValue),
    };
    console.log(receiptData);
    userService
      .autoGenerateReceipt(receiptData)
      .then((re) => {
        userService
          .completePendingCashSale(selectedSale?.sshId, re.data, user?.username)
          .then((response) => {
            successHandler({
              title: "Approved",
              text: "Pending sale has been approved successfully",
            });
            setApprovalModal(false);
            clearVals();
            setStockParticulars([]);
            fetchSales();
          })
          .catch((e) => {
            failureHandler({ title: "Error", text: e });
          });
      })
      .catch((e) => {
        console.log(e);
      });
  };

  return (
    <React.Fragment>
      <Card className="user-profile user-card mb-2">
        <Card.Body>
          <div className="user-about-block m-0">
            <div className="fieldset-frame-g2">
              <Row>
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
                          name="startDate"
                          id="startDate"
                          showIcon
                          dateFormat="dd/MM/yyyy"
                          maxDate={maximumDate}
                          selected={startDate}
                          onChange={(date) => {
                              setStartDate(date);
                              rectifyDate(date);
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
                          minDate={endDate}
                          maxDate={maximumDate}
                          selected={startDate > endDate ? startDate : endDate}
                          onChange={(date) => {
                            setEndDate(date);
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
                      onClick={() => searchCustomerSales()}
                    />
                  </div>
                </Col>
              </Row>
              <Row>
                <DataTable
                  columns={saleCol}
                  data={filteredSaleData}
                  progressPending={loading}
                  dense
                  fixedHeader
                  pagination
                  //   paginationServer
                  //   paginationTotalRows={totalRows}
                  //   paginationDefaultPage={currentPage}
                  //   paginationPerPage={perPage}
                  //   onChangeRowsPerPage={handlePerRowsChange}
                  //   onChangePage={handlePageChange}
                  striped
                  bordered
                  selectableRows
                  selectableRowsSingle
                  selectableRowsHighlight
                  selectableRowSelected={defaultSelectedRows}
                  onSelectedRowsChange={(row) => {
                    fetchSalesDetailsBySshId(row);
                    fetchSaleFinTrans(row);
                  }}
                  highlightOnHover
                  size="sm"
                  paginationPerPage={8}
                  paginationRowsPerPageOptions={[8, 15, 20]}
                  subHeader
                  subHeaderComponent={
                    <Row>
                      <Col>
                        <Button
                          variant="success"
                          className="btn-sm b has-ripple mt-1"
                          onClick={() => navigate("/sales/sale-process")}
                        >
                          <i className="feather icon-plus" /> New Sale
                        </Button>
                        {/* <Link
                to={{
                  pathname: `/sales/all-sale`
                  // state: { user: user?.users.find((cs) => cs.custId === custId)}
                }}
              >
                <button type="button" className="btn btn-icon btn-success">
                  <i className="feather icon-check-circle">
                    {' '}
                    <span className="sr-only" />{' '}
                  </i>
                </button>
              </Link> */}
                      </Col>
                      <Col>
                        <input
                          type="text"
                          className="form-control form-control-sm mt-1"
                          placeholder="Search..."
                          autoFocus
                          value={searchSales}
                          onChange={(e) => setSearchSales(e.target.value)}
                        />
                      </Col>
                    </Row>
                  }
                  customStyles={estilos}
                ></DataTable>
              </Row>
            </div>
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
                  <i className="feather icon-file mr-2 px-2" />
                  Sale Details
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  to="#"
                  className={
                    activeProfileTab === "financial"
                      ? profileTabActiveClass
                      : profileTabClass
                  }
                  onClick={() => {
                    setActiveProfileTab("financial");
                  }}
                  id="financial-tab"
                >
                  <i className="feather icon-file mr-2 px-2" />
                  Financial Transactions
                </Link>
              </li>
            </ul>
          </Row>
        </Card.Body>
      </Card>
      <div className="tab-content mt-3">
        <div
          className={
            activeProfileTab === "home"
              ? profilePanActiveClass
              : profilePanClass
          }
          id="home"
        >
          <div className="fieldset">
            <div className="legend text-secondary" style={{ fontSize: "10px" }}>
              SALE DETAILS
            </div>

            <DataTable
              columns={saleDetailsCol}
              data={saleDetails}
              progressPending={loading}
              dense
              fixedHeader
              striped
              bordered
              selectableRowsHighlight
              highlightOnHover
              size="sm"
              customStyles={estilos}
            ></DataTable>
          </div>
        </div>
        <div
          className={
            activeProfileTab === "financial"
              ? profilePanActiveClass
              : profilePanClass
          }
          id="financial"
        >
          <div className="fieldset">
            <div className="legend text-secondary" style={{ fontSize: "10px" }}>
              FINANCIAL TRANSACTIONS
            </div>

            <DataTable
              columns={finTransCol}
              data={finTrans}
              progressPending={loading}
              dense
              fixedHeader
              striped
              bordered
              selectableRowsHighlight
              highlightOnHover
              size="sm"
              paginationPerPage={10}
              paginationRowsPerPageOptions={[10, 15, 20]}
              subHeader
              subHeaderComponent={
                <Button
                  variant={"outline-primary"}
                  className={`text-capitalize text-small mx-1}`}
                  size="sm"
                  style={{
                    fontSize: "10px",
                    backgroundColor: "#2dce89",
                    color: "white",
                  }}
                  // onClick={() => {
                  //   queryPoInfo(row, 'APR');
                  // }}
                >
                  Post
                </Button>
              }
              customStyles={estilos}
            ></DataTable>
          </div>
        </div>
      </div>
      {printReceiptModal === true ? (
        <Modal
          size="sm"
          show={printReceiptModal}
          onHide={() => {
            setPrintReceiptModal(false);
            // setCustomer(initialState);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">Print Receipt</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div>
              <div className=" card p-3">
                <Card className="user-profile-list">
                  <Card.Body className="p-2">
                    <Row>
                      <ReceiptReport data={receiptData} />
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
      {approvalModal === true ? (
        <Modal
          size="xl"
          show={approvalModal}
          onHide={() => {
            setApprovalModal(false);
            setStockParticulars([]);
            clearVals();
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">Approve Cash Sale</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div>
              <div className=" card p-3">
                <Card className="user-profile-list">
                  <Card.Body className="p-2">
                    <Row>
                      <Col sm={6}>
                        <div className="form-group pb-2 fill">
                          <label
                            className="lb-md small-fonts"
                            htmlFor="branchName"
                          >
                            Shop
                          </label>
                          <input
                            type="text"
                            className={`form-ins-input-s input1 readonly`}
                            name="branchName"
                            value={getShopName(selectedSale?.branchCode)}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={6}>
                        <div className="form-group pb-2 fill">
                          <label
                            className="lb-md small-fonts"
                            htmlFor="branchName"
                          >
                            Customer
                          </label>
                          <input
                            type="text"
                            className={`form-ins-input-s input1 readonly`}
                            name="branchName"
                            value={selectedSale?.custName}
                            readOnly
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={3}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="amount">
                            Stock Code
                          </label>
                          <input
                            type="text"
                            className={`form-ins-input-s input1 readonly`}
                            name="stockCode"
                            value={stockParticulars[0]?.stockCode}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={5}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="amount">
                            Stock Name
                          </label>
                          <input
                            type="text"
                            className={`form-ins-input-s input1 readonly`}
                            name="stockName"
                            value={stockParticulars[0]?.stockDescription}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={4}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="amount">
                            Serial #
                          </label>
                          <input
                            type="text"
                            className={`form-ins-input-s input1 readonly`}
                            name="itemSerialNumber"
                            value={stockParticulars[0]?.itemSerialNumber}
                            readOnly
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={3}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="amount">
                            Cash Amount
                          </label>
                          <input
                            type="number"
                            className={`form-ins-input-s input1 readonly`}
                            name="cashAmount"
                            value={cashValue}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="amount">
                            M-Pesa Amount
                          </label>
                          <input
                            type="number"
                            className={`form-ins-input-s input1 readonly`}
                            name="mpesaAmount"
                            value={mpesaValue}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="amount">
                            Suspense Amount
                          </label>
                          <input
                            type="number"
                            className={`form-ins-input-s input1 readonly`}
                            name="mpesaAmount"
                            value={suspValue}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="amount">
                            Total Amount
                          </label>
                          <input
                            type="number"
                            className={`form-ins-input-s input1 readonly`}
                            name="mpesaAmount"
                            value={totalValue}
                            readOnly
                          />
                        </div>
                      </Col>
                    </Row>

                    <Row>
                      <Col sm={3}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="amount">
                            Discount Amount
                          </label>
                          <input
                            type="number"
                            className={`form-ins-input-s input1 readonly`}
                            name="mpesaAmount"
                            value={discountAmount}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={4}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="amount">
                            Customer Temp Bal
                          </label>
                          <input
                            type="number"
                            className={`form-ins-input-s input1 readonly`}
                            name="mpesaAmount"
                            value={custTempBal}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col sm={3}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="amount">
                            Branch Temp Bal
                          </label>
                          <input
                            type="number"
                            className={`form-ins-input-s input1 readonly`}
                            name="mpesaAmount"
                            value={tempBal}
                            readOnly
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={3}></Col>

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
                            value="Approve Sale"
                            onClick={(e) => approvePendingSale(e)}
                          />
                        </div>
                      </Col>

                      <Col sm={3}>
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
                              setApprovalModal(false);
                              clearVals();
                              setStockParticulars([]);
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
    </React.Fragment>
  );
};

export default CustmerList;
