import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Row, Col, Card, Button, Modal, Form } from "react-bootstrap";
import UserService from "../../services/user-service";
import UService from "../../services/cmast-service";
import useAuth from "../../hooks/useAuth";
import DataTable from "react-data-table-component";
import moment from "moment";
import Swal from "sweetalert2";
import { estilos } from "../../components/Widgets/estilos";
import "../../views/custom.scss";
import "../../views/custom.css";
import axios from "axios";
import { API_URLU } from "../../config/constant";
import filesaver from "file-saver";
import Select from "react-select";

const ViewJournals = () => {
  const [activeProfileTab, setActiveProfileTab] = useState("details");

  const profileTabClass = "nav-link text-reset";
  const profileTabActiveClass = "nav-link text-reset active";
  const [loading, setLoading] = useState(false);
  const [pending, setPending] = useState(false);
  const profilePanClass = "tab-pane fade";
  const profilePanActiveClass = "tab-pane fade show active";
  const { user } = useAuth();
  const navigate = useNavigate();
  const cmpId = JSON.parse(localStorage.getItem("cmpId"));
  const [isOpen, setIsOpen] = useState(false);
  const [isOpen1, setIsOpen1] = useState(false);
  const [newJournalHeader, setNewJournalHeader] = useState([]);
  const [journalHeadersData, setJournalHeadersData] = useState([]);
  const [journalDetailsData, setJournalDetailsData] = useState([]);
  const [journalTranCodes, setJournalTranCodes] = useState([]);
  const [mainAccounts, setMainAccounts] = useState([]);
  const [allGlTransactions, setAllGlTransactions] = useState([]);

  const [searchJournalDetailsData, setSearchJournalDetailsData] = useState("");
  const [filteredJournalDetailsData, setFilteredJournalDetailsData] = useState(
    []
  );
  const [searchGlTransactionsData, setSearchGlTransactionsData] = useState("");
  const [filteredGlTransactionsData, setFilteredGlTransactionsData] = useState(
    []
  );

  const [journalSelected, setJournalSelected] = useState({});
  const [selectedRows, setSelectedRows] = useState([]);

  const [totalRows, setTotalRows] = useState(0);
  const [perPage, setPerPage] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedDetails, setSelectedDetails] = useState([]);
  const [approverDetails, setApproverDetails] = useState([]);
  const [branches, setBranches] = useState([]);
  const [overpaidHps, setOverPaidHps] = useState([]);
  const [searchParam, setSearchParam] = useState([]);
  const [open, setOpen] = useState(false);

  const journalHeaders = [
    {
      name: "Tran Code",
      selector: (row) => row.tran_CODE,
      sortable: true,
      width: "6rem",
    },
    {
      name: "Tran Name",
      selector: (row) => row.tran_NAME,
      sortable: true,
      width: "10rem",
    },
    {
      name: "Doc Number",
      selector: (row) => row.doc_NUMBER,
      sortable: true,
      width: "7rem",
    },
    {
      name: "Doc Date",
      selector: (row) => moment(row.doc_DATE).format("DD-MMM-YYYY "),
      sortable: true,
      width: "7rem",
    },
    {
      name: "Branch Code",
      selector: (row) => row.branch_CODE,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Remarks",
      selector: (row) => row.remarks,
      sortable: true,
      width: "7rem",
    },
    {
      name: "Status",
      selector: (row) => row.approval_STATUS,
      sortable: true,
      width: "6rem",
      cell: (row) => {
        let statusText;
        let color;
        switch (row.approval_STATUS) {
          case "A":
            statusText = "Approved";
            color = "green";
            break;
          case "D":
            statusText = "Declined";
            color = "red";
            break;
          default:
            statusText = "Pending";
            color = "orange";
            break;
        }

        return <span style={{ color }}>{statusText}</span>;
      },
    },
    {
      name: "Amount",
      selector: (row) => row.lc_AMOUNT,
      sortable: true,
      width: "7rem",
      cell: (row) => (
        <div style={{ textAlign: "Right" }}>
          {row.currency_CODE ? row.currency_CODE.toLocaleString() : ""} .{" "}
          {row.lc_AMOUNT ? row.lc_AMOUNT.toLocaleString() : ""}
        </div>
      ),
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
              editJournals(row.jhd_ID);
            }}
            disabled={loading}
          >
            View / Edit
          </Button>
          {row.approval_STATUS === "A" && (
            <Button
              variant={"outline-primary"}
              className={`text-capitalize text-small mx-1`}
              size="sm"
              style={{
                fontSize: "10px",
                backgroundColor: "#d3e3fd",
                color: "#000000",
              }}
              onClick={(e) => {
                fetchUserByName(e, row, "Journal_Voucher");
              }}
              disabled={loading}
            >
              Print Journal
            </Button>
          )}
          {row.approval_STATUS === null && (
            <>
              <Button
                variant={"outline-primary"}
                className={`text-capitalize text-small mx-1`}
                size="sm"
                style={{
                  fontSize: "10px",
                  backgroundColor: "#0000ff",
                  color: "white",
                }}
                onClick={(e) => {
                  updateApprovalStatus(e, row.jhd_ID);
                }}
                disabled={loading}
              >
                Approve
              </Button>
              <Button
                variant={"outline-primary"}
                className={`text-capitalize text-small mx-1`}
                size="sm"
                style={{
                  fontSize: "10px",
                  backgroundColor: "#f34040",
                  color: "white",
                }}
                onClick={() => {
                  declineJournals(row.jhd_ID);
                }}
                disabled={loading}
              >
                Decline
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  const journalDetails = [
    {
      name: "Tran Code",
      selector: (row) => row.tran_CODE,
      sortable: true,
      width: "7rem",
    },
    {
      name: "Doc Number",
      selector: (row) => row.doc_NUMBER,
      sortable: true,
      width: "7rem",
    },
    {
      name: "Doc Date",
      selector: (row) => moment(row.doc_DATE).format("DD-MMM-YYYY "),
      sortable: true,
      width: "8rem",
    },
    {
      name: "Account Code",
      selector: (row) => row.account_CODE,
      sortable: true,
      width: "7rem",
    },
    {
      name: "Sub Account Code",
      selector: (row) => row.subaccount_CODE,
      sortable: true,
      width: "9rem",
    },
    {
      name: "Currency",
      selector: (row) => row.currency_CODE,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Debit",
      selector: (row) => row.debit_AMOUNT,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Credit",
      selector: (row) => row.credit_AMOUNT,
      sortable: true,
      width: "5rem",
    },
  ];

  const newJournalDetails = [
    {
      name: "Doc Date",
      selector: (row) =>
        moment(newJournalHeader.docDate).format("DD-MMM-YYYY "),
      sortable: true,
      width: "6rem",
    },
    {
      name: "Account Code",
      selector: (row) => (
        <div style={{ minWidth: 300 }}>
          <Select
            // styles={styles}
            menuPortalTarget={document.body}
            styles={{
              ...styles,
              menuPortal: (base) => ({ ...base, zIndex: 9999, minWidth: 300 }),
              width: '100%'
            }}
            className="form-ins-input-s2 headerwrap w-100"
            name="accountCode"
            id="accountCode"
            options={[
              { value: "", label: "Type to Search" },
              ...mainAccounts.map((option) => ({
                value: option,
                label: `${option.accountCode} - ${option.accountName}`,
              })),
            ]}
            onChange={(selectedOption) => {
              console.log(selectedOption.value);

              if (selectedOption) {
                // setSelectedDetails((prevState) => ({
                //   ...prevState,
                //   accountCode: selectedOption.value.accountCode,
                //   accountName: selectedOption.value.accountName,
                // }));

                setSelectedDetails((prevDetails) =>
                  prevDetails.map((item) =>
                    item.id === row.id
                      ? {
                          ...item,
                          accountCode: selectedOption.value.accountCode,
                          accountName: selectedOption.value.accountName,
                        }
                      : item
                  )
                );
              }
            }}
            placeholder={<div className="text-secondary">Select account</div>}
            // value={
            //   selectedDetails.accountCode
            //     ? {
            //         value: selectedDetails.accountCode,
            //         label: `${selectedDetails.accountCode} - ${
            //           mainAccounts.find(
            //             (type) =>
            //               type.accountCode === selectedDetails.accountCode
            //           )?.accountName || ""
            //         }`,
            //       }
            //     : null
            // }
            required
          />
        </div>
      ),
      sortable: true,
      width: "20rem",
    },
    {
      name: "Subaccount Code",
      selector: (row) => (
        <div>
          <input
            autoFocus
            type="text"
            className="form-control form-control-sm"
            style={{ border: "1px", borderColor: "#436396" }}
            name="subaccountCode"
            onChange={(e) => handleInputChange2(e, row, "subaccountCode")}
            placeholder="0"
          />
        </div>
      ),
      sortable: true,
      width: "9rem",
    },
    {
      name: "DR/CR",
      selector: (row) => (
        <div>
          <Form.Select
            className="form-ins-input-s"
            style={{ border: "0px solid #436396", minWidth: 80 }}
            name="debitCreditFlag"
            onChange={(e) => handleInputChange2(e, row, "debitCreditFlag")}
          >
            <option value="">Select</option>
            <option value="D">Debit</option>
            <option value="C">Credit</option>
          </Form.Select>
        </div>
      ),
      sortable: true,
      width: "6rem",
    },
    {
      name: "Amount",
      selector: (row) => (
        <div>
          <input
            autoFocus
            type="text"
            className="form-control form-control-sm"
            style={{ border: "1px", borderColor: "#436396" }}
            name="lcAmount"
            onChange={(e) => handleInputChange2(e, row, "lcAmount")}
            placeholder="0"
          />
        </div>
      ),
      sortable: true,
      width: "9rem",
    },
    {
      name: "Action",
      cell: (row) => (
        <div>
          {isOpen ? (
            <Button
              variant="outline-primary"
              size="sm"
              className="text-capitalize text-small mx-1"
              style={{
                fontSize: "10px",
                backgroundColor: "#f34040",
                color: "#fff",
              }}
              onClick={() => removeTransactionDetail(row)}
              disabled={loading}
            >
              Remove
            </Button>
          ) : (
            <></>
          )}
        </div>
      ),
    },
  ];

  const colEditJournalDetail = [
    {
      name: "Doc Date",
      selector: (row) => moment(row.docDate).format("DD-MMM-YYYY "),
      sortable: true,
      width: "8rem",
    },
    {
      name: "Account Code",
      selector: (row) => (
        <div>
          <input
            autoFocus
            type="text"
            className="form-control form-control-sm"
            style={{ border: "1px", borderColor: "#436396" }}
            name="accountCode"
            value={row.accountCode || ""}
            onChange={(e) => handleInputChange3(e, row, "accountCode")}
            placeholder="0"
            disabled={newJournalHeader.approvalStatus !== null}
          />
        </div>
      ),
      sortable: true,
      width: "9rem",
    },
    {
      name: "Subaccount Code",
      selector: (row) => (
        <div>
          <input
            autoFocus
            type="text"
            className="form-control form-control-sm"
            style={{ border: "1px", borderColor: "#436396" }}
            name="subaccountCode"
            onChange={(e) => handleInputChange3(e, row, "subaccountCode")}
            placeholder="0"
            value={row.subaccountCode || ""}
            disabled={newJournalHeader.approvalStatus !== null}
          />
        </div>
      ),
      sortable: true,
      width: "9rem",
    },
    {
      name: "DR/CR",
      selector: (row) => (
        <div>
          <select
            className="form-ins-input-s"
            name="debitCreditFlag"
            onChange={(e) => handleInputChange3(e, row, "debitCreditFlag")}
            value={row.debitCreditFlag}
            disabled={newJournalHeader.approvalStatus !== null}
          >
            <option value="">Select</option>
            <option value="D">Debit</option>
            <option value="C">Credit</option>
          </select>
        </div>
      ),
      sortable: true,
      width: "5rem",
    },
    {
      name: "Amount",
      selector: (row) => (
        <div>
          <input
            autoFocus
            type="text"
            className="form-control form-control-sm"
            style={{ border: "1px", borderColor: "#436396" }}
            name="lcAmount"
            value={row.lcAmount || ""}
            onChange={(e) => handleInputChange3(e, row, "lcAmount")}
            placeholder="0"
            disabled={newJournalHeader.approvalStatus !== null}
          />
        </div>
      ),
      sortable: true,
      width: "9rem",
    },
  ];

  const unutilizedMpesaColumns = [
    {
      name: "Ref#",
      selector: (row) => row.hpid,
      sortable: true,
      width: "9rem",
    },
    {
      name: "Hp Number",
      selector: (row) => row.hpnumber,
      sortable: true,
      width: "8rem",
    },
    {
      name: "Balance",
      selector: (row) =>
        row.balance
          ? row.balance.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          : "",
      sortable: true,
      width: "8rem",
    },
  ];

  const addTransactionDetail = () => {
    const newDetail = {
      id: Date.now(),
      tranCode: "",
      docNumber: "",
      docDate: new Date(),
      accountCode: "",
      subaccountCode: "",
      debitCreditFlag: "",
      lcAmount: "",
    };
    setSelectedDetails([...selectedDetails, newDetail]);
  };

  const removeTransactionDetail = (rowToRemove) => {
    setSelectedDetails((prevDetails) =>
      prevDetails.filter((row) => row.id !== rowToRemove.id)
    );
  };

  const fetchJournals = async (id, id1, id2) => {
    setLoading(true);
    var data = { id: id, offset: id1, pageSize: id2 };
    await UserService.getJournalsByCmpId(data)
      .then((response) => {
        setJournalHeadersData(response.data);
        setTotalRows(response.data.length);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const fillJournals = async (id) => {
    setLoading(true);
    var data = {
      id: cmpId,
      tranCode: id.toUpperCase(),
      offset: 1,
      pageSize: perPage,
    };
    if (!id) {
      fetchJournals(cmpId, 1, perPage);
    }
    await UserService.getJournalsByCmpIdAndId(data)
      .then((response) => {
        setJournalHeadersData(response.data);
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
    fetchJournals(data);
    setCurrentPage(page);
  };

  const handlePerRowsChange = async (newPerPage, page) => {
    var data = { id: cmpId, offset: page, pageSize: newPerPage };
    fetchJournals(data);
    setPerPage(newPerPage);
  };

  const fetchJournalTranCodes = async (cmpId) => {
    setLoading(true);
    await UserService.getJournalTransactionCodes(cmpId)
      .then((response) => {
        setJournalTranCodes(response.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const fetchMainAccountsByCmpId = async (cmpId) => {
    setLoading(true);
    await UserService.getMainAccountsByCmpId(cmpId)
      .then((response) => {
        setMainAccounts(response.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const fetchAllGlTransactionsByCmpId = async (cmpId) => {
    setLoading(true);
    await UserService.getAllglTransactions(cmpId)
      .then((response) => {
        setAllGlTransactions(response.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchJournals(cmpId, currentPage, perPage);
    fetchJournalTranCodes(cmpId);
    fetchMainAccountsByCmpId(cmpId);
    fetchAllGlTransactionsByCmpId(cmpId);
    fetchBranches(cmpId);
  }, [cmpId, currentPage, perPage]);

  useEffect(() => {
    fetchOverPaidHps(cmpId, searchParam);
  }, [cmpId, searchParam]);

  const defaultSelectedRows = useCallback((row, index) => {
    return row[0] === index;
  }, []);

  const handleSelectedRowsChange = (state) => {
    const selectedJournal = state.selectedRows[0] || {};
    setJournalSelected(selectedJournal);
    setSelectedRows(state.selectedRows);

    if (selectedJournal.jhd_ID) {
      setLoading(true);
      UserService.getJournalRepDetailsByHeaders(selectedJournal.jhd_ID)
        .then((response) => {
          const journalDetails = response.data;
          setJournalDetailsData(journalDetails);
          setFilteredJournalDetailsData(journalDetails);
          setLoading(false);
        })
        .catch(() => {
          setJournalDetailsData([]);
          setFilteredJournalDetailsData([]);
          setLoading(false);
        });
    } else {
      setJournalDetailsData([]);
      setFilteredJournalDetailsData([]);
      setLoading(false);
    }
  };

  const handleChange1 = (e) => {
    setSearchJournalDetailsData(e.target.value);
  };

  useEffect(() => {
    const result = journalDetailsData.filter((item) => {
      if (!searchJournalDetailsData.includes("\\")) {
        return (
          (item.tran_CODE &&
            item.tran_CODE
              .toString()
              .toLowerCase()
              .match(searchJournalDetailsData.toLowerCase())) ||
          (item.doc_NUMBER &&
            item.doc_NUMBER
              .toString()
              .toLowerCase()
              .match(searchJournalDetailsData.toLowerCase())) ||
          (item.debit_CREDIT_FLAG &&
            item.debit_CREDIT_FLAG
              .toString()
              .toLowerCase()
              .match(searchJournalDetailsData.toLowerCase())) ||
          (item.lc_AMOUNT &&
            item.lc_AMOUNT
              .toString()
              .toLowerCase()
              .match(searchJournalDetailsData.toLowerCase()))
        );
      } else {
        return "";
      }
    });
    setFilteredJournalDetailsData(result);
  }, [journalDetailsData, searchJournalDetailsData]);

  useEffect(() => {
    const result = allGlTransactions.filter((item) => {
      if (!searchGlTransactionsData.includes("\\")) {
        return (
          (item.tran_CODE &&
            item.tran_CODE
              .toString()
              .toLowerCase()
              .match(searchGlTransactionsData.toLowerCase())) ||
          (item.doc_NUMBER &&
            item.doc_NUMBER
              .toString()
              .toLowerCase()
              .match(searchGlTransactionsData.toLowerCase())) ||
          (item.tran_DATE &&
            item.tran_DATE
              .toString()
              .toLowerCase()
              .match(searchGlTransactionsData.toLowerCase())) ||
          (item.descr &&
            item.descr
              .toString()
              .toLowerCase()
              .match(searchGlTransactionsData.toLowerCase())) ||
          (item.descr &&
            item.lcAmount
              .toString()
              .toLowerCase()
              .match(searchGlTransactionsData.toLowerCase()))
        );
      } else {
        return "";
      }
    });
    setFilteredGlTransactionsData(result);
  }, [allGlTransactions, searchGlTransactionsData]);

  const handleInputChange1 = (event) => {
    const { name, value } = event.target;
    setNewJournalHeader({ ...newJournalHeader, [name]: value });
  };

  const handleInputChange2 = (e, row, field) => {
    setSelectedDetails((prevDetails) =>
      prevDetails.map((item) =>
        item.id === row.id ? { ...item, [field]: e.target.value } : item
      )
    );
  };

  const handleInputChange3 = (e, row, field) => {
    setSelectedDetails((prevDetails) =>
      prevDetails.map((item) =>
        item.jdtId === row.jdtId ? { ...item, [field]: e.target.value } : item
      )
    );
  };

  const saveJournals = async (event) => {
    event.preventDefault();
    if (selectedDetails.some((detail) => !detail.debitCreditFlag)) {
      customAlert("Each detail must have a debit or credit value.", "warning");
      return;
    }

    const totals = selectedDetails.reduce(
      (totals, detail) => {
        const amount = parseFloat(detail.lcAmount) || 0;

        if (detail.debitCreditFlag?.toUpperCase() === "D") {
          totals.totalDebits += amount;
        } else if (detail.debitCreditFlag?.toUpperCase() === "C") {
          totals.totalCredits += amount;
        }

        return totals;
      },
      { totalDebits: 0, totalCredits: 0 }
    );

    const { totalDebits, totalCredits } = totals;

    if (totalDebits - totalCredits !== 0) {
      customAlert("The sum of debits and credits must be zero.", "warning");
      return;
    }

    const headerAmount = parseFloat(newJournalHeader.lcAmount) || 0;

    if (Number(headerAmount) !== Number(totalCredits)) {
      customAlert(
        "Total journal amount must match the total debits and credits.",
        "warning"
      );
      return;
    }

    setLoading(true);

    const approvalConfirmation = await Swal.fire({
      title: "Proceed?",
      text: "Are you sure you want to add a journal?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#917917",
      confirmButtonText: "Yes, Proceed!",
      cancelButtonText: "No, Cancel",
      reverseButtons: false,
    });

    if (!approvalConfirmation.isConfirmed) {
      setLoading(false);
      return;
    }

    var data1 = {
      cmpId: cmpId,
      tranCode: newJournalHeader.tranCode,
      docDate: moment().format("DD-MMM-YYYY"),
      accountYear: new Date().getFullYear(),
    };
    UserService.getPaymentDocNumber(data1)
      .then((re) => {
        let msg = re.data;
        if (
          msg === "EXHAUSTED" ||
          msg === "DUPLICATE DATES" ||
          msg === "NO SERIAL"
        ) {
          let err =
            msg === "EXHAUSTED"
              ? "You have exhausted your serial numbers"
              : msg === "DUPLICATE DATES"
              ? "You have more than one date specified for the selected tran code, doc date, and accout year"
              : "No serial number specified for the selected tran code";
          customAlert(err, "error");
          setLoading(false);
          return;
        } else {
          const data = {
            cmpId: cmpId,
            docDate: moment().format("YYYY-MM-DDTHH:mm:ss"),
            accountYear: new Date().getFullYear(),
            currencyCode: "KES",
            docNumber: msg,
            lcAmount: newJournalHeader.lcAmount,
            fcAmount: newJournalHeader.lcAmount,
            tranCode: newJournalHeader.tranCode,
            branchCode: newJournalHeader.branchCode,
            remarks: newJournalHeader.remarks,
            docReference: newJournalHeader.remarks,
            debitCreditFlag: "C",
            createdBy: user?.username,
            createdDate: moment(new Date()).format("YYYY-MM-DD"),
            rjvReasonDesc: newJournalHeader.rjvReasonDesc,
          };

          UserService.postJournalHeaders(data)
            .then((res) => {
              attachJournalDetails(res.data);
            })
            .catch((e) => {
              customAlert(e, "error");
              setLoading(false);
            });
        }
      })
      .catch((e) => {
        customAlert(e, "error");
        setLoading(false);
        return;
      });
  };

  const attachJournalDetails = async (res) => {
    try {
      await Promise.all(
        selectedDetails.map(async (detail) => {
          const data = {
            jdtJhdId: res.jhdId,
            cmpId: cmpId,
            tranCode: res.tranCode,
            branchCode: res.branchCode,
            hpNumber:
              detail.accountCode?.trim() === "410000"
                ? newJournalHeader.hpNumber
                : "",
            currencyCode: "KES",
            accountYear: res.accountYear,
            fcAmount: detail.lcAmount,
            lcAmount: detail.lcAmount,
            docNumber: res.docNumber,
            docDate: res.docDate,
            accountCode: detail.accountCode,
            subaccountCode: detail.subaccountCode,
            debitCreditFlag: detail.debitCreditFlag,
            docReference: res.remarks,
            createdBy: user?.username,
            createdDate: moment(new Date()).format("YYYY-MM-DD"),
          };
          await UserService.postJournalDetails(data);
        })
      );
      customAlert("Journal Saved Successfully", "success");
      fetchJournals(cmpId, currentPage, perPage);
      setNewJournalHeader([]);
      setSelectedDetails([]);
      fetchAllGlTransactionsByCmpId(cmpId);
      setIsOpen(false);
    } catch (error) {
      console.error("Error saving some savings details:", error);
      customAlert("Some member savings failed to save", "error");
      throw error;
    }
  };

  const saveReversal = async (event) => {
    event.preventDefault();
    setLoading(true);
    const approvalConfirmation = await Swal.fire({
      title: "Proceed?",
      text: "Are you sure you want to reverse journal?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#917917",
      confirmButtonText: "Yes, Proceed!",
      cancelButtonText: "No, Cancel",
      reverseButtons: false,
    });

    if (!approvalConfirmation.isConfirmed) {
      setLoading(false);
      return;
    }

    var data1 = {
      cmpId: cmpId,
      tranCode: newJournalHeader.tranCode,
      docDate: moment(newJournalHeader?.trandate).format("DD-MMM-YYYY"),
      accountYear: new Date().getFullYear(),
    };
    UserService.getPaymentDocNumber(data1)
      .then((re) => {
        let msg = re.data;
        if (
          msg === "EXHAUSTED" ||
          msg === "DUPLICATE DATES" ||
          msg === "NO SERIAL"
        ) {
          let err =
            msg === "EXHAUSTED"
              ? "You have exhausted your serial numbers"
              : msg === "DUPLICATE DATES"
              ? "You have more than one date specified for the selected tran code, doc date, and accout year"
              : "No serial number specified for the selected tran code";
          customAlert(err, "error");
          setLoading(false);
          return;
        } else {
          const data = {
            accountYear: newJournalHeader.account_YEAR,
            docNumber: msg,
            docDate: moment().format("YYYY-MM-DDTHH:mm:ss"),
            currencyCode: "KES",
            fcAmount: newJournalHeader.fc_AMOUNT,
            lcAmount: newJournalHeader.lc_AMOUNT,
            debitCreditFlag: "C",
            rjvReasonDesc: newJournalHeader.rjvReasonDesc,
            tranCode: newJournalHeader.tranCode,
            reversalGthId: newJournalHeader.reversalGthId,
            reversalDocNumber: newJournalHeader.doc_NUMBER,
            reversalTranCode: newJournalHeader.tran_CODE,
            createdBy: user?.username,
            createdDate: moment(new Date()).format("YYYY-MM-DD"),
            cmpId: cmpId,
            reversalYn: newJournalHeader.reversalTypeYn,
          };

          UserService.postJournalHeaders(data)
            .then((res) => {
              reverseJournal(res.data);
            })
            .catch((e) => {
              customAlert(e, "error");
              setLoading(false);
            });
        }
      })
      .catch((e) => {
        customAlert(e, "error");
        setLoading(false);
        return;
      });
  };

  const reverseJournal = async (res) => {
    const data = {
      cmpId: res.cmpId,
      gthId: res.reversalGthId,
      jhdId: res.jhdId,
      remarks: res.rjvReasonDesc,
      user: user?.username,
      tranCode: res.tranCode,
      docNumber: res.docNumber,
      docDate: moment(res?.docDate).format("YYYY-MM-DDTHH:mm:ss"),
    };
    UserService.reverseGlTransaction(data)
      .then((res) => {
        setIsOpen(false);
        customAlert("Journal Reversal Successful", "success");
        fetchJournals(cmpId, currentPage, perPage);
        // setNewJournalHeader([]);
        // setSelectedDetails([]);
        fetchAllGlTransactionsByCmpId(cmpId);
        editJournals(data.jhdId);
        setLoading(false);
      })
      .catch((e) => {
        setLoading(false);
      });
  };

  const editJournals = async (jhdId) => {
    try {
      const journalHeaders = await UserService.getJournalHeadersById(jhdId);

      if (journalHeaders && journalHeaders.data) {
        setNewJournalHeader(journalHeaders.data);
      }

      const journaldetails = await UserService.getJournalDetailsByHeaders(
        jhdId
      );

      if (journaldetails && journaldetails.data) {
        const updatedDetails = journaldetails.data.map((item) => ({
          ...item,
        }));

        setSelectedDetails(updatedDetails);
        setIsOpen1(true);
      }
    } catch (error) {
      console.error("Error fetching Journals:", error);

      setNewJournalHeader([]);
      setSelectedDetails([]);
    }
  };

  const handleSaveChanges = async (e) => {
    e.preventDefault();

    if (selectedDetails.some((detail) => !detail.debitCreditFlag)) {
      customAlert(
        "Each edit detail must have a debit or credit value.",
        "warning"
      );
      return;
    }

    const totals = selectedDetails.reduce(
      (totals, detail) => {
        const amount = parseFloat(detail.lcAmount) || 0;

        if (detail.debitCreditFlag?.toUpperCase() === "D") {
          totals.totalDebits += amount;
        } else if (detail.debitCreditFlag?.toUpperCase() === "C") {
          totals.totalCredits += amount;
        }

        return totals;
      },
      { totalDebits: 0, totalCredits: 0 }
    );

    const { totalDebits, totalCredits } = totals;

    if (totalDebits - totalCredits !== 0) {
      customAlert("The sum of debits and credits must be zero.", "warning");
      return;
    }

    const headerAmount = parseFloat(newJournalHeader.lcAmount) || 0;

    if (headerAmount !== totalCredits) {
      customAlert(
        "Total header amount must match the total credits.",
        "warning"
      );
      return;
    }

    setLoading(true);

    const approvalConfirmation = await Swal.fire({
      title: "Proceed?",
      text: "Are you sure you want to Edit Journal?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#917917",
      confirmButtonText: "Yes, Proceed!",
      cancelButtonText: "No, Cancel",
      reverseButtons: false,
    });

    if (!approvalConfirmation.isConfirmed) {
      setLoading(false);
      return;
    }

    newJournalHeader.modifiedBy = user?.username || "SYSTEM";
    newJournalHeader.modifiedDate = moment(new Date()).format("YYYY-MM-DD");

    try {
      const jhdId = newJournalHeader.jhdId;
      if (jhdId) {
        const res = await UserService.putJournalHeaders(
          jhdId,
          newJournalHeader
        );

        await editJournalDetail(selectedDetails, newJournalHeader);
        fetchAllGlTransactionsByCmpId(cmpId);

        setIsOpen1(false);
      } else {
        customAlert("Journal Header ID is undefined or invalid", "error");
      }
    } catch (error) {
      console.error("Error saving Journal header:", error);
    }
  };

  const editJournalDetail = async (details, header) => {
    try {
      await Promise.all(
        details.map(async (detail) => {
          const updatedDetail = {
            ...detail,
            modifiedBy: header.modifiedBy,
            modifiedDate: header.modifiedDate,
          };
          await UserService.putJournalDetails(
            updatedDetail.jdtId,
            updatedDetail
          );
        })
      );
      customAlert("Journal updated successfully!", "success");
      fetchJournals(cmpId, currentPage, perPage);
      setNewJournalHeader([]);
      fetchAllGlTransactionsByCmpId(cmpId);
      setSelectedDetails([]);
    } catch (error) {
      console.error("Error updating journal details:", error);
    }
  };

  const updateApprovalStatus = async (e, jhdId) => {
    e.preventDefault();

    const journalHeaders = await UserService.getJournalHeadersById(jhdId);

    if (journalHeaders && journalHeaders.data) {
      setNewJournalHeader(journalHeaders.data);
    }

    const approvalConfirmation = await Swal.fire({
      title: "Proceed?",
      text: "Are you sure you want to Approve Journal?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#917917",
      confirmButtonText: "Yes, Proceed!",
      cancelButtonText: "No, Cancel",
      reverseButtons: false,
    });

    if (!approvalConfirmation.isConfirmed) {
      setLoading(false);
      return;
    }

    //if (journalHeaders.createdBy === user?.username) {
    if (journalHeaders.createdBy === null) {
      customAlert("You can not Approve the record you created", "warning");
    } else
      try {
        if (jhdId) {
          var data = {
            jhdId: jhdId,
            user: user?.username || "SYSTEM",
          };
          UserService.approveJournalHeader(data)
            .then((res) => {
              customAlert("Journal approved successfully", "success");
              fetchJournals(cmpId, currentPage, perPage);
              setNewJournalHeader([]);
              fetchAllGlTransactionsByCmpId(cmpId);
            })
            .catch((e) => {
              customAlert("Journal not approved", "error");
            });
        } else {
          console.error("Error: Journal ID is undefined or invalid");
        }
      } catch (error) {
        console.error("Error updating journal status:", error);
        customAlert("Error saving journal status", "error");
      }
  };

  const declineJournals = async (jhdId) => {
    setLoading(true);

    const approvalConfirmation = await Swal.fire({
      title: "Proceed?",
      text: "Are you sure you want to decline this journal?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#917917",
      confirmButtonText: "Yes, Proceed!",
      cancelButtonText: "No, Cancel",
      reverseButtons: false,
    });

    if (!approvalConfirmation.isConfirmed) {
      setLoading(false);
      return;
    }
    try {
      const response = await UserService.getJournalHeadersById(jhdId);
      let journalHeaders = response?.data;

      if (Array.isArray(journalHeaders) && journalHeaders.length > 0) {
        journalHeaders = journalHeaders[0];
      }

      if (journalHeaders) {
        setNewJournalHeader(journalHeaders);
      }

      const updatedJournalHeader = { ...journalHeaders };
      updatedJournalHeader.approvedBy = user?.username || "SYSTEM";
      updatedJournalHeader.approvedDate = moment().format("YYYY-MM-DD");
      updatedJournalHeader.approvalStatus = "D";

      await UserService.putJournalHeaders(jhdId, updatedJournalHeader);
      fetchJournals(cmpId, currentPage, perPage);
      customAlert("Journal Declined Successfully", "success");
      setNewJournalHeader({});
      fetchAllGlTransactionsByCmpId(cmpId);
    } catch (error) {
      console.error("Error fetching Journals:", error);
      customAlert("Journal not Declined", "error");
      setNewJournalHeader({});
    }
  };

  const fetchUserByName = (e, row, name) => {
    setLoading(true);
    UService.getUserByName(row.approved_BY)
      .then((response) => {
        setApproverDetails(response.data);
        printJournalVoucher(
          e,
          row,
          name,
          response.data.longName?.split(" ")[
            response.data.longName?.split(" ").length - 1
          ],
          response.data
        );
      })
      .catch((e) => {
        setLoading(false);
        customAlert("user not found", "error");
      });
  };

  const printJournalVoucher = async (e, row, name, newAppr, arr) => {
    // alert(IMGURL + arr.signatureUrl)
    var data = {
      reportFormat: "pdf",
      repName: name,
      cmpId: cmpId,
      jhdId: row.jhd_ID,
      approvedBy: arr.initials + " " + newAppr,
      narration: row.tran_NAME + " : " + row.rjv_REASON_DESC || row.remarks,
      status: row.tran_CODE,
      docDate: row.doc_DATE
        ? moment(row.doc_DATE.toLocaleString() + "").format("YYYY-MM-DD")
        : "",
      createdDate: row.created_DATE
        ? moment(row.created_DATE.toLocaleString() + "").format("YYYY-MM-DD")
        : "",
      approvedDate: row.approved_DATE
        ? moment(row.approved_DATE.toLocaleString() + "").format("YYYY-MM-DD")
        : "",
      description: row.rjv_REASON_DESC || row.remarks,
      totalCredits: row.total_CREDITS,
      totalDebits: row.total_DEBITS,
      createdBy: row.created_BY,
      //signUrl: arr.signatureUrl ? arr.signatureUrl : 'null',
      docNumber: row.doc_NUMBER,
    };
    await UserService.getJournalVoucher(data)
      .then(async (response) => {
        if (response.data) {
          e.preventDefault();
          data.reportFormat === "xlsx"
            ? await axios
                .get(API_URLU + `downloadpdf/${data.repName}.xlsx`, {
                  responseType: "arraybuffer",
                })
                .then((response) => {
                  var blob = new Blob([response.data], {
                    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                  });
                  filesaver.saveAs(blob, `${data.repName}.xlsx`);
                  customAlert(
                    "Your report has been generated successfully",
                    "success"
                  );
                  setLoading(false);
                })
            : window.open(
                API_URLU + `downloadpdf/${data.repName}.pdf`,
                "__blank"
              );
          setLoading(false);
        } else navigate(0);
        // navigate('/app/dashboard/analytics', { replace: true });
      })
      .catch((e) => {
        setLoading(false);
        customAlert("Failed to download the required report", "error");
      });
  };

  const customAlert = (v, w) => {
    Swal.fire({
      text: v,
      icon: w,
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

  async function fetchBranches(id) {
    try {
      const response = await UserService.getBranchesByCmpId(id);
      setBranches(response.data);
    } catch (error) {
      console.error("Error fetching branches:", error);
    }
  }

  const fetchOverPaidHps = async (id, id2) => {
    if (id2.length > 3) {
      setPending(true);
      var data = { cmpId: id, hpNumber: id2 };
      await UserService.getOverPaidHps(data)
        .then((response) => {
          setOverPaidHps(response.data);
          setPending(false);
        })
        .catch((e) => {
          console.log(e);
          setPending(false);
        });
    } else return;
  };

  const setHpDetails = ({ selectedRows }) => {
    setNewJournalHeader((prevState) => ({
      ...prevState,
      hpNumber: selectedRows[0]?.hpnumber,
      lcAmount: selectedRows[0]?.balance,
    }));
    setOpen(false);
  };

  console.log(newJournalHeader);
  console.log(selectedDetails);

  return (
    <>
      <Card className="user-profile user-card mb-2">
        <Card.Body>
          <div className="fieldset-frame-g2">
            <div className="legend text-secondary" style={{ fontSize: "10px" }}>
              JOURNALS
            </div>
            <div>
              <DataTable
                columns={journalHeaders}
                data={journalHeadersData}
                dense
                fixedHeader
                pagination
                agination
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
                paginationRowsPerPageOptions={[5, 10, 15]}
                selectableRows
                selectableRowsSingle
                selectableRowsHighlight
                onSelectedRowsChange={handleSelectedRowsChange}
                selectableRowSelected={defaultSelectedRows}
                selectableRowsComponentProps={{ "aria-label": "Select row" }}
                // selectedRows={selectedRows}
                customStyles={estilos}
                subHeader
                subHeaderComponent={
                  <Row>
                    <Col className="text">
                      <Button
                        className="ins-btn-main-blue-lt"
                        disabled={loading}
                        onClick={() => setIsOpen(true)}
                      >
                        {loading ? "Adding Journal..." : "New Journal"}
                      </Button>
                    </Col>
                    <Col>
                      <input
                        type="text"
                        className={`form-control form-control-sm mx-6`}
                        style={{ height: "5px", width: "100%" }}
                        placeholder="Search..."
                        autoFocus
                        onChange={(e) => fillJournals(e.target.value)}
                      />
                    </Col>
                  </Row>
                }
              ></DataTable>
            </div>
          </div>

          {/* <Row>
            <ul className="nav nav-tabs profile-tabs nav-fill mt-1" id="myTab" role="tablist">
              <li className="nav-item">
                <Link
                  to="#"
                  className={activeProfileTab === 'details' ? profileTabActiveClass : profileTabClass}
                  onClick={() => {
                    setActiveProfileTab('details');
                  }}
                  id="details-tab"
                >
                  <i className="feather icon-archived mr-2 px-2" />
                  Details
                </Link>
              </li>
              <></>
            </ul>
          </Row> */}
        </Card.Body>
      </Card>
      <Row>
        <div className="tab-content">
          <div
            className={
              activeProfileTab === "details"
                ? profilePanActiveClass
                : profilePanClass
            }
            id="details"
          >
            <div className="fieldset">
              <div
                className="legend text-secondary pagelblue"
                style={{ fontSize: "10px" }}
              >
                Journal Details
              </div>

              <DataTable
                columns={journalDetails}
                data={filteredJournalDetailsData}
                dense
                fixedHeader
                pagination
                striped
                bordered
                highlightOnHover
                size="sm"
                paginationPerPage={5}
                paginationRowsPerPageOptions={[5, 10, 15]}
                //selectableRows
                //selectableRowsSingle
                //selectableRowsHighlight
                //onSelectedRowsChange={handleSelectedRowsChange}
                //selectableRowsComponentProps={{ 'aria-label': 'Select row' }}
                // selectedRows={selectedRows}
                subHeader
                subHeaderComponent={
                  <Row>
                    <Col>
                      <input
                        type="text"
                        className="form-control form-control-sm mt-1"
                        placeholder="Search..."
                        autoFocus
                        value={searchJournalDetailsData}
                        onChange={handleChange1}
                      />
                    </Col>
                  </Row>
                }
                customStyles={estilos}
              ></DataTable>
            </div>
          </div>
        </div>
      </Row>
      {/* --------------New Journal modal------------------- */}
      <Modal
        size="xl"
        show={isOpen}
        onHide={() => {
          setIsOpen(false);
          setNewJournalHeader([]);
          setSelectedDetails([]);
          setOverPaidHps([]);
          setSearchParam("");
        }}
        backdrop="static"
      >
        <Modal.Header closeButton>New Journal</Modal.Header>
        <Modal.Body className="pagelblue">
          <Row>
            <Col sm={3}>
              <div className="form-group fill pb-2">
                <label className="lb-md-blue">
                  <small className="text-danger">* </small>Date
                </label>
                <input
                  type="date"
                  className="form-control form-ins-input-s"
                  id="docDate"
                  name="docDate"
                  placeholder="Date"
                  max={moment(new Date()).format("YYYY-MM-DD")}
                  onChange={handleInputChange1}
                />
              </div>
            </Col>
            <Col sm={3}>
              <div className="form-group fill pb-2">
                <label className="lb-md-blue">
                  <small className="text-danger">* </small>Tran Code
                </label>
                <Select
                  styles={styles}
                  className="react-select-container form-ins-input-s2 headerwrap"
                  classNamePrefix="react-select"
                  name="tranCode"
                  id="tranCode"
                  options={[
                    { value: "", label: "Type to Search" },
                    ...journalTranCodes.map((option) => ({
                      value: option.tranCode,
                      label: `${option.tranCode} - ${option.tranName}`,
                    })),
                  ]}
                  onChange={(selectedOption) => {
                    const selectedTran = selectedOption
                      ? journalTranCodes.find(
                          (tran) => tran.tranCode === selectedOption.value
                        )
                      : null;

                    if (selectedTran) {
                      setNewJournalHeader((prevState) => ({
                        ...prevState,
                        tranCode: selectedTran.tranCode,
                        tranName: selectedTran.tranName,
                        reversalTypeYn: selectedTran.reversalTypeYn,
                        hpNumber: "",
                        lcAmount: "",
                      }));
                    }
                    setOverPaidHps([]);
                    setSearchParam("");
                  }}
                  disabled={newJournalHeader.approvalStatus !== null}
                  placeholder="Select Tran Type"
                />
              </div>
            </Col>
            <Col sm={3}>
              <div className="form-group fill pb-2">
                <label className="lb-md-blue">Select Branch</label>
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
                      setNewJournalHeader((prevState) => ({
                        ...prevState,
                        branchCode: e.value.branchCode,
                      }));
                    } catch (error) {
                      console.error("Error parsing selected option:", error);
                    }
                  }}
                  placeholder="Select a branch"
                  value={
                    newJournalHeader.branchCode
                      ? {
                          value: newJournalHeader.branchCode,
                          label: `${newJournalHeader.branchCode} - ${
                            branches.find(
                              (type) =>
                                type.branchCode === newJournalHeader.branchCode
                            )?.branchName || ""
                          }`,
                        }
                      : null
                  }
                />
              </div>
            </Col>
            {newJournalHeader && newJournalHeader.reversalTypeYn === "Y" && (
              <>
                <Col sm={3}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md-blue">
                      <small className="text-danger">* </small>Select
                      Transaction to reverse
                    </label>
                    <Select
                      styles={styles}
                      className="react-select-container form-ins-input-s2 headerwrap"
                      classNamePrefix="react-select"
                      name="gth_ID"
                      id="gth_ID"
                      options={[
                        { value: "", label: "Type to Search" },
                        ...allGlTransactions.map((option) => ({
                          value: option.trancode,
                          label: `${option.tran_CODE} - ${option.doc_NUMBER} - ${option.tran_DATE} - ${option.lc_AMOUNT} - ${option.id}`,
                        })),
                      ]}
                      onChange={(selectedOption) => {
                        const selectedTran = selectedOption
                          ? allGlTransactions.find(
                              (tran) => tran.trancode === selectedOption.value
                            )
                          : null;

                        if (selectedTran) {
                          setNewJournalHeader((prevState) => ({
                            ...prevState,
                            doc_NUMBER: selectedTran.doc_NUMBER,
                            trandate: selectedTran.trandate,
                            lc_AMOUNT: selectedTran.lc_AMOUNT,
                            fc_AMOUNT: selectedTran.fc_AMOUNT,
                            approval_STATUS: selectedTran.approval_STATUS,
                            reversalGthId: selectedTran.id,
                            account_YEAR: selectedTran.account_YEAR,
                            approved_BY: selectedTran.approved_BY,
                            approved_DATE: selectedTran.approved_DATE,
                            tran_CODE: selectedTran.tran_CODE,
                          }));
                        }
                      }}
                      placeholder="Select a GL Transaction"
                    />
                  </div>
                </Col>
                <Col sm={3}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md-blue">
                      <small className="text-danger">* </small>Reversal Reason
                    </label>
                    <textarea
                      type="text"
                      className="form-control form-ins-input-s"
                      id="rjvReasonDesc"
                      name="rjvReasonDesc"
                      placeholder="Reversal Reason"
                      onChange={handleInputChange1}
                    />
                  </div>
                </Col>
              </>
            )}
            {newJournalHeader && newJournalHeader.reversalTypeYn !== "Y" && (
              <>
                <Col sm={3}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md-blue">Select Over Paid HP</label>
                    <input
                      type="text"
                      className="form-control form-ins-input-s"
                      id="hpNumber"
                      name="hpNumber"
                      value={newJournalHeader.hpNumber}
                      placeholder="Select hp"
                      onClick={(e) => setOpen(true)}
                    />
                  </div>
                </Col>
                <Col sm={3}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md-blue">
                      <small className="text-danger">* </small>Amount
                    </label>
                    <input
                      type="text"
                      className="form-control form-ins-input-s"
                      id="lcAmount"
                      name="lcAmount"
                      placeholder="Amount"
                      value={newJournalHeader.lcAmount}
                      onChange={handleInputChange1}
                    />
                  </div>
                </Col>
                <Col sm={3}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md-blue">
                      <small className="text-danger">* </small>Narration
                    </label>
                    <textarea
                      type="text"
                      className="form-control form-ins-input-s"
                      id="remarks"
                      name="remarks"
                      placeholder="remarks"
                      onChange={handleInputChange1}
                    />
                  </div>
                </Col>
              </>
            )}
          </Row>
          {newJournalHeader && newJournalHeader.reversalTypeYn !== "Y" && (
            <>
              <hr className="my-2" />
              <Row>
                <Col>
                  <div className="fieldset">
                    <div
                      className="legend text-secondary"
                      style={{ fontSize: "10px" }}
                    >
                      TRANSACTIONS
                    </div>
                    <DataTable
                      columns={newJournalDetails}
                      data={selectedDetails}
                      dense
                      fixedHeader
                      pagination
                      striped
                      bordered
                      //   selectableRows
                      //   selectableRowsSingle
                      //   selectableRowsHighlight
                      // selectableRowSelected={defaultSelectedRows}
                      // onSelectedRowsChange={(row) => setCurr(row)}
                      // onRowClicked={(row) => {setCurrId(row.hdeskId); setCurrPending(row)}}
                      highlightOnHover
                      size="sm"
                      paginationPerPage={5}
                      paginationRowsPerPageOptions={[5, 10, 15]}
                      customStyles={estilos}
                    ></DataTable>
                    <div className="sticky-top py-md-2 pt-xl-4 text-primary">
                      <i
                        className="feather icon-plus"
                        style={{ cursor: "pointer" }}
                        onClick={addTransactionDetail}
                      >
                        {" "}
                        <span className="txt">Add Transaction Details</span>
                      </i>
                    </div>
                  </div>
                </Col>
              </Row>
            </>
          )}
          <Col className="positionButtonEnd">
            {newJournalHeader && newJournalHeader.reversalTypeYn === "Y" ? (
              <Button
                type="submit"
                className="ins-btn-main-blue-lt mt-1"
                disabled={
                  loading ||
                  !newJournalHeader.lc_AMOUNT ||
                  !newJournalHeader.tran_CODE
                }
                onClick={(event) => {
                  if (newJournalHeader.tran_CODE?.trim()) {
                    saveReversal(event);
                  } else {
                    return;
                  }
                }}
              >
                {loading ? "Reversing..." : "Reverse"}
              </Button>
            ) : (
              <Button
                type="submit"
                className="ins-btn-main-blue-lt mt-1"
                disabled={
                  !newJournalHeader.lcAmount ||
                  !newJournalHeader.lcAmount.toString().trim() ||
                  !newJournalHeader.tranCode?.trim() ||
                  !newJournalHeader.docDate?.trim() ||
                  loading ||
                  !selectedDetails ||
                  selectedDetails.length === 0 ||
                  selectedDetails.some(
                    (detail) =>
                      !detail ||
                      !detail.lcAmount ||
                      !detail.lcAmount.toString().trim()
                  ) ||
                  selectedDetails.some(
                    (detail) =>
                      !detail || !detail.accountCode?.toString().trim()
                  ) ||
                  selectedDetails.some(
                    (detail) =>
                      !detail || !detail.debitCreditFlag?.toString().trim()
                  )
                }
                onClick={(event) => {
                  if (newJournalHeader.lcAmount) {
                    saveJournals(event);
                  } else {
                    return;
                  }
                }}
              >
                {loading ? "Submitting..." : "Submit"}
              </Button>
            )}
          </Col>
        </Modal.Body>
      </Modal>

      {/* --------------Edit Journal modal------------------- */}
      <Modal
        size="xl"
        show={isOpen1}
        onHide={() => {
          setIsOpen1(false);
          setNewJournalHeader([]);
          setSelectedDetails([]);
        }}
        backdrop="static"
      >
        <Modal.Header closeButton>
          {newJournalHeader.reversalYn === "Y"
            ? "Reversed Journal"
            : "View / Edit Journal"}
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <Row>
            <Col sm={3}>
              <div className="form-group fill pb-2">
                <label className="lb-md-blue">
                  <small className="text-danger">* </small>Date
                </label>
                <input
                  type="date"
                  className="form-control form-ins-input-s"
                  id="docDate"
                  name="docDate"
                  placeholder="Date"
                  max={moment(new Date()).format("YYYY-MM-DD")}
                  onChange={handleInputChange1}
                  value={
                    newJournalHeader.docDate
                      ? newJournalHeader.docDate.split("T")[0]
                      : ""
                  }
                  disabled={newJournalHeader.approvalStatus !== null}
                />
              </div>
            </Col>
            <Col sm={3}>
              <div className="form-group fill pb-2">
                <label className="lb-md-blue">
                  <small className="text-danger">* </small>Tran Code
                </label>
                <Select
                  styles={styles}
                  className="react-select-container form-ins-input-s2 headerwrap"
                  classNamePrefix="react-select"
                  name="tranCode"
                  id="tranCode"
                  options={[
                    { value: "", label: "Type to Search" },
                    ...journalTranCodes.map((option) => ({
                      value: option.tranCode,
                      label: `${option.tranCode} - ${option.tranName}`,
                    })),
                  ]}
                  onChange={(selectedOption) => {
                    const selectedTran = selectedOption
                      ? journalTranCodes.find(
                          (tran) => tran.tranCode === selectedOption.value
                        )
                      : null;

                    if (selectedTran) {
                      const isEditing =
                        newJournalHeader.tranCode !== null &&
                        newJournalHeader.tranCode !== "";

                      if (isEditing) {
                        const currentIsReversal =
                          newJournalHeader.reversalTypeYn === "Y";
                        const newIsReversal =
                          selectedTran.reversalTypeYn === "Y";

                        // Prevent switching from reversal to non-reversal
                        if (currentIsReversal && !newIsReversal) {
                          Swal.fire({
                            title: "Invalid Selection",
                            text: "You cannot change from a reversal transaction to a non-reversal transaction.",
                            icon: "error",
                            confirmButtonColor: "#917917",
                          });
                          return;
                        }

                        // Prevent switching from non-reversal to reversal
                        if (!currentIsReversal && newIsReversal) {
                          Swal.fire({
                            title: "Invalid Selection",
                            text: "You cannot select a reversal transaction when editing. Please create a new reversal journal.",
                            icon: "error",
                            confirmButtonColor: "#917917",
                          });
                          return;
                        }
                      }

                      setNewJournalHeader((prevState) => ({
                        ...prevState,
                        tranCode: selectedTran.tranCode,
                        tranName: selectedTran.tranName,
                        reversalTypeYn: selectedTran.reversalTypeYn,
                      }));
                    }
                  }}
                  value={
                    newJournalHeader.tranCode
                      ? {
                          value: newJournalHeader.tranCode,
                          label: `${newJournalHeader.tranCode} - ${
                            journalTranCodes.find(
                              (tran) =>
                                tran.tranCode === newJournalHeader.tranCode
                            )?.tranName || ""
                          }`,
                        }
                      : null
                  }
                  isDisabled={
                    newJournalHeader.reversalTypeYn === "Y" ||
                    newJournalHeader.approvalStatus !== null ||
                    newJournalHeader.reversalYn === "Y"
                  }
                  placeholder="Select Tran Type"
                />
              </div>
            </Col>
            <Col sm={3}>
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
                      setNewJournalHeader((prevState) => ({
                        ...prevState,
                        branchCode: e.value.branchCode,
                      }));
                    } catch (error) {
                      console.error("Error parsing selected option:", error);
                    }
                  }}
                  placeholder="Select a branch"
                  value={
                    newJournalHeader.branchCode
                      ? {
                          value: newJournalHeader.branchCode,
                          label: `${newJournalHeader.branchCode} - ${
                            branches.find(
                              (type) =>
                                type.branchCode === newJournalHeader.branchCode
                            )?.branchName || ""
                          }`,
                        }
                      : null
                  }
                />
              </div>
            </Col>
            <Col sm={3}>
              <div className="form-group fill pb-2">
                <label className="lb-md-blue">
                  <small className="text-danger">* </small>Amount
                </label>
                <input
                  type="text"
                  className="form-control form-ins-input-s"
                  id="lcAmount"
                  name="lcAmount"
                  placeholder="Amount"
                  onChange={handleInputChange1}
                  value={newJournalHeader.lcAmount}
                  disabled={
                    newJournalHeader.approvalStatus !== null ||
                    newJournalHeader.reversalYn === "Y"
                  }
                />
              </div>
            </Col>
            <Col sm={3}>
              <div className="form-group fill pb-2">
                <label className="lb-md-blue">
                  <small className="text-danger">* </small>Narration
                </label>
                <textarea
                  type="text"
                  className="form-control form-ins-input-s"
                  id="remarks"
                  name="remarks"
                  placeholder="remarks"
                  onChange={handleInputChange1}
                  value={newJournalHeader.remarks}
                  disabled={newJournalHeader.approvalStatus !== null}
                />
              </div>
            </Col>
            <hr className="my-2" />
            <Row className="mb-2">
              <Col>
                <div className="fieldset">
                  <div
                    className="legend text-secondary"
                    style={{ fontSize: "10px" }}
                  >
                    TRANSACTIONS
                  </div>
                  <DataTable
                    columns={colEditJournalDetail}
                    data={selectedDetails}
                    dense
                    fixedHeader
                    pagination
                    striped
                    bordered
                    selectableRows
                    selectableRowsSingle
                    selectableRowsHighlight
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
          </Row>
        </Modal.Body>
        <Modal.Footer>
          {newJournalHeader.approvalStatus === null &&
          newJournalHeader.revrsedYn !== "Y" ? (
            <Button
              type="submit"
              className="ins-btn-main-blue-lt mt-1"
              disabled={
                loading ||
                !newJournalHeader.lcAmount.toString().trim() ||
                !newJournalHeader.tranCode?.trim() ||
                !newJournalHeader.docDate?.trim() ||
                selectedDetails.length === 0 ||
                selectedDetails.some(
                  (detail) => !detail || !detail.lcAmount.toString().trim()
                ) ||
                selectedDetails.some(
                  (detail) => !detail || !detail.accountCode?.toString().trim()
                ) ||
                selectedDetails.some(
                  (detail) =>
                    !detail || !detail.debitCreditFlag?.toString().trim()
                )
              }
              onClick={(event) => {
                handleSaveChanges(event);
              }}
            >
              {loading ? "Submitting..." : "Submit"}
            </Button>
          ) : (
            <span
              style={{
                color:
                  newJournalHeader.revrsedYn === "Y"
                    ? "blue"
                    : newJournalHeader.approvalStatus === "A"
                    ? "green"
                    : "red",
                fontWeight: "bold",
              }}
            >
              {newJournalHeader.revrsedYn === "Y"
                ? "Reversed"
                : newJournalHeader.approvalStatus === "A"
                ? "Approved"
                : "Declined"}
            </span>
          )}
        </Modal.Footer>
      </Modal>

      <Modal
        size="lg"
        show={open}
        onHide={() => {
          setOpen(false);
        }}
        backdrop="static"
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Over Paid HPs</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row className="p-0">
            <Col className="p-0">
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
                    data={overpaidHps}
                    progressPending={pending}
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
                    onSelectedRowsChange={setHpDetails}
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
                          fetchOverPaidHps(cmpId, e.target.value);
                        }}
                      />
                    }
                    customStyles={estilos}
                  ></DataTable>
                </Col>
              </div>
            </Col>
          </Row>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default ViewJournals;
