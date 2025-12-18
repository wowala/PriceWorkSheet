/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Button, Modal } from 'react-bootstrap';
import DataTable from 'react-data-table-component';
import moment from 'moment';
import useAuth from '../../hooks/useAuth';
import '../../views/custom.scss';
import '../../views/custom.css';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import 'react-datepicker/dist/react-datepicker.css';
import 'react-bootstrap-typeahead/css/Typeahead.css';
import ShopService from '../../services/shop-service';
import cmastService from '../../services/cmast-service';
import userService from '../../services/user-service';


const UnProcessedRequests = () => {



  const { user, logout } = useAuth();
 // const sst_Id = JSON.parse(localStorage.getItem('sstId'));
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const [userRequests, setUserRequests] = useState([]);
  const [fillUserRequests, setFillUserRequests] = useState([]);
  const [searchUserRequests, setSearchUserRequests] = useState('');
  const [pendingModal, setPendingModal] = useState(false);
  const [pendingTransferReqHeader, setPendingTransferReqHeader] = useState([]);
  const [pendingTransferReqDetails, setPendingTransferReqDetails] = useState([]);
  const [isApproving, setIsApproving] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [companyUsers, setCompanyUsers] = useState([]);
  const [currUser, setCurrUser] = useState([]);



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
      userService.getUserById(user?.id)
        .then((response) => {
          setCurrUser(response.data);
          if (response.data.length === 0) {
            handleLogout();
          }
        })
        .catch((e) => {
          console.log(e);
        });
    } else return;
  }, [user]);

  const failureHandler = (alert) => {
    const MySwal = withReactContent(Swal);
    MySwal.fire({
      title: alert.title,
      text: alert.text,
      type: alert.type,
      confirmButtonColor: '#f26d74',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Ok!',
    });
  };

  const successHandler = (alert) => {
    const MySwal = withReactContent(Swal);
    MySwal.fire({
      title: alert.title,
      text: alert.text,
      type: alert.type,
      confirmButtonColor: '#917917',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Ok!',
    });
  };

  const getCompanyUsers = () => {
    cmastService.getUserBycmp(cmpId)
      .then((res) => {
        setCompanyUsers(res.data);
      }).catch((e) => {
        failureHandler({ title: 'Error', type: 'danger', text: e });
      });
  }

  useEffect(() => {
    const result = userRequests.filter((item) => {
      if (!searchUserRequests.includes('\\')) {
        return (
          item?.trh_ID.toString().match(searchUserRequests) ||
          item?.from_SHOPNO.toLowerCase().match(searchUserRequests.toLocaleLowerCase()) ||
          item?.to_SHOPNO.toLowerCase().match(searchUserRequests.toLocaleLowerCase()) ||
          item?.from_SHOPNAME.toLowerCase().match(searchUserRequests.toLocaleLowerCase()) ||
          item?.to_SHOPNAME.toLowerCase().match(searchUserRequests.toLocaleLowerCase())
        );

      } else return '';
    });
    setFillUserRequests(result);
  }, [searchUserRequests, userRequests])

  const getAssignedTransferRequests = () => {


    ShopService.getReqShops(user?.id, cmpId)
      .then((response) => {
        const data1 = response.data
        ShopService.getPendingTransferRequestHeaders(cmpId, 'X')
          .then((data) => {
            const data2 = data.data;
            if (data1.length < 1) {
              failureHandler({ title: 'No Shops', type: 'danger', text: 'There are no Shops attached to this user' });
              setUserRequests([]);
              setFillUserRequests([]);
            }
            else {
              const data3 = data2.filter(col => {
                return data1.find(selected => selected.branch_CODE === col.from_SHOPNO)
              });
              setUserRequests(data3);
              setFillUserRequests(data3);
            }
          }).catch((e) => {
            failureHandler({ title: 'Error', type: 'danger', text: e });
          });


      })
      .catch((e) => {
        failureHandler({ title: 'Error', type: 'danger', text: e });
      });


  };

  useEffect(() => {
    getAssignedTransferRequests();
    getCompanyUsers();
  }, []);

  // const defaultSelectedRows = useCallback((row, index) => {
  //   return row[0] === index;
  // }, []);

  const selectPending = (row) => {
    if (row.selectedRows.length < 1) {
      setPendingModal(false);
      setPendingTransferReqHeader([]);
      setPendingTransferReqDetails([]);
    }
    else {
      setPendingTransferReqHeader(userRequests.filter((item) => item.trh_ID === row.selectedRows[0]?.trh_ID));

      ShopService.getPendingTransferRequestDetails(cmpId, row.selectedRows[0]?.trh_ID)
        .then((res) => {
          setPendingTransferReqDetails(res.data);
          setPendingModal(true);
        }).catch((e) => {
          failureHandler({ title: 'Error', type: 'danger', text: e });
          setPendingModal(false);
          setPendingTransferReqHeader([]);
          setPendingTransferReqDetails([]);
        });

    }

  };

  const handleEditChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setPendingTransferReqHeader([{ ...pendingTransferReqHeader[0], [name]: value }]);
  };

  const saveAndApprove = () => {
    let status = null;
    let text = 'Your changes have been saved successfully';
    let title = 'Changes Saved'

    setIsApproving(true);
    contineApproval(status, text, title);

  };

  const contineApproval = (status, text, title) => {
    ShopService.getTransferRequestStatus(cmpId, pendingTransferReqHeader[0]?.trh_ID)
      .then((re) => {
        let stat = re.data;

        if (stat.trim() === 'NO') {
          var data = {
            fromShopNo: pendingTransferReqHeader[0]?.from_SHOPNO,
            toShopNo: pendingTransferReqHeader[0]?.to_SHOPNO,
            cmpId: cmpId,
            createdBy: pendingTransferReqHeader[0]?.created_BY,
            createdDate: new Date(pendingTransferReqHeader[0]?.created_DATE),
            modifiedBy: user?.username,
            approvedBy: user?.username,
            approvedDate: new Date(),
            approvalStatus: status,
            cancelReason: pendingTransferReqHeader[0]?.cancel_REASON
          }
          ShopService.putRequestHeader(pendingTransferReqHeader[0]?.trh_ID, data)
            .then((response) => {
              pendingTransferReqDetails.map((item, index) => {
                var data1 = {
                  trhId: pendingTransferReqHeader[0]?.trh_ID,
                  stockCode: item.stock_CODE,
                  quantityRequested: item.quantity_REQUESTED,
                  cmpId: cmpId,
                  createdBy: item.created_BY,
                  createdDate: new Date(item.created_DATE),
                  modifiedBy: user?.username,
                  approvedBy: user?.username,
                  approvedDate: new Date(),
                  approvalStatus: status,
                  cancelReason: pendingTransferReqHeader[0]?.cancel_REASON

                }

                ShopService.putRequestDetails(item.trd_ID, data1)
                  .then((res) => {
                    successHandler({ title: title, type: 'success', text: text });
                    setPendingModal(false);
                    setIsApproving(false);
                    setIsRejecting(false);
                    getAssignedTransferRequests();
                  }).catch((e) => {
                    failureHandler({ title: 'Error', type: 'danger', text: e });
                    setIsApproving(false);
                    setIsRejecting(false);
                  });
              })
            }).catch((e) => {
              failureHandler({ title: 'Error', type: 'danger', text: e });
              setIsApproving(false);
              setIsRejecting(false);
            });

        }
        else {
          failureHandler({ title: 'Error', type: 'danger', text: 'Changes are not allowed on this transfer request because it has either been approved, rejected or cancelled' });
          setIsApproving(false);
          setIsRejecting(false);
        }

      }).catch((e) => {
        failureHandler({ title: 'Error', type: 'danger', text: e });
        setIsApproving(false);
        setIsRejecting(false);
      });

  };

  const cancelRequisition = () => {
    if (pendingTransferReqHeader[0]?.cancel_REASON === '' || pendingTransferReqHeader[0]?.cancel_REASON === null) {
      failureHandler({ title: 'No Reason', type: 'danger', text: 'You must provide remarks to state the reason for the cancellation' });
      setIsApproving(false);
      setIsRejecting(false);
    }
    else {
      let status = 'CANCELLED';
      let text = 'Transfer request has been cancelled successfully';
      let title = 'Items Cancelled';
      setIsRejecting(true);
      contineApproval(status, text, title);
    }
  };


  const getCreatedBY = (createdBy) => {
    var arr1 = companyUsers.filter(item => item.user_NAME === createdBy);
    return (
      arr1[0]?.long_NAME
    );
  }

  const orderReqColumns = [
    {
      name: 'Order#',
      selector: (row) => row.trh_ID,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Requesting  Shop#',
      selector: (row) => row.from_SHOPNO,
      sortable: true,
      width: '12rem',
      style: { justifyContent: 'left' }
    }
    ,
    {
      name: 'Requesting  Shop Name',
      selector: (row) => row.from_SHOPNAME,
      sortable: true,
      width: '12rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Requesting  From#',
      selector: (row) => row.to_SHOPNO,
      sortable: true,
      width: '12rem',
      style: { justifyContent: 'left' }
    }
    ,
    {
      name: 'Requesting  From Name',
      selector: (row) => row.to_SHOPNAME,
      sortable: true,
      width: '12rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Requested By',
      selector: (row) => getCreatedBY(row.created_BY),
      sortable: true,
      width: '12rem',
      style: { justifyContent: 'left' }
    }
    ,
    {
      name: 'Requested Date',
      selector: (row) => moment(row.created_DATE).format('DD-MM-YYYY'),
      sortable: true,
      width: '12rem',
      style: { justifyContent: 'left' }
    }
  ];

  const orderDetailsColumns = [

    {
      name: 'Stock Code',
      selector: (row) => row.stock_CODE,
      sortable: true,
      width: '12rem',
      style: { justifyContent: 'left' }
    }
    ,
    {
      name: 'Stock Code',
      selector: (row) => row.stock_NAME,
      sortable: true,
      width: '15rem',
      style: { justifyContent: 'left' }
    }
    ,
    {
      name: 'Quantity Requested',
      selector: (row) => row.quantity_REQUESTED,
      sortable: true,
      width: '12rem',
      style: { justifyContent: 'left' }
    },
    

  ];



  const estilos = {
    headCells: {
      style: {
        paddingLeft: '5px',
        paddingRight: '0px',
        fontWeight: 'bold',
        justifyContent: 'left',
        fontSize: '22'
      },
      draggingStyle: {
        cursor: 'move'
      }
    },
    cells: {
      style: {
        fontSize: '10px',
        paddingLeft: '5px',
        paddingRight: '0px',
        wordBreak: 'break-word'
      },
      draggingStyle: {}
    },
    rows: {
      style: {
        fontFamily: 'arial',
        fontSize: '14px',
        fontWeight: 0,
        minHeight: '35px',
        '&:not(:last-of-type)': {
          borderBottomStyle: 'solid',
          borderBottomWidth: '1px'
        }
      },
      denseStyle: {
        minHeight: '32px'
      },
      selectedHighlightStyle: {
        // use nth-of-type(n) to override other nth selectors
        '&:nth-of-type(n)': {}
      },
      highlightOnHoverStyle: {
        transitionDuration: '0.15s',
        transitionProperty: 'background-color',
        outlineStyle: 'solid',
        outlineWidth: '1px'
      },
      stripedStyle: {}
    }
  };

  return (
    <React.Fragment>
      {currUser&&currUser?.id ? (
        <>
          <div className='mt-0'>

            <Card className="user-profile-list" style={{ marginTop: '0px' }}>
              <Card.Body className="p-0">
                <Row>
                  <Col sm={2}>
                    <div className="form-group pb-2 fill">

                      <input
                        style={{ backgroundColor: '#48b559', color: 'white', fontSize: '12px' }}
                        type="button"
                        className="form form-control form-control-sm btn-sm btn-round"
                        id="searchToShopButton"
                        name="searchToShopButton"
                        value="Refresh"
                        onClick={() => getAssignedTransferRequests()}

                      />
                    </div>
                  </Col>
                </Row>
                <Row className='mb-2'>

                  <Col md={12}>
                    <div className="fieldset">
                      <Row>
                        <Col sm={12}>
                          <DataTable
                            columns={orderReqColumns}
                            data={fillUserRequests}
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
                                value={searchUserRequests}
                                onChange={(e) => setSearchUserRequests(e.target.value)}
                              />
                            }
                            selectableRows
                            selectableRowsSingle
                            selectableRowsHighlight
                            onSelectedRowsChange={selectPending}


                            customStyles={estilos}
                          ></DataTable>
                        </Col>
                      </Row>


                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </div>
          {pendingModal === true ? (
            <Modal
              size="xl"
              show={pendingModal}
              onHide={() => {
                setPendingModal(false);
                setIsApproving(false);
                setIsRejecting(false);
                // setCustomer(initialState);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">Details</Modal.Title>
              </Modal.Header>
              <Modal.Body>

                <form>

                  <Row>

                    <Row>
                      <Col md={2}>
                        <div className="form-group pb-2 fill ">
                          <label className="lb-md small-fonts" htmlFor="shopNo">
                            <small className="text-danger"> </small>Requisition No
                          </label>
                          <input
                            type="text"
                            className="form-ins-input-s readonly"
                            name="shopNo"
                            value={pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.trh_ID}
                            readOnly
                          />
                        </div>
                      </Col>

                      <Col md={2}>
                        <div className="form-group pb-2 fill ">
                          <label className="lb-md small-fonts" htmlFor="shopNo">
                            <small className="text-danger"> </small>Requesting Shop#
                          </label>
                          <input
                            type="text"
                            className="form-ins-input-s readonly"
                            name="shopNo"
                            value={pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.from_SHOPNO}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col md={3}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="branchName ">
                            <small className="text-danger"> </small>Shop Name
                          </label>
                          <input
                            type="text"
                            className="form-ins-input-s readonly"
                            name="branchName"
                            value={pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.from_SHOPNAME}
                            readOnly
                          />
                        </div>
                      </Col>

                      <Col md={2}>
                        <div className="form-group pb-2 fill ">
                          <label className="lb-md small-fonts" htmlFor="shopNo">
                            <small className="text-danger"> </small>Supplying Shop#
                          </label>
                          <input
                            type="text"
                            className="form-ins-input-s readonly"
                            name="shopNo"
                            value={pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.to_SHOPNO}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col md={3}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="branchName ">
                            <small className="text-danger"> </small>Shop Name
                          </label>
                          <input
                            type="text"
                            className="form-ins-input-s readonly"
                            name="branchName"
                            value={pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.to_SHOPNAME}
                            readOnly
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={4}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md small-fonts" htmlFor="cancel_REASON">
                            <small className="text-danger"></small>Cancel Remarks
                          </label>
                          <textarea
                            className="form-ins-input-s"
                            id="cancel_REASON"
                            name="cancel_REASON"
                            rows="2"
                            placeholder="Cancel Remarks"
                            value={pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.cancel_REASON}
                            onChange={(e) => { handleEditChange(e) }}
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col md={3}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts1" htmlFor="branchName">
                            <small className="text-danger"> </small>Requested By: {getCreatedBY(pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.created_BY)}
                          </label>

                        </div>
                      </Col>
                      <Col md={3}>
                        <Row>
                          <div className="form-group fill pb-2">
                            <label className="lb-md small-fonts1" htmlFor="reqreason">
                              <small className="text-danger"> </small>Requested Date: {pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.created_DATE ? moment(pendingTransferReqHeader[0]?.created_DATE).format('DD-MM-YYYY') : ''}
                            </label>

                          </div>
                        </Row>
                      </Col>
                    </Row>

                  </Row>
                </form>

                <Row className='mt-3' >
                  <Col md={12}>
                    <div className="fieldset">
                      <div className="legend text-dark" style={{ fontSize: '13px' }}>
                        Order List
                      </div>
                      <Row className='mt-0'>
                        <Col sm={12}>
                          <DataTable
                            columns={orderDetailsColumns}
                            data={pendingTransferReqDetails}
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
                    </div>
                  </Col>
                </Row>
                <Row className='mb-1'>
                  <Col sm={2}>
                    <div className="button-container  ">
                      <Button type="button" className="ins-btn-main-blue-lt mb-0  mt-0 mx-1 "
                        onClick={saveAndApprove} style={{ backgroundColor: '#48b559' }} disabled={isApproving}>
                        {isApproving ? 'Saving......' : 'Save Changes'}

                      </Button>
                    </div>
                  </Col>
                  <Col sm={2}>
                    <div className="button-container  ">
                      <Button type="button" className="ins-btn-main-blue-lt mb-0  mt-0 mx-1 "
                        onClick={cancelRequisition} style={{ backgroundColor: '#6b1812' }} disabled={isRejecting}>
                        {isRejecting ? 'Cancelling.......' : 'Cancel'}
                      </Button>
                    </div>
                  </Col>
                  <Col sm={2}>
                    <input
                      style={{ backgroundColor: '#fa1807', color: 'white' }}
                      type="button"
                      className="form form-control form-control-sm btn-sm btn-round"
                      id="searchToShopButton"
                      name="searchToShopButton"

                      value="Close"
                      onClick={() => setPendingModal(false)}
                    //disabled={enableToShop}
                    />
                  </Col>
                </Row>
              </Modal.Body>
            </Modal>
          ) : (
            ''
          )}

        </>
      ) : (
        <>
       
      </>
      )}
    </React.Fragment>
  );
};

export default UnProcessedRequests;
