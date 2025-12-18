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
import Session from "../../components/Widgets/Session";

const CfsCompanyBanks = () => {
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

  const customAlert = (v, w) => {
    Swal.fire({
      text: v,
      icon: w,
    });
  };
  const colAmortHeader = [
    {
      name: "Bank Code",
      selector: (row) => row.bank_CODE,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Bank Name",
      selector: (row) => row.bank_NAME,
      sortable: true,
      width: "20rem",
    },
    {
      name: "Branch",
      selector: (row) => row.branch_CODE,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Bank Account",
      selector: (row) => row.bank_ACCOUNT_NO,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Currency",
      selector: (row) => row.currency_CODE,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Local?",
      selector: (row) => (
        <div className="text-success">{row.lc_YN === "Y" ? "YES" : "NO"}</div>
      ),
      sortable: true,
      width: "5rem",
    },
    {
      name: "Main Account",
      selector: (row) => row.account_CODE,
      sortable: true,
      width: "8rem",
    },
    // {
    //   name: "Opened On",
    //   selector: (row) =>
    //     row.opened_DATE ? moment(row.opened_DATE).format("DD-MM-YYYY") : "",
    //   sortable: true,
    //   width: "6rem",
    // },
    {
      name: "Status",
      selector: (row) => (
        <div className="text-success">
          {row.frozen_YN === "Y" ? "FROZEN" : "ACTIVE"}
        </div>
      ),
      sortable: true,
      width: "5rem",
    },
    {
      name: "Created By",
      selector: (row) => row.created_BY,
      sortable: true,
      width: "10rem",
    },
    {
      name: "Created On",
      selector: (row) =>
        row.creation_DATE ? moment(row.creation_DATE).format("DD-MM-YYYY") : "",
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
                setAccountEdit(row);
                setUpdate(true);
              }}
            >
              View Details
            </Button>
          </Col>
          <Col>
            <Button
              className="ins-btn-main-blue-lt"
              onClick={() => {
                setAccountEdit(row);
                setIsOpen(true);
                setUpdate(false);
              }}
              disabled={loading}
            >
              Add Cheque Details
            </Button>
          </Col>
        </Row>
      ),
      width: "18rem",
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

  useEffect(() => {
    fetchBranches();
    fetchCfsCompanyBanks(cmpId);
    fetchMainAccounts(cmpId);
    fetchBankBranchesByCmpId(cmpId);
    fetchCurrency(cmpId);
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

  const fetchCfsCompanyBankChqDetails = ({ selectedRows }) => {
    setLoading(true);
    UserService.getCfsCompanyBankChqDetails(selectedRows[0]?.cbn_ID)
      .then((res) => {
        console.log(res.data);
        setChequeDetails(res.data);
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

  const postCompanyBank = (e) => {
    e.preventDefault();
    setLoading(true);
    var data = {
      cmpId: cmpId,
      bankCode: accountEdit.bank_CODE,
      branchCode: accountEdit.branch_CODE,
      currencyCode: accountEdit.currency_CODE,
      accountCode: accountEdit.account_CODE,
      bankAccountNo: accountEdit.bank_ACCOUNT_NO,
      lcYn: accountEdit.lc_YN,
      frozenYn: accountEdit.frozen_YN,
      createdBy: user?.username,
    };
    UserService.postCfsCompanyBanks(data)
      .then((res) => {
        fetchCfsCompanyBanks(cmpId);
        customAlert("Bank account added successfully", "success");
        setLoading(false);
        setOpen(false);
      })
      .catch((e) => {
        console.log(e);
        customAlert("Could not add Bank account", "error");
        setLoading(false);
      });
  };

  const updateCompanyBank = (e) => {
    e.preventDefault();
    setLoading(true);
    var data = {
      cbnId: accountEdit.cbn_ID,
      cmpId: cmpId,
      bankCode: accountEdit.bank_CODE,
      branchCode: accountEdit.branch_CODE,
      currencyCode: accountEdit.currency_CODE,
      accountCode: accountEdit.account_CODE,
      bankAccountNo: accountEdit.bank_ACCOUNT_NO,
      lcYn: accountEdit.lc_YN,
      frozenYn: accountEdit.frozen_YN,
      createdBy: accountEdit.created_BY,
      creationDate: accountEdit.creation_DATE,
      updateBy: user?.username,
      updateDate: accountEdit.update_DATE,
      openedDate: accountEdit.opened_DATE,
      bankstatTranCode: accountEdit.bankstat_TRAN_CODE,
    };
    UserService.updateCfsCompanyBanks(data)
      .then((res) => {
        fetchCfsCompanyBanks(cmpId);
        customAlert("Bank account updated successfully", "success");
        setLoading(false);
        setOpen(false);
      })
      .catch((e) => {
        console.log(e);
        customAlert("Could not update Bank account", "error");
        setLoading(false);
      });
  };

  const postCompanyBankCheque = (e) => {
    e.preventDefault();
    setLoading(true);
    var data = {
      cbnId: accountEdit.cbn_ID,
      cmpId: cmpId,
      bankCode: accountEdit.bank_CODE,
      bookId: chequeEdit.bookId,
      bookDescription: chequeEdit.bookDescription,
      automaticManualAm: chequeEdit.automaticManualAm,
      activeYn: chequeEdit.activeYn,
      firstNumber: chequeEdit.firstNumber,
      lastNumber: chequeEdit.lastNumber,
      currentNumber: chequeEdit.currentNumber,
      validDays: chequeEdit.validDays,
      createdBy: user?.username,
    };
    UserService.postCfsCompanyBankCheque(data)
      .then((res) => {
        fetchCfsCompanyBanks(cmpId);
        customAlert("Bank cheque added successfully", "success");
        setLoading(false);
        setIsOpen(false);
        setChequeEdit({});
      })
      .catch((e) => {
        console.log(e);
        customAlert("Could not add Bank cheque", "error");
        setLoading(false);
      });
  };

   const updateCompanyBankCheque = (e) => {
    e.preventDefault();
    setLoading(true);
    var data = {
      bcdId: chequeEdit.bcdId,
      cbnId: chequeEdit.cbnId,
      cmpId: cmpId,
      bankCode: chequeEdit.bankCode,
      bookId: chequeEdit.bookId,
      bookDescription: chequeEdit.bookDescription,
      automaticManualAm: chequeEdit.automaticManualAm,
      activeYn: chequeEdit.activeYn,
      firstNumber: chequeEdit.firstNumber,
      lastNumber: chequeEdit.lastNumber,
      currentNumber: chequeEdit.currentNumber,
      validDays: chequeEdit.validDays,
      createdBy: chequeEdit.createdBy,
      creationDate: chequeEdit.creationDate,
      updateBy: user?.username,
      updateDate: moment(new Date()).format('YYYY-MM-DD')
    };
    UserService.updateCfsCompanyBankCheque(data)
      .then((res) => {
        fetchCfsCompanyBanks(cmpId);
        customAlert("Bank cheque updated successfully", "success");
        setLoading(false);
        setIsOpen(false);
        setChequeEdit({});
      })
      .catch((e) => {
        console.log(e);
        customAlert("Could not update Bank cheque", "error");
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

  console.log(chequeEdit);

  return (
    <>
    <Session />
      <Card className="user-profile user-card">
        <Card.Body>
          <div className="fieldset">
            <div className="legend text-secondary" style={{ fontSize: "10px" }}>
              COMPANY BANK ACCOUNTS SETUP
            </div>
            <DataTable
              columns={colAmortHeader}
              data={compBanks}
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
              onSelectedRowsChange={fetchCfsCompanyBankChqDetails}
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
                      }}
                      disabled={loading}
                    >
                      Add Bank Account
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
          CHEQUE DETAILS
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
      {/* create new Bank Acc*/}
      <Modal
        size="lg"
        show={open}
        backdrop="static"
        onHide={() => {
          setOpen(false);
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">
            {update ? "Update Account" : "Create New Account"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <form
            onSubmit={(e) =>
              update ? updateCompanyBank(e) : postCompanyBank(e)
            }
          >
            <Row>
              <Col>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">
                    <small className="text-danger">* </small>Select Bank
                  </label>
                  <Select
                    styles={styles}
                    className="react-select-container form-ins-input-s2"
                    classNamePrefix="react-select"
                    name="branchCode"
                    id="branchCode"
                    options={[
                      { value: "", label: "Type to Search" },
                      ...bankBranches.map((option) => ({
                        value: option,
                        label: `${
                          option.bankCode
                        } - ${option.bankName.toUpperCase()}`,
                      })),
                    ]}
                    onChange={(e) => {
                      try {
                        setAccountEdit((prevState) => ({
                          ...prevState,
                          bank_CODE: e.value.bankCode,
                        }));
                      } catch (error) {
                        console.error("Error parsing selected option:", error);
                      }
                    }}
                    placeholder="Select a branch"
                    value={
                      accountEdit.bank_CODE
                        ? {
                            value: accountEdit.bank_CODE,
                            label: `${accountEdit.bank_CODE} - ${
                              bankBranches.find(
                                (type) =>
                                  type.bankCode === accountEdit.bank_CODE
                              )?.bankName || ""
                            }`,
                          }
                        : null
                    }
                  />
                </div>
              </Col>
              <Col>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">Select Branch</label>
                  <Select
                    styles={styles}
                    className="react-select-container form-ins-input-s2"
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
                          branch_CODE: e.value.branchCode,
                        }));
                      } catch (error) {
                        console.error("Error parsing selected option:", error);
                      }
                    }}
                    placeholder="Select a branch"
                    value={
                      accountEdit.branch_CODE
                        ? {
                            value: accountEdit.branch_CODE,
                            label: `${accountEdit.branch_CODE} - ${
                              branches.find(
                                (type) =>
                                  type.branchCode === accountEdit.branch_CODE
                              )?.branchName || ""
                            }`,
                          }
                        : null
                    }
                  />
                </div>
              </Col>
              <Col>
                <div className="form-group fill pb-2">
                  <label className="lb-md-blue">
                    <small className="text-danger">* </small>Select Main Account
                  </label>
                  <Select
                    styles={styles}
                    className="react-select-container form-ins-input-s2"
                    classNamePrefix="react-select"
                    name="branchCode"
                    id="branchCode"
                    options={[
                      { value: "", label: "Type to Search" },
                      ...allMainAccounts.map((option) => ({
                        value: option,
                        label: `${option.accountCode} - ${option.accountName}`,
                      })),
                    ]}
                    onChange={(e) => {
                      try {
                        setAccountEdit((prevState) => ({
                          ...prevState,
                          account_CODE: e.value.accountCode,
                        }));
                      } catch (error) {
                        console.error("Error parsing selected option:", error);
                      }
                    }}
                    placeholder="Select a branch"
                    value={
                      accountEdit.account_CODE
                        ? {
                            value: accountEdit.account_CODE,
                            label: `${accountEdit.account_CODE} - ${
                              allMainAccounts.find(
                                (type) =>
                                  type.accountCode === accountEdit.account_CODE
                              )?.accountName || ""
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
                  <label className="lb-md-blue">Select Currency</label>
                  <Select
                    styles={styles}
                    className="react-select-container form-ins-input-s2"
                    classNamePrefix="react-select"
                    name="branchCode"
                    id="branchCode"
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
                          currency_CODE: e.value.currcode,
                        }));
                      } catch (error) {
                        console.error("Error parsing selected option:", error);
                      }
                    }}
                    placeholder="Select a branch"
                    value={
                      accountEdit.currency_CODE
                        ? {
                            value: accountEdit.currency_CODE,
                            label: `${accountEdit.currency_CODE} - ${
                              currency.find(
                                (type) =>
                                  type.currcode === accountEdit.currency_CODE
                              )?.currencyname || ""
                            }`,
                          }
                        : null
                    }
                  />
                </div>
              </Col>
              <Col md={4}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Bank Account.
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="bank_ACCOUNT_NO"
                    value={accountEdit.bank_ACCOUNT_NO}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
              <Col md={2} className="mt-4">
                <div className="form-group fill pb-2 text-end">
                  <label>Local ?</label>
                  <input
                    type="checkbox"
                    className="input1 mx-2"
                    id="lc_YN"
                    name="lc_YN"
                    onChange={handleInputChange}
                    checked={accountEdit.lc_YN === "Y"}
                  />
                </div>
              </Col>
              <Col md={2} className="mt-4">
                <div className="form-group fill pb-2 text-end">
                  <label>Frozen ?</label>
                  <input
                    type="checkbox"
                    className="input1 mx-2"
                    id="frozen_YN"
                    name="frozen_YN"
                    onChange={handleInputChange}
                    checked={accountEdit.frozen_YN === "Y"}
                  />
                </div>
              </Col>
            </Row>
            <hr className="my-2" />
            <Row>
              <Col md={12}>
                <Button
                  type="submit"
                  className="ins-btn-main-blue-lt"
                  disabled={loading}
                >
                  {loading
                    ? `${update ? "Updating Account..." : "Adding Account"}`
                    : `${update ? "Update Account" : "Add Account"}`}
                </Button>
              </Col>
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
            onSubmit={(e) =>
              update ? updateCompanyBankCheque(e) : postCompanyBankCheque(e)
            }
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

export default CfsCompanyBanks;
