/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Button, Modal } from 'react-bootstrap';
import DataTable from 'react-data-table-component';
import { Link, useNavigate, NavLink } from 'react-router-dom';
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
import UserService from '../../services/user-service';
import DatePicker from 'react-datepicker';
import axios from 'axios';
import { API_URLU } from '../../config/constant';
import filesaver from 'file-saver';






const ApprovedTransferRequests = () => {



  const { user, logout } = useAuth();
  const sst_Id = JSON.parse(localStorage.getItem('sstId'));
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const [userRequests, setUserRequests] = useState([]);
  const [fillUserRequests, setFillUserRequests] = useState([]);
  const [searchUserRequests, setSearchUserRequests] = useState('');
  const [pendingModal, setPendingModal] = useState(false);
  const [pendingTransferReqHeader, setPendingTransferReqHeader] = useState([]);
  const [pendingTransferReqDetails, setPendingTransferReqDetails] = useState([]);
  const [isApproving, setIsApproving] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const navigate = useNavigate();
  const [companyUsers, setCompanyUsers] = useState([]);
  const [stockItems, setStockItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [addItemModal, setAddItemModal] = useState(false);
  const [stockSelectedItems, setStockSelectedItems] = useState([]);
  const [startDate, setStartDate] = useState(new Date());
  const [minDate, setMinDate] = useState(new Date());
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [transferMailingList, setTransferMailingList] = useState([]);
  const [fillTransferMailingList, setFillTransferMailingList] = useState([]);
  const [searchMailingList, setSearchMailingList] = useState('');
  const [selectedMailingList, setSelectedMailingList] = useState([]);
  const [otherEmail, setOtherEmail] = useState('');
  const [otherSelectedEmails, setOtherSelectedEmails] = useState([]);
  const [mailingListModal, setMailingListModal] = useState(false);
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
  };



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
  }, [searchUserRequests, userRequests]);

  useEffect(() => {
    const result = transferMailingList.filter((item) => {
      if (!searchMailingList.includes('\\')) {
        return (

          item?.user_NAME.toLowerCase().match(searchMailingList.toLocaleLowerCase())
        );

      } else return '';
    });
    setFillTransferMailingList(result);
  }, [searchMailingList, transferMailingList]);

  const getAssignedTransferRequests = () => {


    ShopService.getReqShops(user?.id, cmpId)
      .then((response) => {
        const data1 = response.data
        ShopService.getPendingTransferRequestHeaders(cmpId, 'APPROVED')
          .then((data) => {
            const data2 = data.data;
            if (data1.length < 1) {
              failureHandler({ title: 'No Shops', type: 'danger', text: 'There are no Shops attached to this user' });
              setUserRequests([]);
              setFillUserRequests([]);
            }
            else {
              const data3 = data2.filter(col => {
                return data1.find(selected => selected.branch_CODE === col.to_SHOPNO)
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
    let arr3 = selectedItems.filter(item => item.stockCode === row.stockCode && item.itemSystemSerialNo === row.itemSystemSerialNo);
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

        arr1[index] = [{ stockCode: row.stockcode, stockName: row.stockname, itemSerialNumber: row.itemserialnumber, itemSelected: 'yes', itemSystemSerialNo: row.itemsystemserialno }];
        setStockItems(arr1);
        setSelectedItems([{ stockCode: row.stockCode, stockName: row.stockName, itemSerialNumber: row.itemSerialNumber, itemSystemSerialNo: row.itemSystemSerialNo }, ...selectedItems]);
        //setStockItems(stockItems.filter(item=>item.itemSerialNumber!==row.itemSerialNumber ));
        //successHandler({title:'Success', type:'success', text:'Stock Item added Successfully'});
        setStockSelectedItems([{ stockCode: row.stockCode, stockName: row.stockName, itemSerialNumber: row.itemSerialNumber, itemSystemSerialNo: row.itemSystemSerialNo }, ...stockSelectedItems]);
      }
    }
  };

  const collectItem = (e) => {
    e.preventDefault();
    if (pendingTransferReqHeader[0].collected_BY === null || pendingTransferReqHeader[0].collected_BY.trim() === '') {
      failureHandler({ title: 'Specify Collector', type: 'danger', text: 'You must specify the person collecting the item' });
    }
    else {
      Swal.fire({
        title: "Proceed",
        text: "Are you sure you want to proceed?",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#917917",
        confirmButtonText: "Yes, Proceed!",
        cancelButtonText: "No, cancel!",
        closeOnConfirm: false,
        closeOnCancel: false

      }).then((result) => {
        if (result.isConfirmed) {
          var data = {
            fromShopNo: pendingTransferReqHeader[0]?.from_SHOPNO,
            toShopNo: pendingTransferReqHeader[0]?.to_SHOPNO,
            cmpId: cmpId,
            createdBy: pendingTransferReqHeader[0]?.created_BY,
            createdDate: new Date(pendingTransferReqHeader[0]?.created_DATE),
            modifiedBy: user?.username,
            approvedBy: pendingTransferReqHeader[0]?.approved_BY,
            approvedDate: new Date(pendingTransferReqHeader[0]?.approved_DATE),
            approvalStatus: pendingTransferReqHeader[0]?.approval_STATUS,
            approvalComments: pendingTransferReqHeader[0]?.approval_COMMENTS,
            deliveryDate: new Date(pendingTransferReqHeader[0]?.delivery_DATE),
            dispatchMethod: pendingTransferReqHeader[0]?.dispatch_METHOD,
            invoiceNumber: pendingTransferReqHeader[0]?.invoice_NUMBER,
            oldOrderNumber: pendingTransferReqHeader[0]?.old_ORDER_NUMBER,
            collectedBy: pendingTransferReqHeader[0]?.collected_BY,
            collectedDate: startDate,
            collectedYn: 'Y'

          }

          ShopService.putRequestHeader(pendingTransferReqHeader[0]?.trh_ID, data).then((response) => {
            successHandler({ title: 'Success', type: 'danger', text: 'Item Collected Successfully' });
            const name = 'collected_YN';
            const value = 'Y';
            setPendingTransferReqHeader([{ ...pendingTransferReqHeader[0], [name]: value }]);

          }).catch((e) => {

          })

        }
      });
    }
  };

  const downloadInvoice = (e) => {
    cmastService.getUserInitials(cmpId, pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.approved_BY)
      .then((resp) => {

        let initials = resp.data.trim();
        cmastService.getUserByName(pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.approved_BY)
          .then((re) => {
            let url = re.data.signatureUrl;

            var data = {
              reportFormat: 'pdf',
              repName: 'Transfer_Invoice',
              cmpId: cmpId,
              phdId: pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.trh_ID,
              approvedBy: initials,
              vendor: pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.from_SHOPNAME,
              poNumber: pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.invoice_NUMBER,
              poDate: moment(pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.created_DATE.toLocaleString() + '').format('YYYY-MM-DD'),
              shop: pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.to_SHOPNAME,
              Collected_by: pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.collected_BY,
              Dispatcher: pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.dispatch_METHOD,
              url: url === null ? 'null' : url,
              oldOrderNumber: pendingTransferReqHeader[0]?.old_ORDER_NUMBER,
            };

            UserService.getTransferInvoiceReport(data)
              .then(async (response) => {
                if (response.data) {
                  e.preventDefault();
                  setIsDownloading(true);
                  data.reportFormat === 'xlsx'
                    ? await axios.get(API_URLU + `downloadpdf/${data.repName}.xlsx`, { responseType: 'arraybuffer' }).then((response) => {
                      var blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
                      filesaver.saveAs(blob, `${data.repName}.xlsx`);
                      successHandler({ title: 'Report Generated', type: 'success', text: 'Your report has been generated successfully' });
                      setIsDownloading(false);
                    })
                    : window.open(API_URLU + `downloadpdf/${data.repName}.pdf`, '__blank');
                } else navigate(0); setIsDownloading(false);
                // navigate('/app/dashboard/analytics', { replace: true });
              })
              .catch((e) => {

                console.log(e);
                setIsDownloading(false);
                //failureHandler({title: 'Report Generation Failed', type:'danger', text:'Failed to download the required report'});
                // customAlert('', 'error');
              });

          })
          .catch((e) => {
            failureHandler({ title: 'Error', type: 'danger', text: e });
            setIsDownloading(false);
          });

      }).catch((e) => {
        failureHandler({ title: 'Error', type: 'danger', text: e });
        setIsDownloading(false);
      });

  };

  const emailInvoice = (e) => {
    if (selectedMailingList.length === 0 && otherSelectedEmails.length === 0) {
      failureHandler({ title: 'Error', type: 'danger', text: 'No Emails Selected and any other email has not been added' });
    }
    else {
      setIsSending(true);
      cmastService.getUserInitials(cmpId, pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.approved_BY)
        .then((resp) => {

          let initials = resp.data.trim();
          cmastService.getUserByName(pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.approved_BY)
            .then((re) => {
              let url = re.data.signatureUrl;

              var data = {
                reportFormat: 'pdf',
                repName: 'Transfer_Invoice',
                cmpId: cmpId,
                phdId: pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.trh_ID,
                approvedBy: initials,
                vendor: pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.from_SHOPNAME,
                poNumber: pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.invoice_NUMBER,
                poDate: moment(pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.created_DATE.toLocaleString() + '').format('YYYY-MM-DD'),
                shop: pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.to_SHOPNAME,
                Collected_by: pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.collected_BY,
                Dispatcher: pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.dispatch_METHOD,
                url: url === null ? 'null' : url,
                oldOrderNumber: pendingTransferReqHeader[0]?.old_ORDER_NUMBER,
              };

              UserService.getTransferInvoiceReport(data)
                .then(async (response) => {
                  e.preventDefault();
                  if (selectedMailingList.length !== 0) {
                    selectedMailingList.map((item, index) => {
                      var d = {
                        repName: 'Transfer_Invoice.pdf',
                        to: item.user_NAME,
                        subject: 'TRANSFER INVOICE',
                        body: 'Please, find attached the prchase invouce for your download',
                        reqShop: pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.from_SHOPNAME,
                        fromUser: getCreatedBY(user?.username)
                      }
                      cmastService.sendInvoiceToEMail(d)
                        .then((re) => {
                          let reply = re.data;

                          if (reply.trim() === 'OK') {
                            successHandler({ title: 'EMail Sent', type: 'success', text: 'Invoice has been sent successfully to this email' + d.to });
                            setIsSending(false);
                          }
                          else {
                            failureHandler({ title: 'EMail Not Sent', type: 'danger', text: 'Failed to send invoice to that email ' + d.to });
                            setIsSending(false);
                          }
                        }).catch((e) => {
                          console.log(e);
                          setIsSending(false);

                        });
                    });

                  }

                  if (otherSelectedEmails.length !== 0) {
                    otherSelectedEmails.map((item, index) => {
                      var d = {
                        repName: 'Transfer_Invoice.pdf',
                        to: item.user_NAME,
                        subject: 'TRANSFER INVOICE',
                        body: 'Please, find attached the prchase invouce for your download',
                        reqShop: pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.from_SHOPNAME,
                        fromUser: getCreatedBY(user?.username)
                      }
                      console.log(d);
                      cmastService.sendInvoiceToEMail(d)
                        .then((re) => {
                          let reply = re.data;

                          if (reply.trim() === 'OK') {
                            successHandler({ title: 'EMail Sent', type: 'success', text: 'Invoice has been sent successfully to this email: ' + d.to });
                            setIsSending(false);
                          }
                          else {
                            failureHandler({ title: 'EMail Not Sent', type: 'danger', text: 'Failed to send invoice to that email' + d.to });
                            setIsSending(false);
                          }
                        }).catch((e) => {
                          console.log(e);
                          setIsSending(false);

                        });
                    });

                  }

                })
                .catch((e) => {

                  console.log(e);
                  setIsSending(false);
                });

            })
            .catch((e) => {
              failureHandler({ title: 'Error', type: 'danger', text: e });
              setIsSending(false);
            });

        }).catch((e) => {
          failureHandler({ title: 'Error', type: 'danger', text: e });
          setIsSending(false);
        });
    }
  };

  const attachMails = () => {
    setTransferMailingList([]);
    setFillTransferMailingList([]);
    setSelectedMailingList([]);
    setOtherSelectedEmails([]);
    setOtherEmail('');

    cmastService.getTransferInvoiceMailingList(cmpId, pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.from_SHOPNO)
      .then((res) => {
        var arr1 = [];
        arr1 = res.data;
        setTransferMailingList(arr1.filter(item => item.user_NAME !== user?.username));
        setFillTransferMailingList(arr1.filter(item => item.user_NAME !== user?.username));
        setMailingListModal(true);
      }).catch((e) => {
        failureHandler({ title: 'Error', type: 'danger', text: e });
      });
  };

  const selectRow = (row) => {
    setSelectedMailingList(row.selectedRows);
  };


  const handleEditChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setPendingTransferReqHeader([{ ...pendingTransferReqHeader[0], [name]: value }]);
  };

  const addOtherEmail = () => {
    if (otherEmail.trim() === '') {
      failureHandler({ title: 'Error', type: 'danger', text: 'Please, you must enter the e-mail you want to add' });
    }
    else {
      let len = otherSelectedEmails.length;

      if (len !== 0) {
        let arr2 = otherSelectedEmails.filter(item => item.user_NAME === otherEmail.trim());

        if (arr2.length !== 0) {
          failureHandler({ title: 'Error', type: 'danger', text: 'E-Mail has already been added to the list' });
        }
        else {
          setOtherSelectedEmails([{ user_NAME: otherEmail }, ...otherSelectedEmails]);
          setOtherEmail('');
        }
      }
      else {
        setOtherSelectedEmails([{ user_NAME: otherEmail }, ...otherSelectedEmails]);
        setOtherEmail('');
      }
    }
  };

  const removeItem = (row) => {
    setOtherSelectedEmails(otherSelectedEmails.filter(item => item.user_NAME !== row.user_NAME));
  };

  const mailingListColumns = [
    {
      name: 'Email',
      selector: (row) => row.user_NAME,
      sortable: true,
      width: '12rem',
      style: { justifyContent: 'left' }
    },
  ];

  const OtherMailingListColumns = [
    {
      name: 'Email',
      selector: (row) => row.user_NAME,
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
            onClick={() => removeItem(row)}
          >
            Remove
          </Button>

        </div>
      ),
      width: '12rem'
    }

  ]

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
    },
    {
      name: 'Stock Name',
      selector: (row) => row.stock_NAME,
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
      name: 'Item Serial Numbers',
      selector: (row) => row.itemSerialNumber,
      sortable: true,
      width: '12rem',
      style: { justifyContent: 'left' }
    },

    {
      name: 'Item System Serial No',
      selector: (row) => row.itemSystemSerialNo,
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
    {
      name: 'Item System Serial No',
      selector: (row) => row.item_SYSTEM_SERIAL_NO,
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
                      <Col md={2}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md small-fonts" htmlFor="dispatchMethod ">
                            <small className="text-danger"> </small>Transfer Invoice Number
                          </label>
                          <input
                            type="text"
                            className="form-ins-input-s readonly"
                            name="dispatchMethod"
                            value={pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.old_ORDER_NUMBER}
                            //onChange={(e)=>setDispatchMethod(e.target.value)}
                            readOnly

                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      {pendingTransferReqHeader[0].collected_YN !== null ?
                        <Col md={4}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md small-fonts" htmlFor="dispatchMethod ">
                              <small className="text-danger"></small>Collected By
                            </label>
                            <input
                              type="text"
                              className="form-ins-input-s readonly"
                              name="dispatchMethod"
                              value={pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.collected_BY}
                              //onChange={(e)=>setDispatchMethod(e.target.value)}
                              readOnly

                            />
                          </div>
                        </Col>
                        :
                        <Col md={4}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md small-fonts" htmlFor="colleCted_BY ">
                              <small className="text-danger">* </small>Collected By
                            </label>
                            <input
                              type="text"
                              className="form-ins-input-s"
                              name="collected_BY"
                              value={pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.collected_BY}
                              onChange={(e) => handleEditChange(e)}


                            />
                          </div>
                        </Col>
                      }
                      {pendingTransferReqHeader[0].collected_YN !== null ?
                        <Col md={4}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md small-fonts" htmlFor="dispatchMethod ">
                              <small className="text-danger"> </small>Collected Date
                            </label>
                            <input
                              type="text"
                              className="form-ins-input-s readonly"
                              name="dispatchMethod"
                              value={pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.collected_DATE ? moment(pendingTransferReqHeader[0]?.collected_DATE).format('DD-MM-YYYY') : moment(startDate).format('DD-MM-YYYY')}
                              //onChange={(e)=>setDispatchMethod(e.target.value)}
                              readOnly

                            />
                          </div>
                        </Col>
                        :
                        <Col sm={4}>
                          <div className="form-group fill pb-2">
                            <Row>
                              <Col sm={4}>
                                <label className="floating-label small-fonts" htmlFor="collected_DATE">
                                  Collected Date
                                </label>
                              </Col>
                            </Row>
                            <Row>
                              <Col sm={12}>
                                <DatePicker
                                  type="text"
                                  className="form-control form-control-sm"
                                  name="collected_DATE"
                                  id="collected_DATE"
                                  showIcon
                                  dateFormat="dd/MM/yyyy"
                                  minDate={minDate}
                                  selected={startDate}
                                  onChange={(date) => {
                                    setStartDate(date);

                                  }}
                                />
                              </Col>
                            </Row>
                          </div>
                        </Col>
                      }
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
                            <small className="text-danger"> </small>Approved By: {getCreatedBY(pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.approved_BY)}
                          </label>

                        </div>
                      </Col>
                      <Col md={3}>
                        <Row>
                          <div className="form-group fill pb-2">
                            <label className="lb-md small-fonts1" htmlFor="reqreason">
                              <small className="text-danger"> </small>Approved Date: {pendingTransferReqHeader[0] && pendingTransferReqHeader[0]?.approved_DATE ? moment(pendingTransferReqHeader[0]?.created_DATE).format('DD-MM-YYYY') : ''}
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
                  {pendingTransferReqHeader[0].collected_YN !== null ?
                    <Col sm={4}>
                      <input
                        style={{ backgroundColor: '#48b559', color: 'white', fontSize: '14px' }}
                        type="button"
                        className="form form-control form-control-sm btn-sm btn-round"
                        id="searchToShopButton"
                        name="searchToShopButton"
                        value={isDownloading ? 'Generating Report.....' : 'Print Invoice'}
                        disabled={isDownloading}
                        onClick={(e) => downloadInvoice(e)}
                      //disabled={enableToShop}
                      />
                    </Col>
                    :
                    <Col sm={4}>
                      <input
                        style={{ backgroundColor: '#48b559', color: 'white', fontSize: '14px' }}
                        type="button"
                        className="form form-control form-control-sm btn-sm btn-round"
                        id="searchToShopButton"
                        name="searchToShopButton"
                        value="Collect Item"
                        onClick={(e) => collectItem(e)}
                      //disabled={enableToShop}
                      />
                    </Col>
                  }
                  {pendingTransferReqHeader[0].collected_YN !== null ?
                    <Col sm={4}>
                      <input
                        style={{ backgroundColor: '#48b559', color: 'white', fontSize: '14px' }}
                        type="button"
                        className="form form-control form-control-sm btn-sm btn-round"
                        id="searchToShopButton"
                        name="searchToShopButton"
                        value="E-Mail Invoice"
                        onClick={() => attachMails()}
                      // disabled={isSending}
                      />
                    </Col>
                    : ''
                  }
                  <Col sm={4}>
                    <input
                      style={{ backgroundColor: '#6b1812', color: 'white', fontSize: '14px' }}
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
                <Row className='mt-3'>
                  <Col sm={2}>
                    <input
                      style={{ backgroundColor: '#6b1812', color: 'white' }}
                      type="button"
                      className="form form-control form-control-sm btn-sm btn-round"
                      id="searchToShopButton"
                      name="searchToShopButton"
                      value="Close"
                      onClick={() => setAddItemModal(false)}
                    //disabled={enableToShop}
                    />
                  </Col>
                </Row>

              </Modal.Body>
            </Modal>
          ) : (
            ''
          )}

          {mailingListModal === true ? (
            <Modal
              size="lg"
              show={mailingListModal}
              onHide={() => {
                setMailingListModal(false);
                setTransferMailingList([]);
                setFillTransferMailingList([]);
                setSelectedMailingList([]);
                setOtherSelectedEmails([]);
                setOtherEmail('');
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">Email(s)</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Row className='mt-3' >
                  <Col md={12}>
                    <div className="fieldset">
                      <div className="legend text-dark" style={{ fontSize: '13px' }}>

                      </div>
                      <Row className='mt-0'>
                        <Col sm={8}>
                          <DataTable
                            columns={mailingListColumns}
                            data={fillTransferMailingList}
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
                            onSelectedRowsChange={selectRow}
                            subHeaderComponent={
                              <div className="row w-100">
                                <div className="col-md-3 text-end">
                                  <input
                                    type="text"
                                    className="form-control text-end"
                                    placeholder="Search..."
                                    style={{}}
                                    autoFocus
                                    value={searchMailingList}
                                    onChange={(e) => setSearchMailingList(e.target.value)}
                                  />
                                </div>
                              </div>
                            }

                            customStyles={estilos}
                          ></DataTable>
                        </Col>
                      </Row>
                    </div>
                    <Row className='mt-3'>
                      <Col sm={4}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md" htmlFor="OtherEMail ">
                            <small className="text-danger"> </small>Other E-Mail
                          </label>
                          <input
                            type="text"
                            className="form-ins-input-s"
                            name="otherEmail"
                            value={otherEmail}
                            onChange={(e) => setOtherEmail(e.target.value)}
                          />
                        </div>
                      </Col>
                      <Col sm={4}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md" htmlFor="OtherEMail ">
                            <small className="text-danger"> </small>
                          </label>
                          <input
                            style={{ backgroundColor: '#2f3369', color: 'white', fontSize: '14px' }}
                            type="button"
                            className="form form-control form-control-sm btn-sm btn-round"
                            id="searchToShopButton"
                            name="searchToShopButton"
                            value="Add Email"
                            onClick={() => addOtherEmail()}
                          //disabled={enableToShop}
                          />
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <div className="fieldset">
                        <div className="legend text-dark" style={{ fontSize: '13px' }}>

                        </div>
                        <Row className='mt-0'>
                          <Col sm={8}>
                            <DataTable
                              columns={OtherMailingListColumns}
                              data={otherSelectedEmails}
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
                    </Row>
                    <Row>
                      <Col sm={4}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md" htmlFor="OtherEMail ">
                            <small className="text-danger"> </small>
                          </label>
                          <input
                            style={{ backgroundColor: '#598766', color: 'white', fontSize: '14px' }}
                            type="button"
                            className="form form-control form-control-sm btn-sm btn-round"
                            id="searchToShopButton"
                            name="searchToShopButton"
                            value={isSending ? 'Sending Mails.....' : 'Send Mail(s)'}
                            onClick={(e) => emailInvoice(e)}
                            disabled={isSending}
                          />
                        </div>
                      </Col>
                      <Col sm={4}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md" htmlFor="OtherEMail ">
                            <small className="text-danger"> </small>
                          </label>
                          <input
                            style={{ backgroundColor: '#140304', color: 'white', fontSize: '14px' }}
                            type="button"
                            className="form form-control form-control-sm btn-sm btn-round"
                            id="searchToShopButton"
                            name="searchToShopButton"
                            value="Close"
                            onClick={() => setMailingListModal(false)}
                          //disabled={enableToShop}
                          />
                        </div>
                      </Col>
                    </Row>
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

export default ApprovedTransferRequests;
