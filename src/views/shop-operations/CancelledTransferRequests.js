/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Modal } from 'react-bootstrap';
import DataTable from 'react-data-table-component';
import { NavLink } from 'react-router-dom';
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


const CancelledTransferRequests = () => {



  const { user, logout } = useAuth();
  const sst_Id = JSON.parse(localStorage.getItem('sstId'));
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const [userRequests, setUserRequests] = useState([]);
  const [fillUserRequests, setFillUserRequests] = useState([]);
  const [searchUserRequests, setSearchUserRequests]=useState('');
  const [pendingModal, setPendingModal]=useState(false);
  const [pendingTransferReqHeader, setPendingTransferReqHeader] = useState([]);
  const [pendingTransferReqDetails, setPendingTransferReqDetails] = useState([]);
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

  const getCompanyUsers=()=>{
    cmastService.getUserBycmp(cmpId)
    .then((res)=>{
      setCompanyUsers(res.data);
    }).catch((e)=>{
      failureHandler({title:'Error',type:'danger', text:e});
    });
  };

  useEffect(()=>{
    const result=userRequests.filter((item)=>{
      if(!searchUserRequests.includes('\\')){
        return (
          item?.trh_ID.toString().match(searchUserRequests)||
          item?.from_SHOPNO.toLowerCase().match(searchUserRequests.toLocaleLowerCase())||
          item?.to_SHOPNO.toLowerCase().match(searchUserRequests.toLocaleLowerCase())||
          item?.from_SHOPNAME.toLowerCase().match(searchUserRequests.toLocaleLowerCase())||
          item?.to_SHOPNAME.toLowerCase().match(searchUserRequests.toLocaleLowerCase())
        );
       
      } else return '';
    });
    setFillUserRequests(result);
  },[searchUserRequests, userRequests])

  const getAssignedTransferRequests = () => {


    ShopService.getReqShops(user?.id, cmpId)
      .then((response) => {
        const data1=response.data
        ShopService.getPendingTransferRequestHeaders(cmpId, 'CANCELLED')
        .then((data)=>{
           const data2=data.data;
           if(data1.length<1){
            failureHandler({title:'No Shops',type:'danger', text:'There are no Shops attached to this user'});
            setUserRequests([]);
            setFillUserRequests([]);
          }
          else{
            const data3=data2.filter(col=>{
              return data1.find(selected=> selected.branch_CODE === col.from_SHOPNO)
            });
            setUserRequests(data3);
            setFillUserRequests(data3);
          }
        }).catch((e)=>{
          failureHandler({title:'Error',type:'danger', text:e});
        });
      
        
      })
      .catch((e) => {
        failureHandler({title:'Error',type:'danger', text:e});
      });

   
  };

  useEffect(()=>{
    getAssignedTransferRequests();
    getCompanyUsers();
  },[]);

  // const defaultSelectedRows = useCallback((row, index) => {
  //   return row[0] === index;
  // }, []);

  const selectPending =  (row) => {
    if (row.selectedRows.length<1){
      setPendingModal(false);
      setPendingTransferReqHeader([]);
      setPendingTransferReqDetails([]);
    }
    else{
    setPendingTransferReqHeader(userRequests.filter((item)=>item.trh_ID===row.selectedRows[0]?.trh_ID));
    
    ShopService.getPendingTransferRequestDetails(cmpId, row.selectedRows[0]?.trh_ID)
    .then((res)=>{
        setPendingTransferReqDetails(res.data);
        setPendingModal(true);
    }).catch((e)=>{
      failureHandler({title:'Error', type:'danger', text:e});
      setPendingModal(false);
      setPendingTransferReqHeader([]);
      setPendingTransferReqDetails([]);
    });
    
    }

  };

  const getCreatedBY=(createdBy)=>{
    var arr1=companyUsers.filter(item=>item.user_NAME===createdBy);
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
                              style={{ backgroundColor: '#48b559', color: 'white', fontSize: '15px' }}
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
                                            <label className="lb-md" htmlFor="shopNo">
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
                                            <label className="lb-md" htmlFor="shopNo">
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
                                            <label className="lb-md" htmlFor="branchName ">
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
                                            <label className="lb-md" htmlFor="shopNo">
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
                                            <label className="lb-md" htmlFor="branchName ">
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
                              <label className="lb-md" htmlFor="approval_COMMENTS">
                                <small className="text-danger"></small>Cancel Remarks
                              </label>
                              <textarea
                                className="form-ins-input-s readonly"
                                id="approval_COMMENTS"
                                name="approval_COMMENTS"
                                rows="2"
                                
                                value={pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.cancel_REASON}
                               // onChange={(e) =>{handleEditChange(e)}}
                               readOnly
                              />
                            </div>
                          </Col>
                        </Row>
                                    <Row>
                                    <Col md={3}>
                                        <div className="form-group pb-2 fill">
                                            <label className="lb-md" htmlFor="branchName">
                                                <small className="text-danger"> </small>Requested By: {getCreatedBY(pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.created_BY)}
                                            </label>
                                     
                                        </div>
                                    </Col>
                                    <Col md={3}>
                                        <Row>
                                            <div className="form-group fill pb-2">
                                                <label className="lb-md" htmlFor="reqreason">
                                                <small className="text-danger"> </small>Requested Date: {pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.created_DATE?moment( pendingTransferReqHeader[0]?.created_DATE).format('DD-MM-YYYY'):''}
                                                </label>
                                              
                                            </div>
                                        </Row>
                                    </Col>
                                    <Col md={3}>
                                        <div className="form-group pb-2 fill">
                                            <label className="lb-md" htmlFor="branchName">
                                                <small className="text-danger"> </small>Cancelled By: {getCreatedBY(pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.approved_BY)}
                                            </label>
                                     
                                        </div>
                                    </Col>
                                    <Col md={3}>
                                        <Row>
                                            <div className="form-group fill pb-2">
                                                <label className="lb-md" htmlFor="reqreason">
                                                <small className="text-danger"> </small>Cancelled Date: {pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.created_DATE?moment( pendingTransferReqHeader[0]?.approved_DATE).format('DD-MM-YYYY'):''}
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

export default CancelledTransferRequests;
