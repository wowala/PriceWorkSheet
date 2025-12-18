import React, { useState, useEffect } from 'react';
import DatePicker from "react-datepicker";
import { Row, Col, Card, Button, Modal } from 'react-bootstrap';
import DataTable from 'react-data-table-component';
import { NavLink } from 'react-router-dom';
import moment from 'moment';
import useAuth from '../../hooks/useAuth';
import '../custom.scss';
import "react-datepicker/dist/react-datepicker.css";
import UserService from '../../services/user-service';


//import SaleModal from './SaleModal';


const ViewSales = () => {

  const initialState = {
    cashSales: 0,
    hpSales: 0,
    csSales: 0,
    cashDeposit: 0,
    installment: 0,
    cashCollection: 0,
  }

  const { user, logout } = useAuth();
  const [saleModal, setSaleModal] = useState(false);
  const [sameUserModal, setSameUserModal] = useState(false);
  const [approveModal, setApproveModal] = useState(false);
  const [shopData, setShopData] = useState([]);
  const [userSales, setUserSales] = useState([]);
  const [daySales, setDaySales] = useState([]);
  const [startDate, setStartDate] = useState(new Date());
  const [shopSales, setShopSales] = useState(initialState);
  const [totalSale, setTotalSale] = useState(0);
  const [hideLine, setHideLine] = useState('hidden');
  const [hideRequired, setHideRequired] = useState('hidden');
  const [hideTotal, setHideTotal] = useState('hidden');
  const [totalCollection, setTotalCollection] = useState(0);
  const [success, setSuccess] = useState('hidden');
  const [fail, setFail] = useState('hiddlen');
  const [failerror, setFailerror] = useState('');
  const [salesId, setSalesId] = useState();
  const [deleteSaleModal, setDeleteSaleModal] = useState(false);
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const [search, setSearch] = useState('');
  const [fillRecords, setFillRecoreds] = useState([]);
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

  const getUserSales = () => {
    UserService.getPendingSales(cmpId, user?.id)
      .then((response) => {
        setUserSales(response.data);
        setFillRecoreds(response.data)

      })
      .catch((e) => {
        console.log(e);
      });
  };

  const getDaySales = async (branch, collectiondate, cmp_id) => {
    let DateOfSale = moment(collectiondate).format("MM-DD-YYYY");
    await UserService.getDaySales(branch, DateOfSale, cmp_id)
      .then((response) => {
        setDaySales(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const handleSubmit = (event, branch_code, collection_date, cmp_id) => {
    event.preventDefault();

    getDaySales(branch_code, collection_date, cmp_id);
    setHideLine('hidden');
    setHideRequired('hidden');
    setFail('hidden');
    setSuccess('hidden');

    if (daySales.length !== 0) {

      setHideLine('');
    }
    else {
      if (shopSales.cashSales === '' || shopSales.hpSales === '' || shopSales.csSales === '' ||
        shopSales.cashDeposit === '' || shopSales.installment === '' || shopSales.cashCollection === '') {
        setHideRequired('');
      }

      else {
        updateSales()
      }

    }
  };

  const deleteSales = (event, saleId) => {
    event.preventDefault();
    saleDeletion(saleId);
  };

  const updateSales = (messages) => {
    var data = {
      saleId: shopData[1],
      branchCode: shopData[2],
      collectionDate: new Date(startDate),
      cashSale: shopSales.cashSales,
      hpSale: shopSales.hpSales,
      csSale: shopSales.csSales,
      totalSale: totalSale,
      deposit: shopSales.cashDeposit,
      installment: shopSales.installment,
      cashCollection: shopSales.cashCollection,
      totalCollection: totalCollection,
      createdBy: shopData[4],
      createdDate: new Date(shopData[5]),
      status: 'PENDING',
      cmpId: cmpId,
      shopName: shopData[3],
      modifiedBy: user?.id
    };

    UserService.putSale(shopData[1], data)
      .then((response) => {
        setSaleModal(false);
        window.location.reload(true);
        setSuccess('');

      })
      .catch((e) => {
        setSaleModal(false);
        setFail('');
        setFailerror(e);

      });
  };

  const saleApproval = (event, saleId) => {
    event.preventDefault();
    var data = {
      saleId: shopData[1],
      branchCode: shopData[2],
      collectionDate: new Date(startDate),
      cashSale: shopSales.cashSales,
      hpSale: shopSales.hpSales,
      csSale: shopSales.csSales,
      totalSale: totalSale,
      deposit: shopSales.cashDeposit,
      installment: shopSales.installment,
      cashCollection: shopSales.cashCollection,
      totalCollection: totalCollection,
      createdBy: shopData[4],
      createdDate: new Date(shopData[5]),
      status: 'APPROVED',
      cmpId: cmpId,
      shopName: shopData[3],
      modifiedBy: user?.id,
      approvedBy: user?.id,
      approvedDate: new Date()
    };
    UserService.putSale(saleId, data)
      .then((response) => {
        setApproveModal(false);
        window.location.reload(true);
        setSuccess('');

      })
      .catch((e) => {
        setSaleModal(false);
        setFail('');
        setFailerror(e);

      });
  };

  const saleDeletion = (saleId) => {
    UserService.delSale(saleId)
      .then((response) => {
        setDeleteSaleModal(false);
        window.location.reload(true);
        setSuccess('');

      })
      .catch((e) => {
        setSaleModal(false);
        setFail('');
        setFailerror(e);

      });
  };

  useEffect(() => {
    getUserSales();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const result = userSales.filter((item) => {
      if (!search.includes('\\')) {
        return (
          item.branchname && item.branchname.toLowerCase().match(search.toLowerCase())

        );
      } else return '';
    });
    setFillRecoreds(result);
  }, [search, userSales]);


  const getData = (saleId, branchCode, shopName, collectionDate, cashSale, hpSale, csSale, totalSale,
    deposit, installment, cashCollection, totalCollection, createdBy, createdDate) => {
    setShopData([]);
    let shopData = [saleId, branchCode, shopName, createdBy, createdDate];
    setStartDate(new Date(collectionDate))
    setShopData(item => [1, ...shopData]);
    setSaleModal(true);
    setShopSales(initialState);
    const newState = {
      cashSales: cashSale,
      hpSales: hpSale,
      csSales: csSale,
      cashDeposit: deposit,
      installment: installment,
      cashCollection: cashCollection
    }
    setShopSales(newState);
    setDaySales([]);
    setTotalSale(totalSale);
    setTotalCollection(totalCollection);
    setHideLine('hidden');
    setHideRequired('hidden');
    setHideTotal('hidden');
  }
  const approveSale = (saleId, branchCode, shopName, collectionDate, cashSale, hpSale, csSale, totalSale,
    deposit, installment, cashCollection, totalCollection, createdBy, createdDate) => {

    setSameUserModal(false);
    setApproveModal(false);


    setShopData([]);
    let shopData = [saleId, branchCode, shopName, createdBy, createdDate];
    setStartDate(new Date(collectionDate))
    setShopData(item => [1, ...shopData]);
    setShopSales(initialState);
    const newState = {
      cashSales: cashSale,
      hpSales: hpSale,
      csSales: csSale,
      cashDeposit: deposit,
      installment: installment,
      cashCollection: cashCollection
    }
    setShopSales(newState);
    setDaySales([]);
    setTotalSale(totalSale);
    setTotalCollection(totalCollection);
    setApproveModal(true);
    setSalesId(saleId);

  };

  const deleteSale = (saleId) => {

    setDeleteSaleModal(true);
    setSalesId(saleId);
  }

  const handleInputChange = (e) => {
    e.preventDefault();
    setDaySales([])
    const { name, value } = e.target;
    setShopSales({ ...shopSales, [name]: value });
    getDaySales(shopData[1], startDate, cmpId);

  };
  const updateSaleData = (e) => {
    e.preventDefault();
    setDaySales([])
    getDaySales(shopData[2], startDate, cmpId);

  };

  const calculateTotals = (e, val) => {
    const { name } = e.target;

    if (name === 'cashSales') {
      let totSales = Number(val) + Number(shopSales.hpSales) + Number(shopSales.csSales);
      setTotalSale(totSales);
    }
    if (name === 'hpSales') {
      let totSales = Number(val) + Number(shopSales.cashSales) + Number(shopSales.csSales);
      setTotalSale(totSales);
    }
    if (name === 'csSales') {
      let totSales = Number(val) + Number(shopSales.cashSales) + Number(shopSales.hpSales);
      setTotalSale(totSales);
    }


    if (name === 'cashDeposit') {
      let totCollection = Number(val) + Number(shopSales.cashCollection) + Number(shopSales.installment);
      setTotalCollection(totCollection);
    }

    if (name === 'installment') {
      let totCollection = Number(val) + Number(shopSales.cashCollection) + Number(shopSales.cashDeposit);
      setTotalCollection(totCollection);
    }

    if (name === 'cashCollection') {
      let totCollection = Number(val) + Number(shopSales.installment) + Number(shopSales.cashDeposit);
      setTotalCollection(totCollection);
    }
  };

  const PQColumns = [
    {
      name: 'Branch Name',
      selector: (row) => row.branchname,
      sortable: true,
      style: { justifyContent: 'left' }
    },
    {
      name: 'Collection Date',
      selector: (row) => moment(row.collectiondate).format('DD/MM/YYYY'),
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
    },
    {
      name: 'Action',
      width: '12rem',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className="btn btn-sm btn-primary btn_white mx-1"
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => getData(row.saleid, row.branchcode, row.branchname, row.collectiondate, row.cashsale,
              row.hpsale, row.cssale, row.totalsale, row.deposit, row.installment, row.cashcollection,
              row.totalcollection, row.createdby, row.createddate)}
          >
            Edit
          </Button>
          <Button
            variant={'outline-primary'}
            className="btn btn-sm btn-success btn_white"
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => approveSale(row.saleid, row.branchcode, row.branchname, row.collectiondate, row.cashsale,
              row.hpsale, row.cssale, row.totalsale, row.deposit, row.installment, row.cashcollection,
              row.totalcollection, row.createdby, row.createddate)}
          >
            Approve
          </Button>
          <Button
            variant={'outline-primary'}
            className="btn btn-sm btn-danger btn_white mx-1"
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => deleteSale(row.saleid)}
          >
            Delete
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
      {currUser&&currUser?.id ? (
        <>
          <Row>
            <Card className="user-profile-list">
              <Card.Body className="p-0">
                <Row>
                  <Col sm={12}>
                    <p style={{ color: 'green', fontSize: 10 }} hidden={success}>Sale data updated successfully</p>
                  </Col>
                </Row>
                <Row>
                  <Col sm={12}>
                    <p style={{ color: 'red', fontSize: 10 }} hidden={fail}>Failed to update  because of: {failerror}</p>
                  </Col>
                </Row>
                <Row>
                  <Col sm={12}>
                    <DataTable
                      columns={PQColumns}
                      data={fillRecords}
                      dense
                      fixedHeader
                      pagination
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
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                      }
                      customStyles={estilos}
                    ></DataTable>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Row>
          {saleModal === true ?
            <Modal
              size="lg"
              show={saleModal}
              onHide={() => {
                setSaleModal(false);
                // setCustomer(initialState);
              }}
              backdrop="static">
              <Modal.Header closeButton>
                <Modal.Title as="h6">EDIT SALE</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <div>
                  <div className=' card p-3' >
                    <Card className="user-profile-list">
                      <Card.Body className="p-2">
                        <div className="fieldset">
                          <div className="legend text-dark" style={{ fontSize: '13px' }}>
                            INFO
                          </div>
                          <Row>
                            <Col sm={12}>
                              <div className="form-group fill pb-2">
                                <input
                                  type="text"
                                  className="form-control form-control-sm"
                                  id="saleId"
                                  name="saleId"
                                  value={shopData[1]}
                                  hidden
                                />
                              </div>
                            </Col>
                          </Row>
                          <Row>
                            <Col sm={5}>
                              <div className="form-group fill pb-2">
                                <Row>

                                  <Col sm={1}>

                                    <label className="lb-md" htmlFor="collectDate">
                                      DATE
                                    </label>

                                  </Col>
                                </Row>
                                <Row>
                                  <Col sm={12}>

                                    <DatePicker
                                      type="text"
                                      className="form-control form-control-sm"
                                      name="collectDate"
                                      id="collectDate"
                                      showIcon
                                      dateFormat="dd/MM/yyyy"
                                      maxDate={startDate}
                                      minDate={startDate}
                                      selected={startDate} onChange={(date, e) => { setStartDate(date); updateSaleData(e) }} />

                                  </Col>
                                </Row>
                              </div>

                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md" htmlFor="shopNo">
                                  SHOP NO
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-control-sm"
                                  id="shopNo"
                                  name="shopNo"
                                  value={shopData[2]}
                                  placeholder="Shop No"
                                  readOnly="true"
                                />
                              </div>
                            </Col>
                            <Col sm={4}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md" htmlFor="shopName">
                                  SHOP NAME
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-control-sm"
                                  id="shopName"
                                  name="shopName"
                                  value={shopData[3]}
                                  placeholder="Shop name"
                                  readOnly="true"
                                />
                              </div>
                            </Col>

                          </Row>
                        </div>
                        <div className="fieldset mt-3">
                          <div className="legend text-dark" style={{ fontSize: '13px' }}>
                            SALES
                          </div>
                          <Row>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md" htmlFor="cashSales">
                                  CASH
                                </label>
                                <input
                                  type="number"
                                  className="form-control form-control-sm"
                                  id="cashSales"
                                  name="cashSales"
                                  value={shopSales.cashSales}
                                  onChange={(e) => { handleInputChange(e); calculateTotals(e, e.target.value); }}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md" htmlFor="hpSales">
                                  HIRE PURCHASE
                                </label>
                                <input
                                  type="number"
                                  className="form-control form-control-sm"
                                  id="hpSales"
                                  name="hpSales"
                                  value={shopSales.hpSales}
                                  onChange={(e) => { handleInputChange(e); calculateTotals(e, e.target.value); }}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md" htmlFor="csSales">
                                  C.S
                                </label>
                                <input
                                  type="number"
                                  className="form-control form-control-sm"
                                  id="csSales"
                                  name="csSales"
                                  value={shopSales.csSales}
                                  onChange={(e) => { handleInputChange(e); calculateTotals(e, e.target.value); }}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md" htmlFor="totalSales">
                                  TOTAL SALES
                                </label>
                                <input
                                  type="number"
                                  className="form-control form-control-sm"
                                  id="totalSales"
                                  name="totalSales"
                                  value={totalSale}
                                  readOnly
                                />
                              </div>
                            </Col>
                          </Row>
                        </div>
                        <div className="fieldset mt-3">
                          <div className="legend text-dark" style={{ fontSize: '13px' }}>
                            CASH COLLECTION
                          </div>
                          <Row>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md" htmlFor="cashDeposit">
                                  DEPOSIT
                                </label>
                                <input
                                  type="number"
                                  className="form-control form-control-sm"
                                  id="cashDeposit"
                                  name="cashDeposit"
                                  value={shopSales.cashDeposit}
                                  onChange={(e) => { handleInputChange(e); calculateTotals(e, e.target.value); }}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md" htmlFor="installment">
                                  INSTALLMENT
                                </label>
                                <input
                                  type="number"
                                  className="form-control form-control-sm"
                                  id="installment"
                                  name="installment"
                                  value={shopSales.installment}
                                  onChange={(e) => { handleInputChange(e); calculateTotals(e, e.target.value); }}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md" htmlFor="cashCollection">
                                  COLLECTED CASH
                                </label>
                                <input
                                  type="number"
                                  className="form-control form-control-sm"
                                  id="cashCollection"
                                  name="cashCollection"
                                  value={shopSales.cashCollection}
                                  onChange={(e) => { handleInputChange(e); calculateTotals(e, e.target.value); }}
                                />
                              </div>
                            </Col>
                            <Col sm={3}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md" htmlFor="totalCollections">
                                  TOTAL COLLECTION
                                </label>
                                <input
                                  type="number"
                                  className="form-control form-control-sm"
                                  id="totalCollections"
                                  name="totalCollections"
                                  value={totalCollection}
                                  readOnly
                                />
                              </div>
                            </Col>
                          </Row>
                        </div>
                        <Row>
                          <Col sm={12}>
                            <p style={{ color: 'red', fontSize: 10 }} hidden={hideLine}>Sales for this shop for the day have been captured</p>
                          </Col>
                        </Row>
                        <Row>
                          <Col sm={12}>
                            <p style={{ color: 'red', fontSize: 10 }} hidden={hideRequired}>You cannot submit empty values. Enter 0 if there is no ammount</p>
                          </Col>
                        </Row>

                        <Row className='mt-2'>
                          <Col sm={8}></Col>
                          <Col sm={4}>
                            <Button
                              style={{
                                border: '2px solid #4099ff',
                                float: 'right',
                                padding: '0.375rem 0.95rem',
                                fontWeight: 400,
                                textAlign: 'center',
                                fontSize: '0.875rem',
                                borderRadius: '5px'

                              }
                              }
                              onClick={(event) => { handleSubmit(event, shopData[2], startDate, cmpId); updateSaleData(event); }}
                            >
                              SAVE CHANGES
                            </Button>
                          </Col>
                        </Row>

                      </Card.Body>
                    </Card>
                  </div>

                </div>
                <div>
                </div>

              </Modal.Body>
            </Modal>
            : ''}

          {sameUserModal === true ?
            <Modal
              size="md"
              show={sameUserModal}
              onHide={() => {
                setSameUserModal(false);
              }}
              backdrop="static">
              <Modal.Header closeButton>
                <Modal.Title as="h6">APPROVAL ERROR</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Row>
                  <Col sm={12}>
                    <div className="form-group fill pb-2">
                      <p>Cannot be approved by the same user that created the sale</p>
                    </div>
                  </Col>
                </Row>
              </Modal.Body>
            </Modal>
            : ''}

          {approveModal === true ?
            <Modal
              size="md"
              show={approveModal}
              onHide={() => {
                setApproveModal(false);
              }}
              backdrop="static">
              <Modal.Header closeButton>
                <Modal.Title as="h6">APPROVE SALE</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Row>
                  <Col sm={12}>
                    <div className="form-group fill pb-2">
                      <p>Click on approved sale button to approve this sale</p>
                    </div>
                  </Col>
                </Row>
              </Modal.Body>
              <Modal.Footer>
                <Button
                  style={{
                    border: '2px solid #4099ff',
                    float: 'right',
                    padding: '0.375rem 0.95rem',
                    fontWeight: 400,
                    textAlign: 'center',
                    fontSize: '0.875rem',
                    borderRadius: '5px',
                    background: 'transparent'
                  }
                  }
                  onClick={(event) => { saleApproval(event, salesId); }}
                >
                  Approve Sale
                </Button>
              </Modal.Footer>
            </Modal>
            : ''}

          {deleteSaleModal === true ?
            <Modal
              size="md"
              show={deleteSaleModal}
              onHide={() => {
                setDeleteSaleModal(false);
              }}
              backdrop="static">
              <Modal.Header closeButton>
                <Modal.Title as="h6">DELETE SALE</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Row>
                  <Col sm={12}>
                    <div className="form-group fill pb-2">
                      <p>Click the delte sale button to delete this sale</p>
                    </div>
                  </Col>
                </Row>
              </Modal.Body>
              <Modal.Footer>
                <Button
                  className='btn-danger'
                  onClick={(event) => { deleteSales(event, salesId); }}
                >
                  Delete Sale
                </Button>
              </Modal.Footer>
            </Modal>
            : ''}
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

export default ViewSales;
