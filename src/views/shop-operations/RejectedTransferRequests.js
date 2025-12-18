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
import shopService from '../../services/shop-service';




const RejectedTransferRequests = () => {



  const { user, logout } = useAuth();
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const [userRequests, setUserRequests] = useState([]);
  const [fillUserRequests, setFillUserRequests] = useState([]);
  const [searchUserRequests, setSearchUserRequests] = useState('');
  const [pendingModal, setPendingModal] = useState(false);
  const [pendingTransferReqHeader, setPendingTransferReqHeader] = useState([]);
  const [pendingTransferReqDetails, setPendingTransferReqDetails] = useState([]);
  const [companyUsers, setCompanyUsers] = useState([]);
  const [stockItems, setStockItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [addItemModal, setAddItemModal] = useState(false);
  const [stockSelectedItems, setStockSelectedItems] = useState([]);
  const [currUser, setCurrUser] = useState([]);

  const handleLogout = () => {
    try {
      //handleClose();
      logout();
    } catch (err) {
      console.error(err);
    }
  };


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
        ShopService.getPendingTransferRequestHeaders(cmpId, 'REJECTED')
          .then((data) => {
            const data2 = data.data;
            if (data1.length < 1) {
              failureHandler({ title: 'No Shops', type: 'danger', text: 'There are no Shops attached to this user' });
              setUserRequests([]);
              setFillUserRequests([]);
            }
            else {
              const data3 = data2.filter(col => {
                return data1.find(selected => selected.branch_CODE === col.to_SHOPNO || selected.branch_CODE === col.from_SHOPNO)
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
      setSelectedItems([]);
      setStockSelectedItems([]);
    }
    else {
      setPendingTransferReqHeader(userRequests.filter((item) => item.trh_ID === row.selectedRows[0]?.trh_ID));

      ShopService.getPendingTransferRequestDetails(cmpId, row.selectedRows[0]?.trh_ID)
        .then((res) => {
          setPendingTransferReqDetails(res.data);
          setSelectedItems([]);
          setStockSelectedItems([]);
          setPendingModal(true);

        }).catch((e) => {
          failureHandler({ title: 'Error', type: 'danger', text: e });
          setPendingModal(false);
          setPendingTransferReqHeader([]);
          setPendingTransferReqDetails([]);
        });

    }

  };



  const getCreatedBY = (createdBy) => {
    var arr1 = companyUsers.filter(item => item.user_NAME === createdBy);
    return (
      arr1[0]?.long_NAME
    );
  }

  const getItems = (row) => {

    let stock_code = row.stock_CODE;
    shopService.getRequestedItems(cmpId, row.trd_ID, stock_code)
      .then((res) => {

        setStockSelectedItems(res.data);
        setAddItemModal(true);
      }).catch((e) => {
        failureHandler({ title: 'Error', type: 'danger', text: e });
      });
  }

  const selectItems = (row, index) => {
    let arr3 = selectedItems.filter(item => item.stockCode === row.stockCode && item.itemSerialNumber === row.itemSerialNumber);
    if (arr3.length > 0) {
      failureHandler({ title: 'Error', type: 'danger', text: 'Item has already been selected' });

    }
    else {
      let arr4 = selectedItems.filter(item => item.stockCode === row.stockCode);
      let numItems = arr4.length;
      let arr5 = pendingTransferReqDetails.filter(item => item.stock_CODE === row.stockCode);
      let quantity_req = arr5[0]?.quantity_REQUESTED;

      if (numItems === quantity_req) {
        failureHandler({ title: 'Error', type: 'danger', text: 'Already reached the maximum number of items requested' });
      }
      else {
        var arr1 = stockItems;

        arr1[index] = [{ stockCode: row.stockcode, stockName: row.stockname, itemSerialNumber: row.itemserialnumber, itemSelected: 'yes' }];
        setStockItems(arr1);
        setSelectedItems([{ stockCode: row.stockCode, stockName: row.stockName, itemSerialNumber: row.itemSerialNumber }, ...selectedItems]);
        //setStockItems(stockItems.filter(item=>item.itemSerialNumber!==row.itemSerialNumber ));
        //successHandler({title:'Success', type:'success', text:'Stock Item added Successfully'});
        setStockSelectedItems([{ stockCode: row.stockCode, stockName: row.stockName, itemSerialNumber: row.itemSerialNumber }, ...stockSelectedItems]);
      }
    }
  };

  const removeItem = (row) => {

    setSelectedItems(selectedItems.filter(item => item.itemSerialNumber !== row.itemSerialNumber));
    setStockSelectedItems(stockSelectedItems.filter(item => item.itemSerialNumber !== row.itemSerialNumber));

  };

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
      name: 'Quantity Requested',
      selector: (row) => row.quantity_REQUESTED,
      sortable: true,
      width: '12rem',
      style: { justifyContent: 'left' }
    },

    {
      name: 'Action',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: 'green', color: 'white' }}
            onClick={() => getItems(row)}
          >
            View Items
          </Button>

        </div>
      ),
      width: '12rem'
    }

  ];

  const addItemsColumns = [

    {
      name: 'Stock Code',
      selector: (row) => row.stockCode,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    }
    ,
    {
      name: 'Stock Name',
      selector: (row) => row.stockName,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },

    {
      name: 'Item Serial Number',
      selector: (row) => row.itemSerialNumber,
      sortable: true,
      width: '12rem',
      style: { justifyContent: 'left' }
    },

    {
      name: 'Action',
      selector: (row, index) => (
        <div>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: 'green', color: 'white' }}
            onClick={() => selectItems(row, index)}
          >
            Select Item
          </Button>


        </div>
      ),
      width: '12rem'
    }

  ];

  const removeItemsColums = [

    {
      name: 'Stock Code',
      selector: (row) => row.stock_CODE,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    }
    ,
    {
      name: 'Stock Name',
      selector: (row) => row.stock_NAME,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },

    {
      name: 'Item Serial Number',
      selector: (row) => row.item_SERIAL_NUMBER,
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
                      <Col sm={3}>
                        <div className="form-group fill pb-2">
                          <label className="lb-md small-fonts" htmlFor="approval_COMMENTS">
                            <small className="text-danger"></small>Approval Comments
                          </label>
                          <textarea
                            className="form-ins-input-s readonly"
                            id="approval_COMMENTS"
                            name="approval_COMMENTS"
                            rows="2"
                            value={pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.approval_COMMENTS ? pendingTransferReqHeader[0]?.approval_COMMENTS : ''}
                            readOnly

                          />
                        </div>
                      </Col>
                      <Col md={2}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="branchName ">
                            <small className="text-danger"> </small>Expected Delivery Date
                          </label>
                          <input
                            type="text"
                            className="form-ins-input-s readonly"
                            name="branchName"
                            value={pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.delivery_DATE ? moment(pendingTransferReqHeader[0]?.delivery_DATE).format('DD-MM-YYYY') : ''}
                            readOnly
                          />
                        </div>
                      </Col>
                      <Col md={2}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="dispatchMethod ">
                            <small className="text-danger"> </small>Dispatch Method
                          </label>
                          <input
                            type="text"
                            className="form-ins-input-s readonly"
                            name="dispatchMethod"
                            value={pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.dispatch_METHOD}
                            readOnly

                          />
                        </div>
                      </Col>
                      <Col md={2}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="dispatchMethod ">
                            <small className="text-danger"> </small>Invoice Number
                          </label>
                          <input
                            type="text"
                            className="form-ins-input-s readonly"
                            name="dispatchMethod"
                            value={pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.invoice_NUMBER}
                            //onChange={(e)=>setDispatchMethod(e.target.value)}
                            readOnly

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
                      <Col md={3}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts1" htmlFor="branchName">
                            <small className="text-danger"> </small>Rejected By: {getCreatedBY(pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.approved_BY)}
                          </label>

                        </div>
                      </Col>
                      <Col md={3}>
                        <Row>
                          <div className="form-group fill pb-2">
                            <label className="lb-md small-fonts1" htmlFor="reqreason">
                              <small className="text-danger"> </small>Rejected Date: {pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.approved_DATE ? moment(pendingTransferReqHeader[0]?.created_DATE).format('DD-MM-YYYY') : ''}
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
                <Row className='mt-3'>

                  <Col sm={2}>
                    <div className="button-container  ">
                      <Button type="button" className="ins-btn-main-blue-lt mb-0  mt-0 mx-1 "
                        onClick={() => setPendingModal(false)} style={{ backgroundColor: '#6b1812' }} >
                        Close
                      </Button>
                    </div>
                  </Col>
                </Row>
              </Modal.Body>
            </Modal>
          ) : (
            ''
          )}

          {addItemModal === true ? (
            <Modal
              size="lg"
              show={addItemModal}
              onHide={() => {
                setAddItemModal(false);
                setStockItems([]);
                setStockSelectedItems([]);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">Stock Items</Modal.Title>
              </Modal.Header>
              <Modal.Body>




                <Row className='mt-3' >
                  <Col md={12}>
                    <div className="fieldset">
                      <div className="legend text-dark" style={{ fontSize: '13px' }}>
                        Selected Items
                      </div>
                      <Row className='mt-0'>
                        <Col sm={12}>
                          <DataTable
                            columns={removeItemsColums}
                            data={stockSelectedItems}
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

export default RejectedTransferRequests;
