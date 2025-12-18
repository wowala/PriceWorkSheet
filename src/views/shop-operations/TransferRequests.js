/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Button, Modal } from 'react-bootstrap';
import DataTable from 'react-data-table-component';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import '../../views/custom.scss';
import '../../views/custom.css';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import 'react-datepicker/dist/react-datepicker.css';
import ShopService from '../../services/shop-service';
import shopService from '../../services/shop-service';
import RequestsAwaitingApproval from './RequestsAwaitingApproval';
import ApprovedTransferRequests from './ApprovedTransferRequests';
import RejectedTransferRequests from './RejectedTransferRequests';
import UnProcessedRequests from './UnProcessedRequests';
import CancelledTransferRequests from './CancelledTransferRequests';
import ApprovedTransOutferRequests from './ApprovedOutTransferRequests';
import UserService from '../../services/user-service';
import userService from '../../services/user-service';
import Session from "../../components/Widgets/Session";


const TransferRequests = (props) => {
  const [activeProfileTab, setActiveProfileTab] = useState('home');
  const profileTabClass = 'nav-link text-reset';
  const profileTabActiveClass = 'nav-link text-reset active';
  const profilePanClass = 'tab-pane fade';
  const profilePanActiveClass = 'tab-pane fade show active';
  const { user, logout } = useAuth();
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const [userShops, setUserShops] = useState([]);
  const [companyShops, setCompanyShops] = useState([]);
  const [selectedFromShop, setSelectedFromShop] = useState([]);
  const [fillSelectedFromShop, setFillSelectedFromShop] = useState([]);
  const [searchSelectedFromShop, setSearchSelectedFromShop] = useState('');
  const [enableFromShop, setEnableFromShop] = useState(false);
  const [selectedToShop, setSelectedToShop] = useState([]);
  const [fillSelectedToShop, setFillSelectedToShop] = useState([]);
  const [searchSelectedToShop, setSearchSelectedToShop] = useState('');
  const [enableToShop, setEnableToShop] = useState(false);
  const [qtyRequested, setQtyRequested] = useState(0);
  const [stockCode, setStockCode] = useState('');
  const [stockName, setStockName] = useState('');
  const [selectedStocks, setSelectedStocks] = useState([]);
  const [stockModal, setStockModal] = useState(false);
  const [compStocks, setCompStocks] = useState([]);
  const [fillCompanyStocks, setFillCompanyStocks] = useState([]);
  const [searchStocks, setSearchStocks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fromShopModal, setFromShopModal] = useState(false);
  const [fromShopCode, setFromShopCode] = useState('');
  const [fromShopName, setFromShopName] = useState('');
  const [toShopCode, setToShopCode] = useState('');
  const [toShopName, setToShopName] = useState('');
  const [toShopModal, setToShopModal] = useState(false);
  const [availableQuantity, setAvailableQuantity] = useState(null);
  const [currUser, setCurrUser] = useState([]);
  const [loading, setLoading] = useState(false);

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
        UserService.getUserById(user?.id)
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
      confirmButtonText: 'Ok!'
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
      confirmButtonText: 'Ok!'
    });
  };

  const getUserShops = () => {
    //let isAdmin = approve === false ? 'N' : 'Y';

    ShopService.getReqShops(user?.id, cmpId)
      .then((response) => {
        let arr = response.data;
        arr = arr.filter(item => item.can_ORDER_YN === 'Y');
        setUserShops(arr);

        const shops = arr.map((item, index) => {
          return {
            branch_CODE: item.branch_CODE,
            branch_NAME: item.branch_NAME
          };
        });
        !shops.length ? setEnableFromShop(true) : setEnableFromShop(false);
        setSelectedFromShop(shops);
        setFillSelectedFromShop(shops);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const getAllShops = () => {
    //let isAdmin = approve === false ? 'N' : 'Y';
    ShopService.getAllCompanyShops(cmpId)
      .then((response) => {
        let arr = response.data;
        arr = arr.filter(item => item.branch_CODE !== '00' && item.branch_CODE !== '98')
        setCompanyShops(arr);
      })
      .catch((e) => {
        console.log(e);
      });
  };
  const refreshShops = (row) => {
    setFromShopCode('');
    setFromShopName('');
    setToShopCode('');
    setToShopName('');
    setSelectedToShop([]);
    setSelectedToShop(companyShops.filter((shops) => shops.branch_CODE !== row.branch_CODE && shops.head_OFFICE_YN !== 'Y'));
    setFillSelectedToShop(companyShops.filter((shops) => shops.branch_CODE !== row.branch_CODE && shops.head_OFFICE_YN !== 'Y'));
    setFromShopCode(row.branch_CODE);
    setFromShopName(row.branch_NAME);
    setFromShopModal(false);
    setAvailableQuantity('');
    setQtyRequested(0);
  };

  const refreshToShops = (row) => {
    // setToShopCode('');
    setToShopName('');
    setToShopCode(row.branch_CODE);
    setToShopName(row.branch_NAME);
    setToShopModal(false);
  };

  useEffect(() => {
    getUserShops();
    getAllShops();
  }, []);

  const searchStock = () => {
    if (toShopCode === '') {
      failureHandler({
        title: 'No Shop Selected',
        type: 'danger',
        text: 'You must select the shop from which you want to request stock items from'
      });
    } else {
      getCompanyStocks();
      setStockModal(true);
    }
  };

  const removeItem = (row) => {
    setSelectedStocks(selectedStocks.filter((a) => a.itemId !== row.itemId));
  };

  const resetStocks = () => {
    setFromShopCode('');
    setFromShopName('');
    setToShopCode('');
    setToShopName('');
    setSelectedToShop([]);
    setQtyRequested(0);
    setStockCode('');
    setStockName('');
    setEnableToShop(false);
    setSelectedStocks([]);
  };

  const resetAddStock = () => {
    setQtyRequested(0);
    setStockCode('');
    setStockName('');
    setAvailableQuantity('');
    // setAvailableQuantity(null);
  };

  useEffect(() => {
    const result = selectedFromShop.filter((item) => {
      if (!searchSelectedFromShop.includes('\\')) {
        return (
          (item.branch_CODE && item.branch_CODE.toLowerCase().match(searchSelectedFromShop.toLowerCase())) ||
          (item.branch_NAME && item.branch_NAME.toLowerCase().match(searchSelectedFromShop.toLowerCase()))
        );
      } else return '';
    });
    setFillSelectedFromShop(result);
  }, [searchSelectedFromShop, selectedFromShop]);

  useEffect(() => {
    const result = selectedToShop.filter((item) => {
      if (!searchSelectedToShop.includes('\\')) {
        return (
          (item.branch_CODE && item.branch_CODE.toLowerCase().match(searchSelectedToShop.toLowerCase())) ||
          (item.branch_NAME && item.branch_NAME.toLowerCase().match(searchSelectedToShop.toLowerCase()))
        );
      } else return '';
    });
    setFillSelectedToShop(result);
  }, [searchSelectedToShop, selectedToShop]);

  const addToList = () => {
    if (stockCode === '') {
      failureHandler({ title: 'No Stock Selected', type: 'danger', text: 'Please, select a stock before you can add to list' });
    }
    else if (qtyRequested === '') {
      failureHandler({
        title: 'No quantity',
        type: 'danger',
        text: 'You must specify the quantity requested'
      });
    } else if (qtyRequested < 1) {
      failureHandler({ title: 'Wrong quantity', type: 'danger', text: 'Quantity requested cannot be less than one' });
    }
    else {
      let rqQty = Number(qtyRequested);
      let exQty = Number(availableQuantity);

      if (rqQty > exQty) {
        failureHandler({
          title: 'Wrong quantity',
          type: 'danger',
          text: 'Quantity requested cannot be greater than what is in store at the requested shop'
        });
      }
      else {
        let len = selectedStocks.length;

        setSelectedStocks([{ itemId: len, stockCode: stockCode, stockName: stockName, quantityRequested: qtyRequested }, ...selectedStocks]);
        resetAddStock();
      }
    }
  };

  const SelectStockCode = (row) => {
    var d = {
      cmpId: cmpId,
      stockCode: row.stockcode,
      fromShop: fromShopCode,
      toShop: toShopCode
    };
    shopService.isRequestPending(d)
      .then((resp) => {
        let re = resp.data.trim();
        if (re === 'NO') {
          var arr1 = selectedStocks.filter((stocks) => stocks.stockCode === row.stockcode);
          if (arr1.length > 0) {
            failureHandler({ title: 'Stock Exisits', type: 'danger', text: 'Stock item already Selected' });
          } else {
            setEnableToShop(true);
            setStockCode(row.stockcode);
            setStockName(row.stockname);
            setAvailableQuantity(row.totalitems);
            setStockModal(false);

          }
        }
        else {
          failureHandler({ title: 'Pending Stocks', type: 'danger', text: 'There is a pending transfer request for stock code ' + row.stockcode + 'from shop ' + fromShopCode + ' to shop ' + toShopCode + '. If you wish to make adjustments on that request, go to outgoing tab to adjust the quantities requested or cancel the request before you can raise a new one.' });
        }
      }).catch((e) => {
        failureHandler({ title: 'Error', type: 'danger', text: e });
      });


  };

  const getCompanyStocks = () => {
    setLoading(true);
    var data = {cmpId: cmpId, branchCode: toShopCode}
    userService.saleItems(data)
      .then((response) => {
        setCompStocks(response.data);
        setFillCompanyStocks(response.data);
        setLoading(false)
        // setFillCompanyStocks(fillCompanyStocks.filter((a) => a.stockcode !== orderRecList.stockcode))
        // setCompStocks(compStocks.filter((a) => a.stockcode !== orderRecList.stockcode))
      })
      .catch((e) => {
        console.log(e);
        setLoading(false)
      });
  };

  useEffect(() => {
    const result = compStocks.filter((item) => {
      if (!searchStocks.includes('\\')) {
        return (
          (item && item.stockcode.toString().toLowerCase().match(searchStocks.toLowerCase())) ||
          (item && item.stockname.toLowerCase().match(searchStocks.toLowerCase()))
        );
      } else return '';
    });
    setFillCompanyStocks(result);
  }, [searchStocks, compStocks]);

  const submitRequests = () => {
    setIsSubmitting(true);
    if (selectedStocks.length < 1) {
      failureHandler({ title: 'No Stock', type: 'danger', text: 'No stock items selected. Unable to proceed.' });
      setIsSubmitting(false);
    } else {
      var data = {
        fromShopNo: fromShopCode,
        toShopNo: toShopCode,
        cmpId: cmpId,
        createdBy: user?.username
      };

      shopService
        .postRequestHeader(data)
        .then((response) => {
          let trhId = response.data.trhId;
          selectedStocks.map(async (item, index) => {
            var data1 = {
              trhId: trhId,
              stockCode: item.stockCode,
              quantityRequested: item.quantityRequested,
              cmpId: cmpId,
              createdBy: user?.username
            };
            await shopService
              .postRequestDetails(data1)
              .then((res) => {
                successHandler({
                  title: 'Submitted',
                  type: 'success',
                  text: 'Transfer Request has been submitted successfully. Go to the unprocessed requests to view it.'
                });
                setIsSubmitting(false);
                resetStocks();
              })
              .catch((e) => {
                failureHandler({ title: 'Error', type: 'danger', text: e });
                setIsSubmitting(false);
              });
          });
        })
        .catch((e) => {
          failureHandler({ title: 'Error', type: 'danger', text: e });
          setIsSubmitting(false);
        });
    }
  };

  const showFromShopModal = () => {
    setFromShopModal(true);
  };

  const showToShopModal = () => {
    if (fromShopCode === '') {
      failureHandler({ title: 'Error', type: 'danger', text: 'You must first select the requesting shop.' });
    } else {
      setToShopModal(true);
    }
  };

  const stockColumns = [
    {
      name: 'Stock Code',
      selector: (row) => row.stockcode,
      sortable: true,
      width: '6rem',
      style: { justifyContent: 'left', marginLeft: '5px' }
    },
    {
      name: 'Stock Name',
      selector: (row) => row.stockname,
      sortable: true,
      width: '18rem',
      style: { justifyContent: 'left', marginLeft: '5px' }
    },
    {
      name: 'Total Items',
      selector: (row) => row.totalitems,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left', marginLeft: '5px' }
    },
    {
      name: 'Select',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className="text-capitalize text-small mx-1 "
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => {
              SelectStockCode(row);
            }}
          >
            Select Stock
          </Button>
        </div>
      )
    }
  ];

  const orderReqColumns = [
    {
      name: 'Stock Code',
      selector: (row) => row.stockCode,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Stock  Name',
      selector: (row) => row.stockName,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Quantity',
      selector: (row) => row.quantityRequested,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Remove',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => removeItem(row)}
          >
            Remove
          </Button>
        </div>
      )
    }
  ];

  const fromShopColumns = [
    {
      name: 'Shop No',
      selector: (row) => row.branch_CODE,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Shop  Name',
      selector: (row) => row.branch_NAME,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },

    {
      name: 'Action',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => refreshShops(row)}
          >
            select Shop
          </Button>
        </div>
      )
    }
  ];

  const toShopColumns = [
    {
      name: 'Shop No',
      selector: (row) => row.branch_CODE,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Shop  Name',
      selector: (row) => row.branch_NAME,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },

    {
      name: 'Action',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => refreshToShops(row)}
          >
            select Shop
          </Button>
        </div>
      )
    }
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
      <Session />
        <>
          <div className="mt-0">
            <Card className="user-profile-list" style={{ marginTop: '0px' }}>
              <Card.Body className="p-0">
                <Row className="mb-5">
                  <Col sm={7}>
                    <div className="fieldset">
                      <div className="legend text-dark" style={{ fontSize: '13px' }}>
                        New Transfer Request
                      </div>

                      <Row>
                        <Col md={3}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md small-fonts" htmlFor="fromShopCode">
                              <small className="text-danger">* </small>Requesting Shop#
                            </label>
                            <input
                              type="text"
                              className="form-ins-input-s input1 readonly"
                              name="fromShopCode"
                              placeholder="Click to Search"
                              disabled={selectedStocks.length > 0}
                              value={fromShopCode}
                              readOnly
                              onClick={() => showFromShopModal()}
                            />
                          </div>
                        </Col>
                        <Col md={3}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md small-fonts" htmlFor="quantityrequested">
                              <small className="text-danger"> </small>Shop Name
                            </label>
                            <input
                              type="text"
                              className="form-ins-input-s input1 readonly"
                              name="quantityrequested"
                              value={fromShopName}
                              //   onChange={(e) => setQtyRequested(e.target.value)}
                              readOnly
                            // disabled={enableToShop}
                            />
                          </div>
                        </Col>
                        <Col md={3}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md small-fonts" htmlFor="toShopCode">
                              <small className="text-danger">* </small>From Shop#
                            </label>
                            <input
                              type="text"
                              className="form-ins-input-s input1 readonly"
                              name="toShopCode"
                              placeholder="Click to Search"
                              value={toShopCode}
                              // onChange={(e) => setQtyRequested(e.target.value)}
                              disabled={selectedStocks.length > 0}
                              readOnly
                              onClick={() => showToShopModal()}
                            />
                            {/* <input
                              style={{ backgroundColor: '#48b559', color: 'white', fontSize: '10px' }}
                              type="button"
                              className="form form-control form-control-sm btn-sm btn-round"
                              id="searchToShopButton"
                              name="searchToShopButton"
                              value="Search Shop"
                             
                              onClick={() => showToShopModal()}
                              disabled={enableToShop}
                            /> */}
                          </div>
                        </Col>
                        <Col md={3}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md small-fonts" htmlFor="quantityrequested">
                              <small className="text-danger"> </small>Shop Name
                            </label>
                            <input
                              type="text"
                              className="form-ins-input-s input1 readonly"
                              name="toShopName"
                              //min={1}
                              value={toShopName}
                              // onChange={(e) => setQtyRequested(e.target.value)}
                              readOnly
                            // disabled={enableToShop}
                            />
                          </div>
                        </Col>
                      </Row>
                      <Row>
                        <Col md={2}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md small-fonts" htmlFor="quantityrequested">
                              <small className="text-danger"> </small>Code
                            </label>
                            <input
                              type="text"
                              className="form-ins-input-s input1 readonly"
                              name="quantityrequested"
                              placeholder="Click to Search"
                              value={stockCode}
                              readOnly
                              onClick={() => searchStock()}
                            />
                          </div>
                        </Col>
                        <Col md={4}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md small-fonts" htmlFor="quantityrequested">
                              <small className="text-danger"> </small>Stock Name
                            </label>
                            <input
                              type="text"
                              className="form-ins-input-s input1 readonly"
                              name="quantityrequested"
                              value={stockName}
                              readOnly
                            //  onChange={(e)=>setQtyRequested(e.target.value)}
                            />
                          </div>
                        </Col>
                        <Col md={3}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md small-fonts" htmlFor="availableQuantity">
                              <small className="text-danger"></small>Available
                            </label>
                            <input
                              type="number"
                              className="form-ins-input-s input1 readonly"
                              name="availableQuantity"
                              min={1}
                              value={availableQuantity}
                              //onChange={(e) => setQtyRequested(e.target.value)}
                              readOnly
                            />
                          </div>
                        </Col>

                        <Col md={3}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md small-fonts" htmlFor="quantityrequested">
                              <small className="text-danger">* </small>Requested
                            </label>
                            <input
                              type="number"
                              className="form-ins-input-s input1"
                              name="quantityrequested"
                              min={1}
                              value={qtyRequested}
                              onChange={(e) => setQtyRequested(e.target.value)}
                            // disabled={enableToShop}
                            />
                          </div>
                        </Col>

                      </Row>
                      <Row className="mb-1 mt-3">
                        <Col sm={6}>
                          <input
                            style={{ backgroundColor: '#3832a8', color: 'white' }}
                            type="button"
                            className="form form-control form-control-sm btn-sm btn-round"
                            id="searchToShopButton"
                            name="searchToShopButton"
                            value=" + Add to List"
                            onClick={() => addToList()}
                          //disabled={enableToShop}
                          />
                        </Col>
                        <Col sm={6}>
                          <input
                            style={{ backgroundColor: '#6b1812', color: 'white' }}
                            type="button"
                            className="form form-control form-control-sm btn-sm btn-round"
                            id="searchToShopButton"
                            name="searchToShopButton"
                            value="Reset"
                            onClick={() => resetStocks()}
                          //disabled={enableToShop}
                          />
                        </Col>
                      </Row>
                    </div>
                  </Col>
                  <Col sm={5}>
                    <Row className="mt-0">
                      <Col md={12}>
                        <div className="fieldset">
                          <div className="legend text-dark" style={{ fontSize: '12px' }}>
                            Selected Items
                          </div>
                          <Row>
                            <Col sm={12}>
                              <DataTable
                                columns={orderReqColumns}
                                data={selectedStocks}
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
                                customStyles={estilos}
                              ></DataTable>
                            </Col>
                          </Row>
                          <Row className="mt-2">
                            <Col sm={3}>
                              <div className="button-container  mb-3">
                                <Button
                                  type="button"
                                  className="ins-btn-main-blue-lt mb-0  mt-0 mx-1 "
                                  disabled={isSubmitting}
                                  onClick={() => submitRequests()}
                                >
                                  {isSubmitting ? 'Submitting....' : 'Submit'}
                                </Button>
                              </div>
                            </Col>
                          </Row>
                        </div>
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mt-2 mx-2">
                  <card className="user-profile user-card mb-0 p-0 ">
                    <Col md={12} className="mt-md-0">
                      <ul className="nav nav-tabs profile-tabs nav-fill mt-1" id="myTab" role="tablist">
                        <li className="nav-item">
                          <Link
                            to="#"
                            className={`tab-fonts ${activeProfileTab === 'home' ? profileTabActiveClass : profileTabClass}`}
                            onClick={() => {
                              setActiveProfileTab('home');
                            }}
                            id="home-tab"
                          >
                            <i className="feather icon-more-horizontal mr-2 px-2" />
                            Incoming
                          </Link>
                        </li>

                        <li className="nav-item">
                          <Link
                            to="#"
                            className={`tab-fonts ${activeProfileTab === 'processreq' ? profileTabActiveClass : profileTabClass}`}
                            onClick={() => {
                              setActiveProfileTab('processreq');
                            }}
                            id="processreq"
                          >
                            <i className="feather icon-arrow-down mr-2 px-2" />
                            Approved Incoming
                          </Link>
                        </li>
                        <li className="nav-item">
                          <Link
                            to="#"
                            className={`tab-fonts ${activeProfileTab === 'rejectedRequests' ? profileTabActiveClass : profileTabClass}`}
                            onClick={() => {
                              setActiveProfileTab('rejectedRequests');
                            }}
                            id="rejectedRequests"
                          >
                            <i className="feather icon-arrow-down mr-2 px-2" />
                            Rejected
                          </Link>
                        </li>
                        <li className="nav-item">
                          <Link
                            to="#"
                            className={`tab-fonts ${activeProfileTab === 'unprocessed' ? profileTabActiveClass : profileTabClass}`}
                            onClick={() => {
                              setActiveProfileTab('unprocessed');
                            }}
                            id="unprocessed"
                          >
                            <i className="feather icon-arrow-down-circle mr-2 px-2" />
                            Outgoing
                          </Link>
                        </li>
                        <li className="nav-item">
                          <Link
                            to="#"
                            className={`tab-fonts ${activeProfileTab === 'approvedOutgoing' ? profileTabActiveClass : profileTabClass}`}
                            onClick={() => {
                              setActiveProfileTab('approvedOutgoing');
                            }}
                            id="approvedOutgoing"
                          >
                            <i className="feather icon-arrow-down-circle mr-2 px-2" />
                            Approved Outgoing
                          </Link>
                        </li>
                        <li className="nav-item">
                          <Link
                            to="#"
                            className={`tab-fonts ${activeProfileTab === 'cancelled' ? profileTabActiveClass : profileTabClass}`}
                            onClick={() => {
                              setActiveProfileTab('cancelled');
                            }}
                            id="cancelled"
                          >
                            <i className="feather icon-arrow-down-circle mr-2 px-2" />
                            Cancelled
                          </Link>
                        </li>
                      </ul>
                    </Col>
                  </card>
                </Row>
              </Card.Body>
            </Card>

            <div className="tab-content">
              <div className={activeProfileTab === 'home' ? profilePanActiveClass : profilePanClass} id="home">
                <div>
                  <RequestsAwaitingApproval />
                </div>
              </div>

              <div className={activeProfileTab === 'processreq' ? profilePanActiveClass : profilePanClass} id="processreq">
                <div>
                  <ApprovedTransferRequests />
                </div>
              </div>

              <div className={activeProfileTab === 'rejectedRequests' ? profilePanActiveClass : profilePanClass} id="rejectedRequests">
                <div>
                  <RejectedTransferRequests />
                </div>
              </div>

              <div className={activeProfileTab === 'unprocessed' ? profilePanActiveClass : profilePanClass} id="unprocessed">
                <div>
                  <UnProcessedRequests />
                </div>
              </div>

              <div className={activeProfileTab === 'approvedOutgoing' ? profilePanActiveClass : profilePanClass} id="approvedOutgoing">
                <div>
                  <ApprovedTransOutferRequests />
                </div>
              </div>

              <div className={activeProfileTab === 'cancelled' ? profilePanActiveClass : profilePanClass} id="cancelled">
                <div>
                  <CancelledTransferRequests />
                </div>
              </div>
            </div>
          </div>

          {stockModal === true ? (
            <Modal
              size="lg"
              show={stockModal}
              onHide={() => {
                setStockModal(false);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">Stock Items</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Row className="mt-3">
                  <Col sm={12}>
                    <DataTable
                      columns={stockColumns}
                      data={fillCompanyStocks}
                      progressPending={loading}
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
                      subHeaderAlign="left"
                      subHeaderComponent={
                        <div className="col-md-6 text-end">
                          <input
                            type="text"
                            className="form-control text-end"
                            placeholder="Search..."
                            style={{}}
                            autoFocus
                            value={searchStocks}
                            onChange={(e) => setSearchStocks(e.target.value)}
                          />
                        </div>
                      }
                      customStyles={estilos}
                    ></DataTable>
                  </Col>
                </Row>
              </Modal.Body>
            </Modal>
          ) : (
            ''
          )}
        </>
  

      {fromShopModal === true ? (
        <Modal
          size="lg"
          show={fromShopModal}
          onHide={() => {
            setFromShopModal(false);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6"></Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row>
              <Col md={10} className="mt-md-4">
                <DataTable
                  columns={fromShopColumns}
                  data={fillSelectedFromShop}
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
                      value={searchSelectedFromShop}
                      onChange={(e) => setSearchSelectedFromShop(e.target.value)}
                    />
                  }
                //customStyles={estilos}
                ></DataTable>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer></Modal.Footer>
        </Modal>
      ) : (
        ''
      )}

      {toShopModal === true ? (
        <Modal
          size="lg"
          show={toShopModal}
          onHide={() => {
            setToShopModal(false);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6"></Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row>
              <Col md={10} className="mt-md-4">
                <DataTable
                  columns={toShopColumns}
                  data={fillSelectedToShop}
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
                      value={searchSelectedToShop}
                      onChange={(e) => setSearchSelectedToShop(e.target.value)}
                    />
                  }
                //customStyles={estilos}
                ></DataTable>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer></Modal.Footer>
        </Modal>
      ) : (
        <>
        
        </>
      )}
    </React.Fragment>
  );
};

export default TransferRequests;
