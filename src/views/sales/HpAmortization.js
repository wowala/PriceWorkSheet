import React, { useState, useEffect, useCallback } from 'react';
import { Row, Col, Card, Button, Modal } from 'react-bootstrap';
import DataTable from 'react-data-table-component';
import { estilos } from '../../components/Widgets/estilos';
import moment from 'moment';
import Swal from 'sweetalert2';
import UserService from '../../services/user-service';
import useAuth from '../../hooks/useAuth';
import '../../views/custom.scss';
import Session from "../../components/Widgets/Session";

const HpAmortization = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [searchInvoiceInfo, setSearchInvoiceInfo] = useState('');
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const sstId = JSON.parse(localStorage.getItem('sstId'));

  const [safariHeader, setSafariHeader] = useState([]);
  const [initiate, setInitiate] = useState(false);
  const [approve, setApprove] = useState(false);
  const [viewOnly, setViewOnly] = useState(true);
  const [verify, setVerify] = useState(false);
  const [branches, setBranches] = useState([]);
  const [allperiods, setPeriods] = useState([]);
  const [amortHeader, setAmortHeader] = useState([]);
  const [amortDetails, setAmortDetails] = useState([]);
  const [allMainAccounts, setAllMainAccounts] = useState([]);

  const customAlert = (v, w) => {
    Swal.fire({
      text: v,
      icon: w
    });
  };
  const currentPeriodColumns = [
    {
      name: 'Start Date',
      selector: (row) => moment(row.start_DATE).format('DD-MM-YYYY'),
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'End Date',
      selector: (row) => moment(row.end_DATE).format('DD-MM-YYYY'),
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Period Year',
      selector: (row) => row.period_YEAR,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Period Month',
      selector: (row) => row.period_MONTH,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Close Day',
      selector: (row) => row.close_DAY,
      sortable: true,
      width: '6rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Number of Stock Items',
      selector: (row) => row.no_OF_STOCK_ITEMS,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Status',
      selector: (row) => (row.is_CLOSED_YN === 'Y' ? <div className="text-info">Closed</div> : <div className="text-success">Active</div>),
      sortable: true,
      width: '5rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Action',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.is_CLOSED_YN === 'Y' ? 'disabled' : ''} ${loading ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: 'green', color: 'white' }}
            onClick={() =>
              initiate
                ? sweetAlertHandler(row, 'This will generate HP Amortizations for the period selected, click ok to continue', 'HPA')
                : customAlert('Insufficient privileges', 'warning')
            }
          >
            {loading ? 'Generating...' : 'Generate Earned Lease'}
          </Button>
        </div>
      )
    }
  ];

  const colAmortHeader = [
    {
      name: 'AMH ID',
      selector: (row) => row.amhId,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Amort Date',
      selector: (row) => moment(row.amortDate).format('DD-MM-YYYY'),
      sortable: true,
      width: '6rem'
    },
    {
      name: 'Amort Period',
      selector: (row) => row.amortPeriod,
      sortable: true,
      width: '7rem'
    },
    {
      name: 'Start Date',
      selector: (row) => moment(row.startDate).format('DD-MM-YYYY'),
      sortable: true,
      width: '6rem'
    },
    {
      name: 'End Date',
      selector: (row) => moment(row.endDate).format('DD-MM-YYYY'),
      sortable: true,
      width: '6rem'
    },
    {
      name: 'No. of HPs',
      selector: (row) => row.noOfHps,
      sortable: true,
      width: '6rem'
    },
    {
      name: 'Tran Code',
      selector: (row) => row.tranCode,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Doc Number',
      selector: (row) => row.docNumber,
      sortable: true,
      width: '6rem'
    },
    // {
    //   name: 'Currency',
    //   selector: (row) => row.currencyCode,
    //   sortable: true,
    //   width: '5rem'
    // },
    {
      name: 'Total Amount',
      selector: (row) => row.totalAmount,
      sortable: true,
      width: '7rem'
    },
    {
      name: 'Status',
      selector: (row) => <div className='text-success'>{row.approvedYn==='Y' ? 'APPROVED' : ''}</div>,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Approved By',
      selector: (row) => row.approvedBy,
      sortable: true,
      width: '10rem'
    },
    {
      name: 'approved Date',
      selector: (row) => row.approvedDate ? moment(row.approvedDate).format('DD-MM-YYYY') : '',
      sortable: true,
      width: '7rem'
    },
    {
      name: 'posted By',
      selector: (row) => row.postedBy,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Posted On',
      selector: (row) => row.postedDate,
      sortable: true,
      width: '7rem'
    },
    {
      name: 'Action',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.is_CLOSED_YN === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: 'green', color: 'white' }}
            onClick={() =>
              initiate
                ? sweetAlertHandler(row, 'This will approve HP amortizations, click ok to continue', 'AMT')
                : customAlert('Insufficient privileges')
            }
          >
            Approve
          </Button>
          {/* <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.is_CLOSED_YN === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: 'green', color: 'white' }}
            onClick={
              () => ''
              // initiate ? sweetAlertHandler2(row, 'This will update stock prices, click ok to continue', 'UPSTK') : customAlert('Insufficient privileges')
            }
          >
            Post
          </Button> */}
        </div>
      )
    }
  ];

  const colAmortDetails = [
    {
      name: 'HP ID',
      selector: (row) => row.hpId,
      sortable: true
      // width: '5rem'
    },
    {
      name: 'Instal. Date',
      selector: (row) => (row.instalDate ? moment(row.instalDate).format('DD-MM-YYYY') : ''),
      sortable: true
      // width: '5rem'
    },
    {
      name: 'Account Code',
      selector: (row) => row.accountCode,
      sortable: true
      // width: '6rem'
    },
    {
      name: 'Account Name',
      selector: (row) => allMainAccounts.filter((m) => m.accountCode === row.accountCode)[0]?.accountName,
      sortable: true
      // width: '7rem'
    },
    {
      name: 'DrCr Flag',
      selector: (row) => <div>{row.drcrFlag === 'C' ? 'CREDIT' : row.drcrFlag === 'D' ? 'DEBIT' : ''}</div>,
      sortable: true
      // width: '6rem'
    },
    {
      name: 'Debit Amount',
      selector: (row) => (row.drcrFlag === 'D' ? row.transAmount : ''),
      sortable: true
      // width: '6rem'
    },
    {
      name: 'Credit Amount',
      selector: (row) => (row.drcrFlag === 'C' ? row.transAmount : ''),
      sortable: true
      // width: '6rem'
    },
    {
      name: 'Total Amount',
      selector: (row) => row.transAmount,
      sortable: true
      // width: '5rem'
    }
  ];

  const sweetAlertHandler = (row, T, func) => {
    Swal.fire({
      text: T,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'OK'
    }).then((result) => {
      if (result.isConfirmed) {
        if (func === 'HPA') {
          fetchgenHpAmortization(row);
        } else if (func === 'AMT') {
          fetchapproveAmortization(row);
        } else return;
      }
    });
  };

  useEffect(() => {
    fetchBranches();
    fetchSafariByCmpId(cmpId);
    getAllPeriodsVw(cmpId);
    fetchAmortHeaderByCmpId(cmpId);
    fetchMainAccounts();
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

  // useEffect(() => {
  //   const result = invoiceHeaders.filter((item) => {
  //     if (!searchInvoiceInfo.includes('\\')) {
  //       return (
  //         (item.tranCode && item.tranCode.toString().toLowerCase().match(searchInvoiceInfo.toLowerCase())) ||
  //         (item.phdId && item.phdId.toString().toLowerCase().match(searchInvoiceInfo.toLowerCase())) ||
  //         (item.supplierCode && item.supplierCode.toLowerCase().match(searchInvoiceInfo.toLowerCase())) ||
  //         (item.payeeName && item.payeeName.toLowerCase().match(searchInvoiceInfo.toLowerCase())) ||
  //         (item.modeofPayment && item.modeofPayment.toLowerCase().match(searchInvoiceInfo.toLowerCase()))
  //       );
  //     } else {
  //       return '';
  //     }
  //   });
  //   setFilteredInvoices(result);
  // }, [invoiceHeaders, searchInvoiceInfo]);

  // const handleInputChange = (e) => {
  //   const { name, value } = e.target;
  //   setEditPayment((prevState) => ({ ...prevState, [name]: value }));
  // };

  async function fetchBranches() {
    try {
      const response = await UserService.getBranches();
      setBranches(response.data);
    } catch (error) {
      console.error('Error fetching transaction codes:', error);
    }
  }

  const accessRights = (data) => {
    if (data && data.approveParamChangeYN === 'Y') {
      setApprove(true);
    }
    if (data && data.verifyParamChangeYN === 'Y') {
      setVerify(true);
    }
    if (data && data.initiateParamChangeYN === 'Y') {
      setInitiate(true);
    } else setViewOnly(true);
  };

  const fetchSafariByCmpId = (id) => {
    UserService.getSafariByCmpId(id)
      .then((res) => {
        setSafariHeader(res.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const getAllPeriodsVw = (id) => {
    UserService.allPeriods(id)
      .then((response) => {
        setPeriods(response.data);
      })
      .catch((e) => {});
  };

  const fetchAmortHeaderByCmpId = (id) => {
    UserService.getAmortHeaderByCmpId(id)
      .then((res) => {
        setAmortHeader(res.data);
        console.log(res.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchAmortDetailsByAmhId = ({ selectedRows }) => {
    UserService.getAmortDetailsByAmhId(selectedRows[0]?.amhId)
      .then((res) => {
        setAmortDetails(res.data);
        console.log(res.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  async function fetchMainAccounts() {
    try {
      const response = await UserService.getMainAccounts();
      setAllMainAccounts(response.data);
    } catch (error) {
      console.error('Error fetching Main Accounts:', error);
    }
  }

  const defaultSelectedRows = useCallback((row, index) => {
    return row[0] === index;
  }, []);

  const fetchgenHpAmortization = (row) => {
    setLoading(true);
    let period = row.period_YEAR + row.period_MONTH;
    var data = { cmpId: cmpId, period: period, username: user.username };
    UserService.genHpAmortization(data)
      .then((res) => {
        console.log(res.data);
        setLoading(false);
        setOpen(false);
        fetchAmortHeaderByCmpId(cmpId);
        customAlert('success', 'success');
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const fetchapproveAmortization = (row) => {
    console.log(row);
    setLoading(true);
    var data = { cmpId: cmpId, amhId: row.amhId, username: user.username };
    UserService.approveHpAmortization(data)
      .then((res) => {
        console.log(res.data);
        setLoading(false);
        setOpen(false);
        fetchAmortHeaderByCmpId(cmpId);
        customAlert('Transaction Approved successfully', 'success');
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
        customAlert(e, 'error');
      });
  };

  return (
    <>
     <Session />
      <Card className="user-profile user-card">
        <Card.Body>
          <div className="fieldset">
            <div className="legend text-secondary" style={{ fontSize: '10px' }}>
              EARNED LEASE
            </div>
            <DataTable
              columns={colAmortHeader}
              data={amortHeader}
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
              onSelectedRowsChange={fetchAmortDetailsByAmhId}
              selectableRowSelected={defaultSelectedRows}
              subHeader
              subHeaderComponent={
                <Row>
                  <Col className="text-start">
                    <Button
                      className="ins-btn-main-blue-lt"
                      style={{ minWidth: 200 }}
                      onClick={() => {
                        setOpen(true);
                      }}
                      disabled={loading}
                    >
                      Generate Earned Lease
                    </Button>
                  </Col>
                  <Col className="text-end">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      style={{ height: '5px' }}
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
        <div className="legend text-secondary" style={{ fontSize: '10px' }}>
          EARNED LEASE DETAILS
        </div>
        <DataTable
          columns={colAmortDetails}
          data={amortDetails}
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
                  style={{ height: '5px' }}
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

      {/* select period */}
      <Modal
        size="xl"
        show={open}
        onHide={() => {
          setOpen(false);
        }}
        backdrop="static"
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Period</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <div className="fieldset-frame-g2">
            <DataTable
              columns={currentPeriodColumns}
              data={allperiods}
              progressPending={loading}
              dense
              fixedHeader
              pagination
              striped
              bordered
              highlightOnHover
              size="sm"
              subHeader
              subHeaderComponent={
                <Row>
                  <Col>
                    <input
                      type="search"
                      className="form-control form-control-sm mt-1"
                      placeholder="Search..."
                      // onChange={(e) => fillCustomers(e.target.value)}
                    />
                  </Col>
                </Row>
              }
              customStyles={estilos}
            ></DataTable>
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default HpAmortization;
