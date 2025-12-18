import React, { useState, useEffect, useCallback } from 'react';
import DatePicker from 'react-datepicker';
import { Row, Col, Card, Button, Modal } from 'react-bootstrap';
import { NavLink } from 'react-router-dom';
import moment from 'moment';
import useAuth from '../../hooks/useAuth';
import '../custom.scss';
import 'react-datepicker/dist/react-datepicker.css';
import CsvDownloader from 'react-csv-downloader';
import DataTable from 'react-data-table-component';
import UserService from '../../services/user-service';

const AdminSalesByShop = () => {
  const { user, logout } = useAuth();

  const [userSales, setUserSales] = useState([]);
  const [userShops, setUserShops] = useState([]);
  const [startDate, setStartDate] = useState();
  const [lastDate, setLastDate] = useState(new Date());
  const [shopData, setShopData] = useState([]);
  const [viewModal, setViewModal] = useState(false);
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const [search, setSearch] = useState('');
  const [search1, setSearch1] = useState('');
  const [fillRecords, setFillRecoreds] = useState([]);
  const [searchRecords, setSearchRecords] = useState([]);
  const [selectedStocks, setSelectedStocks] = useState([]);
  const [itemId, setItemId] = useState(0);
  const [currPending, setCurrPending] = useState([]);
  const [viewAll, setViewAll] = useState(false);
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

  let maximumDate = new Date();

  const getShopSales = (branch_code) => {
    UserService.getAdminSalesByShop(cmpId, branch_code, moment(startDate).format('DD-MM-YYYY'), moment(lastDate).format('DD-MM-YYYY'))
      .then((response) => {
        setUserSales(response.data);
        setSearchRecords(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
    setViewModal(false);
  };

  const getAllSales = () => {
    let arr1=[];
    var i;
    for (i = 0; i < selectedStocks.length; i++) {
    UserService.getAdminSalesByShop(cmpId,  selectedStocks[i].branchcode, moment(startDate).format('DD-MM-YYYY'), moment(lastDate).format('DD-MM-YYYY'))
      .then((response) => {
       
        Array.prototype.push.apply(arr1,response.data); 
        setUserSales(arr1);
        setSearchRecords(arr1);
        // setUserSales(response.data,  ...userSales);
        // setSearchRecords(response.data,  ...userSales);
      })
      .catch((e) => {
        console.log(e);
      });
    }
    setViewAll(false);
  };
console.log(userSales)

  const getData = (shopNo, shopName) => {
    let shopData = [shopNo, shopName];
    setShopData((item) => [1, ...shopData]);
    setViewModal(true);
    let d = new Date();
    d.setDate(d.getDate() - 5);
    setStartDate(d);
    setLastDate(new Date());
  };

  const viewSales = () => {

    setViewAll(true);
    let d = new Date();
    d.setDate(d.getDate() - 5);
    setStartDate(d);
    setLastDate(new Date());
  };

  const getUserShops = () => {
    UserService.getAllShops(cmpId)
      .then((response) => {
        setUserShops(response.data);
        setFillRecoreds(response.data);
        setViewModal(false);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const setPrevDate = () => {
    let d = new Date();
    d.setDate(d.getDate() - 5);
    setStartDate(d);
  };

  useEffect(() => {
    getUserShops();
    setPrevDate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const result = userShops.filter((item) => {
      if (!search.includes('\\')) {
        return (
          item.branch_CODE.toString().toLowerCase().match(search.toLowerCase()) ||
          (item.branch_NAME && item.branch_NAME.toLowerCase().match(search.toLowerCase()))
        );
      } else return '';
    });
    setFillRecoreds(result);
  }, [search, userShops]);

  useEffect(() => {
    const result = userSales.filter((item) => {
      if (!search1.includes('\\')) {
        return item.branchname && item.branchname.toLowerCase().match(search1.toLowerCase());
      } else return '';
    });
    setSearchRecords(result);
  }, [search1, userSales]);

  const addStockColumns = [
    {
      name: 'Branch Code',
      selector: (row) => row.branchcode,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Branch Name',
      selector: (row) => row.branchname,
      sortable: true,
      width: '18rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Select',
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

  const columns = [
    {
      id: 'branchcode',
      displayName: 'Branch Code'
    },
    {
      id: 'branchname',
      displayName: 'Branch Name'
    },
    {
      id: 'collectiondate',
      displayName: 'Collection Date'
    },
    {
      id: 'approveddate',
      displayName: 'Submission Date'
    },
    {
      id: 'cashsale',
      displayName: 'Cash Sale'
    },
    {
      id: 'hpsale',
      displayName: 'HP Sale'
    },
    {
      id: 'cssale',
      displayName: 'CS Sale'
    },
    {
      id: 'totalsale',
      displayName: 'Total Sale'
    },
    {
      id: 'deposit',
      displayName: 'Deposit'
    },
    {
      id: 'installment',
      displayName: 'Installment'
    },
    {
      id: 'cashcollection',
      displayName: 'Cash Collection'
    },
    {
      id: 'totalcollection',
      displayName: 'Total Collection'
    }
  ];

  const PQColumns = [
    {
      name: 'Branch Code',
      selector: (row) => row.branchcode,
      sortable: true,
      style: { justifyContent: 'left' }
    },
    {
      name: 'Branch Name',
      selector: (row) => row.branchname,
      sortable: true,
      style: { justifyContent: 'left' }
    },
    {
      name: 'Collection Date',
      selector: (row) => row.collectiondate,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Submission Date',
      selector: (row) => row.approveddate,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Cash Sale',
      selector: (row) => row.cashsale,
      sortable: true,
      style: { justifyContent: 'center' }
    },
    {
      name: 'Hire Purchase Sale',
      selector: (row) => row.hpsale,
      sortable: true,
      width: '9rem',
      style: { justifyContent: 'center' }
    },
    {
      name: 'CS Sale',
      selector: (row) => row.cssale,
      sortable: true,
      style: { justifyContent: 'center' }
    },
    {
      name: 'Total Sale',
      selector: (row) => row.totalsale,
      sortable: true,
      style: { justifyContent: 'center' }
    },
    {
      name: 'Deposit',
      selector: (row) => row.deposit,
      sortable: true,
      style: { justifyContent: 'center' }
    },
    {
      name: 'Installment',
      selector: (row) => row.installment,
      sortable: true,
      style: { justifyContent: 'center' }
    },
    {
      name: 'Cash Collection',
      selector: (row) => row.cashcollection,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'center' }
    },
    {
      name: 'Total Collection',
      selector: (row) => row.totalcollection,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'center' }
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

  const shop_columns = [
    {
      name: 'Shop No',
      selector: (row) => row.branch_CODE,
      sortable: true,
      width: '5rem',
      style: { justifyContent: 'left', marginLeft: '5px' }
    },
    {
      name: 'Branch Name',
      selector: (row) => row.branch_NAME,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left', marginLeft: '5px' }
    },
    {
      name: 'Capture',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => getData(row.branch_CODE, row.branch_NAME)}
          >
            View Sales
          </Button>
          <Button
            variant={'outline-primary'}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => getStockCodeDetails(row)}
          >
            Add to List
          </Button>
        </div>
      )
    }
  ];

  const getStockCodeDetails = (row) => {


    if (row) {
   
      if ((selectedStocks.filter((a) => a.branchcode === row.branch_CODE)).length) {
       // setSelectedStocks(selectedStocks.filter((a) => a.branchcode !== row.branch_CODE));
      } else {
        setSelectedStocks([{ addedId: itemId, branchcode: row.branch_CODE, branchname: row.branch_NAME }, ...selectedStocks]);
      }

      setItemId(itemId + 1);
    } else return
  };

  const removeItem = (row) => {


    if (row) {
   
      if ((selectedStocks.filter((a) => a.branchcode === row.branchcode)).length) {
        setSelectedStocks(selectedStocks.filter((a) => a.branchcode !== row.branchcode));
      } else {
       // setSelectedStocks([{ addedId: itemId, branchcode: row.branch_CODE, branchname: row.branch_NAME }, ...selectedStocks]);
      }
    } else return
  };
  

  // console.warn(selectedStocks);

  // const getStockCodeDetails = useCallback((row, index) => {

  //   setItemId(itemId + 1);
  //   return setSelectedStocks([{ addedId: itemId, branchcode: row.branch_CODE, branchname: row.branch_NAME }, ...selectedStocks]);
  // }, []);

  const saveDetails = () => {
    // let combId = 1;
    // let quotedate = moment(startDate).format('DD-MMM-YYYY');
    var i;
    for (i = 0; i < selectedStocks.length; i++) {
      var data = {
        branchcode: selectedStocks[i].branchcode
      };
      UserService
        .postQuoteDetails(data)
        .then((response) => {
          console.log(response.data)

        })
        .catch((e) => {});
    }
  };

  return (
    <React.Fragment>
      {user && user?.accessToken ? (
        <>
          <Row>
            <Card className="user-profile-list">
              <Card.Body className="p-0">
                <Row>
                  <Col sm={6}>
                    <DataTable
                      columns={shop_columns}
                      data={fillRecords}
                      dense
                      fixedHeader
                      pagination
                      paginationPerPage={5}
                      paginationRowsPerPageOptions={[5, 10, 15]}
                      striped
                      highlightOnHover
                      // selectableRows
                      // selectableRowsSingle
                      // selectableRowsHighlight
                      // onSelectedRowsChange={(row) => getStockCodeDetails(row)}
                      bordered
                      size="sm"
                      subHeader
                      subHeaderComponent={
                        <input
                          type="text"
                          className="form-control w-25"
                          placeholder="Search..."
                          autoFocus
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                      }
                      customStyles={estilos}
                    ></DataTable>
                  </Col>
                  <Col sm={6}>
                    <div className="fieldset">
                      <div className="legend text-dark" style={{ fontSize: '13px' }}>
                        Selected Shops
                      </div>
                      <Row></Row>
                      <Row>
                        <Col sm={12}>
                          <DataTable
                            columns={addStockColumns}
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
                            subHeaderComponent={
                              <Button
                              variant={'outline-primary'}
                              className="text-capitalize text-small mx-1"
                              size="sm"
                              style={{ fontSize: '10px' }}
                              onClick={() => viewSales()}
                            >
                              View Sales
                            </Button>
                            }
                            customStyles={estilos}
                          ></DataTable>
                        </Col>
                      </Row>
                    </div>
                  </Col>
                </Row>



                <Row className="mt-3">
                  <Col sm={12}>
                    <DataTable
                      columns={PQColumns}
                      data={searchRecords}
                      dense
                      fixedHeader
                      pagination
                      striped
                      highlightOnHover
                      bordered
                      size="sm"
                      subHeader
                      subHeaderAlign="left"
                      subHeaderComponent={
                        <div className="row w-100">
                          <div className="col-md-6 text-start">
                            <CsvDownloader
                              style={{ fontSize: '15px', backgroundColor: 'grey', color: 'white', marginLeft: '0px' }}
                              filename={"ShopSales" + moment(new Date()).format('DDMMYYYYHHmm')}
                              extension=".csv"
                              separator=","
                              columns={columns}
                              datas={searchRecords}
                              text="Export csv"
                            />
                          </div>
                          <div className="col-md-6 text-end">
                            <input
                              type="text"
                              className="form-control text-end"
                              placeholder="Search..."
                              style={{}}
                              autoFocus
                              value={search1}
                              onChange={(e) => setSearch1(e.target.value)}
                            />
                          </div>
                        </div>
                      }
                      customStyles={estilos}
                    ></DataTable>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Row>
          {viewModal === true ? (
            <Modal
              size="lg"
              show={viewModal}
              onHide={() => {
                setViewModal(false);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">View Sales</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Row>
                  <Col sm={12}>
                    <div className="form-group fill pb-2">
                      <input type="text" className="form-control form-control-sm" id="saleId" name="saleId" value={shopData[1]} hidden />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={2}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="collectDate">
                        First Date:
                      </label>
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <DatePicker
                        type="text"
                        className="form-control form-control-sm"
                        name="collectDate"
                        id="collectDate"
                        showIcon
                        dateFormat="dd/MM/yyyy"
                        maxDate={maximumDate}
                        selected={startDate}
                        onChange={(date, e) => {
                          setStartDate(date);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={2}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="lastDate">
                        Last Date:
                      </label>
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <DatePicker
                        type="text"
                        className="form-control form-control-sm"
                        name="lastDate"
                        id="lastDate"
                        showIcon
                        dateFormat="dd/MM/yyyy"
                        maxDate={maximumDate}
                        selected={lastDate}
                        onChange={(date, e) => {
                          setLastDate(date);
                        }}
                      />
                    </div>
                  </Col>
                </Row>
              </Modal.Body>
              <Modal.Footer>
                <Button
                  className="btn btn-primary"
                  onClick={(event) => {
                    getShopSales(shopData[1]);
                  }}
                >
                  View Sales
                </Button>
              </Modal.Footer>
            </Modal>
          ) : (
            ''
          )}


{viewAll === true ? (
            <Modal
              size="lg"
              show={viewAll}
              onHide={() => {
                setViewAll(false);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">View Sales</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Row>
                  <Col sm={12}>
                    <div className="form-group fill pb-2">
                      <input type="text" className="form-control form-control-sm" id="saleId" name="saleId" value={shopData[1]} hidden />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={2}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="collectDate">
                        First Date:
                      </label>
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <DatePicker
                        type="text"
                        className="form-control form-control-sm"
                        name="collectDate"
                        id="collectDate"
                        showIcon
                        dateFormat="dd/MM/yyyy"
                        maxDate={maximumDate}
                        selected={startDate}
                        onChange={(date, e) => {
                          setStartDate(date);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={2}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="lastDate">
                        Last Date:
                      </label>
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <DatePicker
                        type="text"
                        className="form-control form-control-sm"
                        name="lastDate"
                        id="lastDate"
                        showIcon
                        dateFormat="dd/MM/yyyy"
                        maxDate={maximumDate}
                        selected={lastDate}
                        onChange={(date, e) => {
                          setLastDate(date);
                        }}
                      />
                    </div>
                  </Col>
                </Row>
              </Modal.Body>
              <Modal.Footer>
                <Button
                  className="btn btn-primary"
                  onClick={getAllSales}
                >
                  View Sales
                </Button>
              </Modal.Footer>
            </Modal>
          ) : (
            ''
          )}

        </>
      ) : (
        <>
        <div className="form-group pb-2 fill">
          <input
            style={{ backgroundColor: '#48b559', color: 'white', fontSize: '12px' }}
            type="button"
            className="form form-control form-control-sm btn-sm btn-round"
            id="searchToShopButton"
            name="searchToShopButton"
            value="Your session has expired. Click the button to logout and login afresh"
            onClick={() => handleLogout()}
  
          />
        </div>
      </>
      )}
    </React.Fragment>
  );
};

export default AdminSalesByShop;
