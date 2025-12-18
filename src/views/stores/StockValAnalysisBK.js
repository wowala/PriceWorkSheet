/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from "react";
import axios from "axios";
import { Row, Col, Button, Modal, Form } from "react-bootstrap";
import DataTable from "react-data-table-component";
import moment from "moment";
import Swal from "sweetalert2";
import UserService from "../../services/user-service";
import ShopService from "../../services/shop-service";
import useAuth from "../../hooks/useAuth";
import "../../../src/views/stores/custom.scss";
import { estilos } from "../../components/Widgets/estilos";
import { API_URLU } from "../../config/constant";
import filesaver from "file-saver";
import { Hourglass } from "react-loader-spinner";
import Select from "react-select";
import DatePicker from "react-datepicker";

const StockValAnalysis = () => {
  const { user } = useAuth();
  const cmpId = JSON.parse(localStorage.getItem("cmpId"));

  const [rpt, setCurrRpt] = useState([]);
  const [hpStartDate, setHpStartDate] = useState(
    new Date(new Date().setMonth(new Date().getMonth() - 1))
  );
  const [hpEndDate, setHpEndDate] = useState(new Date());
  const [reportFormart, setReportFormart] = useState("");
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [branches, setBranchInfo] = useState([]);
  const [branchCode, setBranchCode] = useState("");

  const empColumns = [
    {
      name: "Report Id",
      selector: (row) => row.rep_ID,
      sortable: true,
      width: "5rem",
    },
    {
      name: "Report Name",
      selector: (row) => <div>{row.repname}</div>,
      sortable: true,
      width: "10rem",
    },
    {
      name: "Report Description",
      selector: (row) => <div>{row.rep_DESCRIPTION}</div>,
      sortable: true,
      width: "10rem",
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
              backgroundColor: "green",
              color: "white",
            }}
            onClick={() => {
              setCurrRpt(row);
              setIsOpen(true);
            }}
          >
            view report
          </Button>
        </div>
      ),
    },
  ];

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

  useEffect(() => {
    reportlist();
    getUserShops(user?.id, cmpId);
  }, []);

  const reportlist = async () => {
    setLoading(true);
    await UserService.getStockReports()
      .then((response) => {
        console.log(response.data);
        setList(response.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const printReport = async (e) => {
    setLoading(true);
    e.preventDefault();
    const dts = {
      branchCode: branchCode,
      startDate: hpStartDate,
      transDate: hpEndDate,
      cmpId: cmpId,
      reportFormat: reportFormart,
      repName: rpt.repname,
    };
    await UserService.runStocksReport(dts)
      .then(async (response) => {
        if (response.data) {
          if (dts.reportFormat === "xlsx") {
            await axios
              .get(`${API_URLU}downloadpdf/${rpt.repname}.xlsx`, {
                responseType: "arraybuffer",
              })
              .then((response) => {
                var blob = new Blob([response.data], {
                  type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                });
                filesaver.saveAs(blob, `${rpt.repname}.xlsx`);
                setLoading(false);
                setIsOpen(false);
              });
          } else {
            window.open(`${API_URLU}downloadpdf/${rpt.repname}.pdf`);
            setLoading(false);
            setIsOpen(false);
          }
        } else alert("The report was not generated");
        setLoading(false);
        setIsOpen(false);
      })
      .catch((e) => {
        console.log(e);
        alert("The report was not generated");
        setLoading(false);
        setIsOpen(false);
      });
  };

  const getUserShops = (id, id2) => {
    ShopService.getReqShops(id, id2)
      .then((response) => {
        setBranchInfo(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const rectifyHpDate = (date) => {
    if (date > hpEndDate) {
      setHpEndDate(date);
    }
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

  const rowStyle = [
    {
      when: (row) =>
        rpt.rep_ID ? row.rep_ID === rpt.rep_ID : row.rep_ID === 0,
      style: (row) => ({
        backgroundColor: row.isSpecial ? "pink" : "#ccf5ff",
        // color: 'white',
        "&:hover": {
          cursor: "pointer",
          backgroundColor: "#ccf5ff",
        },
      }),
    },
  ];

  console.log(rpt);

  return (
    <React.Fragment>
      <Row>
        <Col md={12}>
          <div className="fieldset">
            <div className="legend text-secondary" style={{ fontSize: "10px" }}>
              REPORTS
            </div>
            <DataTable
              columns={empColumns}
              data={list}
              dense
              fixedHeader
              pagination
              striped
              highlightOnHover
              size="sm"
              paginationPerPage={5}
              paginationRowsPerPageOptions={[5, 10, 15]}
              customStyles={estilos}
              conditionalRowStyles={rowStyle}
            ></DataTable>
          </div>
        </Col>
      </Row>

      {/* --------------new modal------------------- */}
      <Modal
        size="lg"
        show={isOpen}
        onHide={() => {
          setIsOpen(false);
        }}
        backdrop="static"
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Fill Parameters required</Modal.Title>
        </Modal.Header>
        <Form onSubmit={(e) => printReport(e)}>
          <Modal.Body>
            <Row>
              <Col>
                <div className="form-group fill pb-2">
                  <label className="floating-label" htmlFor="format">
                    <small className="text-danger">* </small>Shops
                  </label>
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
                        label: `${option.branch_CODE} - ${option.branch_NAME}`,
                      })),
                    ]}
                    onChange={(e) => {
                      try {
                        setBranchCode(e.value.branch_CODE);
                      } catch (error) {
                        console.error("Error parsing selected option:", error);
                      }
                    }}
                    placeholder="Select a branch"
                    required
                  />
                </div>
              </Col>

              <Col>
                <div className="form-group fill pb-2">
                  <label className="floating-label">Start Date</label>
                  <DatePicker
                    type="text"
                    className="form-control form-control-sm"
                    name="startDate"
                    id="startDate"
                    showIcon
                    dateFormat="dd/MM/yyyy"
                    maxDate={new Date()}
                    selected={hpStartDate}
                    onChange={(date) => {
                      setHpStartDate(date);
                      rectifyHpDate(date);
                    }}
                  />
                </div>
              </Col>
              <Col>
                <div className="form-group fill pb-2">
                  <label className="floating-label">End Date</label>
                  <DatePicker
                    type="text"
                    className="form-control form-control-sm"
                    name="endDate"
                    id="endDate"
                    showIcon
                    dateFormat="dd/MM/yyyy"
                    maxDate={new Date()}
                    minDate={hpStartDate}
                    selected={hpStartDate > hpEndDate ? hpStartDate : hpEndDate}
                    onChange={(date) => {
                      setHpEndDate(date);
                    }}
                  />
                </div>
              </Col>
              <Row>
                <Col>
                  <div className="form-group fill pb-2">
                    <label className="floating-label">
                      <small className="text-danger">* </small>Report Format
                    </label>
                    <select
                      className="form-control form-control-sm"
                      id="format"
                      name="format"
                      required
                      onChange={(e) => {
                        setReportFormart(e.target.value);
                      }}
                    >
                      <option value="">Select</option>
                      <option value="pdf">PDF</option>
                      <option value="xlsx">XLSX</option>
                    </select>
                  </div>
                </Col>
                <Col>
                  <div className="form-group fill pb-2">
                    <label className="floating-label">
                      Report
                    </label>
                    <input
                      disabled="true"
                      type="text"
                      className="form-control form-control-sm"
                      id="repname"
                      name="repname"
                      placeholder="Customer Code"
                      value={rpt.repname}
                      readOnly
                    />
                  </div>
                </Col>
                <Col>
                  <div className="form-group fill pb-2">
                    <label className="floating-label">
                      Name
                    </label>
                    <input
                      disabled="true"
                      type="text"
                      className="form-control form-control-sm"
                      id="repname"
                      name="repname"
                      placeholder="Customer Code"
                      value={rpt.rep_DESCRIPTION}
                      readOnly
                    />
                  </div>
                </Col>
              </Row>
              {loading && isOpen && (
                <Col className="my-4">
                  <Hourglass
                    visible={true}
                    height="30"
                    width="80"
                    ariaLabel="hourglass-loading"
                    wrapperStyle={{}}
                    wrapperClass=""
                    colors={["#306cce", "#72a1ed"]}
                  />
                </Col>
              )}
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="primary"
              type="submit"
              disabled={loading}
              // onClick={() => {
              //   printReport();
              // }}
            >
              Run Report
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </React.Fragment>
  );
};

export default StockValAnalysis;
