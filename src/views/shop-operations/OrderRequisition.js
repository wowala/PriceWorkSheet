/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useRef } from 'react';
import DatePicker from 'react-datepicker';
import { Row, Col, Card, Button, Modal } from 'react-bootstrap';
import DataTable from 'react-data-table-component';
import { Link } from 'react-router-dom';
import moment from 'moment';
import useAuth from '../../hooks/useAuth';
import '../custom.scss';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { Typeahead } from 'react-bootstrap-typeahead';
import 'react-datepicker/dist/react-datepicker.css';
import supplierInitialState from '../stores/QuoteInfo';
import 'react-bootstrap-typeahead/css/Typeahead.css';
import ShopService from '../../services/shop-service';
import UserService from '../../services/user-service';
import shopService from '../../services/shop-service';
import ApproveRegs from './ApproveRegs';
import ApprovedRequisitions from './ApprovedRequisitions';
import Session from "../../components/Widgets/Session";

const OrderRequisition = (props) => {
  const initialState = {
    cashSales: '',
    hpSales: '',
    csSales: '',
    cashDeposit: '',
    installment: '',
    cashCollection: ''
  };
  const initialCompanyStocks = [
    {
      stockcode: '',
      stockname: '',
      productcode: '',
      productname: '',
      suppliercode: '',
      suppliername: '',
      costprice: 0,
      cashprice: 0,
      hpprice: 0,
      subcatcode: ''
    }
  ];
  const initialStockSelection = [
    {
      subcatcode: '',
      subcatname: ''
    }
  ];

  const [activeProfileTab, setActiveProfileTab] = useState('home');
  const profileTabClass = 'nav-link text-reset';
  const profileTabActiveClass = 'nav-link text-reset active';
  const profilePanClass = 'tab-pane fade';
  const profilePanActiveClass = 'tab-pane fade show active';
  const { user, logout } = useAuth();
  const [requisitionModal, setRequisitionModal] = useState(false);
  const [branchCode, setBranchCode] = useState('');
  const [branchName, setBranchName] = useState('');
  const [userShops, setUserShops] = useState([]);
  const [fillRecords, setFillRecords] = useState([]);
  const [pendingReqHeaders, setPendingReqHeaders] = useState([]);
  const [fillPendingReqHeaders, setFillPendingReqHeaders] = useState([]);
  const [verifiedReqHeaders, setVerifiedReqHeaders] = useState([]);
  const [fillVerifiedReqHeaders, setFillVerifiedReqHeaders] = useState([]);
  const [pendingReqHeaderDetails, setPendingReqHeaderDetails] = useState([]);
  const [pendingRequisitionDetails, setPendingRequisitionDetails] = useState([]);
  const [searchPendingReqHeaders, setSearchPendingReqHeaders] = useState('');
  const [searchVerifiedReqHeaders, setSearchVerifiedReqHeaders] = useState('');
  const [shopSales, setShopSales] = useState(initialState);
  const [success, setSuccess] = useState('');
  const [successError, setSuccessError] = useState(true);
  const [fail, setFail] = useState(true);
  const [reqFail, setReqFail] = useState(true);
  const [failerror, setFailerror] = useState('');
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const [search, setSearch] = useState('');
  const [maxDate, setMaxDate] = useState(new Date());
  const [minDate, setMinDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [singleSelections, setSingleSelections] = useState([]);
  const [singleStockSelection, setSingleStockSelection] = useState([]);
  const [supplierInfo, setSupplierInfo] = useState([supplierInitialState]);
  const [selectedSuppliers, setSelectedSuppliers] = useState([]);
  const [orderRecList, setOrderRecList] = useState([]);
  const [showNewOrder, setShowNewOrder] = useState(true);
  const [showAddOrder, setShowAddOrder] = useState(true);
  const [compStocks, setCompStocks] = useState([]);
  const [fillCompanyStocks, setFillCompanyStocks] = useState([]);
  const [searchStocks, setSearchStocks] = useState('');
  const [stockModal, setStockModal] = useState(false);
  const [stockDetails, setStockDetails] = useState([]);
  const [productSubCat, setProductSubCat] = useState('');
  const [quantityRequested, setQuantityRequested] = useState('');
  const [reqReason, setReqReason] = useState('');
  const [itemId, setItemId] = useState(1);
  const [stockError, setStockError] = useState('');
  const [hideStockError, setHideStockError] = useState(true);
  const [selectedStockCode, setSelectedStockCode] = useState('');
  const [submissionError, setSubmissionError] = useState('');
  const [showSubmissionError, setShowSubmissionError] = useState(true);
  const [initiate, setInitiate] = useState(false);
  const [approve, setApprove] = useState(false);
  const [viewOnly, setViewOnly] = useState(true);
  const sst_Id = JSON.parse(localStorage.getItem('sstId'));
  const [pendingReqModal, setPendingReqModal] = useState(false);
  const [supCode, setSupCode] = useState('');
  const [remarks, setRemarks] = useState('');
  const [reqError, setReqError] = useState('');
  const [stockselection, setStockSelection] = useState([]);
  const [reqSummary, setReqSummary] = useState([]);
  const [fillReqSummary, setFillReqSummary] = useState([]);
  const [searchReqSummary, setSearchReqSummary] = useState('');
  const [requisitionYears, setRequisitionYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState('');
  const [maxYear, setMaxYear] = useState('');
  const [cancelReqModal, setCancelReqModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [verifyReqModal, setVerifyReqModal] = useState(false);
  const [verificationRemarks, setVerificationRemarks] = useState();
  const [verify, setVerify] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [isSupplierLoaded, setIsSupplierLoaded] = useState(true);
  const [oldOrderNumber, setOldOrderNumber] = useState('');
  const [isHeadOffice, setIsHeadOffice] = useState(false);
  const [currUser, setCurrUser] = useState([]);
  
  

  const verifiedHeaderRefs = useRef();
      const customAlert = (v, w) => {
        Swal.fire({
          text: v,
          icon: w,
        });
      };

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

  const submitRequisition = () => {
    setIsPending(true);
    setSubmissionError('');
    setShowSubmissionError(true);
    setSuccess('');
    setFail(true);
    setFailerror('');
    setSuccessError(true);
    setShowSubmissionError(true);
    if (orderRecList.length < 1) {
      setSubmissionError('You must select stock items');
      setShowSubmissionError(false);
      setIsPending(false);
    } else {
      var data = {
        cmpId: cmpId,
        reqDate: new Date(selectedDate),
        branchCode: branchCode,
        reqReason: reqReason,
        createdBy: user?.username,
        supplierCode: singleSelections[0].supplierCode,
        oldOrderNumber: oldOrderNumber
      };

      ShopService.postReqHeader(data)
        .then((response) => {
          var i;

          for (i = 0; i < orderRecList.length; i++) {
            // var d = {
            //   cmpId: cmpId,
            //   stockCode: orderRecList[i].stockCode,
            //   branchCode: branchCode
            // };

            var reqDet_data = {
              rqhId: response.data.rqhId,
              cmpId: cmpId,
              stockCode: orderRecList[i].stockCode,
              cashPrice: orderRecList[i].cashPrice,
              costPrice: orderRecList[i].costPrice,
              hpPrice: orderRecList[i].hpPrice,
              quantityRequested: orderRecList[i].quantityRequested,
              reqReason: orderRecList[i].remarks,
              subCatCode: orderRecList[i].subcatcode,
              subCatName: orderRecList[i].subcatname
            };

            ShopService.postReqDetails(reqDet_data)
              .then((response) => {
                setRequisitionModal(false);
                setSuccess('New requisition placed successfully');
                setIsPending(false);
                setOrderRecList([]);
                setSuccessError(false);
                let year = selectedYear === '' ? maxYear : selectedYear;
                getReqSummary(year);
                getPendingReqHeaders();
              })
              .catch((e) => {
                setRequisitionModal(false);
                setOrderRecList([]);
                setIsPending(false);
                setReqFail(false);
                setReqError(e);
              });
          }
        })
        .catch((e) => {
          failureHandler({ title: 'error', type: 'danger', text: e });
        });
    }
  };

  const fetchUserRights = () => {
    var data = { sstId: sst_Id, username: user?.username, cmpId: cmpId };
    UserService.getUserRights(data)
      .then((response) => {
        console.log(response.data);
        accessRights(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchMaxYear = () => {
    ShopService.getMaxYear(cmpId)
      .then((response) => {
        setMaxYear(response.data);
        getReqSummary(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchReqYears = () => {
    ShopService.getReqYears(cmpId)
      .then((response) => {
        setRequisitionYears(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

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

  const ConfOrder = () => {
    setStockError('');
    setHideStockError(true);
    setShowSubmissionError(true);
    if (stockDetails[0]?.stockcode === '') {
      setStockError('No stock item selected');
      setHideStockError(false);
    } else if (orderRecList.length > 0) {
      failureHandler({
        title: 'Error',
        type: 'danger',
        text: 'There is already a stock item in the list. Please remove it to add new stock item.'
      });
    } else {
      if (orderRecList.length < 1) {
        if (quantityRequested < 1 || quantityRequested === '') {
          setStockError('please specify quantity requested and ensure that it is greater than 0');
          setHideStockError(false);
        } else if (remarks.trim() === '') {
          failureHandler({ title: 'Error!!', type: 'danger', text: 'You must add remarks. You can put N/A if not applicable.' });
        } else {
          setItemId(itemId);
          setOrderRecList([
            {
              itemId: 0,
              cmpId: cmpId,
              selectedDate: selectedDate,
              branchCode: branchCode,
              reqReason: reqReason,
              createdBy: user?.longName,
              supplierCode: singleSelections[0].suppliercode,
              productCode: stockDetails[0].productcode,
              stockCode: stockDetails[0].stockcode,
              stockName: stockDetails[0].stockname,
              costPrice: stockDetails[0].costprice,
              cashPrice: stockDetails[0].cashprice,
              hpPrice: stockDetails[0].hpprice,
              quantityRequested: quantityRequested,
              remarks: remarks,
              supplierName: singleSelections[0].supplierName,
              subcatcode: stockDetails[0].subcatcode,
              subcatname: stockDetails[0].subcatcode
            },
            ...orderRecList
          ]);
          setShowNewOrder(true);
          setShowAddOrder(true);
          getCompanyStocks();
          setStockSelection([]);
          setStockDetails(initialCompanyStocks);
          setProductSubCat('');
          setQuantityRequested('');
        }
      } else {
        if (orderRecList.some((item) => selectedStockCode === item.stockCode)) {
          setStockError('Stock Item already selected');
          setHideStockError(false);
        } else {
          if (quantityRequested < 1 || quantityRequested === '') {
            setStockError('please specify quantity requested and ensure that it is greater than 0');
            setHideStockError(false);
          } else {
            let itmId = orderRecList.length;
            setItemId(itemId + 1);
            setOrderRecList([
              {
                itemId: itmId,
                cmpId: cmpId,
                selectedDate: selectedDate,
                branchCode: branchCode,
                reqReason: reqReason,
                createdBy: user?.longName,
                supplierCode: singleSelections[0].supplierCode,
                productCode: stockDetails[0].productcode,
                stockCode: stockDetails[0].stockcode,
                stockName: stockDetails[0].stockname,
                costPrice: stockDetails[0].costprice,
                cashPrice: stockDetails[0].cashprice,
                hpPrice: stockDetails[0].hpprice,
                quantityRequested: quantityRequested,
                remarks: remarks,
                supplierName: singleSelections[0].supplierName,
                subcatcode: stockDetails[0].subcatcode,
                subcatname: stockDetails[0].subcatcode
              },
              ...orderRecList
            ]);
            setShowNewOrder(true);
            setShowAddOrder(true);
            getCompanyStocks();
            setStockSelection([]);
            setStockDetails(initialCompanyStocks);
            setProductSubCat('');
            setQuantityRequested('');
          }
        }
      }
    }
  };

  const getUserShops = () => {
    //let isAdmin = approven = approve === false ? 'N' : 'Y';
    ShopService.getReqShops(user?.id, cmpId)
      .then((response) => {
        let arr = response.data;
        //arr=arr.filter(item=>item.branch_CODE!=='00'&&item.branch_CODE!=='98')
        setUserShops(arr);
        setFillRecords(arr);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const getPendingReqHeaders = () => {
    shopService
      .getPendingUserRequisitions(user?.id, cmpId)
      .then((response) => {
        setPendingReqHeaders(response.data);
        setFillPendingReqHeaders(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const getVerifiedReqHeaders = () => {
    ShopService.getVerifiedUserRequisitions(user?.id)
      .then((response) => {
        setVerifiedReqHeaders(response.data);
        setFillVerifiedReqHeaders(response.data);
      })
      .catch((e) => {
        // failureHandler({ title: 'Error', type: 'danger', text: e });
      });
  };

  const getCompanyStocks = () => {
    let headoffice = 'N';
    if (isHeadOffice) {
      headoffice = 'Y';
    }

    ShopService.getStocksByCmpId(cmpId, headoffice)
      .then((response) => {
        console.log(response.data);
        setCompStocks(response.data);
        setFillCompanyStocks(response.data);
        // setFillCompanyStocks(fillCompanyStocks.filter((a) => a.stockcode !== orderRecList.stockcode))
        // setCompStocks(compStocks.filter((a) => a.stockcode !== orderRecList.stockcode))
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const getReqSummary = (year) => {
    //let isAdmin = approve === false ? 'N' : 'Y';
    ShopService.getReqOrderSummaryByYear(year, user?.id, cmpId)
      .then((response) => {
        setReqSummary(response.data);
        setFillReqSummary(response.data);
        // setFillCompanyStocks(fillCompanyStocks.filter((a) => a.stockcode !== orderRecList.stockcode))
        // setCompStocks(compStocks.filter((a) => a.stockcode !== orderRecList.stockcode))
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const SelectStockCode = (row) => {
    var d = {
      cmpId: cmpId,
      stockCode: row.stockcode,
      branchCode: branchCode
    };
    shopService
      .getStopContinueReq(d)
      .then((res) => {
        let stopContinue = res.data.trim();

        if (stopContinue === 'STOP') {
          failureHandler({
            title: 'Stock Unapproved',
            type: 'danger',
            text: 'There is a pending requisition for stock code: ' + row.stockcode + ' and branch: ' + branchName
          });
        } else {
          setSelectedStockCode(row.stockcode);
          setStockDetails([]);
          setHideStockError(true);
          setStockError('');
          setSingleStockSelection([]);
          setStockDetails(compStocks.filter((a) => a.stockcode === row.stockcode));
          setStockModal(false);
          setStockSelection([]);
          setQuantityRequested('');
          setRemarks('');

          ShopService.getStockProductCat(cmpId, row.productcode)
            .then((response) => {
              setStockSelection(response.data);
            })
            .catch((e) => {
              console.log(e);
            });
        }
      })
      .catch((e) => {
        failureHandler({ title: 'Error', type: 'danger', text: e });
      });

    if (stockselection.length === 0) {
      setStockSelection([]);
    }
  };
  const handleEditChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setPendingReqHeaderDetails([{ ...pendingReqHeaderDetails[0], [name]: value }]);
  };

  const editStockCode = (row) => {
    if (pendingReqModal === true) setStockSelection([]);
    setSelectedStockCode(row.stockCode);
    if (pendingReqModal === false) {
      setShowNewOrder(false);
    } else {
      setShowAddOrder(false);
    }
    setSingleStockSelection([]);
    setStockDetails([]);
    setStockDetails(compStocks.filter((a) => a.stockcode === row.stockCode));
    setQuantityRequested(row.quantityRequested);
    setRemarks(row.remarks);

    ShopService.getStockProductCat(cmpId, row.productCode)
      .then((response) => {
        setStockSelection(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
    if (stockselection.length === 0) {
      setStockSelection([]);
    }
    setOrderRecList(orderRecList.filter((a) => a.itemId !== row.itemId));
  };

  const showSuppliers = () => {
    UserService.getCompanySuppliers(cmpId)
      .then((response) => {
        setSupplierInfo(response.data);
        // setFillSupplierInfo(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const changeShopDetails = (row) => {
    setIsHeadOffice(false);
    if (row.can_ORDER_YN === 'N') {
      failureHandler({ title: 'Refused', type: 'danger', text: 'You cannot place an order from this branch' });
    } else {
      if (row.head_OFFICE_YN === 'Y') {
        setIsHeadOffice(true);
      }
      setBranchCode(row.branch_CODE);
      setBranchName(row.branch_NAME);
      setStockDetails(initialCompanyStocks);
      setFailerror('');
      setFail(true);
      setSuccess('');
      setSuccessError(true);
      setOrderRecList([]);
      setSelectedSuppliers([]);

      let arr1 = [];

      var i;
      for (i = 0; i < supplierInfo.length; i++) {
        let code = [
          { supplierCode: supplierInfo[i].supplierCode, supplierName: supplierInfo[i].supplierCode + ' - ' + supplierInfo[i].supplierName }
        ];
        Array.prototype.push.apply(arr1, code);
      }

      setSelectedSuppliers(arr1);

      if (arr1.length < 1) {
        setIsSupplierLoaded(false);
      } else {
        setIsSupplierLoaded(true);
      }
    }
  };

  useEffect(() => {
    getUserShops();
    getCompanyStocks();
    fetchUserRights();
    getPendingReqHeaders();
    fetchMaxYear();
    fetchReqYears();
    setSelectedYear(maxYear);
    setStockSelection(initialStockSelection);
    getVerifiedReqHeaders();
    var y = new Date();

    y.setDate(y.getDate() - 1);

    const day = y.getDay();
    if (day === 0) {
      y.setDate(y.getDate() - 1);
    }

    setMaxDate(new Date());
    setSelectedDate(new Date());
    var d = new Date();
    d.setDate(d.getDate() - 10);
    setMinDate(new Date());

    showSuppliers();
  }, []);
  const clearDetails = () => {
    setShowNewOrder(true);
    getCompanyStocks();
    setStockSelection([]);

    setStockDetails(initialCompanyStocks);
    setProductSubCat('');
    setQuantityRequested('');

    if (orderRecList.length > 0) {
      setOrderRecList([]);
    }
  };

  useEffect(() => {
    const result = compStocks.filter((a) => a.suppliercode === supCode);
    setFillCompanyStocks(result);
  }, [supCode, compStocks]);

  useEffect(() => {
    getCompanyStocks();
  }, [isHeadOffice]);

  useEffect(() => {
    const result = userShops.filter((item) => {
      if (!search.includes('\\')) {
        return (
          item.branch_CODE?.toString().toLowerCase().match(search.toLowerCase()) ||
          item.branch_NAME?.toString().toLowerCase().match(search.toLowerCase())
        );
      } else return '';
    });
    setFillRecords(result);
  }, [search, userShops]);

  useEffect(() => {
    const result = reqSummary.filter((item) => {
      if (!searchReqSummary.includes('\\')) {
        return (
          (item && item?.branchcode.toString().toLowerCase().match(searchReqSummary.toLowerCase())) ||
          (item && item?.branchname.toLowerCase().match(searchReqSummary.toLowerCase()))
        );
      } else return '';
    });
    setFillReqSummary(result);
  }, [searchReqSummary, reqSummary]);

  console.log(reqSummary);

  useEffect(() => {
    const result = pendingReqHeaders.filter((item) => {
      if (!searchPendingReqHeaders.includes('\\')) {
        return (
          item?.rqhid.toString().toLowerCase().match(searchPendingReqHeaders.toLowerCase()) ||
          item?.branchcode.toLowerCase().match(searchPendingReqHeaders.toLowerCase()) ||
          item?.branchname.toLowerCase().match(searchPendingReqHeaders.toLowerCase())
        );
      } else return '';
    });
    setFillPendingReqHeaders(result);
  }, [searchPendingReqHeaders, pendingReqHeaders]);

  useEffect(() => {
    const result = verifiedReqHeaders.filter((item) => {
      if (!searchVerifiedReqHeaders.includes('\\')) {
        return (
          item?.rqhid.toString().toLowerCase().match(searchVerifiedReqHeaders.toLowerCase()) ||
          item?.branchcode.toLowerCase().match(searchVerifiedReqHeaders.toLowerCase())
        );
      } else return '';
    });
    setFillVerifiedReqHeaders(result);
  }, [searchVerifiedReqHeaders, verifiedReqHeaders]);

  useEffect(() => {
    const result1 = compStocks.filter((a) => a.suppliercode === supCode);
    const result = result1.filter((item) => {
      if (!searchStocks.includes('\\')) {
        return (
          (item.stockcode && item.stockcode.toLowerCase().match(searchStocks.toLowerCase())) ||
          (item.stockname && item.stockname.toLowerCase().match(searchStocks.toLowerCase()))
        );
      } else return '';
    });
    setFillCompanyStocks(result);
  }, [searchStocks, compStocks]);

  const getData = (row) => {
    if (row.can_ORDER_YN === 'N') {
      failureHandler({ title: 'Refused', type: 'danger', text: 'You are not allowed to place an order from this branch' });
    } else {
      setFail(true);
      setFailerror('');
      setReqReason('');
      setRemarks('');
      setSingleSelections([]);
      setSingleStockSelection([]);
      setReqFail(true);
      setReqError('');
      setSuccess('');
      setSuccessError(true);
      setShowNewOrder(true);
      setStockError('');
      setHideStockError(true);
      setStockError('');
      setHideStockError(true);
      setRequisitionModal(true);
      setStockSelection([]);
      setShopSales(initialState);
    }
  };

  const OpenStockNew = () => {
    setFail(true);
    setSingleStockSelection([]);
    setShowNewOrder(true);
    if (singleSelections.length === 0) {
      setFailerror('No supplier selected');
      setFail(false);
    } else if (orderRecList.length > 0) {
      failureHandler({
        title: 'Error',
        type: 'danger',
        text: 'There is already a stock item in the list. Please remove it to add new stock item.'
      });
    } else {
      setSupCode(singleSelections[0].supplierCode);
      setShowNewOrder(false);
    }
  };

  const OpenEditStock = () => {
    if (orderRecList.length > 0) {
      failureHandler({
        title: 'Stock Items Exist',
        type: 'danger',
        text: 'There is already a stock item added for this requisition. You can edit it to make chanegs or remove it to add new stock item.'
      });
    } else {
      setSingleStockSelection([]);
      setShowAddOrder(true);

      setSupCode(pendingReqHeaderDetails[0].suppliercode);
      setShowAddOrder(false);
    }
  };

  const ShowStockModal = () => {
    if (singleSelections.length === 0) {
      setFailerror('No supplier selected');
      setFail(false);
    } else if (orderRecList.length > 0) {
      failureHandler({
        title: 'Error',
        type: 'danger',
        text: 'There is already a stock item in the list. Please remove it to add new stock item.'
      });
    } else {
      setSupCode(singleSelections[0].supplierCode);
      setStockModal(true);
    }
  };

  const showaddStock = () => {
    if (orderRecList.length > 0) {
      failureHandler({
        title: 'Stock Items Exist',
        type: 'danger',
        text: 'There is already a stock item added for this requisition. You can edit it to make chanegs or remove it to add new stock item.'
      });
    } else {
      setSupCode(pendingReqHeaders[0].suppliercode);
      setStockModal(true);
    }
  };

  const removeItem = (row) => {
    setOrderRecList(orderRecList.filter((a) => a.itemId !== row.itemId));
  };

  const getPendingReqHeaderDetails = (row) => {
    setIsHeadOffice(false);
    ShopService.getVerificationStatus(row.rqhid)
      .then((res) => {
        let status = res.data.trim();

        if (status === 'NOT VERIFIED') {
          setOrderRecList([]);
          ShopService.reqHeaderInfo(row.rqhid)
            .then((response) => {
              setPendingReqHeaderDetails(response.data);

              let reqShop = userShops.filter((item) => item.branch_CODE === response.data[0].branchcode);
              if (reqShop[0].head_OFFICE_YN === 'Y') {
                setIsHeadOffice(true);
              }

              setSingleSelections([{ supplierCode: response.data.suppliercode, supplierName: response.data.suppliername }]);

              ShopService.reqDetailsInfo(row.rqhid)
                .then((data) => {
                  setPendingRequisitionDetails(data.data);

                  const detailData = data.data.map((item, index) => {
                    return {
                      itemId: index,
                      cmpId: cmpId,
                      selectedDate: new Date(response.data[0].reqdate),
                      branchCode: response.data[0].branchcode,
                      reqReason: response.data[0].reqreason,
                      createdBy: response.data[0].createdby,
                      supplierCode: response.data[0].suppliercode,
                      productCode: item.productcode,
                      stockCode: item.stockcode,
                      stockName: item.stockname,
                      costPrice: item.costprice,
                      cashPrice: item.cashprice,
                      hpPrice: item.hpprice,
                      quantityRequested: item.quantityrequested,
                      remarks: item.reqreason,
                      supplierName: response.data[0].suppliername,
                      subcatcode: item.subcatcode,
                      subcatname: item.subcatname
                    };
                  });
                  setOrderRecList(detailData);
                })
                .catch((e) => {
                  console.log(e);
                });
            })
            .catch((e) => {
              console.log(e);
            });

          setPendingReqModal(true);
          setFail(true);
          setFailerror('');
          setReqReason('');
          setRemarks('');
          setSingleStockSelection([]);
          setReqFail(true);
          setReqError('');
          setSuccess('');
          setSuccessError(true);
          setShowAddOrder(true);
          setStockError('');
          setHideStockError(true);
          setStockError('');
          setHideStockError(true);
        } else {
          failureHandler({
            title: 'Error!!',
            type: 'danger',
            text: 'The purchase requistion has already been verified/approved/cancelled. No changes allowed'
          });
        }
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const getVerificationDetails = (row) => {
      ShopService.getVerificationStatus(row.rqhid)
      .then((res) => {
        let status = res.data.trim();

        if (status === 'NOT VERIFIED') {
          setOrderRecList([]);
          ShopService.reqHeaderInfo(row.rqhid)
            .then((response) => {
              setPendingReqHeaderDetails(response.data);
              ShopService.reqDetailsInfo(row.rqhid)
                .then((data) => {
                  setPendingRequisitionDetails(data.data);
                })
                .catch((e) => {
                  console.log(e);
                });
            })
            .catch((e) => {
              console.log(e);
            });
          setVerificationRemarks('');
          setVerifyReqModal(true);
          setFail(true);
          setFailerror('');
          setReqReason('');
          setRemarks('');
          setSingleStockSelection([]);
          setReqFail(true);
          setReqError('');
          setSuccess('');
          setSuccessError(true);
          setShowAddOrder(true);
          setStockError('');
          setHideStockError(true);
          setStockError('');
          setHideStockError(true);
        } else {
          failureHandler({
            title: 'Error!!',
            type: 'danger',
            text: 'The purchase requistion has already been verified/approved/cancelled. No changes allowed'
          });
        }
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const verifyRequisition = () => {
    setIsVerified(true);
    const arry = pendingRequisitionDetails.filter((item) => item.reqreason.trim() === '');
    if (arry.length > 0) {
      Swal.fire({
        title: 'Empty Remarks',
        text: 'Remarks for some of the items in the list have been left empty. Please fill in. You can put N/A if remarks are not applicable',
        type: 'danger',
        closeOnConfirm: false
      });
      setIsVerified(false);
    } else {
      let rems = verificationRemarks.trim();
      if (rems === '') {
        Swal.fire({
          title: 'No comments',
          text: 'You must specify verification remarks. Put N/A if not applicable',
          type: 'danger',
          closeOnConfirm: false
        });
        setIsVerified(false);
      } else {
        ShopService.getVerificationStatus(pendingReqHeaderDetails[0].rqhid)
          .then((response) => {
            let ver = response.data.trim();

            if (ver === 'NOT VERIFIED') {
              for (var k = 0; k < pendingRequisitionDetails.length; k++) {
                var data = {
                  cmpId: cmpId,
                  rqhId: pendingReqHeaderDetails[0].rqhid,
                  pRemarks: verificationRemarks,
                  user: user?.username,
                  rqdId: pendingRequisitionDetails[k].rqdid,
                  itemRemarks: pendingRequisitionDetails[k].reqreason
                };
                ShopService.getVerifyReq(data)
                  .then((response) => {
                    // verifiedHeaderRefs.current.refresheVerifiedReqHeaders();
                    setSuccess('Purchase Requistion verified Successfully');
                    setSuccessError(false);
                    setVerifyReqModal(false);
                    resetPendingReq();
                    setVerificationRemarks('');
                    setIsVerified(false);
                  })
                  .catch((e) => {
                    failureHandler({ title: 'Error!!', type: 'danger', text: e });
                    setIsVerified(false);
                  });
              }
            } else {
              failureHandler({
                title: 'Error!!',
                type: 'danger',
                text: 'The purchase requistion has already been verified/approved/cancelled. Cannot verify'
              });
              setIsVerified(false);
            }
          })
          .catch((e) => {
            failureHandler({ title: 'Error!!', type: 'danger', text: e });
            setIsVerified(false);
          });
      }
    }
  };

  const saveReqChanges = () => {
    if (orderRecList.length === 0) {
      failureHandler({ title: 'Error!!', type: 'danger', text: 'No Stock Items Selected' });
    } else {
      ShopService.getVerificationStatus(pendingReqHeaderDetails[0].rqhid)
        .then((res) => {
          let status = res.data.trim();

          if (status === 'NOT VERIFIED') {
            const removed = pendingRequisitionDetails.filter((item1) => !orderRecList.some((item2) => item1.stockcode === item2.stockCode));
            if (removed.length === 0) {
            } else {
              for (var i = 0; i < removed.length; i++) {
                var data = {
                  cmpId: cmpId,
                  rqhId: pendingReqHeaderDetails[0].rqhid,
                  reqReason: pendingReqHeaderDetails[0].reqreason === null ? '' : pendingReqHeaderDetails[0].reqreason,
                  rqdId: removed[i].rqdid,
                  action: 'D',
                  costPrice: removed[i].costprice,
                  cashPrice: removed[i].cashprice,
                  hpPrice: removed[i].hpprice,
                  quantityRequested: removed[i].quantityrequested,
                  remarks: removed[i].reqreason === null ? '' : removed[i].reqreason,
                  subCatCode: removed[i].subcatcode,
                  subCatName: removed[i].subcatname,
                  user: user?.username,
                  stockCode: removed[i].stockcode,
                  oldOrderNumber: pendingReqHeaderDetails[0].oldordernumber
                };
                updateReqEdit(data);
              }
            }
            const retained = orderRecList.filter((item1) => pendingRequisitionDetails.some((item2) => item1.stockCode === item2.stockcode));
            if (retained.length === 0) {
            } else {
              for (var j = 0; j < retained.length; j++) {
                var data1 = {
                  cmpId: cmpId,
                  rqhId: pendingReqHeaderDetails[0].rqhid,
                  reqReason: pendingReqHeaderDetails[0].reqreason === null ? '' : pendingReqHeaderDetails[0].reqreason,
                  rqdId: 0,
                  action: 'R',
                  costPrice: retained[j].costPrice,
                  cashPrice: retained[j].cashPrice,
                  hpPrice: retained[j].hpPrice,
                  quantityRequested: retained[j].quantityRequested,
                  remarks: retained[j].remarks === null ? '' : retained[j].remarks,
                  subCatCode: retained[j].subcatcode,
                  subCatName: retained[j].subcatname,
                  user: user?.username,
                  stockCode: retained[j].stockCode,
                  oldOrderNumber: pendingReqHeaderDetails[0].oldordernumber
                };
                updateReqEdit(data1);
              }
            }
            const newItems = orderRecList.filter(
              (item1) => !pendingRequisitionDetails.some((item2) => item1.stockCode === item2.stockcode)
            );
            if (newItems.length === 0) {
            } else {
              for (var k = 0; k < newItems.length; k++) {
                var data2 = {
                  cmpId: cmpId,
                  rqhId: pendingReqHeaderDetails[0].rqhid,
                  reqReason: pendingReqHeaderDetails[0].reqreason === null ? '' : pendingReqHeaderDetails[0].reqreason,
                  rqdId: 0,
                  action: 'N',
                  costPrice: newItems[k].costPrice,
                  cashPrice: newItems[k].cashPrice,
                  hpPrice: newItems[k].hpPrice,
                  quantityRequested: newItems[k].quantityRequested,
                  remarks: newItems[k].remarks === null ? '' : newItems[k].remarks,
                  subCatCode: newItems[k].subcatcode,
                  subCatName: newItems[k].subcatname,
                  user: user?.username,
                  stockCode: newItems[k].stockCode,
                  oldOrderNumber: pendingReqHeaderDetails[0].oldordernumber
                };
                updateReqEdit(data2);
              }
            }
          } else {
            failureHandler({
              title: 'Error!!',
              type: 'danger',
              text: 'The purchase requistion has already been verified/approved/cancelled. No changes allowed'
            });
          }
        })
        .catch((e) => {
          console.log(e);
        });
      setSuccess('Purchase Requistion Updated Successfully');
      setSuccessError(false);
      resetPendingReq();
    }
  };
  const updateReqEdit = (data) => {
    ShopService.updateReqBeforeVerification(data)
      .then((response) => {})
      .catch((e) => {});
  };

  const cancelRequisition = () => {
    shopService
      .getVerificationStatus(pendingReqHeaderDetails[0].rqhid)
      .then((response) => {
        let verificationstat = response.data.trim();
        if (verificationstat === 'NOT VERIFIED') {
          setCancelReqModal(true);
        } else {
          failureHandler({
            title: 'Error!!',
            type: 'danger',
            text: 'The purchase requistion has already been verified/approved/cancelled. You cannot cancel'
          });
        }
      })
      .catch((e) => {
        failureHandler({ title: 'Error!!', type: 'danger', text: e });
      });
  };
  const getCancelRequistion = () => {
    let reason = cancelReason.trim();
    if (reason === '') {
      failureHandler({ title: 'Error!!', type: 'danger', text: 'You must specify a reason for cancellation' });
    } else if (reason.length < 10) {
      failureHandler({ title: 'Error!!', type: 'danger', text: 'Your reason description should be long enough, at least 10 characters' });
    } else {
      ShopService.getVerificationStatus(pendingReqHeaderDetails[0].rqhid)
        .then((response) => {
          let cancelstatus = response.data.trim();
          if (cancelstatus === 'NOT VERIFIED') {
            var data = {
              cmpId: cmpId,
              rqhId: pendingReqHeaderDetails[0].rqhid,
              pReason: cancelReason,
              user: user?.username
            };
            ShopService.cancelRequistion(data)
              .then((response) => {
                setSuccess('Purchase Requistion Cancelled Successfully');
                setSuccessError(false);
                setCancelReqModal(false);
                resetPendingReq();
              })
              .catch((e) => {
                failureHandler({ title: 'Error!!', type: 'danger', text: e });
              });
          } else {
            failureHandler({
              title: 'Error!!',
              type: 'danger',
              text: 'The purchase requistion has already been verified/approved/cancelled. You cannot cancel'
            });
          }
        })
        .catch((e) => {
          failureHandler({ title: 'Error!!', type: 'danger', text: e });
        });
    }
  };
  const resetPendingReq = () => {
    setPendingReqModal(false);
    setFail(true);
    setFailerror('');
    setReqReason('');
    setRemarks('');
    setSingleStockSelection([]);
    setReqFail(true);
    setReqError('');
    setShowAddOrder(true);
    setStockError('');
    setHideStockError(true);
    setStockError('');
    setHideStockError(true);
    setOrderRecList([]);
    let year = selectedYear === '' ? maxYear : selectedYear;
    getReqSummary(year);
    getPendingReqHeaders();
  };
  const PQColumns = [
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
      name: 'Requisition',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${initiate === false ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => {
              changeShopDetails(row);
              getData(row);
            }}
          >
            New Requisition
          </Button>
        </div>
      )
    }
  ];

  const reqHeaderColumns = [
    {
      name: 'Requisition No',
      selector: (row) => row.rqhid,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Shop No',
      selector: (row) => row.branchcode,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Shop Name',
      selector: (row) => row.branchname,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Requisition Date',
      selector: (row) => moment(row.reqdate).format('DD/MM/YYYY'),
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Created By',
      selector: (row) => row.createdby,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Created Date',
      selector: (row) => moment(row.createddate).format('DD/MM/YYYY'),
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Details',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${initiate === false ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => {
              getPendingReqHeaderDetails(row);
            }}
          >
            {row.status === 'Verified' ? 'Verified' : 'Edit'}
          </Button>
        </div>
      )
    },

    {
      name: 'Verify',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${verify === false ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => {
              getVerificationDetails(row);
            }}
          >
            Verify
          </Button>
        </div>
      )
    }
  ];

  const stockColumns = [
    {
      name: 'Stock Code',
      selector: (row) => row.stockcode,
      sortable: true,
      width: '5rem',
      style: { justifyContent: 'left', marginLeft: '5px' }
    },
    {
      name: 'Stock Name',
      selector: (row) => row.stockname,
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

  const reqSumColumns = [
    {
      name: 'Shop No',
      selector: (row) => row.branchcode,
      sortable: true,
      width: '5rem',
      style: { justifyContent: 'left', marginLeft: '5px' }
    },
    {
      name: 'Shop Name',
      selector: (row) => row.branchname,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left', marginLeft: '5px' }
    },
    {
      name: 'Raised',
      selector: (row) => row.raised,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left', marginLeft: '5px' }
    },
    {
      name: 'Pending',
      selector: (row) => row.pending,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left', marginLeft: '5px' }
    },
    {
      name: 'Verified',
      selector: (row) => row.verified,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left', marginLeft: '5px' }
    },
    {
      name: 'Approved',
      selector: (row) => row.approved,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left', marginLeft: '5px' }
    },
    {
      name: 'Rejected',
      selector: (row) => row.rejected,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left', marginLeft: '5px' }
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
      name: 'Supplier',
      selector: (row) => row.supplierName,
      sortable: true,
      width: '18rem',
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
      name: 'Edit',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => editStockCode(row)}
          >
            Edit
          </Button>
        </div>
      )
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

  const reqColumns = [
    {
      name: 'Stock Code',
      selector: (row) => row.stockcode,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Stock  Name',
      selector: (row) => row.stockname,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },

    {
      name: 'Quantity',
      selector: (row) => row.quantityrequested,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    isHeadOffice
      ? {
          name: 'Supplier Price',
          selector: (row) => row.costprice,
          sortable: true,
          width: '8rem',
          style: { justifyContent: 'left' }
        }
      : {
          name: 'Cash Price',
          selector: (row) => row.cashprice,
          sortable: true,
          width: '8rem',
          style: { justifyContent: 'left' }
        },
    {
      name: 'HP Price',
      selector: (row) => row.hpprice,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Remarks',
      selector: (row) => row.reqreason,
      sortable: true,
      width: '10rem',
      cell: (row, index) => (
        <input
          type="text"
          key={'ctn' + row.id}
          name={'ctn' + row.id}
          id={'ctn' + row.id}
          placeholder=""
          value={row.reqreason}
          onChange={(event) => {
            var updatedReqs = pendingRequisitionDetails.slice();
            updatedReqs[index].reqreason = event.target.value;
            setPendingRequisitionDetails(updatedReqs);
          }}
        />
      ),
      style: { justifyContent: 'left' }
    },
    {
      name: 'Sub-Category',
      selector: (row) => row.subcatname,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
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
      {currUser && currUser?.id ? (
        <>
          <div className="mt-0">
            <Row>
              <Card className="user-profile-list" style={{ marginTop: '0px' }}>
                <Card.Body className="p-0">
                  <Row>
                    <Col sm={3}></Col>
                    <Col sm={6}>
                      <DataTable
                        columns={PQColumns}
                        data={fillRecords}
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
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                          />
                        }
                        customStyles={estilos}
                      ></DataTable>
                    </Col>
                  </Row>
                  <Row>
                    <Col sm={3}></Col>
                    <Col sm={9}>
                      <p style={{ color: 'red', fontSize: 10 }} hidden={reqFail}>
                        {reqError}
                      </p>
                    </Col>
                  </Row>

                  <Row>
                    <Col sm={3}></Col>
                    <Col sm={9}>
                      <p style={{ color: 'green', fontSize: 10 }} hidden={successError}>
                        {success}
                      </p>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Row>

            <Row className="mt-2 mx-2">
              <card className="user-profile user-card mb-4 p-0 ">
                <Col md={12} className="mt-md-0">
                  <ul className="nav nav-tabs profile-tabs nav-fill mt-2" id="myTab" role="tablist">
                    <li className="nav-item">
                      <Link
                        to="#"
                        className={activeProfileTab === 'home' ? profileTabActiveClass : profileTabClass}
                        onClick={() => {
                          setActiveProfileTab('home');
                        }}
                        id="home-tab"
                      >
                        <i className="feather icon-more-horizontal mr-2 px-2" />
                        Summaries
                      </Link>
                    </li>

                    <li className="nav-item">
                      <Link
                        to="#"
                        className={activeProfileTab === 'processreq' ? profileTabActiveClass : profileTabClass}
                        onClick={() => {
                          setActiveProfileTab('processreq');
                        }}
                        id="processreq"
                      >
                        <i className="feather icon-arrow-down mr-2 px-2" />
                        Pending Requisitions
                      </Link>
                    </li>

                    <li className="nav-item">
                      <Link
                        to="#"
                        className={activeProfileTab === 'verifiedReq' ? profileTabActiveClass : profileTabClass}
                        onClick={() => {
                          setActiveProfileTab('verifiedReq');
                        }}
                        id="verifiedReq"
                      >
                        <i className="feather icon-arrow-right mr-2 px-2" />
                        Verified Requisitions
                      </Link>
                    </li>

                    <li className="nav-item">
                      <Link
                        to="#"
                        className={activeProfileTab === 'approveReq' ? profileTabActiveClass : profileTabClass}
                        onClick={() => {
                          setActiveProfileTab('approveReq');
                        }}
                        id="approveReq"
                      >
                        <i className="feather icon-arrow-down-circle mr-2 px-2" />
                        Approved Requisitions
                      </Link>
                    </li>
                  </ul>
                </Col>
              </card>
            </Row>

            <div className="tab-content">
              <div className={activeProfileTab === 'home' ? profilePanActiveClass : profilePanClass} id="home">
                <div>
                  <div className=" mx-1 mt-3">
                    <Row>
                      <Card className="user-profile-list" style={{ marginBottom: '0px' }}>
                        <Card.Body className="p-0">
                          <Row>
                            <Col sm={2}>
                              <div className="form-group fill pb-2">
                                <label className="lb-md" htmlFor="contractType">
                                  <small className="text-danger"> </small>Change Year
                                </label>
                                <select
                                  className="form-ins-input-s"
                                  id="leaveCode"
                                  name="leaveCode"
                                  onChange={(e) => {
                                    setSelectedYear(e.target.value);
                                    getReqSummary(e.target.value);
                                  }}
                                >
                                  <option value={maxYear}>{maxYear}</option>
                                  {requisitionYears.map((p, index) => (
                                    <option key={index} value={p.periodyear}>
                                      {p.pyear}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </Col>

                            <Col sm={10}>
                              <DataTable
                                color="blue"
                                columns={reqSumColumns}
                                data={fillReqSummary}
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
                                    value={searchReqSummary}
                                    onChange={(e) => setSearchReqSummary(e.target.value)}
                                  />
                                }
                                customStyles={estilos}
                              ></DataTable>
                            </Col>
                          </Row>
                        </Card.Body>
                      </Card>
                    </Row>
                  </div>
                </div>
              </div>
              <div className={activeProfileTab === 'processreq' ? profilePanActiveClass : profilePanClass} id="processreq">
                <div>
                  <div className=" mx-1 mt-3">
                    <Row>
                      <Col sm={10}>
                        <DataTable
                          columns={reqHeaderColumns}
                          data={fillPendingReqHeaders}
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
                              value={searchPendingReqHeaders}
                              onChange={(e) => setSearchPendingReqHeaders(e.target.value)}
                            />
                          }
                          customStyles={estilos}
                        ></DataTable>
                      </Col>
                    </Row>
                  </div>
                </div>
              </div>
              <div className={activeProfileTab === 'approveReq' ? profilePanActiveClass : profilePanClass} id="approveReq">
                <div>
                  <div className=" mx-1 mt-3">
                    <Row>
                      <Col sm={12}>
                        <ApprovedRequisitions />
                      </Col>
                    </Row>
                  </div>
                </div>
              </div>

              <div className={activeProfileTab === 'verifiedReq' ? profilePanActiveClass : profilePanClass} id="verifiedReq">
                <div>
                  <div className=" mx-1 mt-3">
                    <Row>
                      <Col sm={12}>
                        <ApproveRegs ref={verifiedHeaderRefs} />
                      </Col>
                    </Row>
                  </div>
                </div>
              </div>
            </div>

            {requisitionModal === true ? (
              <Modal
                size="xl"
                show={requisitionModal}
                onHide={() => {
                  setRequisitionModal(false);
                  // setCustomer(initialState);
                }}
                backdrop="static"
              >
                <Modal.Header closeButton>
                  <Modal.Title as="h6">New Requisition</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                  <form>
                    <Row>
                      <Col md={8}>
                        <Row>
                          <Col md={2}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="shopNo">
                                Shop No
                              </label>
                              <input type="text" className="form-ins-input-s input1 readonly" name="shopNo" value={branchCode} readOnly />
                            </div>
                          </Col>
                          <Col md={3}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="branchName">
                                Branch Name
                              </label>
                              <input type="text" className="form-ins-input-s readonly" name="branchName" value={branchName} readOnly />
                            </div>
                          </Col>
                          <Col md={4}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="applicationDate">
                                <small className="text-danger">* </small>Select Supplier
                              </label>
                              <Typeahead
                                id="basic-typeahead-single"
                                labelKey="supplierName"
                                onChange={(e) => {
                                  setSingleSelections(e);
                                  clearDetails();
                                }}
                                options={selectedSuppliers}
                                placeholder="Select Supplier..."
                                selected={singleSelections}
                                paginate
                                maxResults={10}
                                disabled={!selectedSuppliers.length ? true : false}
                              />
                            </div>
                          </Col>
                          <Col md={3}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="applicationDate">
                                <small className="text-danger"> </small>Requisition Date
                              </label>
                              <DatePicker
                                type="text"
                                className="form-control form-control-sm readonly"
                                name="collectDate"
                                id="collectDate"
                                showIcon
                                dateFormat="dd/MM/yyyy"
                                maxDate={maxDate}
                                minDate={minDate}
                                selected={maxDate}
                                // filterDate={isWeekday}
                                onChange={(date, e) => {
                                  setSelectedDate(date);
                                }}
                              />
                            </div>
                          </Col>
                        </Row>
                      </Col>

                      <Col md={4}>
                        <Row>
                          <div className="form-group fill pb-2">
                            <label className="lb-md" htmlFor="reqReason">
                              Requisition Reason
                            </label>
                            <textarea
                              className="form-ins-input-s"
                              id="reqReason"
                              name="reqReason"
                              rows="3"
                              placeholder="narration..."
                              value={reqReason}
                              onChange={(e) => setReqReason(e.target.value)}
                            />
                          </div>
                        </Row>
                      </Col>
                    </Row>
                    <Row>
                      <Col md={3}>
                        <div className="form-group pb-2 fill">
                          <label className="lb-md" htmlFor="oldOrderNumber">
                            Old Order Number
                          </label>
                          <input
                            type="text"
                            className="form-ins-input-s "
                            name="oldOrderNumber"
                            value={oldOrderNumber}
                            onChange={(e) => {
                              setOldOrderNumber(e.target.value);
                            }}
                          />
                        </div>
                      </Col>
                    </Row>
                  </form>

                  <Row>
                    <Col sm={3}>
                      <div className="button-container  ">
                        <Button type="button" className="ins-btn-main-blue-lt mb-0  mt-0 mx-1 " onClick={() => OpenStockNew()}>
                          {' '}
                          + Add Stock Items{' '}
                        </Button>
                      </div>
                    </Col>
                    <Col sm={9}></Col>

                    <Row>
                      <Col sm={12}>
                        <p style={{ color: 'red', fontSize: 10 }} hidden={fail}>
                          {failerror}
                        </p>
                      </Col>
                    </Row>
                  </Row>
                  <Row className="mt-3 mb-2" hidden={showNewOrder}>
                    <Col md={12}>
                      <div className="fieldset">
                        <div className="legend text-dark" style={{ fontSize: '13px' }}>
                          Stock Details
                        </div>
                        <Row>
                          <Col sm={3}>
                            <div className="button-container  ">
                              <Button
                                type="button"
                                className="ins-btn-main-blue-lt mb-0  mt-0 mx-1 "
                                onClick={ShowStockModal}
                                style={{ backgroundColor: '#48b559' }}
                              >
                                {' '}
                                Search Stock{' '}
                              </Button>
                            </div>
                          </Col>
                        </Row>
                        <Row>
                          <Col md={2}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="stockcode">
                                <small className="text-danger"> </small>Stock Code
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s readonly"
                                name="stockcode"
                                value={stockDetails && stockDetails[0].stockcode}
                                readOnly
                              />
                            </div>
                          </Col>
                          <Col md={4}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="stockname">
                                <small className="text-danger"> </small>Stock Name
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s readonly"
                                name="stockname"
                                value={stockDetails && stockDetails[0].stockname}
                                readOnly
                              />
                            </div>
                          </Col>
                          <Col md={3}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="productname">
                                <small className="text-danger"> </small>Product Name
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s readonly"
                                name="productname"
                                value={stockDetails && stockDetails[0].productname}
                                readOnly
                              />
                            </div>
                          </Col>
                          <Col md={3}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="subcatcode">
                                <small className="text-danger"> </small>Product Sub-Category
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s readonly"
                                name="subcatcode"
                                value={stockDetails && stockDetails[0].subcatcode}
                                readOnly
                              />
                            </div>
                          </Col>
                          {/* <Col md={3}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="applicationDate">
                                <small className="text-danger">* </small>Product Subcategory
                              </label>
                              <Typeahead
                                id="basic-typeahead-single"

                                labelKey="subcatname"
                                onChange={(e) => { setSingleStockSelection(e) }}
                                options={stockselection}
                                placeholder="Select Subcategory..."
                                selected={singleStockSelection}


                              />
                            </div>
                          </Col> */}
                        </Row>
                        <Row>
                          <Col md={4}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="suppliername">
                                <small className="text-danger"> </small>Supplier Name
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s readonly"
                                name="suppliername"
                                value={stockDetails && stockDetails[0].suppliername}
                                readOnly
                              />
                            </div>
                          </Col>

                          {/* <Col md={2}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md" htmlFor="costprice">
                              <small className="text-danger">* </small>Cost Price
                            </label>
                            <input
                              type="text"
                              className="form-ins-input-s input1"
                              name="costprice"
                              value={stockDetails && stockDetails[0].costprice?.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 })}
                              readOnly
                            />
                          </div>
                        </Col> */}
                          <Col md={3}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="cashprice">
                                <small className="text-danger"> </small>
                                {isHeadOffice ? 'Supplier Price' : 'Cash Price'}
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s input1 readonly"
                                name="cashprice"
                                value={
                                  isHeadOffice
                                    ? stockDetails &&
                                      stockDetails[0].costprice?.toLocaleString(undefined, {
                                        maximumFractionDigits: 2,
                                        minimumFractionDigits: 2
                                      })
                                    : stockDetails &&
                                      stockDetails[0].cashprice?.toLocaleString(undefined, {
                                        maximumFractionDigits: 2,
                                        minimumFractionDigits: 2
                                      })
                                }
                                readOnly
                              />
                            </div>
                          </Col>
                          <Col md={3} hidden={isHeadOffice}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="hpprice">
                                <small className="text-danger"> </small>Hp Price
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s input1 readonly"
                                name="hpprice"
                                value={
                                  stockDetails &&
                                  stockDetails[0].hpprice?.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 })
                                }
                                readOnly
                              />
                            </div>
                          </Col>
                          <Col md={2}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="quantityrequested">
                                <small className="text-danger">* </small>Quantity Requested
                              </label>
                              <input
                                type="number"
                                className="form-ins-input-s input1"
                                name="quantityrequested"
                                value={quantityRequested}
                                onChange={(e) => setQuantityRequested(e.target.value)}
                              />
                            </div>
                          </Col>
                        </Row>
                        <Row>
                          <Col sm={4}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="remarks">
                                <small className="text-danger">*</small>Remarks
                              </label>
                              <textarea
                                className="form-ins-input-s"
                                id="remarks"
                                name="remarks"
                                rows="2"
                                placeholder="narration..."
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                              />
                            </div>
                          </Col>
                        </Row>
                        <Row>
                          <Col sm={3}>
                            <div className="button-container  mb-3">
                              <Button type="button" className="ins-btn-main-blue-lt mb-0  mt-0 mx-1 " onClick={() => ConfOrder()}>
                                {' '}
                                Add to List{' '}
                              </Button>
                            </div>
                          </Col>
                        </Row>
                        <Row>
                          <Col sm={12}>
                            <p style={{ color: 'red', fontSize: 10 }} hidden={hideStockError}>
                              {stockError}
                            </p>
                          </Col>
                        </Row>
                      </div>
                    </Col>
                  </Row>
                  <Row className="mt-3">
                    <Col md={12}>
                      <div className="fieldset">
                        <div className="legend text-dark" style={{ fontSize: '12px' }}>
                          Order List
                        </div>
                        <Row>
                          <Col sm={12}>
                            <DataTable
                              columns={orderReqColumns}
                              data={orderRecList}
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
                        <Row>
                          <Col sm={3}>
                            <div className="button-container  mb-3">
                              <Button
                                type="button"
                                className="ins-btn-main-blue-lt mb-0  mt-0 mx-1 "
                                disabled={isPending}
                                onClick={() => submitRequisition()}
                              >
                                {isPending ? 'Submitting.....' : 'Submit Requisition'}
                              </Button>
                            </div>
                          </Col>
                        </Row>
                        <Row>
                          <Col sm={12}>
                            <p style={{ color: 'red', fontSize: 10 }} hidden={showSubmissionError}>
                              {submissionError}
                            </p>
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

            {pendingReqModal === true ? (
              <Modal
                size="xl"
                show={pendingReqModal}
                onHide={() => {
                  setPendingReqModal(false);
                  // setCustomer(initialState);
                }}
                backdrop="static"
              >
                <Modal.Header closeButton>
                  <Modal.Title as="h6">Requisition Details</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                  <form>
                    <Row>
                      <Col md={8}>
                        <Row>
                          <Col md={3}>
                            <div className="form-group pb-2 fill ">
                              <label className="lb-md" htmlFor="shopNo">
                                <small className="text-danger"> </small>Requisition No
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s readonly"
                                name="shopNo"
                                value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.rqhid}
                                readOnly
                              />
                            </div>
                          </Col>

                          <Col md={2}>
                            <div className="form-group pb-2 fill ">
                              <label className="lb-md" htmlFor="shopNo">
                                <small className="text-danger"> </small>Shop No
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s readonly"
                                name="shopNo"
                                value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.branchcode}
                                readOnly
                              />
                            </div>
                          </Col>
                          <Col md={3}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="branchName ">
                                <small className="text-danger"> </small>Branch Name
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s readonly"
                                name="branchName"
                                value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.branchname}
                                readOnly
                              />
                            </div>
                          </Col>
                          <Col md={4}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="branchName">
                                <small className="text-danger"> </small>Supplier Name
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s readonly"
                                name="branchName"
                                value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.suppliername}
                                readOnly
                              />
                            </div>
                          </Col>
                        </Row>
                        <Row>
                          <Col md={3}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="applicationDate">
                                <small className="text-danger"> </small>Requisition Date
                              </label>
                              <DatePicker
                                type="text"
                                className="form-control form-control-sm readonly"
                                name="collectDate"
                                id="collectDate"
                                showIcon
                                dateFormat="dd/MM/yyyy"
                                maxDate={maxDate}
                                minDate={minDate}
                                selected={pendingReqHeaderDetails[0] && new Date(pendingReqHeaderDetails[0]?.reqdate)}
                              />
                            </div>
                          </Col>
                          <Col md={3}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="oldordernumber">
                                <small className="text-danger"> </small>Old Order Number
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s"
                                name="oldordernumber"
                                value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.oldordernumber}
                                onChange={(e) => {
                                  handleEditChange(e);
                                }}
                              />
                            </div>
                          </Col>
                        </Row>
                      </Col>

                      <Col md={4}>
                        <Row>
                          <div className="form-group fill pb-2">
                            <label className="lb-md" htmlFor="reqreason">
                              Requisition Reason
                            </label>
                            <textarea
                              className="form-ins-input-s"
                              id="reqreason"
                              name="reqreason"
                              rows="2"
                              placeholder="narration..."
                              value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.reqreason}
                              onChange={(e) => {
                                handleEditChange(e);
                              }}
                            />
                          </div>
                        </Row>
                      </Col>
                    </Row>
                  </form>
                  <Row>
                    <Col sm={3}>
                      <div className="button-container  ">
                        <Button type="button" className="ins-btn-main-blue-lt mb-0  mt-0 mx-1 " onClick={() => OpenEditStock()}>
                          {' '}
                          + Add Stock Items{' '}
                        </Button>
                      </div>
                    </Col>
                  </Row>
                  <Row className="mt-3 mb-2" hidden={showAddOrder}>
                    <Col md={12}>
                      <div className="fieldset">
                        <div className="legend text-dark" style={{ fontSize: '13px' }}>
                          Stock Details
                        </div>
                        <Row>
                          <Col sm={3}>
                            <div className="button-container  ">
                              <Button
                                type="button"
                                className="ins-btn-main-blue-lt mb-0  mt-0 mx-1 "
                                onClick={showaddStock}
                                style={{ backgroundColor: '#48b559' }}
                              >
                                {' '}
                                Search Stock{' '}
                              </Button>
                            </div>
                          </Col>
                        </Row>
                        <Row>
                          <Col md={2}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="stockcode">
                                <small className="text-danger"> </small>Stock Code
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s readonly"
                                name="stockcode"
                                value={stockDetails && stockDetails[0]?.stockcode}
                                readOnly
                              />
                            </div>
                          </Col>
                          <Col md={4}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="stockname">
                                <small className="text-danger"> </small>Stock Name
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s readonly"
                                name="stockname"
                                value={stockDetails && stockDetails[0]?.stockname}
                                readOnly
                              />
                            </div>
                          </Col>
                          <Col md={3}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="productname">
                                <small className="text-danger"> </small>Product Name
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s readonly"
                                name="productname"
                                value={stockDetails && stockDetails[0]?.productname}
                                readOnly
                              />
                            </div>
                          </Col>
                          <Col md={3}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="subcatcode">
                                <small className="text-danger"> </small>Product Subcategory
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s readonly"
                                name="subcatcode"
                                value={
                                  (stockDetails && stockDetails[0]?.subcatcode !== null) || stockDetails[0]?.subcatcode !== ''
                                    ? stockDetails[0]?.subcatcode
                                    : ''
                                }
                                readOnly
                              />
                            </div>
                          </Col>
                          {/* <Col md={3}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="applicationDate">
                                <small className="text-danger">* </small>Product Subcategory
                              </label>
                              <Typeahead
                                id="basic-typeahead-single"

                                labelKey="subcatname"
                                onChange={(e) => { setSingleStockSelection(e) }}
                                options={stockselection}
                                placeholder="Select Subcategory..."
                                selected={singleStockSelection}


                              />
                            </div>
                          </Col> */}
                        </Row>
                        <Row>
                          <Col md={4}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="suppliername">
                                <small className="text-danger"> </small>Supplier Name
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s readonly"
                                name="suppliername"
                                value={stockDetails && stockDetails[0]?.suppliername}
                                readOnly
                              />
                            </div>
                          </Col>
                          <Col md={3}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="cashprice">
                                <small className="text-danger"> </small>Cash Price
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s input1 readonly"
                                name="cashprice"
                                value={
                                  stockDetails &&
                                  stockDetails[0]?.cashprice?.toLocaleString(undefined, {
                                    maximumFractionDigits: 2,
                                    minimumFractionDigits: 2
                                  })
                                }
                                readOnly
                              />
                            </div>
                          </Col>
                          <Col md={3}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="hpprice">
                                <small className="text-danger"> </small>Hp Price
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s input1 readonly"
                                name="hpprice"
                                value={
                                  stockDetails &&
                                  stockDetails[0]?.hpprice?.toLocaleString(undefined, {
                                    maximumFractionDigits: 2,
                                    minimumFractionDigits: 2
                                  })
                                }
                                readOnly
                              />
                            </div>
                          </Col>
                          <Col md={2}>
                            <div className="form-group pb-2 fill">
                              <label className="lb-md" htmlFor="quantityrequested">
                                <small className="text-danger">* </small>Quantity Requested
                              </label>
                              <input
                                type="number"
                                className="form-ins-input-s input1"
                                name="quantityrequested"
                                value={quantityRequested}
                                onChange={(e) => setQuantityRequested(e.target.value)}
                              />
                            </div>
                          </Col>
                        </Row>
                        <Row>
                          <Col sm={4}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="remarks">
                                <small className="text-danger">* </small> Remarks
                              </label>
                              <textarea
                                className="form-ins-input-s"
                                id="remarks"
                                name="remarks"
                                rows="2"
                                placeholder="narration..."
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                              />
                            </div>
                          </Col>
                        </Row>
                        <Row>
                          <Col sm={3}>
                            <div className="button-container  mb-3">
                              <Button type="button" className="ins-btn-main-blue-lt mb-0  mt-0 mx-1 " onClick={() => ConfOrder()}>
                                {' '}
                                Add to List{' '}
                              </Button>
                            </div>
                          </Col>
                        </Row>
                        <Row>
                          <Col sm={12}>
                            <p style={{ color: 'red', fontSize: 10 }} hidden={hideStockError}>
                              {stockError}
                            </p>
                          </Col>
                        </Row>
                      </div>
                    </Col>
                  </Row>
                  <Row className="mt-3">
                    <Col md={12}>
                      <div className="fieldset">
                        <div className="legend text-dark" style={{ fontSize: '13px' }}>
                          Order List
                        </div>
                        <Row>
                          <Col sm={12}>
                            <DataTable
                              columns={orderReqColumns}
                              data={orderRecList}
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
                        <Row className="mb-1">
                          <Col sm={2}>
                            <div className="button-container  ">
                              <Button
                                type="button"
                                className="ins-btn-main-blue-lt mb-0  mt-0 mx-1 "
                                onClick={saveReqChanges}
                                style={{ backgroundColor: '#48b559' }}
                              >
                                {' '}
                                Save Changes{' '}
                              </Button>
                            </div>
                          </Col>
                          <Col sm={2}>
                            <div className="button-container  ">
                              <Button
                                type="button"
                                className="ins-btn-main-blue-lt mb-0  mt-0 mx-1 "
                                onClick={cancelRequisition}
                                style={{ backgroundColor: '#6b1812' }}
                              >
                                {' '}
                                Cancel{' '}
                              </Button>
                            </div>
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

            {verifyReqModal === true ? (
              <Modal
                size="xl"
                show={verifyReqModal}
                onHide={() => {
                  setVerifyReqModal(false);
                  // setCustomer(initialState);
                }}
                backdrop="static"
              >
                <Modal.Header closeButton>
                  <Modal.Title as="h6">Requisition Details</Modal.Title>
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
                              value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.rqhid}
                              readOnly
                            />
                          </div>
                        </Col>

                        <Col md={2}>
                          <div className="form-group pb-2 fill ">
                            <label className="lb-md" htmlFor="shopNo">
                              <small className="text-danger"> </small>Shop No
                            </label>
                            <input
                              type="text"
                              className="form-ins-input-s readonly"
                              name="shopNo"
                              value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.branchcode}
                              readOnly
                            />
                          </div>
                        </Col>
                        <Col md={2}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md" htmlFor="branchName ">
                              <small className="text-danger"> </small>Branch Name
                            </label>
                            <input
                              type="text"
                              className="form-ins-input-s readonly"
                              name="branchName"
                              value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.branchname}
                              readOnly
                            />
                          </div>
                        </Col>
                        <Col md={3}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md" htmlFor="branchName">
                              <small className="text-danger"> </small>Supplier Name
                            </label>
                            <input
                              type="text"
                              className="form-ins-input-s readonly"
                              name="branchName"
                              value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.suppliername}
                              readOnly
                            />
                          </div>
                        </Col>
                        <Col md={3}>
                          <Row>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="reqreason">
                                Requisition Reason
                              </label>
                              <textarea
                                className="form-ins-input-s readonly"
                                id="reqreason"
                                name="reqreason"
                                rows="2"
                                value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.reqreason}
                              />
                            </div>
                          </Row>
                        </Col>
                      </Row>
                      <Row>
                        <Col md={2}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md" htmlFor="applicationDate">
                              <small className="text-danger"> </small>Requisition Date
                            </label>
                            <DatePicker
                              type="text"
                              className="form-control form-control-sm readonly"
                              name="collectDate"
                              id="collectDate"
                              showIcon
                              dateFormat="dd/MM/yyyy"
                              maxDate={maxDate}
                              minDate={minDate}
                              selected={pendingReqHeaderDetails[0] && new Date(pendingReqHeaderDetails[0]?.reqdate)}
                            />
                          </div>
                        </Col>
                        <Col md={2}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md" htmlFor="oldordernumber">
                              <small className="text-danger"> </small>Old Order Number
                            </label>
                            <input
                              type="text"
                              className="form-ins-input-s readonly"
                              name="oldordernumber"
                              value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.oldordernumber}
                              readOnly
                            />
                          </div>
                        </Col>
                        <Col md={4}>
                          <Row>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="verficationRemarks">
                                <small className="text-danger">* </small> Verification Remarks
                              </label>
                              <textarea
                                className="form-ins-input-s"
                                id="verificationRemarks"
                                name="verificationRemarks"
                                rows="2"
                                placeholder="narration..."
                                value={verificationRemarks}
                                onChange={(e) => {
                                  setVerificationRemarks(e.target.value);
                                }}
                              />
                            </div>
                          </Row>
                        </Col>

                        <Col md={2}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md" htmlFor="branchName">
                              <small className="text-danger"> </small>Created By
                            </label>
                            <input
                              type="text"
                              className="form-ins-input-s readonly"
                              name="branchName"
                              value={pendingReqHeaderDetails[0] && pendingReqHeaderDetails[0]?.createdby}
                              readOnly
                            />
                          </div>
                        </Col>
                        <Col md={2}>
                          <div className="form-group pb-2 fill">
                            <label className="lb-md" htmlFor="branchName">
                              <small className="text-danger"> </small>Created Date
                            </label>
                            <input
                              type="text"
                              className="form-ins-input-s readonly"
                              name="branchName"
                              value={
                                pendingReqHeaderDetails[0] && moment(new Date(pendingReqHeaderDetails[0]?.createddate)).format('DD/MM/YYYY')
                              }
                              readOnly
                            />
                          </div>
                        </Col>
                      </Row>
                    </Row>
                  </form>

                  <Row className="mt-3">
                    <Col md={12}>
                      <div className="fieldset">
                        <div className="legend text-dark" style={{ fontSize: '13px' }}>
                          Order List
                        </div>
                        <Row>
                          <Col sm={12}>
                            <DataTable
                              columns={reqColumns}
                              data={pendingRequisitionDetails}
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
                        <Row className="mb-1">
                          <Col sm={2}>
                            <div className="button-container  ">
                              <Button
                                type="button"
                                className="ins-btn-main-blue-lt mb-0  mt-0 mx-1 "
                                onClick={verifyRequisition}
                                style={{ backgroundColor: '#48b559' }}
                                disabled={isVerified}
                              >
                                {isVerified ? 'Verifying........' : ' Save & Verify'}
                              </Button>
                            </div>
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

            {cancelReqModal === true ? (
              <Modal
                size="md"
                show={cancelReqModal}
                onHide={() => {
                  setCancelReqModal(false);
                }}
                backdrop="static"
              >
                <Modal.Header closeButton>
                  <Modal.Title as="h6">CANCEL REQUISITION</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                  <Row>
                    <Col md={12}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md" htmlFor="cancelReason">
                          Cancellation Reason
                        </label>
                        <textarea
                          className="form-ins-input-s"
                          id="cancelReason"
                          name="cancelReason"
                          rows="3"
                          placeholder="narration..."
                          value={cancelReason}
                          onChange={(e) => setCancelReason(e.target.value)}
                        />
                      </div>
                    </Col>
                  </Row>
                </Modal.Body>
                <Modal.Footer>
                  <Button className="btn-danger" onClick={getCancelRequistion}>
                    Cancel Requisition
                  </Button>
                </Modal.Footer>
              </Modal>
            ) : (
              ''
            )}

            {stockModal === true ? (
              <Modal
                size="md"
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
          </div>
        </>
      ) : (
        <></>
      )}
    </React.Fragment>
  );
};

export default OrderRequisition;
