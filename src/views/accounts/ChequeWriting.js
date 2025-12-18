import React, { useState, useEffect, useCallback } from "react";
import { Row, Col, Card, Button, Modal } from "react-bootstrap";
import DataTable from "react-data-table-component";
import { estilos } from "../../components/Widgets/estilos";
import moment from "moment";
import Swal from "sweetalert2";
import Select from "react-select";
import UserService from "../../services/user-service";
import useAuth from "../../hooks/useAuth";
import "../../views/custom.scss";
import { toast } from "react-toastify";
import Session from "../../components/Widgets/Session";

const ChequeWriting = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [searchInvoiceInfo, setSearchInvoiceInfo] = useState("");
  const cmpId = JSON.parse(localStorage.getItem("cmpId"));
  const sstId = JSON.parse(localStorage.getItem("sstId"));

  const [initiate, setInitiate] = useState(false);
  const [approve, setApprove] = useState(false);
  const [viewOnly, setViewOnly] = useState(true);
  const [verify, setVerify] = useState(false);
  const [branches, setBranches] = useState([]);
  const [compBanks, setCompBanks] = useState([]);
  const [chequeDetails, setChequeDetails] = useState([]);
  const [allMainAccounts, setAllMainAccounts] = useState([]);
  const [bankBranches, setBankbranches] = useState([]);
  const [currency, setCurrency] = useState([]);
  const [accountEdit, setAccountEdit] = useState({});
  const [chequeEdit, setChequeEdit] = useState({});
  const [update, setUpdate] = useState(false);
  const [chqwriteHeader, setChqwriteHeader] = useState([]);
  const [chqTrancode, setChqTran] = useState({});
  const [pvsnochqs, setpvsnochqs] = useState([]);
  const [currPvs, setCurrPvs] = useState([]);
  const notify = (x) => toast(x);

  const customAlert = (v, w) => {
    Swal.fire({
      text: v,
      icon: w,
    });
  };
  const colAmortHeader = [
    {
      name: "Id#",
      selector: (row) => row.cwhId,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Print Number",
      selector: (row) => row.docNumber,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Tran Code",
      selector: (row) => row.tranCode,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Acc Year",
      selector: (row) => row.accountYear,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Pay GL Code",
      selector: (row) => row.clrAccountCode,
      sortable: true,
      width: "7rem",
    },
    {
      name: "Pay GL Name",
      selector: (row) =>
        allMainAccounts.find((c) => c.accountCode === row.clrAccountCode)
          ?.accountName,
      sortable: true,
      width: "10rem",
    },
    {
      name: "Automatic ?",
      selector: (row) => row.chqAutoManual,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Bank Code",
      selector: (row) => row.bankCode,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Bank Name",
      selector: (row) =>
        bankBranches.find((c) => c.bankCode === row.bankCode)?.bankName,
      sortable: true,
      width: "10rem",
    },
    {
      name: "Account Number",
      selector: (row) => row.bankAccountNo,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Currency",
      selector: (row) => row.currencyCode,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Cheque Book Id",
      selector: (row) => row.chqBookId,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Combined ?",
      selector: (row) => (
        <div className="text-success">
          {row.combineYn === "Y" ? "YES" : "NO"}
        </div>
      ),
      sortable: true,
      width: "6rem",
    },
    {
      name: "Status",
      selector: (row) => (
        <div
          className={`${
            row.approvalStatus === "A" ? "text-success" : "text-danger"
          }`}
        >
          {row.approvalStatus === "A"
            ? "APPROVED"
            : row.approvalStatus === "D"
            ? "DECLINED"
            : ""}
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
        row.creationDate ? moment(row.creationDate).format("DD-MM-YYYY") : "",
      sortable: true,
      width: "6rem",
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
                setOpen(true);
                setUpdate(true);
                fetchPvsChqs(row);
                setAccountEdit(row);
                setAccountEdit((prevState) => ({
                  ...prevState,
                  updateBy: user?.username,
                  updateDate: moment(new Date()).format("YYYY-MM-DD"),
                }));
              }}
            >
              View Details
            </Button>
          </Col>
        </Row>
      ),
    },
  ];

  const colAmortDetails = [
    {
      name: "Cheque Book No#",
      selector: (row) => row.bookId,
      sortable: true,
      // width: "5rem",
    },
    {
      name: "Description",
      selector: (row) => row.bookDescription,
      sortable: true,
      // width: "15rem",
    },
    {
      name: "Automatic ?",
      selector: (row) => row.automaticManualAm,
      sortable: true,
      // width: "6rem",
    },
    {
      name: "Status",
      selector: (row) => (
        <div className="text-primary">
          {row.activeYn === "Y" ? "ACTIVE" : "NO"}
        </div>
      ),
      sortable: true,
      // width: "5rem",
    },
    {
      name: "First Number",
      selector: (row) => row.firstNumber,
      sortable: true,
      // width: "6rem",
    },
    {
      name: "Last Number",
      selector: (row) => row.lastNumber,
      sortable: true,
      // width: "6rem",
    },
    {
      name: "Current Number",
      selector: (row) => row.currentNumber,
      sortable: true,
      // width: "6rem",
    },
    {
      name: "Valid Days",
      selector: (row) => row.validDays,
      sortable: true,
      // width: "6rem",
    },
    {
      name: "Action",
      selector: (row) => (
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
            setChequeEdit(row);
            setUpdate(true);
          }}
        >
          View Details
        </Button>
      ),
      // width: "10rem",
    },
  ];
  const pvsnochqsCol = [
    {
      name: "Date",
      selector: (row) =>
        row.doc_DATE ? moment(row.doc_DATE).format("DD-MM-YYYY") : "",
      sortable: true,
      width: "5rem",
    },
    {
      name: "PV Number",
      selector: (row) => `${row.tran_CODE} - ${row.doc_NUMBER}`,
      sortable: true,
      width: "6rem",
    },
    // {
    //   name: "Doc Number",
    //   selector: (row) => row.doc_NUMBER,
    //   sortable: true,
    //   width: "6rem",
    // },
    {
      name: "Mode",
      selector: (row) => row.mode_OF_PAYMENT,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Main Account",
      selector: (row) => row.account_CODE,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Account Name",
      selector: (row) =>
        row.account_NAME
          ? row.account_NAME
          : allMainAccounts.find((a) => a.accountCode === row.account_CODE)
              ?.accountName,
      sortable: true,
      width: "12rem",
    },
    {
      name: "Sub Account",
      selector: (row) => row.subaccount_CODE,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Subaccount Name",
      selector: (row) => row.payee_NAME,
      sortable: true,
      width: "14rem",
    },
    {
      name: "Branch",
      selector: (row) => row.branch_CODE,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Currency",
      selector: (row) => row.currency_CODE,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Amount",
      selector: (row) =>
        row.lc_AMOUNT
          ? row.lc_AMOUNT.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "6rem",
      style: { justifyContent: "right", paddingRight: "40px" },
    },
  ];

  useEffect(() => {
    fetchBranches();
    fetchCfsCompanyBanks(cmpId);
    fetchMainAccounts(cmpId);
    fetchBankBranchesByCmpId(cmpId);
    fetchCurrency(cmpId);
    fetchChqWriteHeader(cmpId);
    fetchChqTrancode(cmpId);
    fetchPvsnoChqs(cmpId);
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
      console.error("Error fetching transaction codes:", error);
    }
  }

  const accessRights = (data) => {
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

  const fetchCfsCompanyBanks = (id) => {
    setLoading(true);
    UserService.getCfsCompanyBanks(id)
      .then((res) => {
        setCompBanks(res.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const fetchCfsCompanyBankChqDetails = (re) => {
    setLoading(true);
    UserService.getCfsCompanyBankChqDetails(re.cbn_ID)
      .then((res) => {
        console.log(re);
        setChequeDetails(res.data);
        setAccountEdit((prevState) => ({
          ...prevState,
          bankAccountNo: re.bank_ACCOUNT_NO,
          currencyCode: re.currency_CODE,
          bankName: re.bank_NAME,
          bankCode: re.bank_CODE,
          clrAccountCode: re.account_CODE,
          chqBookId: res.data[0]?.bookId,
          chqAutoManual: res.data[0]?.automaticManualAm,
          firstNumber: res.data[0]?.firstNumber,
          currentNumber: res.data[0]?.currentNumber,
          lastNumber: res.data[0]?.lastNumber,
          validDays: res.data[0]?.validDays,
          activeYn: res.data[0]?.activeYn,
        }));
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

  const fetchBankBranchesByCmpId = (id) => {
    setLoading(true);
    UserService.getBankBranchesByCmpId(id)
      .then((res) => {
        setBankbranches(res.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const fetchCurrency = (id) => {
    setLoading(true);
    UserService.getCurrency(id)
      .then((res) => {
        setCurrency(res.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (type === "checkbox") {
      setAccountEdit((prev) => ({
        ...prev,
        [name]: checked ? "Y" : "N",
      }));
      return;
    } else {
      setAccountEdit((prevState) => ({ ...prevState, [name]: value }));
      return;
    }
  };

  const handleInputChange2 = (e) => {
    const { name, value, type, checked } = e.target;

    if (type === "checkbox") {
      setChequeEdit((prev) => ({
        ...prev,
        [name]: checked ? "Y" : "N",
      }));
      return;
    } else {
      setChequeEdit((prevState) => ({ ...prevState, [name]: value }));
      return;
    }
  };

  const fetchChqWriteHeader = (id) => {
    setLoading(true);
    UserService.getChqWriteHeader(id)
      .then((res) => {
        setChqwriteHeader(res.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const fetchChqTrancode = (id) => {
    setLoading(true);
    UserService.getChqTrancode(id)
      .then((res) => {
        setChqTran(res.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const fetchPvsnoChqs = (id) => {
    setLoading(true);
    UserService.getPvsnochqs(id)
      .then((res) => {
        setpvsnochqs(res.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const fetchPvsChqs = (row) => {
    setLoading(true);
    var data = { cmpId: cmpId, cwhId: row.cwhId };
    UserService.getPvschqs(data)
      .then((res) => {
        setpvsnochqs(res.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const setSelectedpv = ({ selectedRows }) => {
    setCurrPvs(selectedRows);
  };

  const checkPvsattachment = (e) => {
    e.preventDefault();
    if (currPvs.length === 0) {
      // customAlert("No PV attached", "warning");
      notify("No PV attached");
    } else if (!accountEdit.chqBookId) {
      notify("Book id not found");
    } else {
      fetchGenDocNumber();
    }
  };

  const fetchGenDocNumber = () => {
    var data = {
      cmpId: cmpId,
      tranCode: chqTrancode.tran_CODE,
      docDate: moment(new Date()).format("DD-MM-YYYY"),
      auto: "Y",
    };
    UserService.getDocDetails(
      data.cmpId,
      data.tranCode,
      data.docDate,
      data.auto
    )
      .then((res) => {
        if (res.data.P_DOC_NO === null) {
          customAlert(res.data.P_FAIL_MESSAGE, "warning");
        } else {
          postChqWriteHeader(res.data.P_DOC_NO);
        }
      })
      .catch((e) => {
        console.log(e);
        customAlert("an error has in generatting doc number", "error");
      });
  };

  const postChqWriteHeader = (docNo) => {
    setLoading(true);
    var data = {
      cmpId: cmpId,
      tranCode: chqTrancode.tran_CODE,
      docNumber: docNo.trim(),
      accountYear: new Date().getFullYear(),
      docDate: moment(new Date()).format("YYYY-MM-DD"),
      currencyCode: accountEdit.currencyCode,
      clrAccountCode: accountEdit.clrAccountCode,
      bankCode: accountEdit.bankCode,
      bankAccountNo: accountEdit.bankAccountNo,
      chqBookId: accountEdit.chqBookId,
      chqAutoManual: accountEdit.chqAutoManual,
      combineYn: accountEdit.combineYn,
      createdBy: user?.username,
    };
    UserService.postChqWriteHeader(data)
      .then((res) => {
        fetchpvsheaderUpdate(res.data.cwhId);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
        customAlert("Could not post cheque headers", "error");
      });
  };

  const fetchpvsheaderUpdate = (id) => {
    if (currPvs.length > 0) {
      currPvs.map(async (k, index, row) => {
        var data = { cwhId: id, phdId: k.phd_ID, cmpId: cmpId };
        UserService.getpvsheaderUpdate(data)
          .then((res) => {
            if (index + 1 === row.length) {
              genChqNos(id);
            }
          })
          .catch((e) => {
            console.log(e);
            customAlert("Could not update payment headers", "error");
            setLoading(false);
          });
      });
    } else {
      customAlert(
        `${
          update
            ? "No Change has been detected in the attached PV"
            : "No PV attached"
        }`,
        "warning"
      );
    }
  };

  const genChqNos = (id) => {
    var data = { cwhId: id, username: user?.username };
    UserService.getgenchqnos(data)
      .then((res) => {
        setLoading(false);
        setOpen(false);
        fetchChqWriteHeader(cmpId);
        fetchPvsnoChqs(cmpId);
        customAlert("Cheque Generated successfully", "success");
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
        customAlert("Cheque could not be Generated", "error");
      });
  };

  const setUpdateState = (e) => {
    e.preventDefault();
    fetchUpdateChqWriteHeader(accountEdit);
  };

  const fetchUpdateChqWriteHeader = (data) => {
    setLoading(true);
    UserService.updateChqWriteHeader(data)
      .then((res) => {
        fetchpvsheaderUpdate(res.data.cwhId);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
        customAlert("Could not post cheque headers", "error");
      });
  };

  const approveChqWrite = (e,s) => {
    e.preventDefault();
    setAccountEdit((prevState) => ({
      ...prevState,
      approvalStatus: s,
      approvedBy: user?.username,
      updateBy: user?.username,
      approvedDate: moment(new Date()).format("YYYY-MM-DD"),
      updateDate: moment(new Date()).format("YYYY-MM-DD"),
    }));
    setLoading(true);
    var data = {
      cmpId: cmpId,
      username: user?.username,
      tranCode: chqTrancode.tran_CODE,
      lcAmount: pvsnochqs[0]?.lc_AMOUNT,
    };
    console.log(accountEdit);
    // UserService.getApprovalPrivs(data)
    //   .then((res) => {
    //     if (res.data === "Y") {
    //       fetchUpdateChqWriteHeader(accountEdit);
    //     } else if (res.data === "N") {
    //       fetchUpdateChqWriteHeader(accountEdit);
    //       setLoading(false);
    //       notify("You do not have approval privileges");
    //     } else return setLoading(false);
    //   })
    //   .catch((e) => {
    //     console.log(e);
    //     setLoading(false);
    //     customAlert("Aprroval privileges could not be retrieved", "error");
    //   });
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

  console.log(accountEdit);

  return (
    <>
      <Session />
      <Card className="user-profile user-card">
        <Card.Body>
          <div className="fieldset">
            <div className="legend text-secondary" style={{ fontSize: "10px" }}>
              COMPANY BANK CHEQUES
            </div>
            <DataTable
              columns={colAmortHeader}
              data={chqwriteHeader}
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
              selectableRowSelected={defaultSelectedRows}
              subHeader
              subHeaderComponent={
                <Row>
                  <Col className="text-start">
                    <Button
                      className="ins-btn-main-blue-lt"
                      onClick={() => {
                        setOpen(true);
                        setUpdate(false);
                        fetchPvsnoChqs(cmpId);
                      }}
                      disabled={loading}
                    >
                      Add New Cheque
                    </Button>
                  </Col>
                  <Col className="text-end">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      style={{ height: "5px" }}
                      placeholder="Search..."
                      autoFocus
                      value={searchInvoiceInfo}
                      onChange={(e) => setSearchInvoiceInfo(e.target.value)}
                    />
                  </Col>
                </Row>
              }
              customStyles={estilos}
            ></DataTable>
          </div>
        </Card.Body>
      </Card>
      <div className="fieldset">
        <div className="legend text-secondary" style={{ fontSize: "10px" }}>
          REPORTS
        </div>
        <DataTable
          columns={colAmortDetails}
          data={chequeDetails}
          dense
          fixedHeader
          pagination
          striped
          bordered
          highlightOnHover
          size="sm"
          paginationPerPage={6}
          paginationRowsPerPageOptions={[6, 10, 15]}
          customStyles={estilos}
          subHeader
          subHeaderComponent={
            <Row>
              <Col className="text-end">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  style={{ height: "5px" }}
                  placeholder="Search..."
                  autoFocus
                  value={searchInvoiceInfo}
                  onChange={(e) => setSearchInvoiceInfo(e.target.value)}
                />
              </Col>
            </Row>
          }
        ></DataTable>
      </div>
      {/* new cheque*/}
      <Modal
        size="xl"
        show={open}
        backdrop="static"
        onHide={() => {
          setOpen(false);
          setAccountEdit([]);
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">{update ? "Cheque" : "Add Cheque"}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <form
            onSubmit={(e) =>
              update ? setUpdateState(e) : checkPvsattachment(e)
            }
          >
            <Row>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Date
                  </label>
                  <input
                    type="date"
                    className="form-ins-input-s"
                    name="docDate"
                    value={
                      accountEdit.docDate
                        ? moment(accountEdit.docDate).format("YYYY-MM-DD")
                        : moment(new Date()).format("YYYY-MM-DD")
                    }
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Tran Code
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="tranCode"
                    value={chqTrancode.tran_CODE}
                    readOnly
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Tran Description
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="docDate"
                    value={chqTrancode.tran_NAME}
                    readOnly
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Account Year
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="accountYear"
                    value={new Date().getFullYear()}
                    readOnly
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col md={4}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">
                    <small className="text-danger">* </small>Pay GL Code
                  </label>
                  <Select
                    styles={styles}
                    className="react-select-container form-ins-input-s2 headerwrap"
                    classNamePrefix="react-select"
                    name="clrAccountCode"
                    id="clrAccountCode"
                    options={[
                      { value: "", label: "Type to Search" },
                      ...compBanks.map((option) => ({
                        value: option,
                        label: `${
                          option.account_CODE
                        } - ${option.bank_NAME?.toUpperCase()}`,
                      })),
                    ]}
                    onChange={(e) => {
                      try {
                        fetchCfsCompanyBankChqDetails(e.value);
                      } catch (error) {
                        console.error("Error parsing selected option:", error);
                      }
                    }}
                    placeholder="Select a branch"
                    value={
                      accountEdit.clrAccountCode
                        ? {
                            value: accountEdit.clrAccountCode,
                            label: `${accountEdit.clrAccountCode} - ${
                              allMainAccounts.find(
                                (type) =>
                                  type.accountCode ===
                                  accountEdit.clrAccountCode
                              )?.accountName || ""
                            }`,
                          }
                        : null
                    }
                  />
                </div>
              </Col>
              <Col md={2}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Bank Code
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="bankCode"
                    value={accountEdit.bankCode}
                    readOnly
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Account Number
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="bankAccountNo"
                    value={accountEdit.bankAccountNo}
                    readOnly
                  />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Select Currency</label>
                  <Select
                    styles={styles}
                    className="react-select-container form-ins-input-s2 headerwrap2"
                    classNamePrefix="react-select"
                    name="currencyCode"
                    id="currencyCode"
                    options={[
                      { value: "", label: "Type to Search" },
                      ...currency.map((option) => ({
                        value: option,
                        label: `${option.currcode} - ${option.currencyname}`,
                      })),
                    ]}
                    onChange={(e) => {
                      try {
                        setAccountEdit((prevState) => ({
                          ...prevState,
                          currencyCode: e.value.currcode,
                        }));
                      } catch (error) {
                        console.error("Error parsing selected option:", error);
                      }
                    }}
                    placeholder="Select a branch"
                    value={
                      accountEdit.currencyCode
                        ? {
                            value: accountEdit.currencyCode,
                            label: `${accountEdit.currencyCode} - ${
                              currency.find(
                                (type) =>
                                  type.currcode === accountEdit.currencyCode
                              )?.currencyname || ""
                            }`,
                          }
                        : null
                    }
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col md={4}>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">
                    <small className="text-danger">* </small>Book Id
                  </label>
                  <Select
                    styles={styles}
                    className="react-select-container form-ins-input-s2 headerwrap2"
                    classNamePrefix="react-select"
                    name="bookId"
                    id="bookId"
                    options={[
                      { value: "", label: "Type to Search" },
                      ...chequeDetails.map((option) => ({
                        value: option,
                        label: `${
                          option.bookId
                        } - ${option.bookDescription?.toUpperCase()}`,
                      })),
                    ]}
                    onChange={(e) => {
                      try {
                        setAccountEdit((prevState) => ({
                          ...prevState,
                          bankCode: e.value.bankCode,
                          chqBookId: e.value.bookId,
                          chqAutoManual: e.value.automaticManualAm,
                          firstNumber: e.value.firstNumber,
                          currentNumber: e.value.currentNumber,
                          lastNumber: e.value.lastNumber,
                          validDays: e.value.validDays,
                          activeYn: e.value.activeYn,
                        }));
                      } catch (error) {
                        console.error("Error parsing selected option:", error);
                      }
                    }}
                    placeholder="Select a branch"
                    value={
                      accountEdit.chqBookId
                        ? {
                            value: accountEdit.chqBookId,
                            label: `${accountEdit.chqBookId}`,
                          }
                        : null
                    }
                  />
                </div>
              </Col>
              <Col md={2} className="mt-4">
                <div className="form-group fill pb-2 text-end">
                  <label>Combined Payment ?</label>
                  <input
                    type="checkbox"
                    className="input1 mx-2"
                    id="combineYn"
                    name="combineYn"
                    onChange={handleInputChange}
                    checked={accountEdit.combineYn === "Y"}
                    disabled={update}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col>
                <div className="fieldset mt-2">
                  <div
                    className="legend text-secondary"
                    style={{ fontSize: "10px" }}
                  >
                    {update ? "Cheque PVs" : "PVS Without Cheques"}
                  </div>
                  <DataTable
                    columns={pvsnochqsCol}
                    data={pvsnochqs}
                    progressPending={loading}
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
                    onSelectedRowsChange={setSelectedpv}
                    customStyles={estilos}
                  ></DataTable>
                </div>
              </Col>
            </Row>
            <hr className="my-2" />
            <Row>
              {accountEdit.approvalStatus === "A" ||
              accountEdit.approvalStatus === "D" ? (
                <Col md={3}>
                  <Button
                    type="submit"
                    className={`${
                      accountEdit.approvalStatus === "A"
                        ? "ins-btn-main-blue-lt2"
                        : accountEdit.approvalStatus === "D"
                        ? "ins-btn-main-blue-lt bg-danger"
                        : ""
                    }`}
                    disabled
                  >
                    {accountEdit.approvalStatus === "A"
                      ? "Approved"
                      : accountEdit.approvalStatus === "D"
                      ? "Declined"
                      : ""}
                  </Button>
                </Col>
              ) : (
                <>
                  <Col md={3}>
                    <Button
                      type="submit"
                      className="ins-btn-main-blue-lt"
                      disabled={loading}
                    >
                      {loading
                        ? `${
                            update ? "Updating Cheque..." : "Submitting Cheque"
                          }`
                        : `${update ? "Update Cheque" : "Submit Cheque"}`}
                    </Button>
                  </Col>
                  <Col md={3}>
                    {update && (
                      <Button
                        type="button"
                        className="ins-btn-main-blue-lt2"
                        disabled={loading}
                        onClick={(e) => {
                          approveChqWrite(e, "A");
                        }}
                      >
                        {loading ? "Approving Cheque..." : "Approve Cheque"}
                      </Button>
                    )}
                  </Col>
                  <Col md={3}>
                    {update && (
                      <Button
                        type="button"
                        className="ins-btn-main-blue-lt3"
                        disabled={loading}
                        onClick={(e) => {
                          approveChqWrite(e, "D");
                        }}
                      >
                        {loading ? "Declining Cheque..." : "Decline Cheque"}
                      </Button>
                    )}
                  </Col>
                </>
              )}
            </Row>
          </form>
        </Modal.Body>
      </Modal>

      {/* Attach chq details*/}
      <Modal
        size="lg"
        show={isOpen}
        backdrop="static"
        onHide={() => {
          setIsOpen(false);
          setChequeEdit({});
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">
            {update ? "Update Cheque" : "Add Cheque"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <form
          // onSubmit={(e) =>
          //   update ? updateCompanyBankCheque(e) : postCompanyBankCheque(e)
          // }
          >
            <Row>
              <Col md={4}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Cheque Book Number.
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="bookId"
                    value={chequeEdit.bookId}
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>
              <Col md={4}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Description.
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="bookDescription"
                    value={chequeEdit.bookDescription}
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>
              <Col md={4}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Valid Days.
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="validDays"
                    value={chequeEdit.validDays}
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col md={4}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>First Number.
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="firstNumber"
                    value={chequeEdit.firstNumber}
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>
              <Col md={4}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Last Number.
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="lastNumber"
                    value={chequeEdit.lastNumber}
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>
              <Col md={4}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Current Number.
                  </label>
                  <input
                    type="number"
                    className="form-ins-input-s"
                    name="currentNumber"
                    value={chequeEdit.currentNumber}
                    onChange={handleInputChange2}
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col md={2} className="mt-4">
                <div className="form-group fill pb-2 text-end">
                  <label>Automatic ?</label>
                  <input
                    type="checkbox"
                    className="input1 mx-2"
                    id="automaticManualAm"
                    name="automaticManualAm"
                    onChange={handleInputChange2}
                    checked={chequeEdit.automaticManualAm === "Y"}
                  />
                </div>
              </Col>
              <Col md={2} className="mt-4">
                <div className="form-group fill pb-2 text-end">
                  <label>Active ?</label>
                  <input
                    type="checkbox"
                    className="input1 mx-2"
                    id="activeYn"
                    name="activeYn"
                    onChange={handleInputChange2}
                    checked={chequeEdit.activeYn === "Y"}
                  />
                </div>
              </Col>
            </Row>
            <hr className="my-2" />
            <Row>
              <Col className="positionButtonEnd">
                <Button
                  type="submit"
                  className="ins-btn-main-blue-lt"
                  disabled={loading}
                >
                  {loading
                    ? `${update ? "Updating Cheque..." : "Adding Cheque"}`
                    : `${update ? "Update Cheque" : "Add Cheque"}`}
                </Button>
              </Col>
            </Row>
          </form>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default ChequeWriting;
