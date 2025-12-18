import { useState, useEffect, useCallback } from "react";
import { Row, Col, Card, Button, Modal } from "react-bootstrap";
import DataTable from "react-data-table-component";
import { estilos } from "../../components/Widgets/estilos";
import moment from "moment";
import Swal from "sweetalert2";
import Select from "react-select";
import UserService from "../../services/user-service";
import useAuth from "../../hooks/useAuth";
import "../../views/custom.scss";
import Session from "../../components/Widgets/Session";

const InspectingSS = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const cmpId = JSON.parse(localStorage.getItem("cmpId"));
  const sstId = JSON.parse(localStorage.getItem("sstId"));

  const [initiate, setInitiate] = useState(false);
  const [approve, setApprove] = useState(false);
  const [viewOnly, setViewOnly] = useState(true);
  const [verify, setVerify] = useState(false);
  const [hApprove, setHApprove] = useState(false);
  const [branches, setBranches] = useState([]);
  const [compBanks, setCompBanks] = useState([]);
  const [filTrancodes, setFilTrancodes] = useState([]);
  const [searchtranCode, setSearchTran] = useState("");
  const [allMainAccounts, setAllMainAccounts] = useState([]);
  const [accountEdit, setAccountEdit] = useState({});
  const [update, setUpdate] = useState(false);
  const [hpDiscount, setHpDiscount] = useState(false);
  const [companyUsers, setCompanyUsers] = useState([]);
  const [tranprivs, setTranPrivs] = useState([]);
  const [supplierProduct, setSupplierProduct] = useState([]);
  const [checkOffMonths, setCheckOffMonths] = useState([]);
  const [preFilCatlq, setPreFilCatlq] = useState([]);
  const [ssHpDiscount, setSsHpDiscount] = useState("");

  const customAlert = (v, w) => {
    Swal.fire({
      text: v,
      icon: w,
    });
  };
  const colAmortHeader = [
    {
      name: "Stock Code",
      selector: (row) => row.stockCode,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Item Serial No#",
      selector: (row) => row.itemSerialNumber,
      sortable: true,
      width: "7rem",
    },
    {
      name: "Item Name",
      selector: (row) => row.stockName,
      sortable: true,
      width: "15rem",
    },
    {
      name: "Shop",
      selector: (row) => row.branchCode,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Category",
      selector: (row) => row.ssHpDiscount,
      sortable: true,
      width: "7rem",
    },
    {
      name: "Cash Price",
      selector: (row) =>
        row.totalCashSalePrice
          ? row.totalCashSalePrice.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "7rem",
      style: { justifyContent: "right", paddingRight: "45px" },
    },
    {
      name: "VAT Amount",
      selector: (row) =>
        row.saleVatAmount
          ? row.saleVatAmount.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "6rem",
      style: { justifyContent: "right", paddingRight: "30px" },
    },
    {
      name: "Ordinary HP Price",
      selector: (row) =>
        row.totalHpPrice
          ? row.totalHpPrice.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "8rem",
      style: { justifyContent: "right", paddingRight: "25px" },
    },
    {
      name: "HP Deposit",
      selector: (row) =>
        row.hpDepositAmount
          ? row.hpDepositAmount.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "7rem",
      style: { justifyContent: "right", paddingRight: "50px" },
    },
    {
      name: "HP Instal Months",
      selector: (row) => row.hpInstalmentMonths,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "center" },
    },
    {
      name: "HP Instal Amount",
      selector: (row) =>
        row.hpMonthlyInstalmentAmount
          ? row.hpMonthlyInstalmentAmount.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "8rem",
      style: { justifyContent: "right", paddingRight: "30px" },
    },
    {
      name: "Status",
      selector: (row) => (
        <div
          className={`${
            row.status === "A"
              ? "text-success"
              : row.status === "D"
              ? "text-danger"
              : "text-warning"
          }`}
        >
          {row.status === "A"
            ? "APPROVED"
            : row.status === "D"
            ? "DECLINED"
            : "PENDING"}
        </div>
      ),
      sortable: true,
      width: "5rem",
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
      width: "7rem",
    },
    {
      name: "Approved By",
      selector: (row) => row.approvedBy,
      sortable: true,
      width: "10rem",
    },
    {
      name: "Approved On",
      selector: (row) =>
        row.approvedDate ? moment(row.approvedDate).format("DD-MM-YYYY") : "",
      sortable: true,
      width: "7rem",
    },
    {
      name: "Action",
      selector: (row) => (
        <Row>
          <Col>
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
                // setOpen(true);
                setAccountEdit(row);
                setSsHpDiscount(row.ssHpDiscount)
                setHpDiscount(row.ssHpDiscount === 'HP DISCOUNT' ? true : false)
                row.ssHpDiscount === 'HP DISCOUNT' ? showOtherProducts(91, cmpId, "01") : showProducts(91, cmpId, "01") 
                setUpdate(true);
              }}
            >
              Edit Details
            </Button>
          </Col>
        </Row>
      ),
    },
  ];

  useEffect(() => {
    fetchBranches();
    fetchAllSSItems(cmpId);
    fetchMainAccounts(cmpId);
    fetchCompanyUsers();
    fetchCheckoffMonths(cmpId);
    fetchCataloguePeriods(cmpId);
  }, [cmpId]);

  useEffect(() => {
    var data = { sstId: sstId, username: user?.username, cmpId: cmpId };
    UserService.getUserRights(data)
      .then((response) => {
        accessRights(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  }, [cmpId, sstId, user?.username]);

  async function fetchBranches() {
    try {
      const response = await UserService.getBranches();
      setBranches(response.data);
    } catch (error) {
      console.error("Error fetching branches:", error);
    }
  }

  const accessRights = (data) => {
    if (data && data.happroveParamChangeYN === "Y") {
      setHApprove(true);
    }
    if (data && data.approveParamChangeYN === "Y") {
      setApprove(true);
    }
    if (data && data.verifyParamChangeYN === "Y") {
      setVerify(true);
    }
    if (data && data.initiateParamChangeYN === "Y") {
      setInitiate(true);
    } else setViewOnly(true);
  };

  const fetchAllSSItems = (id) => {
    setLoading(true);
    UserService.getAllSSItems(id)
      .then((res) => {
        setCompBanks(res.data);
        setFilTrancodes(res.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  async function fetchMainAccounts(id) {
    try {
      const response = await UserService.getMainAccountsByCmpId(id);
      setAllMainAccounts(response.data);
    } catch (error) {
      console.error("Error fetching Main Accounts:", error);
    }
  }

  const fetchCompanyUsers = () => {
    UserService.getUsers()
      .then((res) => {
        setCompanyUsers(res.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const handleInputChange = (e) => {
    console.log(accountEdit);
    const vat = Number(accountEdit.saleVatRate);
    const { name, value } = e.target;
    if (name === "totalCashSalePrice") {
      if (vat > 0) {
        const parsedAmount = parseFloat(value) || 0;
        let ac_price = parsedAmount / (accountEdit.saleVatRate + 1);
        let vat_amount = ac_price * accountEdit.saleVatRate;
        vat_amount = vat_amount / 10;
        vat_amount = Math.ceil(vat_amount);
        vat_amount = vat_amount * 10;
        setAccountEdit((prevState) => ({
          ...prevState,
          saleVatAmount: vat_amount,
        }));
      } else setAccountEdit((prevState) => ({ ...prevState, [name]: value }));
    }
    setAccountEdit((prevState) => ({ ...prevState, [name]: value }));
    return;
  };

  const postSSItem = (e) => {
    e.preventDefault();
    setLoading(true);
    var data = {
      cmpId: cmpId,
      branchCode: accountEdit.branchCode,
      stockCode: accountEdit.stockCode,
      stockName: accountEdit.stockName,
      itemSerialNumber: accountEdit.itemSerialNumber,
      totalCashSalePrice: accountEdit.totalCashSalePrice,
      totalHpPrice: accountEdit.totalHpPrice,
      hpDepositAmount: accountEdit.hpDepositAmount,
      hpMonthlyInstalmentAmount: accountEdit.hpMonthlyInstalmentAmount,
      hpInstalmentMonths: accountEdit.hpInstalmentMonths,
      hpRegistration: accountEdit.hpRegistration,
      hpCharges: accountEdit.hpCharges,
      hpType: accountEdit.hpType,
      ssHpDiscount: ssHpDiscount,
      periodMonths: accountEdit.periodMonths,
      saleVatAmount: accountEdit.saleVatAmount,
      ordinaryCsPrice3months: accountEdit.ordinaryCsPrice3months,
      ordinaryCsInstalment3months: accountEdit.ordinaryCsInstalment3months,
      ordinaryCsPrice6months: accountEdit.ordinaryCsPrice6months,
      ordinaryCsInstalment6months: accountEdit.ordinaryCsInstalment6months,
      ordinaryCsPrice9months: accountEdit.ordinaryCsPrice9months,
      ordinaryCsInstalment9months: accountEdit.ordinaryCsInstalment9months,
      ordinaryCsPrice12months: accountEdit.ordinaryCsPrice12months,
      ordinaryCsInstalment12months: accountEdit.ordinaryCsInstalment12months,
      ordinaryCsPrice15months: accountEdit.ordinaryCsPrice15months,
      ordinaryCsInstalment15months: accountEdit.ordinaryCsInstalment15months,
      ordinaryCsPrice18months: accountEdit.ordinaryCsPrice18months,
      ordinaryCsInstalment18months: accountEdit.ordinaryCsInstalment18months,
      ordinaryCsPrice21months: accountEdit.ordinaryCsPrice21months,
      ordinaryCsInstalment21months: accountEdit.ordinaryCsInstalment21months,
      mobileCsPrice3months: accountEdit.mobileCsPrice3months,
      mobileCsInstalment3months: accountEdit.mobileCsInstalment3months,
      mobileCsPrice6months: accountEdit.mobileCsPrice6months,
      mobileCsInstalment6months: accountEdit.mobileCsInstalment6months,
      mobileCsPrice9months: accountEdit.mobileCsPrice9months,
      mobileCsInstalment9months: accountEdit.mobileCsInstalment9months,
      mobileCsPrice12months: accountEdit.mobileCsPrice12months,
      mobileCsInstalment12months: accountEdit.mobileCsInstalment12months,
      mobileCsPrice15months: accountEdit.mobileCsPrice15months,
      mobileCsInstalment15months: accountEdit.mobileCsInstalment15months,
      mobileCsPrice18months: accountEdit.mobileCsPrice18months,
      mobileCsInstalment18months: accountEdit.mobileCsInstalment18months,
      mobileCsPrice21months: accountEdit.mobileCsPrice21months,
      mobileCsInstalment21months: accountEdit.mobileCsInstalment21months,
      remarks: accountEdit.remarks,
      createdBy: user?.username,
    };
    UserService.postSSItems(data)
      .then((res) => {
        fetchAllSSItems(cmpId);
        customAlert("Stock added successfully", "success");
        setLoading(false);
        setOpen(false);
      })
      .catch((e) => {
        console.log(e);
        customAlert("Could not add stock", "error");
        setLoading(false);
      });
  };

  const checkApprovalRight = (e, s) => {
    e.preventDefault();

    if (
      s === "A" &&
      accountEdit.createdBy?.replaceAll(" ", "") ===
        user?.username.replaceAll(" ", "")
    ) {
      customAlert("You can not Approve the record you created", "warning");
    } else {
      updateSSItem(e, s);
    }
  };

  const updateSSItem = (e, s) => {
    e.preventDefault();
    setLoading(true);
    var data = {
      sslId: accountEdit.sslId,
      cmpId: cmpId,
      branchCode: accountEdit.branchCode,
      stockCode: accountEdit.stockCode,
      stockName: accountEdit.stockName,
      itemSerialNumber: accountEdit.itemSerialNumber,
      totalCashSalePrice: accountEdit.totalCashSalePrice,
      totalHpPrice: accountEdit.totalHpPrice,
      hpDepositAmount: accountEdit.hpDepositAmount,
      hpMonthlyInstalmentAmount: accountEdit.hpMonthlyInstalmentAmount,
      hpInstalmentMonths: accountEdit.hpInstalmentMonths,
      hpRegistration: accountEdit.hpRegistration,
      hpCharges: accountEdit.hpCharges,
      hpType: accountEdit.hpType,
      ssHpDiscount: accountEdit.ssHpDiscount,
      periodMonths: accountEdit.periodMonths,
      saleVatAmount: accountEdit.saleVatAmount,
      ordinaryCsPrice3months: accountEdit.ordinaryCsPrice3months,
      ordinaryCsInstalment3months: accountEdit.ordinaryCsInstalment3months,
      ordinaryCsPrice6months: accountEdit.ordinaryCsPrice6months,
      ordinaryCsInstalment6months: accountEdit.ordinaryCsInstalment6months,
      ordinaryCsPrice9months: accountEdit.ordinaryCsPrice9months,
      ordinaryCsInstalment9months: accountEdit.ordinaryCsInstalment9months,
      ordinaryCsPrice12months: accountEdit.ordinaryCsPrice12months,
      ordinaryCsInstalment12months: accountEdit.ordinaryCsInstalment12months,
      ordinaryCsPrice15months: accountEdit.ordinaryCsPrice15months,
      ordinaryCsInstalment15months: accountEdit.ordinaryCsInstalment15months,
      ordinaryCsPrice18months: accountEdit.ordinaryCsPrice18months,
      ordinaryCsInstalment18months: accountEdit.ordinaryCsInstalment18months,
      ordinaryCsPrice21months: accountEdit.ordinaryCsPrice21months,
      ordinaryCsInstalment21months: accountEdit.ordinaryCsInstalment21months,
      mobileCsPrice3months: accountEdit.mobileCsPrice3months,
      mobileCsInstalment3months: accountEdit.mobileCsInstalment3months,
      mobileCsPrice6months: accountEdit.mobileCsPrice6months,
      mobileCsInstalment6months: accountEdit.mobileCsInstalment6months,
      mobileCsPrice9months: accountEdit.mobileCsPrice9months,
      mobileCsInstalment9months: accountEdit.mobileCsInstalment9months,
      mobileCsPrice12months: accountEdit.mobileCsPrice12months,
      mobileCsInstalment12months: accountEdit.mobileCsInstalment12months,
      mobileCsPrice15months: accountEdit.mobileCsPrice15months,
      mobileCsInstalment15months: accountEdit.mobileCsInstalment15months,
      mobileCsPrice18months: accountEdit.mobileCsPrice18months,
      mobileCsInstalment18months: accountEdit.mobileCsInstalment18months,
      mobileCsPrice21months: accountEdit.mobileCsPrice21months,
      mobileCsInstalment21months: accountEdit.mobileCsInstalment21months,
      remarks: accountEdit.remarks,
      createdBy: accountEdit.createdBy,
      createdDate: accountEdit.createdDate,
      status: s,
      approvedBy: s === "A" ? user?.username : s === "D" ? user?.username : "",
      approvedDate:
        s === "A"
          ? moment(new Date()).format("YYYY-MM-DD")
          : s === "D"
          ? moment(new Date()).format("YYYY-MM-DD")
          : "",
      modifiedBy: user?.username,
      modifiedDate: moment(new Date()).format("YYYY-MM-DD"),
    };
    UserService.updateSSItems(data)
      .then((res) => {
        fetchAllSSItems(cmpId);
        customAlert(`Stock ${s === "" ? "update" : s} successfully`, "success");
        setLoading(false);
        setOpen(false);
      })
      .catch((e) => {
        console.log(e);
        customAlert(`Could not ${s === "" ? "update" : s} stock`, "error");
        setLoading(false);
      });
  };

  const fetchTranPrivsByCmpId = ({ selectedRows }) => {
    setLoading(true);
    setAccountEdit(selectedRows[0] ? selectedRows[0] : {});
    setSsHpDiscount(selectedRows.length > 0 ? selectedRows[0]?.ssHpDiscount : 'SHOP SOILED')
    setHpDiscount(selectedRows[0]?.ssHpDiscount === 'HP DISCOUNT' ? true : false)
    selectedRows[0]?.ssHpDiscount === 'HP DISCOUNT' ? showOtherProducts(91, cmpId, "01") : showProducts(91, cmpId, "01") 
    setUpdate(true);
    var data = { cmpId: cmpId, tranCode: selectedRows[0]?.tranCode };
    UserService.getAllTranPrivs(data)
      .then((res) => {
        setTranPrivs(res.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const defaultSelectedRows = useCallback((row, index) => {
    return row[0] === index;
  }, []);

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

  const showProducts = (id, id2, id3) => {
    UserService.getActivessItems(id, id2, id3)
      .then((response) => {
        setSupplierProduct(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const showOtherProducts = (id, id2, id3) => {
    UserService.getActiveOtherItems(id, id2, id3)
      .then((response) => {
        setSupplierProduct(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchCheckoffMonths = (id) => {
    UserService.getCheckOffMonthsByCmpId(id)
      .then((res) => {
        setCheckOffMonths(res.data);
      })
      .catch((e) => {
        console.log(e);
      });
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

  useEffect(() => {
    const result = compBanks.filter((item) => {
      if (!searchtranCode.includes("\\")) {
        return (
          (item.stockCode &&
            item.stockCode
              .toString()
              .toLowerCase()
              .match(searchtranCode.toLowerCase())) ||
          (item.itemSerialNumber &&
            item.itemSerialNumber
              .toString()
              .toLowerCase()
              .match(searchtranCode.toLowerCase())) ||
          (item.branchCode &&
            item.branchCode
              .toString()
              .toLowerCase()
              .match(searchtranCode.toLowerCase())) ||
          (item.stockName &&
            item.stockName
              .toString()
              .toLowerCase()
              .match(searchtranCode.toLowerCase())) ||
          (item.ssHpDiscount &&
            item.ssHpDiscount
              .toString()
              .toLowerCase()
              .match(searchtranCode.toLowerCase()))
        );
      } else return "";
    });
    setFilTrancodes(result);
  }, [searchtranCode, compBanks]);

  return (
    <>
      <Session />
      <Card className="user-profile user-card">
        <Card.Body>
          <div className="fieldset">
            <div className="legend text-secondary" style={{ fontSize: "10px" }}>
              INSPECTORS DASHBOARD
            </div>
            <DataTable
              columns={colAmortHeader}
              data={filTrancodes}
              progressPending={loading}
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
              onSelectedRowsChange={fetchTranPrivsByCmpId}
              selectableRowSelected={defaultSelectedRows}
              subHeader
              subHeaderComponent={
                <Row>
                  <Col className="text-start mt-4">
                    <figure className="text-center">
                      <figcaption className="blockquote-footer text-danger">
                        {hpDiscount && ssHpDiscount === 'HP DISCOUNT' ? "Hp Discount" : "Shop Soiled"}{" "}
                        <cite title="Source Title">Dashboard</cite>
                      </figcaption>
                    </figure>
                  </Col>
                  <Col className="text-start">
                    <Button
                      className="ins-btn-main-blue-lt"
                      onClick={() => {
                        setHpDiscount(false);
                        setSsHpDiscount('SHOP SOILED')
                        // setOpen(true);
                        setUpdate(false);
                        setAccountEdit({});
                        showProducts(91, cmpId, "01");
                        //setFilTrancodes(filTrancodes.filter((s) => s.ssHpDiscount === "SHOP SOILED"));
                        // setAccountEdit((prevState) => ({
                        //   ...prevState,
                        //   branchCode: "01",
                        //   hpRegistration: 300,
                        //   hpCharges: 500,
                        // }));
                      }}
                      // disabled={loading}
                    >
                      Add Shop Soiled Item
                    </Button>
                  </Col>
                  <Col className="text-start">
                    <Button
                      className="ins-btn-main-blue-lt"
                      onClick={() => {
                        setHpDiscount(true);
                        setSsHpDiscount('HP DISCOUNT')
                        // setOpen(true);
                        setUpdate(false);
                        setAccountEdit({});
                        showOtherProducts(91, cmpId, "01");
                        //setFilTrancodes(filTrancodes.filter((s) => s.ssHpDiscount === "HP DISCOUNT"));
                        // setAccountEdit((prevState) => ({
                        //   ...prevState,
                        //   branchCode: "01",
                        //   hpRegistration: 300,
                        //   hpCharges: 500,
                        // }));
                      }}
                    >
                      Add HP Discount
                    </Button>
                  </Col>
                  <Col className="text-end">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      style={{ height: "5px" }}
                      placeholder="Search..."
                      autoFocus
                      value={searchtranCode}
                      onChange={(e) => setSearchTran(e.target.value)}
                    />
                  </Col>
                </Row>
              }
              customStyles={estilos}
            ></DataTable>
          </div>
        </Card.Body>
      </Card>
      <div className={hpDiscount ? "pagelblue2" : "pagelblue"}>
        <form
          onSubmit={(e) => (update && compBanks.length > 0  ? checkApprovalRight(e, "") : postSSItem(e))}
        >
          <Row>
            <Col md={3}>
              <div className="form-group fill pb-2 headerwrap">
                <label className="lb-md">
                  <small className="text-danger">* </small>Select Shop
                </label>
                <Select
                  styles={styles}
                  className="react-select-container form-ins-input-s2 headerwrap"
                  classNamePrefix="react-select"
                  name="branchCode"
                  id="branchCode"
                  options={[
                    { value: "", label: "Type to Search" },
                    ...branches.map((option) => ({
                      value: option,
                      label: `${option.branchCode} - ${option.branchName}`,
                    })),
                  ]}
                  onChange={(e) => {
                    try {
                      setAccountEdit((prevState) => ({
                        ...prevState,
                        branchCode: e.value.branchCode,
                      }));

                      hpDiscount
                        ? showOtherProducts(91, cmpId, e.value.branchCode)
                        : showProducts(91, cmpId, e.value.branchCode);
                    } catch (error) {
                      console.error("Error parsing selected option:", error);
                    }
                  }}
                  // isDisabled={items.length > 1}
                  placeholder={
                    <div className="text-danger">Select a branch</div>
                  }
                  value={
                    accountEdit.branchCode
                      ? {
                          value: accountEdit.branchCode,
                          label: `${accountEdit.branchCode} - ${
                            branches.find(
                              (type) =>
                                type.branchCode === accountEdit.branchCode
                            )?.branchName || ""
                          }`,
                        }
                      : null
                  }
                  required
                />
              </div>
            </Col>

            <Col md={6}>
              <div className="form-group fill pb-2 headerwrap">
                <label className="lb-md">
                  <small className="text-danger">* </small>Select Stock
                </label>
                <Select
                  styles={styles}
                  className="react-select-container form-ins-input-s2 headerwrap"
                  classNamePrefix="react-select"
                  name="stockCode"
                  id="stockCode"
                  options={[
                    { value: "", label: "Type to Search" },
                    ...supplierProduct.map((option) => ({
                      value: option,
                      label: `${option.stock_CODE} - ${option.stock_NAME} - ${option.item_SERIAL_NUMBER}`,
                    })),
                  ]}
                  onChange={(e) => {
                    let newVal = preFilCatlq.filter(
                      (p) => p.stock_CODE === e.value.stock_CODE
                    )[0];
                    console.log(newVal);
                    try {
                      setAccountEdit((prevState) => ({
                        ...prevState,
                        stockCode: e.value.stock_CODE,
                        stockName: e.value.stock_NAME,
                        itemSerialNumber: e.value.item_SERIAL_NUMBER,
                        vatableCashPrice: newVal?.vatable_CASH_PRICE,
                        saleVatRate: newVal?.sale_VAT_RATE,
                        saleVatAmount: newVal?.sale_VAT_AMOUNT,
                        totalCashSalePrice: newVal?.total_CASH_SALE_PRICE,
                        totalHpPrice: newVal?.total_HP_PRICE,
                        hpDepositAmount: newVal?.hp_DEPOSIT_AMOUNT,
                        hpMonthlyInstalmentAmount:
                          newVal?.hp_MONTHLY_INSTALMENT_AMOUNT,
                        hpInstalmentMonths: newVal?.hp_INSTALMENT_MONTHS,

                        ordinaryCsPrice3months:
                          newVal?.ordinary_CS_PRICE_3MONTHS,
                        ordinaryCsInstalment3months:
                          newVal?.ordinary_CS_INSTALMENT_3MONTHS,
                        ordinaryCsPrice6months:
                          newVal?.ordinary_CS_PRICE_6MONTHS,
                        ordinaryCsInstalment6months:
                          newVal?.ordinary_CS_INSTALMENT_6MONTHS,
                        ordinaryCsPrice9months:
                          newVal?.ordinary_CS_PRICE_9MONTHS,
                        ordinaryCsInstalment9months:
                          newVal?.ordinary_CS_INSTALMENT_9MONTHS,
                        ordinaryCsPrice12months:
                          newVal?.ordinary_CS_PRICE_12MONTHS,
                        ordinaryCsInstalment12months:
                          newVal?.ordinary_CS_INSTALMENT_12MONTHS,
                        ordinaryCsPrice15months:
                          newVal?.ordinary_CS_PRICE_15MONTHS,
                        ordinaryCsInstalment15months:
                          newVal?.ordinary_CS_INSTALMENT_15MONTHS,
                        ordinaryCsPrice18months:
                          newVal?.ordinary_CS_PRICE_18MONTHS,
                        ordinaryCsInstalment18months:
                          newVal?.ordinary_CS_INSTALMENT_18MONTHS,
                        ordinaryCsPrice21months:
                          newVal?.ordinary_CS_PRICE_21MONTHS,
                        ordinaryCsInstalment21months:
                          newVal?.ordinary_CS_INSTALMENT_21MONTHS,

                        mobileCsPrice3months: newVal?.mobile_CS_PRICE_3MONTHS,
                        mobileCsInstalment3months:
                          newVal?.mobile_CS_INSTALMENT_3MONTHS,
                        mobileCsPrice6months: newVal?.mobile_CS_PRICE_6MONTHS,
                        mobileCsInstalment6months:
                          newVal?.mobile_CS_INSTALMENT_6MONTHS,
                        mobileCsPrice9months: newVal?.mobile_CS_PRICE_9MONTHS,
                        mobileCsInstalment9months:
                          newVal?.mobile_CS_INSTALMENT_9MONTHS,
                        mobileCsPrice12months: newVal?.mobile_CS_PRICE_12MONTHS,
                        mobileCsInstalment12months:
                          newVal?.mobile_CS_INSTALMENT_12MONTHS,
                        mobileCsPrice15months: newVal?.mobile_CS_PRICE_15MONTHS,
                        mobileCsInstalment15months:
                          newVal?.mobile_CS_INSTALMENT_15MONTHS,
                        mobileCsPrice18months: newVal?.mobile_CS_PRICE_18MONTHS,
                        mobileCsInstalment18months:
                          newVal?.mobile_CS_INSTALMENT_18MONTHS,
                        mobileCsPrice21months: newVal?.mobile_CS_PRICE_21MONTHS,
                        mobileCsInstalment21months:
                          newVal?.mobile_CS_INSTALMENT_21MONTHS,
                      }));
                    } catch (error) {
                      console.error("Error parsing selected option:", error);
                    }
                  }}
                  // isDisabled={items.length > 1}
                  placeholder="Select stock"
                  value={
                    accountEdit.stockCode
                      ? {
                          value: accountEdit.stockCode,
                          label: `${accountEdit.stockCode} - ${
                            supplierProduct.find(
                              (type) =>
                                type.stock_CODE === accountEdit.stockCode
                            )?.stock_NAME || ""
                          } - ${accountEdit.itemSerialNumber}`,
                        }
                      : null
                  }
                  required
                />
              </div>
            </Col>
            <Col md={3}>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  <small className="text-danger">* </small>Item Serial Number
                </label>
                <input
                  type="text"
                  className="form-ins-input-s readonly"
                  name="itemSerialNumber"
                  value={accountEdit.itemSerialNumber || ""}
                  onChange={handleInputChange}
                  required
                  readOnly
                />
              </div>
            </Col>
          </Row>
          <Row>
            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Total Cash Price
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="totalCashSalePrice"
                  value={accountEdit.totalCashSalePrice || ""}
                  //disabled={hpDiscount}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  VAT Amount
                </label>
                <input
                  type="number"
                  className="form-ins-input-s readonly"
                  name="saleVatAmount"
                  value={accountEdit.saleVatAmount || ""}
                  onChange={handleInputChange}
                  readOnly
                />
              </div>
            </Col>
            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  <small className="text-danger">* </small>Total Ordinary HP
                  Price
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="totalHpPrice"
                  value={accountEdit.totalHpPrice || ""}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </Col>
            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  HP Deposit
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="hpDepositAmount"
                  value={accountEdit.hpDepositAmount || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
          </Row>

          <Row>
            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  <small className="text-danger">* </small>HP Instalment Amount
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="hpMonthlyInstalmentAmount"
                  value={accountEdit.hpMonthlyInstalmentAmount || ""}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </Col>
            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  <small className="text-danger">* </small>HP Period Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="hpInstalmentMonths"
                  value={
                    accountEdit.periodMonths
                      ? accountEdit.periodMonths || ""
                      : accountEdit.hpInstalmentMonths || ""
                  }
                  onChange={handleInputChange}
                  required
                />
              </div>
            </Col>
            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  <small className="text-danger">* </small>HP Registration
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="hpRegistration"
                  value={accountEdit.hpRegistration || ""}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </Col>
            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  <small className="text-danger">* </small>HP Charges
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="hpCharges"
                  value={accountEdit.hpCharges || ""}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </Col>
          </Row>
          <hr className="my-0" />
          <label className="lb-md-blue2">Ordinary Checkoff Prices</label>
          <hr className="my-1" />
          <Row>
            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Ordinary Cs Price 3 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="ordinaryCsPrice3months"
                  value={accountEdit.ordinaryCsPrice3months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>

            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Ordinary Cs Instalment 3 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="ordinaryCsInstalment3months"
                  value={accountEdit.ordinaryCsInstalment3months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Ordinary Cs Price 6 months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="ordinaryCsPrice6months"
                  value={accountEdit.ordinaryCsPrice6months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>

            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Ordinary Cs Instalment 6 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="ordinaryCsInstalment6months"
                  value={accountEdit.ordinaryCsInstalment6months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
          </Row>
          <Row>
            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Ordinary Cs Price 9 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="ordinaryCsPrice9months"
                  value={accountEdit.ordinaryCsPrice9months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>

            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Ordinary Cs Instalment 9 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="ordinaryCsInstalment9months"
                  value={accountEdit.ordinaryCsInstalment9months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Ordinary Cs Price 12 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="ordinaryCsPrice12months"
                  value={accountEdit.ordinaryCsPrice12months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>

            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Ordinary Cs Instalment 12 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="ordinaryCsInstalment12months"
                  value={accountEdit.ordinaryCsInstalment12months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
          </Row>
          <Row>
            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Ordinary Cs Price 15 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="ordinaryCsPrice15months"
                  value={accountEdit.ordinaryCsPrice15months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>

            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Ordinary Cs Instalment 15 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="ordinaryCsInstalment15months"
                  value={accountEdit.ordinaryCsInstalment15months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Ordinary Cs Price 18 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="ordinaryCsPrice18months"
                  value={accountEdit.ordinaryCsPrice18months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>

            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Ordinary Cs Instalment 18 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="ordinaryCsInstalment18months"
                  value={accountEdit.ordinaryCsInstalment18months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
          </Row>
          <Row>
            <Col md={3}>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Ordinary Cs Price 21 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="ordinaryCsPrice21months"
                  value={accountEdit.ordinaryCsPrice21months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>

            <Col md={3}>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Ordinary Cs Instalment 21 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="ordinaryCsInstalment21months"
                  value={accountEdit.ordinaryCsInstalment21months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
            <Col></Col>
            <Col className="text-start mt-4">
              <figure className="text-center">
                <figcaption className="blockquote-footer text-danger">
                  {hpDiscount && ssHpDiscount === 'HP DISCOUNT' ? "Hp Discount" : "Shop Soiled"}{" "}
                  <cite title="Source Title">Dashboard</cite>
                </figcaption>
              </figure>
            </Col>
          </Row>
          <hr className="my-0" />
          <label className="lb-md-blue2">Mobile Checkoff Prices</label>
          <hr className="my-1" />
          <Row>
            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Mobile Cs Price 3 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="mobileCsPrice3months"
                  value={accountEdit.mobileCsPrice3months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>

            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Mobile Cs Instalment 3 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="mobileCsInstalment3months"
                  value={accountEdit.mobileCsInstalment3months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Mobile Cs Price 6 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="mobileCsPrice6months"
                  value={accountEdit.mobileCsPrice6months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>

            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Mobile Cs Instalment 6 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="mobileCsInstalment6months"
                  value={accountEdit.mobileCsInstalment6months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
          </Row>
          <Row>
            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Mobile Cs Price 9 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="mobileCsPrice9months"
                  value={accountEdit.mobileCsPrice9months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>

            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Mobile Cs Instalment 9 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="mobileCsInstalment9months"
                  value={accountEdit.mobileCsInstalment9months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Mobile Cs Price 12 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="mobileCsPrice12months"
                  value={accountEdit.mobileCsPrice12months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>

            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Mobile Cs Instalment 12 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="mobileCsInstalment12months"
                  value={accountEdit.mobileCsInstalment12months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
          </Row>
          <Row>
            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Mobile Cs Price 15 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="mobileCsPrice15months"
                  value={accountEdit.mobileCsPrice15months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>

            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Mobile Cs Instalment 15 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="mobileCsInstalment15months"
                  value={accountEdit.mobileCsInstalment15months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Mobile Cs Price 18 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="mobileCsPrice18months"
                  value={accountEdit.mobileCsPrice18months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>

            <Col>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Mobile Cs Instalment 18 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="mobileCsInstalment18months"
                  value={accountEdit.mobileCsInstalment18months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
          </Row>
          <Row>
            <Col md={3}>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Mobile Cs Price 21 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="mobileCsPrice21months"
                  value={accountEdit.mobileCsPrice21months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>

            <Col md={3}>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  Mobile Cs Instalment 21 Months
                </label>
                <input
                  type="number"
                  className="form-ins-input-s"
                  name="mobileCsInstalment21months"
                  value={accountEdit.mobileCsInstalment21months || ""}
                  onChange={handleInputChange}
                />
              </div>
            </Col>
            <Col></Col>
            <Col className="text-start mt-4">
              <figure className="text-center">
                <figcaption className="blockquote-footer text-danger">
                  {hpDiscount && ssHpDiscount === 'HP DISCOUNT' ? "Hp Discount" : "Shop Soiled"}{" "}
                  <cite title="Source Title">Dashboard</cite>
                </figcaption>
              </figure>
            </Col>
          </Row>
          <Row>
            <Col md={6}>
              <div className="form-group pb-2 fill">
                <label className="lb-md" htmlFor="applicationDate">
                  <small className="text-danger">* </small>Remarks
                </label>

                <textarea
                  className="form-ins-input-s"
                  name="remarks"
                  rows="2"
                  placeholder="remarks"
                  value={accountEdit.remarks}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </Col>
            <Col className="positionButtonEnd">
              <div className="form-group pb-0 mt-4 fill">
                {update && compBanks.length > 0 ? (
                  <>
                    {accountEdit.status === "A" ||
                    accountEdit.status === "D" ? (
                      <>
                        {accountEdit.status === "A" ? (
                          <Col>
                            <Button
                              type="button"
                              onClick={(e) => {
                                checkApprovalRight(e, "A");
                              }}
                              className={`ins-btn-main-blue-lt2 ${
                                accountEdit.status === "A"
                                  ? "disabled"
                                  : accountEdit.status === "D"
                                  ? "disabled"
                                  : approve === false
                                  ? "disabled"
                                  : ""
                              }`}
                            >
                              {accountEdit.status === "A"
                                ? "Approved"
                                : "Approve Stock"}
                            </Button>
                          </Col>
                        ) : accountEdit.status === "D" ? (
                          <Col>
                            <Button
                              type="button"
                              onClick={(e) => {
                                updateSSItem(e, "D");
                              }}
                              className={`ins-btn-main-blue-lt3 ${
                                accountEdit.status === "A"
                                  ? "disabled"
                                  : accountEdit.status === "D"
                                  ? "disabled"
                                  : ""
                              }`}
                            >
                              {accountEdit.status === "D"
                                ? "Rejected"
                                : "Reject Stock"}
                            </Button>
                          </Col>
                        ) : (
                          <></>
                        )}
                      </>
                    ) : (
                      <>
                        <Col>
                          <Button
                            type="submit"
                            className="ins-btn-main-blue-lt"
                            disabled={loading}
                          >
                            {loading
                              ? `${
                                  update && compBanks.length > 0
                                    ? "Updating Stock..."
                                    : "Adding Stock"
                                }`
                              : `${
                                  update && compBanks.length > 0 ? "Update Stock" : "Add Stock"
                                }`}
                          </Button>
                        </Col>
                        <Col>
                          <Button
                            type="button"
                            onClick={(e) => {
                              checkApprovalRight(e, "A");
                            }}
                            className={`ins-btn-main-blue-lt2 ${
                              accountEdit.status === "A"
                                ? "disabled"
                                : accountEdit.status === "D"
                                ? "disabled"
                                : approve === false
                                ? "disabled"
                                : ""
                            }`}
                          >
                            {accountEdit.status === "A"
                              ? "Approved"
                              : "Approve Stock"}
                          </Button>
                        </Col>
                        <Col>
                          <Button
                            type="button"
                            onClick={(e) => {
                              updateSSItem(e, "D");
                            }}
                            className={`ins-btn-main-blue-lt3 ${
                              accountEdit.status === "A"
                                ? "disabled"
                                : accountEdit.status === "D"
                                ? "disabled"
                                : ""
                            }`}
                          >
                            {accountEdit.status === "D"
                              ? "Rejected"
                              : "Reject Stock"}
                          </Button>
                        </Col>
                      </>
                    )}
                  </>
                ) : (
                  <Col>
                    <Button
                      type="submit"
                      className="ins-btn-main-blue-lt"
                      disabled={loading}
                    >
                      {loading
                        ? `${
                            update && compBanks.length > 0 ? "Updating Stock..." : "Adding Stock"
                          }`
                        : `${update && compBanks.length > 0 ? "Update Stock" : "Add Stock"}`}
                    </Button>
                  </Col>
                )}
              </div>
            </Col>
          </Row>
        </form>
      </div>

      {/* Attach ss*/}
      <Modal
        size="xl"
        show={open}
        backdrop="static"
        onHide={() => {
          setOpen(false);
          setAccountEdit({});
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">
            {hpDiscount
              ? update && compBanks.length > 0
                ? "Update HP Discount"
                : "Add HP Discount"
              : update && compBanks.length > 0
              ? "Update Stock"
              : "Add Stock"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <form
            onSubmit={(e) =>
              update && compBanks.length > 0 ? checkApprovalRight(e, "") : postSSItem(e)
            }
          >
            <Row>
              <Col md={3}>
                <div className="form-group fill pb-2 headerwrap">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Select Shop
                  </label>
                  <Select
                    styles={styles}
                    className="react-select-container form-ins-input-s2 headerwrap"
                    classNamePrefix="react-select"
                    name="branchCode"
                    id="branchCode"
                    options={[
                      { value: "", label: "Type to Search" },
                      ...branches.map((option) => ({
                        value: option,
                        label: `${option.branchCode} - ${option.branchName}`,
                      })),
                    ]}
                    onChange={(e) => {
                      try {
                        setAccountEdit((prevState) => ({
                          ...prevState,
                          branchCode: e.value.branchCode,
                        }));

                        hpDiscount
                          ? showOtherProducts(91, cmpId, e.value.branchCode)
                          : showProducts(91, cmpId, e.value.branchCode);
                      } catch (error) {
                        console.error("Error parsing selected option:", error);
                      }
                    }}
                    // isDisabled={items.length > 1}
                    placeholder={
                      <div className="text-danger">Select a branch</div>
                    }
                    value={
                      accountEdit.branchCode
                        ? {
                            value: accountEdit.branchCode,
                            label: `${accountEdit.branchCode} - ${
                              branches.find(
                                (type) =>
                                  type.branchCode === accountEdit.branchCode
                              )?.branchName || ""
                            }`,
                          }
                        : null
                    }
                    required
                  />
                </div>
              </Col>

              <Col md={6}>
                <div className="form-group fill pb-2 headerwrap">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Select Stock
                  </label>
                  <Select
                    styles={styles}
                    className="react-select-container form-ins-input-s2 headerwrap"
                    classNamePrefix="react-select"
                    name="stockCode"
                    id="stockCode"
                    options={[
                      { value: "", label: "Type to Search" },
                      ...supplierProduct.map((option) => ({
                        value: option,
                        label: `${option.stock_CODE} - ${option.stock_NAME} - ${option.item_SERIAL_NUMBER}`,
                      })),
                    ]}
                    onChange={(e) => {
                      let newVal = preFilCatlq.filter(
                        (p) => p.stock_CODE === e.value.stock_CODE
                      )[0];
                      console.log(newVal);
                      try {
                        setAccountEdit((prevState) => ({
                          ...prevState,
                          stockCode: e.value.stock_CODE,
                          stockName: e.value.stock_NAME,
                          itemSerialNumber: e.value.item_SERIAL_NUMBER,
                          vatableCashPrice: newVal?.vatable_CASH_PRICE,
                          saleVatRate: newVal?.sale_VAT_RATE,
                          saleVatAmount: newVal?.sale_VAT_AMOUNT,
                          totalCashSalePrice: newVal?.total_CASH_SALE_PRICE,
                          totalHpPrice: newVal?.total_HP_PRICE,
                          hpDepositAmount: newVal?.hp_DEPOSIT_AMOUNT,
                          hpMonthlyInstalmentAmount:
                            newVal?.hp_MONTHLY_INSTALMENT_AMOUNT,
                          hpInstalmentMonths: newVal?.hp_INSTALMENT_MONTHS,

                          ordinaryCsPrice3months:
                            newVal?.ordinary_CS_PRICE_3MONTHS,
                          ordinaryCsInstalment3months:
                            newVal?.ordinary_CS_INSTALMENT_3MONTHS,
                          ordinaryCsPrice6months:
                            newVal?.ordinary_CS_PRICE_6MONTHS,
                          ordinaryCsInstalment6months:
                            newVal?.ordinary_CS_INSTALMENT_6MONTHS,
                          ordinaryCsPrice9months:
                            newVal?.ordinary_CS_PRICE_9MONTHS,
                          ordinaryCsInstalment9months:
                            newVal?.ordinary_CS_INSTALMENT_9MONTHS,
                          ordinaryCsPrice12months:
                            newVal?.ordinary_CS_PRICE_12MONTHS,
                          ordinaryCsInstalment12months:
                            newVal?.ordinary_CS_INSTALMENT_12MONTHS,
                          ordinaryCsPrice15months:
                            newVal?.ordinary_CS_PRICE_15MONTHS,
                          ordinaryCsInstalment15months:
                            newVal?.ordinary_CS_INSTALMENT_15MONTHS,
                          ordinaryCsPrice18months:
                            newVal?.ordinary_CS_PRICE_18MONTHS,
                          ordinaryCsInstalment18months:
                            newVal?.ordinary_CS_INSTALMENT_18MONTHS,
                          ordinaryCsPrice21months:
                            newVal?.ordinary_CS_PRICE_21MONTHS,
                          ordinaryCsInstalment21months:
                            newVal?.ordinary_CS_INSTALMENT_21MONTHS,

                          mobileCsPrice3months: newVal?.mobile_CS_PRICE_3MONTHS,
                          mobileCsInstalment3months:
                            newVal?.mobile_CS_INSTALMENT_3MONTHS,
                          mobileCsPrice6months: newVal?.mobile_CS_PRICE_6MONTHS,
                          mobileCsInstalment6months:
                            newVal?.mobile_CS_INSTALMENT_6MONTHS,
                          mobileCsPrice9months: newVal?.mobile_CS_PRICE_9MONTHS,
                          mobileCsInstalment9months:
                            newVal?.mobile_CS_INSTALMENT_9MONTHS,
                          mobileCsPrice12months:
                            newVal?.mobile_CS_PRICE_12MONTHS,
                          mobileCsInstalment12months:
                            newVal?.mobile_CS_INSTALMENT_12MONTHS,
                          mobileCsPrice15months:
                            newVal?.mobile_CS_PRICE_15MONTHS,
                          mobileCsInstalment15months:
                            newVal?.mobile_CS_INSTALMENT_15MONTHS,
                          mobileCsPrice18months:
                            newVal?.mobile_CS_PRICE_18MONTHS,
                          mobileCsInstalment18months:
                            newVal?.mobile_CS_INSTALMENT_18MONTHS,
                          mobileCsPrice21months:
                            newVal?.mobile_CS_PRICE_21MONTHS,
                          mobileCsInstalment21months:
                            newVal?.mobile_CS_INSTALMENT_21MONTHS,
                        }));
                      } catch (error) {
                        console.error("Error parsing selected option:", error);
                      }
                    }}
                    // isDisabled={items.length > 1}
                    placeholder="Select stock"
                    value={
                      accountEdit.stockCode
                        ? {
                            value: accountEdit.stockCode,
                            label: `${accountEdit.stockCode} - ${
                              supplierProduct.find(
                                (type) =>
                                  type.stock_CODE === accountEdit.stockCode
                              )?.stock_NAME || ""
                            } - ${accountEdit.itemSerialNumber}`,
                          }
                        : null
                    }
                    required
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Item Serial Number
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s readonly"
                    name="itemSerialNumber"
                    value={accountEdit.itemSerialNumber || ""}
                    onChange={handleInputChange}
                    required
                    readOnly
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Total Cash Price
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="totalCashSalePrice"
                    value={accountEdit.totalCashSalePrice || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    VAT Amount
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s readonly"
                    name="saleVatAmount"
                    value={accountEdit.saleVatAmount || ""}
                    onChange={handleInputChange}
                    readOnly
                  />
                </div>
              </Col>
              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Total Ordinary HP
                    Price
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="totalHpPrice"
                    value={accountEdit.totalHpPrice || ""}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </Col>
              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    HP Deposit
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="hpDepositAmount"
                    value={accountEdit.hpDepositAmount || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>

            <Row>
              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>HP Instalment
                    Amount
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="hpMonthlyInstalmentAmount"
                    value={accountEdit.hpMonthlyInstalmentAmount || ""}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </Col>
              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>HP Period Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="hpInstalmentMonths"
                    value={
                      accountEdit.periodMonths
                        ? accountEdit.periodMonths || ""
                        : accountEdit.hpInstalmentMonths || ""
                    }
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </Col>
              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>HP Registration
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="hpRegistration"
                    value={accountEdit.hpRegistration || ""}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </Col>
              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>HP Charges
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="hpCharges"
                    value={accountEdit.hpCharges || ""}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </Col>
            </Row>
            <hr className="my-0" />
            <label className="lb-md-blue2">Ordinary Checkoff Prices</label>
            <hr className="my-1" />
            <Row>
              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Ordinary Cs Price 3 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="ordinaryCsPrice3months"
                    value={accountEdit.ordinaryCsPrice3months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>

              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Ordinary Cs Instalment 3 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="ordinaryCsInstalment3months"
                    value={accountEdit.ordinaryCsInstalment3months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Ordinary Cs Price 6 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="ordinaryCsPrice6months"
                    value={accountEdit.ordinaryCsPrice6months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>

              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Ordinary Cs Instalment 6 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="ordinaryCsInstalment6months"
                    value={accountEdit.ordinaryCsInstalment6months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Ordinary Cs Price 9 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="ordinaryCsPrice9months"
                    value={accountEdit.ordinaryCsPrice9months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>

              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Ordinary Cs Instalment 9 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="ordinaryCsInstalment9months"
                    value={accountEdit.ordinaryCsInstalment9months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Ordinary Cs Price 12 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="ordinaryCsPrice12months"
                    value={accountEdit.ordinaryCsPrice12months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>

              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Ordinary Cs Instalment 12 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="ordinaryCsInstalment12months"
                    value={accountEdit.ordinaryCsInstalment12months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Ordinary Cs Price 15 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="ordinaryCsPrice15months"
                    value={accountEdit.ordinaryCsPrice15months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>

              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Ordinary Cs Instalment 15 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="ordinaryCsInstalment15months"
                    value={accountEdit.ordinaryCsInstalment15months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Ordinary Cs Price 18 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="ordinaryCsPrice18months"
                    value={accountEdit.ordinaryCsPrice18months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>

              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Ordinary Cs Instalment 18 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="ordinaryCsInstalment18months"
                    value={accountEdit.ordinaryCsInstalment18months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Ordinary Cs Price 21 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="ordinaryCsPrice21months"
                    value={accountEdit.ordinaryCsPrice21months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>

              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Ordinary Cs Instalment 21 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="ordinaryCsInstalment21months"
                    value={accountEdit.ordinaryCsInstalment21months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>
            <hr className="my-0" />
            <label className="lb-md-blue2">Mobile Checkoff Prices</label>
            <hr className="my-1" />
            <Row>
              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Mobile Cs Price 3 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="mobileCsPrice3months"
                    value={accountEdit.mobileCsPrice3months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>

              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Mobile Cs Instalment 3 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="mobileCsInstalment3months"
                    value={accountEdit.mobileCsInstalment3months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Mobile Cs Price 6 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="mobileCsPrice6months"
                    value={accountEdit.mobileCsPrice6months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>

              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Mobile Cs Instalment 6 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="mobileCsInstalment6months"
                    value={accountEdit.mobileCsInstalment6months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Mobile Cs Price 9 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="mobileCsPrice9months"
                    value={accountEdit.mobileCsPrice9months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>

              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Mobile Cs Instalment 9 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="mobileCsInstalment9months"
                    value={accountEdit.mobileCsInstalment9months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Mobile Cs Price 12 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="mobileCsPrice12months"
                    value={accountEdit.mobileCsPrice12months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>

              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Mobile Cs Instalment 12 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="mobileCsInstalment12months"
                    value={accountEdit.mobileCsInstalment12months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Mobile Cs Price 15 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="mobileCsPrice15months"
                    value={accountEdit.mobileCsPrice15months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>

              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Mobile Cs Instalment 15 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="mobileCsInstalment15months"
                    value={accountEdit.mobileCsInstalment15months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Mobile Cs Price 18 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="mobileCsPrice18months"
                    value={accountEdit.mobileCsPrice18months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>

              <Col>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Mobile Cs Instalment 18 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="mobileCsInstalment18months"
                    value={accountEdit.mobileCsInstalment18months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Mobile Cs Price 21 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="mobileCsPrice21months"
                    value={accountEdit.mobileCsPrice21months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>

              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    Mobile Cs Instalment 21 Months
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="mobileCsInstalment21months"
                    value={accountEdit.mobileCsInstalment21months || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Remarks
                  </label>

                  <textarea
                    className="form-ins-input-s"
                    name="remarks"
                    rows="2"
                    placeholder="remarks"
                    value={accountEdit.remarks}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </Col>
              <Col className="positionButtonEnd">
                <div className="form-group pb-0 mt-4 fill">
                  {update && compBanks.length > 0  ? (
                    <>
                      {accountEdit.status === "A" ||
                      accountEdit.status === "D" ? (
                        <>
                          {accountEdit.status === "A" ? (
                            <Col>
                              <Button
                                type="button"
                                onClick={(e) => {
                                  checkApprovalRight(e, "A");
                                }}
                                className={`ins-btn-main-blue-lt2 ${
                                  accountEdit.status === "A"
                                    ? "disabled"
                                    : accountEdit.status === "D"
                                    ? "disabled"
                                    : approve === false
                                    ? "disabled"
                                    : ""
                                }`}
                              >
                                {accountEdit.status === "A"
                                  ? "Approved"
                                  : "Approve Stock"}
                              </Button>
                            </Col>
                          ) : accountEdit.status === "D" ? (
                            <Col>
                              <Button
                                type="button"
                                onClick={(e) => {
                                  updateSSItem(e, "D");
                                }}
                                className={`ins-btn-main-blue-lt3 ${
                                  accountEdit.status === "A"
                                    ? "disabled"
                                    : accountEdit.status === "D"
                                    ? "disabled"
                                    : ""
                                }`}
                              >
                                {accountEdit.status === "D"
                                  ? "Rejected"
                                  : "Reject Stock"}
                              </Button>
                            </Col>
                          ) : (
                            <></>
                          )}
                        </>
                      ) : (
                        <>
                          <Col>
                            <Button
                              type="submit"
                              className="ins-btn-main-blue-lt"
                              disabled={loading}
                            >
                              {loading
                                ? `${
                                    update && compBanks.length > 0 
                                      ? "Updating Stock..."
                                      : "Adding Stock"
                                  }`
                                : `${
                                    update && compBanks.length > 0  ? "Update Stock" : "Add Stock"
                                  }`}
                            </Button>
                          </Col>
                          <Col>
                            <Button
                              type="button"
                              onClick={(e) => {
                                checkApprovalRight(e, "A");
                              }}
                              className={`ins-btn-main-blue-lt2 ${
                                accountEdit.status === "A"
                                  ? "disabled"
                                  : accountEdit.status === "D"
                                  ? "disabled"
                                  : approve === false
                                  ? "disabled"
                                  : ""
                              }`}
                            >
                              {accountEdit.status === "A"
                                ? "Approved"
                                : "Approve Stock"}
                            </Button>
                          </Col>
                          <Col>
                            <Button
                              type="button"
                              onClick={(e) => {
                                updateSSItem(e, "D");
                              }}
                              className={`ins-btn-main-blue-lt3 ${
                                accountEdit.status === "A"
                                  ? "disabled"
                                  : accountEdit.status === "D"
                                  ? "disabled"
                                  : ""
                              }`}
                            >
                              {accountEdit.status === "D"
                                ? "Rejected"
                                : "Reject Stock"}
                            </Button>
                          </Col>
                        </>
                      )}
                    </>
                  ) : (
                    <Col>
                      <Button
                        type="submit"
                        className="ins-btn-main-blue-lt"
                        disabled={loading}
                      >
                        {loading
                          ? `${
                              update && compBanks.length > 0
                                ? "Updating Stock..."
                                : "Adding Stock"
                            }`
                          : `${update && compBanks.length > 0 ? "Update Stock" : "Add Stock"}`}
                      </Button>
                    </Col>
                  )}
                </div>
              </Col>
            </Row>
          </form>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default InspectingSS;
