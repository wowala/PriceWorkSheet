import React, { useState, useEffect } from "react";
import UserStates from "./UserStates";
import cmastService from "../../services/cmast-service";
import userService from "../../services/user-service";
import { Row, Card, Col, Button, Modal } from "react-bootstrap";
import DataTable from "react-data-table-component";
import useAuth from "../../hooks/useAuth";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const UserSystems = (props) => {
  const [assignedSystems, setAssignedSystems] = useState([]);
  const [selectedSystem, setSelectedSystem] = useState(
    UserStates.userSystemsInitialState
  );
  const [selectedUserRights, setSelectedUserRights] = useState(
    UserStates.UserRightsInitialState
  );
  const [allSystems, setAllSystems] = useState([]);
  const [assignedRights, setAssignedRights] = useState([]);
  const [rightsModal, setRightsModal] = useState(false);
  const [unAssignedSystems, setUnAssignedSystems] = useState([]);
  const [generalCodes, setGeneralCodes] = useState([]);
  const [isNew, setIsNew] = useState(false);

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

  const getUserAssignedSystem = () => {
    cmastService
      .getUserAssignedSystems(
        props.data.selectedComp,
        props.data.selectedUserId
      )
      .then((re) => {
        setAssignedSystems(re.data);
      })
      .catch((e) => {});
  };

  const getAllSystems = () => {
    userService
      .getCompSystems(props.data.selectedComp)
      .then((re) => {
        setAllSystems(re.data);
      })
      .catch((e) => {});
  };

  const getUserSystemAssignedRights = () => {
    cmastService
      .getAssignedRights(props.data.selectedComp, props.data.selectedUsername)
      .then((re) => {
        setAssignedRights(re.data);
      })
      .catch((e) => {});
  };

  const getGeneralCodes = () => {
    userService
      .getGeneralCodes(props.data.selectedComp, "ACCESS_LEVELS")
      .then((re) => {
        setGeneralCodes(re.data);
      })
      .catch((e) => {});
  };
  useEffect(() => {
    getUserAssignedSystem();
    getAllSystems();
    getUserSystemAssignedRights();
    getGeneralCodes();
  }, []);

  const getSystemName = (sstId) => {
    let arr = allSystems.filter((item) => item.sst_ID === sstId);
    return arr[0]?.system_NAME;
  };

  const getRights = (row, action) => {
    let arr = assignedRights.filter(
      (item) =>
        item.sstId === row.sstId &&
        item.username === props.data.selectedUsername &&
        item.cmpId === row.cmpId
    );
    if (arr.length === 0) {
      return "Unassigned";
    } else {
      if (action === "INITIATE") {
        let initiate = arr[0]?.initiateParamChangeYN;
        if (initiate === "Y") {
          return "Yes";
        } else {
          return "No";
        }
      }

      if (action === "APPROVE") {
        let approve = arr[0]?.approveParamChangeYN;
        if (approve === "Y") {
          return "Yes";
        } else {
          return "No";
        }
      }

      if (action === "VERIFY") {
        let verify = arr[0]?.verifyParamChangeYN;
        if (verify === "Y") {
          return "Yes";
        } else {
          return "No";
        }
      }

      if (action === "DISCOUNT") {
        let verify = arr[0]?.approveDiscountYn;
        if (verify === "Y") {
          return "Yes";
        } else {
          return "No";
        }
      }
    }
  };

  const showRightsModal = (row) => {
    setSelectedSystem(row);
    let arr1 = allSystems.filter(
      (item1) =>
        !assignedSystems.some(
          (item2) =>
            item1.sst_ID === item2.sstId && item1.cmp_ID === item2.cmpId
        )
    );
    setUnAssignedSystems(arr1);
    let arr = assignedRights.filter(
      (item) =>
        item.sstId === row.sstId &&
        item.username === props.data.selectedUsername &&
        item.cmpId === row.cmpId
    );
    let initiateParamChangeYN = "";
    let approveParamChangeYN = "";
    let verifyParamChangeYN = "";
    let id = "";

    if (arr.length > 0) {
      initiateParamChangeYN = arr[0]?.initiateParamChangeYN;
      approveParamChangeYN = arr[0]?.approveParamChangeYN;
      verifyParamChangeYN = arr[0]?.verifyParamChangeYN;
      id = arr[0]?.id;
    }

    setSelectedUserRights({
      ...selectedUserRights,
      id: id,
      sstId: row.sstId,
      username: props.data.selectedUsername,
      viewOnlyYN: "",
      initiateParamChangeYN: initiateParamChangeYN,
      approveParamChangeYN: approveParamChangeYN,
      verifyParamChangeYN: verifyParamChangeYN,
      cmpId: props.data.selectedComp,
    });

    setRightsModal(true);
    setIsNew(false);
  };

  const handleSelectSystemChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setSelectedSystem({ ...selectedSystem, [name]: value });
  };

  const addNewSystemModal = () => {
    let arr1 = allSystems.filter(
      (item1) =>
        !assignedSystems.some(
          (item2) =>
            item1.sst_ID === item2.sstId && item1.cmp_ID === item2.cmpId
        )
    );
    setUnAssignedSystems(arr1);
    var data = {
      sstId: "",
      usrId: props.data.selectedUserId,
      effectiveFrom: new Date(),
      effectiveTo: new Date(Date.parse("31 Dec 2099")),
      createdBy: props.data.selectedUsername,
      creationDate: new Date(),
      updateBy: props.data.selectedUsername,
      updateDate: new Date(),
      accessCodeId: "",
      cmpId: props.data.selectedComp,
    };
    setSelectedSystem(data);

    var data2 = {
      sstId: "",
      username: props.data.selectedUsername,
      viewOnlyYN: "",
      initiateParamChangeYN: "",
      approveParamChangeYN: "",
      verifyParamChangeYN: "",
      cmpId: props.data.selectedComp,
    };

    setSelectedUserRights(data2);
    setRightsModal(true);
    setIsNew(true);
  };

  const handleUserRightsChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setSelectedUserRights({ ...selectedUserRights, [name]: value });
  };

  const addNewSystem = () => {
    addUserSystems();
    addUserRights();

    successHandler({
      title: "Added",
      type: "success",
      text: "User System successfully attached and rights assigned",
    });
    setRightsModal(false);
    getUserAssignedSystem();
    getUserSystemAssignedRights();
  };

  const addUserSystems = () => {
    cmastService
      .postUserSystems(selectedSystem)
      .then((re) => {})
      .catch((e) => {
        console.log(e);
      });
  };

  const addUserRights = () => {
    cmastService
      .postUserRights(selectedUserRights)
      .then((re) => {})
      .catch((e) => {
        console.log(e);
      });
  };

  const updateUserSystems = () => {
    let arr = assignedRights.filter(
      (item) => item.sstId === selectedUserRights?.sstId
    );

    if (arr.length > 0) {
      cmastService
        .putUserRights(selectedUserRights.id, selectedUserRights)
        .then((re) => {})
        .catch((e) => {
          console.log(e);
        });
    } else {
      cmastService
        .postUserRights(selectedUserRights)
        .then((re) => {})
        .catch((e) => {
          console.log(e);
        });
    }
    cmastService
      .putUserSystems(selectedSystem.ussId, selectedSystem)
      .then((re) => {})
      .catch((e) => {
        console.log(e);
      });

    successHandler({
      title: "Updated",
      type: "success",
      text: "User System updated attached and rights assigned",
    });
    setRightsModal(false);
    getUserSystemAssignedRights();
    getUserAssignedSystem();
  };

  const removeAccess = (row) => {
    Swal.fire({
      title: "Revoke Accesss",
      text: "Are you sure you wat to delete this access right from the user",
      type: "warning",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#917917",
      confirmButtonText: "Yes, Proceed!",
      cancelButtonText: "No, Stop!",
      closeOnConfirm: false,
      closeOnCancel: false,
    }).then((result) => {
      if (result.isConfirmed) {
        let arr = assignedRights.filter((item) => item.sstId === row.sstId);
        cmastService
          .deleteUserRights(arr[0]?.id)
          .then((re) => {})
          .catch((e) => {
            // failureHandler({title:'Error', type:'danger', text:e});
          });

        cmastService
          .deleteUserSystems(row.ussId)
          .then((re) => {})
          .catch((e) => {
            // failureHandler({title:'Error', type:'danger', text:e});
          });
        successHandler({
          title: "Removed",
          type: "success",
          text: "User System access rights revoked",
        });
        getUserSystemAssignedRights();
        getUserAssignedSystem();
      }
    });
  };

  const estilos = {
    headCells: {
      style: {
        paddingLeft: "5px",
        paddingRight: "0px",
        fontWeight: "bold",
        justifyContent: "left",
        fontSize: "22",
      },
      draggingStyle: {
        cursor: "move",
      },
    },
    cells: {
      style: {
        fontSize: "10px",
        paddingLeft: "5px",
        paddingRight: "0px",
        wordBreak: "break-word",
      },
      draggingStyle: {},
    },
    rows: {
      style: {
        fontFamily: "arial",
        fontSize: "14px",
        fontWeight: 0,
        minHeight: "35px",
        "&:not(:last-of-type)": {
          borderBottomStyle: "solid",
          borderBottomWidth: "1px",
        },
      },
      denseStyle: {
        minHeight: "32px",
      },
      selectedHighlightStyle: {
        // use nth-of-type(n) to override other nth selectors
        "&:nth-of-type(n)": {},
      },
      highlightOnHoverStyle: {
        transitionDuration: "0.15s",
        transitionProperty: "background-color",
        outlineStyle: "solid",
        outlineWidth: "1px",
      },
      stripedStyle: {},
    },
  };

  const assignedRightsColumns = [
    {
      name: "System Id",
      selector: (row) => row.sstId,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },
    {
      name: "System Name",
      selector: (row) => getSystemName(row.sstId),
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },

    {
      name: "Access Id",
      selector: (row) => row.accessCodeId,
      sortable: true,
      width: "8rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Initiate Param Change",
      selector: (row) => getRights(row, "INITIATE"),
      sortable: true,
      width: "12rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Approve Param Change",
      selector: (row) => getRights(row, "APPROVE"),
      sortable: true,
      width: "12rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Verify Param Change",
      selector: (row) => getRights(row, "VERIFY"),
      sortable: true,
      width: "12rem",
      style: { justifyContent: "left" },
    },
    {
      name: "Approve Discount",
      selector: (row) => getRights(row, "DISCOUNT"),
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
            onClick={() => showRightsModal(row)}
          >
            View/Edit
          </Button>
          <Button
            variant={"outline-danger"}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: "10px" }}
            onClick={() => removeAccess(row)}
          >
            Remove Access
          </Button>
        </div>
      ),
    },
  ];

  return (
    <React.Fragment>
      <Row>
        <Col md={12} className="mt-md-4">
          <DataTable
            columns={assignedRightsColumns}
            data={assignedSystems}
            dense
            fixedHeader
            pagination
            striped
            highlightOnHover
            bordered
            size="sm"
            paginationPerPage={5}
            paginationRowsPerPageOptions={[5, 10, 15]}
            subHeader
            subHeaderComponent={
              <div className="row w-100">
                <div className="col-md-12">
                  <Row>
                    <Col md={6}></Col>
                    <Col md={2}>
                      <div className="form-group fill pb-2">
                        <label
                          className="lb-md"
                          htmlFor="generateButton"
                        ></label>
                        <input
                          style={{
                            backgroundColor: "#454bad",
                            color: "white",
                            fontSize: "14px",
                          }}
                          type="button"
                          className="form form-control form-control-sm btn-sm btn-round"
                          id="genQuote"
                          name="genQuote"
                          value="Add System"
                          onClick={() => addNewSystemModal()}
                        />
                      </div>
                    </Col>
                  </Row>
                </div>
              </div>
            }
            customStyles={estilos}
          ></DataTable>
        </Col>
      </Row>

      {rightsModal === true ? (
        <Modal
          size="lg"
          show={rightsModal}
          onHide={() => {
            setRightsModal(false);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">System Rights</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div>
              <div className=" p-3">
                <Row>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md small-fonts" htmlFor="sstId">
                        Select System
                      </label>
                      <select
                        name="sstId"
                        className={`form-ins-input-s input1`}
                        Value={selectedSystem.sstId}
                        onChange={(e) => {
                          handleSelectSystemChange(e);
                          handleUserRightsChange(e);
                        }}
                        disabled={!isNew}
                      >
                        {" "}
                        <option>
                          {selectedSystem.sstId === "" ||
                          selectedSystem.sstId === null ||
                          selectedSystem.sstId === undefined
                            ? "Select"
                            : getSystemName(selectedSystem.sstId)}
                        </option>
                        {unAssignedSystems.map((item, index) => (
                          <option
                            key={index}
                            selected={selectedSystem.sstId === item.sst_ID}
                            value={item.sst_ID}
                          >
                            {getSystemName(item.sst_ID)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </Col>

                  <Col sm={4}>
                    <div className="form-group pb-2 fill">
                      <label
                        className="lb-md small-fonts"
                        htmlFor="accessCodeId"
                      >
                        <small className="text-danger"></small>Access Code
                      </label>
                      <select
                        name="accessCodeId"
                        className="form-ins-input-s"
                        Value={selectedSystem.accessCodeId}
                        onChange={(e) => {
                          handleSelectSystemChange(e);
                        }}
                      >
                        <option selected="" value="">
                          Select
                        </option>
                        {generalCodes.map((item, index) => (
                          <option
                            key={index}
                            selected={
                              item.codeId === selectedSystem.accessCodeId
                            }
                            value={item.codeId}
                          >
                            {item.codeId}
                          </option>
                        ))}
                      </select>
                    </div>
                  </Col>
                </Row>

                <Row>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label
                        className="lb-md small-fonts"
                        htmlFor="initiateParamChangeYN"
                      >
                        Initiate Param Change?
                      </label>
                      <select
                        name="initiateParamChangeYN"
                        className={`form-ins-input-s input1`}
                        Value={selectedUserRights.initiateParamChangeYN}
                        onChange={(e) => {
                          handleUserRightsChange(e);
                        }}
                      >
                        <option
                          selected={
                            selectedUserRights.initiateParamChangeYN === "Y"
                          }
                          value="Y"
                        >
                          Yes
                        </option>
                        <option
                          selected={
                            selectedUserRights.initiateParamChangeYN === "" ||
                            selectedUserRights.initiateParamChangeYN === null ||
                            selectedUserRights.initiateParamChangeYN ===
                              undefined
                          }
                          value=""
                        >
                          No
                        </option>
                      </select>
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label
                        className="lb-md small-fonts"
                        htmlFor="approveParamChangeYN"
                      >
                        Approve Param Change?
                      </label>
                      <select
                        name="approveParamChangeYN"
                        className={`form-ins-input-s input1`}
                        Value={selectedUserRights.approveParamChangeYN}
                        onChange={(e) => {
                          handleUserRightsChange(e);
                        }}
                      >
                        <option
                          selected={
                            selectedUserRights.approveParamChangeYN === "Y"
                          }
                          value="Y"
                        >
                          Yes
                        </option>
                        <option
                          selected={
                            selectedUserRights.approveParamChangeYN === "" ||
                            selectedUserRights.approveParamChangeYN === null ||
                            selectedUserRights.approveParamChangeYN ===
                              undefined
                          }
                          value=""
                        >
                          No
                        </option>
                      </select>
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label
                        className="lb-md small-fonts"
                        htmlFor="verifyParamChangeYN"
                      >
                        Verify Param Change?
                      </label>
                      <select
                        name="verifyParamChangeYN"
                        className={`form-ins-input-s input1`}
                        Value={selectedUserRights.verifyParamChangeYN}
                        onChange={(e) => {
                          handleUserRightsChange(e);
                        }}
                      >
                        <option
                          selected={
                            selectedUserRights.verifyParamChangeYN === "Y"
                          }
                          value="Y"
                        >
                          Yes
                        </option>
                        <option
                          selected={
                            selectedUserRights.verifyParamChangeYN === "" ||
                            selectedUserRights.verifyParamChangeYN === null ||
                            selectedUserRights.verifyParamChangeYN === undefined
                          }
                          value=""
                        >
                          No
                        </option>
                      </select>
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label
                        className="lb-md small-fonts"
                        htmlFor="approveDiscountYn"
                      >
                        Approve Discount?
                      </label>
                      <select
                        name="approveDiscountYn"
                        className={`form-ins-input-s input1`}
                        Value={selectedUserRights?.approveDiscountYn}
                        onChange={(e) => {
                          handleUserRightsChange(e);
                        }}
                      >
                        <option
                          selected={
                            selectedUserRights?.approveDiscountYn === "Y"
                          }
                          value="Y"
                        >
                          Yes
                        </option>
                        <option
                          selected={
                            selectedUserRights?.approveDiscountYn === "" ||
                            selectedUserRights?.approveDiscountYn === null ||
                            selectedUserRights?.approveDiscountYn === undefined
                          }
                          value=""
                        >
                          No
                        </option>
                      </select>
                    </div>
                  </Col>
                </Row>
              </div>
            </div>
            <div></div>
          </Modal.Body>
          <Modal.Footer>
            <div hidden={!isNew}>
              <Button
                style={{
                  border: "2px solid #4099ff",
                  float: "right",
                  padding: "0.375rem 0.95rem",
                  fontWeight: 400,
                  textAlign: "center",
                  fontSize: "0.875rem",
                  borderRadius: "5px",
                  background: "transparent",
                }}
                onClick={() => addNewSystem()}
              >
                Add
              </Button>
            </div>
            <div hidden={isNew}>
              <Button
                style={{
                  border: "2px solid #4099ff",
                  float: "right",
                  padding: "0.375rem 0.95rem",
                  fontWeight: 400,
                  textAlign: "center",
                  fontSize: "0.875rem",
                  borderRadius: "5px",
                  background: "transparent",
                }}
                onClick={() => updateUserSystems()}
              >
                Save Chages
              </Button>
            </div>
            <Button
              variant={"outline-danger"}
              // className="text-capitalize text-small mx-1"
              size="sm"
              style={{ fontSize: "14px" }}
              onClick={() => {
                setRightsModal(false);
                setIsNew(false);
              }}
            >
              Close{" "}
            </Button>
          </Modal.Footer>
        </Modal>
      ) : (
        ""
      )}
    </React.Fragment>
  );
};

export default UserSystems;
