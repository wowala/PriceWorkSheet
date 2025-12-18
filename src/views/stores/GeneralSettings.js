/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Button, Modal } from 'react-bootstrap';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import '../custom.scss';
import moment from 'moment';
import useAuth from '../../hooks/useAuth';
import userService from '../../services/user-service';
import ShopService from '../../services/shop-service';
import DataTable from 'react-data-table-component';
import DatePicker from 'react-datepicker';
import { estilos } from '../../components/Widgets/estilos';


const GeneralSettings = () => {
  const sweetAlertHandler = (alert) => {
    const MySwal = withReactContent(Swal);
    MySwal.fire({
      title: alert.title,
      text: alert.text,
      type: alert.type,
      width: 600,
      heightAuto: true,
      color: 'red',
      size: '10px',
      icon: 'error'
    });
  };

  const successHandler = (alert) => {
    const MySwal = withReactContent(Swal);
    MySwal.fire({
      title: alert.title,
      text: alert.text,
      type: alert.type,
      width: 600,
      heightAuto: true,
      color: 'green',
      icon: 'success'
    });
  };

  const customAlert = (v) => {
    Swal.fire({
      text: v,
      icon: 'warning'
    });
  };

  const customAlertS = (v) => {
    Swal.fire({
      text: v,
      icon: 'success'
    });
  };

  const sweetAlertHandler2 = (id, T, func) => {
    Swal.fire({
      // title: "Are you sure?",
      text: T,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'OK'
    }).then((result) => {
      if (result.isConfirmed) {
        if (func === 'AVAT') {
          approveVAT(id);
        } else if (func === 'STD') {
          approveSTD(id);
        } else if (func === 'GEN') {
          approveGEN(id);
        } else if (func === 'PERIOD') {
          approvePERIOD(id);
        } else if (func === 'CLRSTK') {
          clearStock(id);
        } else if (func === 'UPSTK') {
          updateStock(id);
        } else return;
      }
    });
  };

  const initialProductsState = [
    {
      productCode: '',
      cmpId: 0,
      productName: '',
      unitOfMeasure: '',
      tariffCategory: 'A1',
      vatableYn: '',
      vatRate: '',
      solarYn: '',
      catCode: '',
      effectiveFromDate: new Date()
    }
  ];

  const initiaProductsHist = [
    {
      productCode: '',
      cmpId: 0,
      productName: '',
      unitOfMeasure: '',
      tariffCategory: 'A1',
      vatableYn: '',
      vatRate: '',
      solarYn: '',
      catCode: '',
      effectiveFromDate: new Date(),
      effectiveToDate: new Date()
    }
  ];

  const initialSelectedProduct = [
    {
      productCode: '',
      cmpId: 0,
      productName: '',
      unitOfMeasure: '',
      tariffCategory: 'A1',
      vatableYn: '',
      vatRate: '',
      solarYn: '',
      catCode: '',
      effectiveFromDate: new Date()
    }
  ];

  const [activeProfileTab, setActiveProfileTab] = useState('home');
  const profileTabClass = 'nav-link text-reset';
  const profileTabActiveClass = 'nav-link text-reset active';
  const profilePanClass = 'tab-pane fade';
  const profilePanActiveClass = 'tab-pane fade show active';
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const sst_Id = JSON.parse(localStorage.getItem('sstId'));
  const [fillRates, setFillRates] = useState([]);
  const [fillStdRates, setFillStdRates] = useState([]);
  const [fillGeneralRates, setFillGeneralRates] = useState([]);
  const { user, logout } = useAuth();
  const [startDate, setStartDate] = useState(new Date());
  const [lastDate, setLastDate] = useState(new Date());
  const [viewModal, setViewModal] = useState(false);
  const [vatRate, setVatRate] = useState('');
  const [rateId, setRateId] = useState('');
  const [deleteQuoteModal, setDeleteQuoteModal] = useState(false);
  const [removeStdRateModal, setRemoveStdRateModal] = useState(false);
  const [removeGenRateModal, setRemoveGenRateModal] = useState(false);
  const [editRateModal, setEditRateModal] = useState(false);
  const [editStdRateModal, setEditStdRateModal] = useState(false);
  const [editGenRateModal, setEditGenRateModal] = useState(false);
  const [currRate, setCurrRate] = useState([]);
  const [stdRatesModal, setStdRatesModal] = useState(false);
  const [genRatesModal, setGenRatesModal] = useState(false);
  const [rateCode, setRateCode] = useState('');
  const [rateBase, setRateBase] = useState('');
  const [fillCurrentPeriods, setFillCurrentPeriods] = useState([]);
  const [fillPastPeriods, setFillPastPeriods] = useState([]);
  const [periodId, setPeriodId] = useState('');
  const [closePeriodModal, setClosePeriodModal] = useState(false);
  const [periodStartDate, setPeriodStartDate] = useState(new Date());
  const [periodEndDate, setPeriodEndDate] = useState(new Date());
  const [periodYear, setPeriodYear] = useState('');
  const [periodMonth, setPeriodMonth] = useState('');
  const [closeDay, setCloseDay] = useState('');
  const [editPeriodModal, setEditPeriodModal] = useState(false);
  const [productInfo, setProductInfo] = useState([initialProductsState]);
  const [fillProductInfo, setFillProductInfo] = useState([initialProductsState]);
  const [selectedProdct, setSelectedProduct] = useState([initialSelectedProduct]);
  const [searchProductInfo, setSearchProductInfo] = useState('');
  const [productCode, setProductCode] = useState('');
  const [editProductModal, setEditProductModal] = useState(false);
  const [addProductModal, setAddProductModal] = useState(false);
  const [deleteProductModal, setDeleteProductModal] = useState(false);
  const [effDate, setEffDate] = useState(new Date());
  const [productsHist, setProductsHist] = useState([initiaProductsHist]);
  const [productsHistModal, setProductsHistModal] = useState(false);
  const [initiate, setInitiate] = useState(false);
  const [approve, setApprove] = useState(false);
  const [viewOnly, setViewOnly] = useState(true);
  const [allperiods, setPeriods] = useState([]);
  const [productCatCode, setProductCatCode] = useState('');
  const [addProductCatCodeModal, setAddProductCatCodeModal] = useState(false);
  const [subCatName, setSubCatName] = useState('');
  const [productName, setProductName] = useState('');
  const [productCatInfo, setProductCatInfo] = useState([]);
  const [fillProductCatInfo, setFillProductCatInfo] = useState([]);
  const [searchProductCat, setSearchProductCat] = useState('');
  const [currUser, setCurrUser] = useState([]);
  const [newPeriodStartDate, setNewPeriodStartDate] = useState(new Date());
  const [newPeriodEndDate, setNewPeriodEndDate] = useState(new Date());
  const [newPModal, setNewPModal] = useState(false);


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

  let maximumDate = new Date();

  const getCompanyRates = () => {
    userService
      .companyVatRates(cmpId)
      .then((response) => {
        setFillRates(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const getStandardRates = () => {
    userService
      .companyStdRates(cmpId)
      .then((response) => {
        setFillStdRates(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };
  const showProductCagories = () => {
    ShopService
      .getCompanyProductSubCategories(cmpId)
      .then((response) => {
        setProductCatInfo(response.data);
        setFillProductCatInfo(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };
  const showProducts = () => {
    userService
      .getCompanyProducts(cmpId)
      .then((response) => {
        setProductInfo(response.data);
        setFillProductInfo(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };
  const getGeneralRates = () => {
    userService
      .companyGenRates(cmpId)
      .then((response) => {
        setFillGeneralRates(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };
  const getCurrentPeriods = () => {
    userService
      .currentPeriods(cmpId)
      .then((response) => {
        setFillCurrentPeriods(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };
  const getPastPeriods = () => {
    userService
      .pastPeriods(cmpId)
      .then((response) => {
        setFillPastPeriods(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const getAllPeriodsVw = () => {
    userService
      .allPeriods(cmpId)
      .then((response) => {
        setPeriods(response.data);
      })
      .catch((e) => { });

    setClosePeriodModal(false);
    saveNewPeriod();
  };

  const clearRates = () => {
    setRateId('');
    setVatRate('');
    setRateCode('');
    setRateBase('');
  };

  const handleInputChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setSelectedProduct({ ...selectedProdct, [name]: value });
  };

  const handleDateChnage = (date) => {
    setSelectedProduct({ ...selectedProdct, effectiveFromDate: date });
  };



  useEffect(() => {
    getCompanyRates();
    getStandardRates();
    getGeneralRates();
    getCurrentPeriods();
    getPastPeriods();
    showProducts();
    fetchUserRights();
    getAllPeriodsVw();
    showProductCagories();
  }, []);

  useEffect(() => {
    const result = productInfo.filter((item) => {
      if (!searchProductInfo.includes('\\')) {
        return (
          (item.productCode && item.productCode.toLowerCase().match(searchProductInfo.toLowerCase())) ||
          (item.productName && item.productName.toLowerCase().match(searchProductInfo.toLowerCase()))
        );
      } else return '';
    });
    setFillProductInfo(result);
  }, [searchProductInfo, productInfo]);

  useEffect(() => {
    const result = productCatInfo.filter((item) => {
      if (!searchProductCat.includes('\\')) {
        return (
          (item.productcode && item.productcode.toLowerCase().match(searchProductCat.toLowerCase())) ||
          (item.productname && item.productname.toLowerCase().match(searchProductCat.toLowerCase())) ||
          (item.subcatcode && item.subcatcode.toLowerCase().match(searchProductCat.toLowerCase())) ||
          (item.subcatname && item.subcatname.toLowerCase().match(searchProductCat.toLowerCase()))
        );
      } else return '';
    });
    setFillProductCatInfo(result);
  }, [searchProductCat, productCatInfo]);


  useEffect(() => {
    userService
      .getProductDetails(productCode)
      .then((response) => {
        setSelectedProduct(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  }, [productCode]);

  const getDetails = (pcode) => {
    setProductCode(pcode);
  };

  const showEditProductModal = () => {
    setEditProductModal(true);
  };

  const showViewModal = () => {
    let d = new Date();
    d.setDate(d.getDate() - 1);
    setStartDate(d);
    setLastDate(new Date());
    clearRates();
    setViewModal(true);
  };

  const showStdRatesModal = () => {
    let d = new Date();
    d.setDate(d.getDate() - 1);
    setStartDate(d);
    setLastDate(new Date());
    clearRates();
    setStdRatesModal(true);
  };

  const showAddProductModal = () => {
    setSelectedProduct(initialSelectedProduct);
    setAddProductModal(true);
  };

  const showGenRatesModal = () => {
    let d = new Date();
    d.setDate(d.getDate() - 1);
    setStartDate(d);
    setLastDate(new Date());
    clearRates();
    setGenRatesModal(true);
  };

  const getClosedPeriod = () => {
    userService
      .closePeriod(periodId)
      .then((response) => {
        getAllPeriodsVw();
      })
      .catch((e) => { });

    setClosePeriodModal(false);
    saveNewPeriod();
  };

  const saveChanges = (e) => {
    e.preventDefault();

    var data = {
      startDate: new Date(startDate),
      endDate: new Date(lastDate),
      vatRate: vatRate,
      createdBy: user?.username,
      cmpId: cmpId,
      modifiedBy: user?.username
    };

    userService
      .putVatRate(rateId, data)
      .then((response) => {
        setEditRateModal(false);
        successHandler({ title: 'Rate Added!!', type: 'success', text: 'New Rate Added' });
        getCompanyRates();
      })
      .catch((e) => { });
  };

  const saveHeader = (e) => {
    e.preventDefault();

    userService
      .checkVatDates(cmpId, moment(startDate).format('DD-MMM-YYYY'), moment(lastDate).format('DD-MMM-YYYY'))
      .then((response) => {
        let resp = response.data;
        if (resp === 'OK') {
          var data = {
            startDate: new Date(startDate),
            endDate: new Date(lastDate),
            vatRate: vatRate,
            createdBy: user?.username,
            cmpId: cmpId
          };

          userService
            .postVatRates(data)
            .then((response) => {
              setViewModal(false);
              successHandler({ title: 'Rate Added!!', type: 'success', text: 'New Rate Added' });
              getCompanyRates();
            })
            .catch((e) => { });
        } else {
          setViewModal(false);
          sweetAlertHandler({ title: 'Error!!', type: 'danger', text: resp });
        }
      })
      .catch((e) => { });
  };

  const saveStandardRates = (e) => {
    e.preventDefault();
    var data = {
      startDate: new Date(startDate),
      endDate: new Date(lastDate),
      rate: vatRate,
      createdBy: user?.username,
      cmpId: cmpId,
      rateCode: rateCode,
      rateBase: rateBase
    };

    userService
      .postStandardRates(data)
      .then((response) => {
        setStdRatesModal(false);
        successHandler({ title: 'Standard Rate Added!!', type: 'success', text: 'New Standard Rate Added' });
        getStandardRates();
      })
      .catch((e) => { });
  };

  const saveNewPeriod = () => {
    var data = {
      startDate: new Date(periodStartDate),
      endDate: new Date(periodEndDate),
      cmpId: cmpId,
      periodYear: periodYear,
      periodMonth: periodMonth,
      closeDay: closeDay
    };

    userService
      .postNewPeriod(data)
      .then((response) => {
        successHandler({
          title: 'Period Closed!!',
          type: 'success',
          text: 'Your has been closed. A new Period has been opened and you can edit it'
        });
        getCurrentPeriods();
        getPastPeriods();
      })
      .catch((e) => { });
  };

  const saveGeneralRates = (e) => {
    e.preventDefault();
    var data = {
      startDate: new Date(startDate),
      endDate: new Date(lastDate),
      rate: vatRate,
      createdBy: user?.username,
      cmpId: cmpId,
      rateCode: rateCode,
      rateBase: rateBase
    };

    userService
      .postGeneralRates(data)
      .then((response) => {
        setGenRatesModal(false);
        successHandler({ title: 'General Rate Added!!', type: 'success', text: 'New General Rate Added' });
        getGeneralRates();
      })
      .catch((e) => { });
  };

  const addProduct = (e) => {
    e.preventDefault();
    var data = {
      productCode: selectedProdct.productCode,
      cmpId: cmpId,
      productName: selectedProdct.productName,
      unitOfMeasure: selectedProdct.unitOfMeasure,
      tariffCategory: selectedProdct.tariffCategory,
      vatableYn: selectedProdct.vatableYn,
      vatRate: selectedProdct.vatRate,
      solarYn: selectedProdct.solarYn,
      catCode: selectedProdct.catCode,
      effectiveFromDate: new Date(effDate)
    };

    userService
      .postIstProducts(data)
      .then((response) => {
        setAddProductModal(false);
        successHandler({ title: 'Product Added!!', type: 'success', text: 'New Product Added' });
        showProducts();
      })
      .catch((e) => {
        setAddProductModal(false);
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: e });
        showProducts();
      });

    userService
      .inteGrateWithKct(cmpId)
      .then((response) => {
      })
      .catch((e) => {
      });
  };

  const addSubCategory = (e) => {
    if (subCatName.trim() === '') {
      sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'Subcategory Name needed' });
    }
    else {
      e.preventDefault();
      var data = {
        subCatCode: productCatCode,
        cmpId: cmpId,
        subCatName: subCatName,
        productCode: productCode,
        createdBy: user?.username,

      };

      ShopService
        .postCatCode(data)
        .then((response) => {
          setAddProductCatCodeModal(false);
          successHandler({ title: 'Subcategory Added!!', type: 'success', text: 'New Subcatory Added' });
          setProductCatCode('');
          setProductCode('');
          setSubCatName('');
          setProductName('');
          showProductCagories();
        })
        .catch((e) => {
          setAddProductCatCodeModal(false);
          sweetAlertHandler({ title: 'Error!!', type: 'danger', text: e });
          setProductCatCode('');
          setProductCode('');
          setSubCatName('');
          setProductName('');
          showProductCagories();
        });
    }
  }

  const updateProduct = (e) => {
    e.preventDefault();
    var data = {
      cmpId: cmpId,
      productCode: selectedProdct?.productCode,
      productName: selectedProdct?.productName,
      unitOfMeasure: selectedProdct?.unitOfMeasure,
      tariffCategory: selectedProdct?.tariffCategory,
      vatableYn: selectedProdct?.vatableYn,
      vatRate: selectedProdct?.vatRate,
      solarYn: selectedProdct?.solarYn,
      catCode: selectedProdct?.catCode,
      effectiveFromDate: new Date(selectedProdct?.effectiveFromDate)
    };

    userService
      .putIstProducts(selectedProdct.productId, data)
      .then((response) => {
        setEditProductModal(false);
        successHandler({ title: 'Product Updated!!', type: 'success', text: 'Product Updated Successfully' });
        showProducts();
      })
      .catch((e) => {
        setEditProductModal(false);
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: e });
        showProducts();
      });

    userService
      .inteGrateWithKct(cmpId)
      .then((response) => {
      })
      .catch((e) => {
      });
  };

  const updateStandaRates = (e) => {
    e.preventDefault();

    var data = {
      startDate: new Date(startDate),
      endDate: new Date(lastDate),
      rate: vatRate,
      createdBy: user?.username,
      cmpId: cmpId,
      rateCode: rateCode,
      rateBase: rateBase,
      modifiedBy: user?.username
    };

    userService
      .putStdRate(rateId, data)
      .then((response) => {
        setEditStdRateModal(false);
        successHandler({ title: 'Standard Rate Updated!!', type: 'success', text: 'New Changes Made' });
        getStandardRates();
      })
      .catch((e) => { });
  };

  const updateGeneralRates = (e) => {
    e.preventDefault();

    var data = {
      startDate: new Date(startDate),
      endDate: new Date(lastDate),
      rate: vatRate,
      createdBy: user?.username,
      cmpId: cmpId,
      rateCode: rateCode,
      rateBase: rateBase,
      modifiedBy: user?.username
    };

    userService
      .putGenRate(rateId, data)
      .then((response) => {
        setEditGenRateModal(false);
        successHandler({ title: 'General Rate Updated!!', type: 'success', text: 'New Changes Made' });
        getGeneralRates();
      })
      .catch((e) => { });
  };

  const updatePeriod = (e) => {
    e.preventDefault();
    let ldate = new Date(periodEndDate);
    setPeriodMonth(moment(ldate).format('MM'));
    setPeriodYear(moment(ldate).format('YYYY'));
    setCloseDay(moment(ldate).format('DD'));

    var data = {
      startDate: new Date(periodStartDate),
      endDate: new Date(periodEndDate),
      cmpId: cmpId,
      periodYear: moment(ldate).format('YYYY'),
      periodMonth: moment(ldate).format('MM'),
      closeDay: moment(ldate).format('DD')
    };

    userService
      .putIstPeriod(periodId, data)
      .then((response) => {
        getAllPeriodsVw();
        setEditPeriodModal(false);
        successHandler({ title: 'Period Updated!!', type: 'success', text: 'New Changes Made' });
        getCurrentPeriods();
      })
      .catch((e) => {
        setEditPeriodModal(false);
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: e });
      });
  };

  const showDeleteModal = (id) => {
    setRateId(id);
    setDeleteQuoteModal(true);
  };

  const showRemoveStdRateModal = (id) => {
    setRateId(id);
    setRemoveStdRateModal(true);
  };
  const showNewPeriodModal = () => {
    let d = newPeriodStartDate;
    let month = d.getMonth() + 1;
    let year = d.getFullYear();


    if (month === 1) {
      let DDate = new Date();
      DDate.setMonth(month - 1);
      let m = moment(DDate).format('MMM');

      let startTimestp = Date.parse('01 ' + m + ' ' + year);
      let newDate = new Date(startTimestp);
      setNewPeriodStartDate(newDate);
      let endTimestp = Date.parse('22 ' + m + ' ' + year);
      let newEndDate = new Date(endTimestp);
      setNewPeriodEndDate(newEndDate);
      setCloseDay(moment(newEndDate).format('DD'));
    }
    else {
      let DDate = new Date();
      DDate.setMonth(month - 1);
      let m = moment(DDate).format('MMM');


      let newMonth = month - 2;
      let nD = new Date();
      nD.setMonth(newMonth);
      let nM = moment(nD).format('MMM');

      let startTimestp = Date.parse('23 ' + nM + ' ' + year);
      let newDate = new Date(startTimestp);
      setNewPeriodStartDate(newDate);
      let endTimestp = Date.parse('22 ' + m + ' ' + year);
      let newEndDate = new Date(endTimestp);
      setNewPeriodEndDate(newEndDate);
      setCloseDay(moment(newEndDate).format('DD'));
      if (month === 6) {
        let endTimestp = Date.parse('30 ' + m + ' ' + year);
        let newEndDate = new Date(endTimestp);
        setNewPeriodEndDate(newEndDate);
        setCloseDay(moment(newEndDate).format('DD'));
      }

      if (month === 7) {
        let startTimestp = Date.parse('01 ' + m + ' ' + year);
        let newDate = new Date(startTimestp);
        setNewPeriodStartDate(newDate);
      }

      if (month === 12) {
        let endTimestp = Date.parse('31 ' + m + ' ' + year);
        let newEndDate = new Date(endTimestp);
        setNewPeriodEndDate(newEndDate);
        setCloseDay(moment(newEndDate).format('DD'));
      }
    }

    setNewPModal(true);


  };

  const showClosePeriodModal = (id, da) => {
    let d = new Date(da);
    d.setDate(d.getDate() + 1);
    setPeriodStartDate(d);
    let la = new Date(da);
    let month = la.getMonth() + 1;
    let year = la.getFullYear();
    la.setMonth(la.getMonth() + 1);

    if (month === 5) {

      let timestp = Date.parse('30 Jun ' + year);
      la = new Date(timestp);

    }
    else if (month === 11) {
      let timestp = Date.parse('31 Dec ' + year);
      la = new Date(timestp);
    }
    else if (month === 12) {
      year = year + 1;
      let timestp = Date.parse('22 Jan ' + year);
      la = new Date(timestp);
    }
    else {
      let DDate = new Date();
      DDate.setMonth(month);
      let m = moment(DDate).format('MMM');
      let timestp = Date.parse('22 ' + m + ' ' + year);
      la = new Date(timestp);
    }
    setPeriodEndDate(la);
    setPeriodId(id);
    setPeriodYear(moment(la).format('YYYY'));
    setPeriodMonth(moment(la).format('MM'));
    setCloseDay(moment(la).format('DD'));
    setClosePeriodModal(true);
  };

  const showRemoveGenRateModal = (id) => {
    setRateId(id);
    setRemoveGenRateModal(true);
  };

  const showDeleteProductModal = (id) => {
    getDetails(id);
    setDeleteProductModal(true);
  };

  const showEdiRateModal = (id, sdate, edate, rate) => {
    setRateId(id);
    setStartDate(new Date(sdate));
    setLastDate(new Date(edate));
    setVatRate(rate);
    setCurrRate(fillRates.filter((a) => a.rateId === id));
    setEditRateModal(true);
  };
  const showEditStdRate = (id, sdate, edate, rate, rateCode, rateBase) => {
    setRateId(id);
    setStartDate(new Date(sdate));
    setLastDate(new Date(edate));
    setVatRate(rate);
    setRateCode(rateCode);
    setRateBase(rateBase);
    setEditStdRateModal(true);
  };
  const showEditGenRate = (id, sdate, edate, rate, rateCode, rateBase) => {
    setRateId(id);
    setStartDate(new Date(sdate));
    setLastDate(new Date(edate));
    setVatRate(rate);
    setRateCode(rateCode);
    setRateBase(rateBase);
    setEditGenRateModal(true);
  };

  const showEditPeriodModal = (id, sdate, edate) => {
    let ldate = new Date(edate);
    setPeriodId(id);
    setPeriodStartDate(new Date(sdate));
    setPeriodEndDate(new Date(edate));
    setPeriodMonth(moment(ldate).format('MM'));
    setPeriodYear(moment(ldate).format('YYYY'));
    setCloseDay(moment(ldate).format('DD'));
    setEditPeriodModal(true);
  };

  const deleteRate = (event) => {
    event.preventDefault();

    userService
      .delVatRate(rateId)
      .then((response) => {
        setDeleteQuoteModal(false);
        successHandler({ title: 'Rate Deleted!!', type: 'success', text: 'Your Rate has been deleted' });
        getCompanyRates();
      })
      .catch((e) => {
        setDeleteQuoteModal(false);
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'Failed to delete rate' });
      });
  };

  const deleteStdRate = (event) => {
    event.preventDefault();

    userService
      .delStdRate(rateId)
      .then((response) => {
        setRemoveStdRateModal(false);
        successHandler({ title: 'Rate Deleted!!', type: 'success', text: 'Your Rate has been deleted' });
        getStandardRates();
      })
      .catch((e) => {
        setRemoveStdRateModal(false);
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'Failed to delete rate' });
      });
  };

  const deleteGenRate = (event) => {
    event.preventDefault();

    userService
      .delGenRate(rateId)
      .then((response) => {
        setRemoveGenRateModal(false);
        successHandler({ title: 'Rate Deleted!!', type: 'success', text: 'Your Rate has been deleted' });
        getGeneralRates();
      })
      .catch((e) => {
        setRemoveGenRateModal(false);
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'Failed to delete rate' });
      });
  };

  const deleteProduct = (event) => {
    event.preventDefault();

    userService
      .delIstProduct(productCode)
      .then((response) => {
        setDeleteProductModal(false);
        successHandler({ title: 'Product Deleted!!', type: 'success', text: 'Your product has been deleted' });
        showProducts();
      })
      .catch((e) => {
        setDeleteProductModal(false);
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'Failed to delete rate' });
      });
  };

  const loadProductHistory = (id) => {
    userService
      .getProductHist(id)
      .then((response) => {
        setProductsHist(response.data);
      })
      .catch((e) => {
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: e });
      });
  };

  const showProductHistModal = () => {
    setProductsHistModal(true);
  };

  const generateSubCatNo = (productCode, productName, productId) => {

    ShopService
      .getSubcateCode(cmpId, productCode)
      .then((response) => {
        setProductCatCode(response.data);
        setProductCode(productId);
        setProductName(productName);
        setSubCatName('');
      })
      .catch((e) => {
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: e });
      });
  };

  const showProductCatCodeModal = () => {
    setAddProductCatCodeModal(true);

  }
  const vatRateColumns = [
    {
      name: 'Rate Id',
      selector: (row) => row.rateId,
      sortable: true,
      // width: '6rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Start Date',
      selector: (row) => moment(row.startDate).format('DD-MM-YYYY'),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'End Date',
      selector: (row) => moment(row.endDate).format('DD-MM-YYYY'),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'VAT Rate',
      selector: (row) => row.vatRate,
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Created By',
      selector: (row) => row.createdBy,
      sortable: true,
      width: '12rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Created Date',
      selector: (row) => (row.createdDate ? moment(row.createdDate).format('DD-MM-YYYY') : ''),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Status',
      selector: (row) => (row.approvedYN === 'Y' ? <div className="text-primary">Approved</div> : ''),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Action',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.approvedYN === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: 'green', color: 'white' }}
            onClick={() =>
              initiate ? showEdiRateModal(row.rateId, row.startDate, row.endDate, row.vatRate) : customAlert('Insufficient privileges')
            }
          >
            Edit
          </Button>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.approvedYN === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: 'red', color: 'white' }}
            onClick={() => (initiate ? showDeleteModal(row.rateId) : customAlert('Insufficient privileges'))}
          >
            Remove
          </Button>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.approvedYN === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: '#17a2b8', color: 'white' }}
            onClick={() =>
              approve && user?.username !== row.createdBy
                ? sweetAlertHandler2(row.rateId, 'This will approve the VAT rate, click ok to proceed', 'AVAT')
                : customAlert(
                  `${!approve
                    ? 'Insufficient privileges'
                    : user?.username === row.createdBy
                      ? 'You can not approve your own changes'
                      : 'something went wrong'
                  }`
                )
            }
          >
            {row.approvedYN === 'Y' ? 'Approved' : 'Approve'}
          </Button>
        </div>
      ),
      width: '12rem'
    }
  ];

  const subCatCodeColumns = [
    {
      name: 'Category Code',
      selector: (row) => row.subcatcode,
      sortable: true,
      // width: '6rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Category Name',
      selector: (row) => row.subcatname,
      sortable: true,
      // width: '6rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Product Code',
      selector: (row) => row.productcode,
      sortable: true,
      // width: '6rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Product Name',
      selector: (row) => row.productname,
      sortable: true,
      // width: '6rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Created By',
      selector: (row) => row.createdby,
      sortable: true,
      width: '12rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Created Date',
      selector: (row) => (row.createddate ? moment(row.createddate).format('DD-MM-YYYY') : ''),
      sortable: true,
      // width: '8rem',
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
            onClick={() =>
              initiate ? showEdiRateModal(row.rateId, row.startDate, row.endDate, row.vatRate) : customAlert('Insufficient privileges')
            }
          >
            Edit
          </Button>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: 'red', color: 'white' }}
            onClick={() => (initiate ? showDeleteModal(row.rateId) : customAlert('Insufficient privileges'))}
          >
            Remove
          </Button>

        </div>
      ),
      width: '12rem'
    }
  ];

  const standardRateColumns = [
    {
      name: 'Id',
      selector: (row) => row.rateId,
      sortable: true,
      width: '4rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Rate Code',
      selector: (row) => row.rateCode,
      sortable: true,
      width: '7rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Start Date',
      selector: (row) => moment(row.startDate).format('DD-MM-YYYY'),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'End Date',
      selector: (row) => moment(row.endDate).format('DD-MM-YYYY'),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Rate',
      selector: (row) => row.rate,
      sortable: true,
      width: '6rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Rate Base',
      selector: (row) => row.rateBase,
      sortable: true,
      width: '7rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Created By',
      selector: (row) => row.createdBy,
      sortable: true,
      // width: '12rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Created Date',
      selector: (row) => (row.createdDate ? moment(row.createdDate).format('DD-MM-YYYY') : ''),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Status',
      selector: (row) => (row.approvedYN === 'Y' ? <div className="text-primary">Approved</div> : ''),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Action',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.approvedYN === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: 'green', color: 'white' }}
            onClick={() =>
              initiate
                ? showEditStdRate(row.rateId, row.startDate, row.endDate, row.rate, row.rateCode, row.rateBase)
                : customAlert('Insufficient privileges')
            }
          >
            Edit
          </Button>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.approvedYN === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: 'red', color: 'white' }}
            onClick={() => showRemoveStdRateModal(row.rateId)}
          >
            Remove
          </Button>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.approvedYN === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: '#17a2b8', color: 'white' }}
            onClick={() =>
              approve && user?.username !== row.createdBy
                ? sweetAlertHandler2(row.rateId, 'This will approve the standard rate, click ok to proceed', 'STD')
                : customAlert(
                  `${!approve
                    ? 'Insufficient privileges'
                    : user?.username === row.createdBy
                      ? 'You can not approve your own changes'
                      : 'something went wrong'
                  }`
                )
            }
          >
            {row.approvedYN === 'Y' ? 'Approved' : 'Approve'}
          </Button>
        </div>
      ),
      width: '12rem'
    }
  ];

  const generalRateColumns = [
    {
      name: 'Id',
      selector: (row) => row.rateId,
      sortable: true,
      width: '4rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Rate Code',
      selector: (row) => row.rateCode,
      sortable: true,
      width: '7rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Start Date',
      selector: (row) => moment(row.startDate).format('DD-MM-YYYY'),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'End Date',
      selector: (row) => moment(row.endDate).format('DD-MM-YYYY'),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Rate',
      selector: (row) => row.rate,
      sortable: true,
      width: '6rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Rate Base',
      selector: (row) => row.rateBase,
      sortable: true,
      width: '7rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Created By',
      selector: (row) => row.createdBy,
      sortable: true,
      // width: '12rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Created Date',
      selector: (row) => (row.createdDate ? moment(row.createdDate).format('DD-MM-YYYY') : ''),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Status',
      selector: (row) => (row.approvedYN === 'Y' ? <div className="text-primary">Approved</div> : ''),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Action',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.approvedYN === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: 'green', color: 'white' }}
            onClick={() =>
              initiate
                ? showEditGenRate(row.rateId, row.startDate, row.endDate, row.rate, row.rateCode, row.rateBase)
                : customAlert('Insufficient privileges')
            }
          >
            Edit
          </Button>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.approvedYN === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: 'red', color: 'white' }}
            onClick={() => showRemoveGenRateModal(row.rateId)}
          >
            Remove
          </Button>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.approvedYN === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: '#17a2b8', color: 'white' }}
            onClick={() =>
              approve && user?.username !== row.createdBy
                ? sweetAlertHandler2(row.rateId, 'This will approve the general rate, click ok to proceed', 'GEN')
                : customAlert(
                  `${!approve
                    ? 'Insufficient privileges'
                    : user?.username === row.createdBy
                      ? 'You can not approve your own changes'
                      : 'something went wrong'
                  }`
                )
            }
          >
            {row.approvedYN === 'Y' ? 'Approved' : 'Approve'}
          </Button>
        </div>
      ),
      width: '12rem'
    }
  ];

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
      selector: (row) => row.is_CLOSED_YN === 'Y' ? <div className='text-info'>Closed</div> : <div className='text-success'>Active</div>,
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
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px', backgroundColor: 'green', color: 'white' }}
            onClick={() =>
              initiate ? showEditPeriodModal(row.period_ID, row.start_DATE, row.end_DATE) : customAlert('Insufficient privileges')
            }
          >
            Edit
          </Button>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.is_CLOSED_YN === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: 'red', color: 'white', width: '50px' }}
            onClick={() => (initiate ? showClosePeriodModal(row.period_ID, row.end_DATE) : customAlert('Insufficient privileges'))}
          >
            {row.is_CLOSED_YN === 'Y' ? 'Closed' : 'close'}
          </Button>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: 'green', color: 'white' }}
            onClick={() =>
              initiate ? sweetAlertHandler2(row, 'This will update stock prices, click ok to continue', 'UPSTK') : customAlert('Insufficient privileges')
            }
          >
            Update Stock
          </Button>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: 'green', color: 'white' }}
            onClick={() =>
              initiate ? sweetAlertHandler2(row, 'This will clear stock prices, click ok to continue', 'CLRSTK') : customAlert('Insufficient privileges')
            }
          >
            Clear Stock
          </Button>
          {/* <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.approved_YN === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px', backgroundColor: '#17a2b8', color: 'white' }}
            onClick={() =>
              approve && user?.username !== row.created_BY
                ? sweetAlertHandler2(row.rateId, 'This will approve the VAT rate, click ok to proceed', 'AVAT')
                : customAlert(
                    `${
                      !approve
                        ? 'Insufficient privileges'
                        : user?.username === row.created_BY
                        ? 'You can not approve your own changes'
                        : 'something went wrong'
                    }`
                  )
            }
          >
            {row.approved_YN === 'Y' ? 'Approved' : 'Approve'}
          </Button> */}
        </div>
      )
    }
  ];

  // const pastPeriodsColumns = [
  //   {
  //     name: 'Start Date',
  //     selector: (row) => moment(row.start_DATE).format('DD-MM-YYYY'),
  //     sortable: true,
  //     width: '8rem',
  //     style: { justifyContent: 'left' }
  //   },
  //   {
  //     name: 'End Date',
  //     selector: (row) => moment(row.end_DATE).format('DD-MM-YYYY'),
  //     sortable: true,
  //     width: '8rem',
  //     style: { justifyContent: 'left' }
  //   },
  //   {
  //     name: 'Period Year',
  //     selector: (row) => row.period_YEAR,
  //     sortable: true,
  //     width: '8rem',
  //     style: { justifyContent: 'left' }
  //   },
  //   {
  //     name: 'Period Month',
  //     selector: (row) => row.period_MONTH,
  //     sortable: true,
  //     width: '8rem',
  //     style: { justifyContent: 'left' }
  //   },
  //   {
  //     name: 'Close Day',
  //     selector: (row) => row.close_DAY,
  //     sortable: true,
  //     width: '10rem',
  //     style: { justifyContent: 'left' }
  //   },
  //   {
  //     name: 'Number of Stock Items',
  //     selector: (row) => row.no_OF_STOCK_ITEMS,
  //     sortable: true,
  //     width: '10rem',
  //     style: { justifyContent: 'left' }
  //   }
  // ];

  const productsColumns = [
    {
      name: 'Product Code',
      selector: (row) => row.productCode,
      sortable: true,
      width: '7rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Product Name',
      selector: (row) => row.productName,
      sortable: true,
      width: '13rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Measure (Units)',
      selector: (row) => row.unitOfMeasure,
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Tariff Category',
      selector: (row) => row.tariffCategory,
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Vatable?',
      selector: (row) => row.vatableYn,
      sortable: true,
      width: '5rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'VAT Rate',
      selector: (row) => row.vatRate,
      sortable: true,
      width: '5rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'X Cat Code',
      selector: (row) => row.catCode,
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Effective From Date',
      selector: (row) => (row.effectiveFromDate ? moment(row.effectiveFromDate).format('DD/MM/YYYY') : ''),
      sortable: true,
      // width: '12rem',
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
            style={{ fontSize: '10px', backgroundColor: 'green', color: 'white' }}
            onClick={() => {
              getDetails(row.productId);
              showEditProductModal();
            }}
          >
            Edit
          </Button>
          <Button
            variant={'outline-primary'}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px', backgroundColor: 'red', color: 'white' }}
            onClick={() => showDeleteProductModal(row.productId)}
          >
            Delete
          </Button>
          <Button
            variant={'outline-primary'}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px', backgroundColor: '#70b2cf', color: 'white' }}
            onClick={() => {
              loadProductHistory(row.productId);
              showProductHistModal();
            }}
          >
            View History
          </Button>
          <Button
            variant={'outline-primary'}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px', backgroundColor: '#70b2cf', color: 'white' }}
            onClick={() => {
              generateSubCatNo(row.productCode, row.productName, row.productId);

              showProductCatCodeModal();
            }}
          >
            Add Subcategory
          </Button>
        </div>
      ),
      width: '18rem'
    }
  ];

  const productsHistColumns = [
    {
      name: 'Measure (Units)',
      selector: (row) => row.unitOfMeasure,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Tariff Category',
      selector: (row) => row.tariffCategory,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Vatable?',
      selector: (row) => row.vatableYn,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'VAT Rate',
      selector: (row) => row.vatRate,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'X Cat Code',
      selector: (row) => row.catCode,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Effective From Date',
      selector: (row) => moment(row.effectiveFromDate).format('DD/MM/YYYY'),
      sortable: true,
      width: '12rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Effective To Date',
      selector: (row) => moment(row.effectiveToDate).format('DD/MM/YYYY'),
      sortable: true,
      width: '12rem',
      style: { justifyContent: 'left' }
    }
  ];

  const fetchUserRights = () => {
    var data = { sstId: sst_Id, username: user?.username, cmpId: cmpId  };
    userService
      .getUserRights(data)
      .then((response) => {
        accessRights(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const accessRights = (data) => {
    if (data && data.approveParamChangeYN === 'Y') {
      setApprove(true);
    }
    if (data && data.initiateParamChangeYN === 'Y') {
      setInitiate(true);
    } else setViewOnly(true);
  };

  const approveVAT = (id) => {
    var data = { approvedYN: 'Y', approvedBy: user?.username, approvedDate: moment(new Date()).format('YYYY-MM-DD'), id: id };
    userService
      .approveVATRates(data)
      .then((response) => {
        getCompanyRates();
        customAlertS('Rates Approved successfully');
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const approveSTD = (id) => {
    var data = { approvedYN: 'Y', approvedBy: user?.username, approvedDate: moment(new Date()).format('YYYY-MM-DD'), id: id };
    userService
      .approveSTDRates(data)
      .then((response) => {
        getStandardRates();
        customAlertS('Rates Approved successfully');
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const approveGEN = (id) => {
    var data = { approvedYN: 'Y', approvedBy: user?.username, approvedDate: moment(new Date()).format('YYYY-MM-DD'), id: id };
    userService
      .approveGENRates(data)
      .then((response) => {
        getGeneralRates();
        customAlertS('Rates Approved successfully');
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const approvePERIOD = (id) => {
    var data = { approvedYN: 'Y', approvedBy: user?.username, approvedDate: moment(new Date()).format('YYYY-MM-DD'), id: id };
    userService
      .approvePeriod(data)
      .then((response) => {
        getCurrentPeriods();
        customAlertS('Period Approved successfully');
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const clearStock = (id) => {
    var data = { periodY: id.period_YEAR, periodM: id.period_MONTH }
    userService
      .clearStockPrices(data)
      .then((response) => {
        getAllPeriodsVw();
        customAlertS(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  }

  const updateStock = (id) => {
    var data = { cmpId: cmpId, periodY: id.period_YEAR, periodM: id.period_MONTH }
    userService
      .updateStockPrices(data)
      .then((response) => {
        getAllPeriodsVw();
        customAlertS(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  }

  const savePeriod = () => {

    var data = {
      startDate: new Date(newPeriodStartDate),
      endDate: new Date(newPeriodEndDate),
      cmpId: cmpId,
      periodYear: newPeriodEndDate.getFullYear(),
      periodMonth: newPeriodEndDate.getMonth() + 1,
      closeDay: closeDay
    };

    userService
      .postNewPeriod(data)
      .then((response) => {
        successHandler({
          title: 'Opened!!',
          type: 'success',
          text: 'You have successfully opened a new period'
        });
        getAllPeriodsVw();
        getCurrentPeriods();
        getPastPeriods();
        setNewPModal(false);
      })
      .catch((e) => { });
  }

  return (
    currUser && currUser?.id ? (
      <React.Fragment>
        <Row>
          <Col sm={12}>
            {/* <div className='border border-1 border-secondary p-3 rounded-4'> */}
            <div className="">
              <Card className="user-profile user-card">
                <Card.Body className="p-2">
                  {/* ***scheme tabs *** */}

                  <Col md={12} className="mt-md-0">
                    <ul className="nav nav-tabs profile-tabs nav-fill" id="myTab" role="tablist">
                      <li className="nav-item">
                        <Link
                          to="#"
                          className={activeProfileTab === 'home' ? profileTabActiveClass : profileTabClass}
                          onClick={() => {
                            setActiveProfileTab('home');
                          }}
                          id="home-tab"
                        >
                          <i className="feather icon-home mr-2 px-2  " />
                          VAT Rates
                        </Link>
                      </li>
                      <li className="nav-item">
                        <Link
                          to="#"
                          className={activeProfileTab === 'stdrates' ? profileTabActiveClass : profileTabClass}
                          onClick={() => {
                            setActiveProfileTab('stdrates');
                          }}
                          id="stdrates"
                        >
                          <i className="feather icon-file mr-2 px-2" />
                          Standard Rates
                        </Link>
                      </li>
                      <li className="nav-item">
                        <Link
                          to="#"
                          className={activeProfileTab === 'genrates' ? profileTabActiveClass : profileTabClass}
                          onClick={() => {
                            setActiveProfileTab('genrates');
                          }}
                          id="genrates"
                        >
                          <i className="feather icon-file mr-2 px-2" />
                          General Rates
                        </Link>
                      </li>
                      <li className="nav-item">
                        <Link
                          to="#"
                          className={activeProfileTab === 'periods' ? profileTabActiveClass : profileTabClass}
                          onClick={() => {
                            setActiveProfileTab('periods');
                          }}
                          id="periods"
                        >
                          <i className="feather icon-file mr-2 px-2" />
                          Periods
                        </Link>
                      </li>
                      <li className="nav-item">
                        <Link
                          to="#"
                          className={activeProfileTab === 'products' ? profileTabActiveClass : profileTabClass}
                          onClick={() => {
                            setActiveProfileTab('products');
                          }}
                          id="products"
                        >
                          <i className="feather icon-file mr-2 px-2" />
                          Products
                        </Link>
                      </li>
                      <li className="nav-item">
                        <Link
                          to="#"
                          className={activeProfileTab === 'saletypes' ? profileTabActiveClass : profileTabClass}
                          onClick={() => {
                            setActiveProfileTab('saletypes');
                          }}
                          id="saletypes"
                        >
                          <i className="feather icon-file mr-2 px-2" />
                          Product Sub-Categories
                        </Link>
                      </li>
                    </ul>
                  </Col>
                  {/* ***end scheme tabs *** */}
                  <Row>
                    {/* <Col md={3} className="order-md-2"> */}
                    <div className="tab-content">
                      <div className={activeProfileTab === 'home' ? profilePanActiveClass : profilePanClass} id="home">
                        <div className="fieldset mx-1 mt-2">
                          <Row>
                            <Col md={12}>
                              <DataTable
                                columns={vatRateColumns}
                                data={fillRates}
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
                                    className="btn btn-sm btn-primary"
                                    style={{ fontSize: '15px' }}
                                    onClick={() =>
                                      initiate ? showViewModal() : customAlert('Insuffient privileges, please contact system administrator')
                                    }
                                  >
                                    + Add Rate
                                  </Button>
                                }
                                customStyles={estilos}
                              ></DataTable>
                            </Col>
                          </Row>
                        </div>
                      </div>
                    </div>
                    {/* </Col> */}
                  </Row>
                  <Row>
                    {/* <Col md={3} className="order-md-2"> */}
                    <div className="tab-content">
                      <div className={activeProfileTab === 'stdrates' ? profilePanActiveClass : profilePanClass} id="stdrates">
                        <div className="fieldset mx-1 mt-2">
                          <Row>
                            <Col md={12}>
                              <DataTable
                                columns={standardRateColumns}
                                data={fillStdRates}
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
                                    className="btn btn-sm btn-primary"
                                    style={{ fontSize: '15px' }}
                                    onClick={() =>
                                      initiate
                                        ? showStdRatesModal()
                                        : customAlert('Insuffient privileges, please contact system administrator')
                                    }
                                  >
                                    + Add Standard Rate
                                  </Button>
                                }
                                customStyles={estilos}
                              ></DataTable>
                            </Col>
                          </Row>
                        </div>
                      </div>
                    </div>
                    {/* </Col> */}
                  </Row>
                  <Row>
                    {/* <Col md={3} className="order-md-2"> */}
                    <div className="tab-content">
                      <div className={activeProfileTab === 'genrates' ? profilePanActiveClass : profilePanClass} id="genrates">
                        <div className="fieldset mx-1 mt-2">
                          <Row>
                            <Col md={12}>
                              <DataTable
                                columns={generalRateColumns}
                                data={fillGeneralRates}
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
                                    className="btn btn-sm btn-primary"
                                    style={{ fontSize: '15px' }}
                                    onClick={() =>
                                      initiate
                                        ? showGenRatesModal()
                                        : customAlert('Insuffient privileges, please contact system administrator')
                                    }
                                  >
                                    + Add General Rate
                                  </Button>
                                }
                                customStyles={estilos}
                              ></DataTable>
                            </Col>
                          </Row>
                        </div>
                      </div>
                    </div>
                    {/* </Col> */}
                  </Row>

                  <Row>
                    {/* <Col md={3} className="order-md-2"> */}
                    <div className="tab-content">
                      <div className={activeProfileTab === 'periods' ? profilePanActiveClass : profilePanClass} id="periods">
                        <div className="fieldset mx-1 mt-2">
                          {allperiods.length === 0 ?
                            <Row>
                              <Col sm={6}></Col>
                              <Col sm={3}>
                                <div className="form-group fill pb-2">
                                  <Row>
                                    <Col sm={12}>
                                      <label className="lb-md" htmlFor="periodDate">
                                        Period Date
                                      </label>
                                    </Col>
                                  </Row>
                                  <Row>
                                    <Col sm={12}>
                                      <DatePicker
                                        type="text"
                                        className="form-control form-control-sm"
                                        name="periodDate"
                                        id="periodDate"
                                        showIcon
                                        dateFormat="dd/MM/yyyy"
                                        // maxDate={new Date()}
                                        selected={newPeriodStartDate}
                                        onChange={(date, e) => {
                                          setNewPeriodStartDate(date);
                                        }}
                                      />
                                    </Col>
                                  </Row>
                                </div>
                              </Col>
                              <Col sm={2}>
                                <div className="form-group fill pb-2">
                                  <label className="lb-md" htmlFor="searSupplierButton"></label>
                                  <input
                                    style={{ backgroundColor: '#48b559', color: 'white', fontSize: '14px' }}
                                    type="button"
                                    className="form form-control form-control-sm btn-sm btn-round"
                                    id="searSupplierButton"
                                    name="searSupplierButton"
                                    value="Open Period"
                                    onClick={() => showNewPeriodModal()}
                                  />
                                </div>
                              </Col>
                            </Row> : ''

                          }
                          <Row>
                            <Col md={12} className="mt-md-4">
                              <DataTable
                                columns={currentPeriodColumns}
                                data={allperiods}
                                defaultSortFieldId={3}
                                defaultSortAsc={false}
                                dense
                                fixedHeader
                                pagination
                                paginationPerPage={10}
                                paginationRowsPerPageOptions={[10, 15, 20]}
                                striped
                                highlightOnHover
                                bordered
                                size="sm"
                                customStyles={estilos}
                              ></DataTable>
                            </Col>
                          </Row>
                        </div>
                      </div>
                    </div>
                    {/* </Col> */}
                  </Row>

                  <Row>
                    {/* <Col md={3} className="order-md-2"> */}
                    <div className="tab-content">
                      <div className={activeProfileTab === 'products' ? profilePanActiveClass : profilePanClass} id="products">
                        <div className="fieldset mx-1 mt-2">
                          <Row>
                            <Col md={12}>
                              <DataTable
                                columns={productsColumns}
                                data={fillProductInfo}
                                dense
                                fixedHeader
                                pagination
                                paginationPerPage={10}
                                paginationRowsPerPageOptions={[10, 15, 20]}
                                striped
                                highlightOnHover
                                bordered
                                size="sm"
                                subHeader
                                subHeaderComponent={
                                  <>
                                    <input
                                      type="text"
                                      className="form-control w-25"
                                      placeholder="Search..."
                                      autoFocus
                                      value={searchProductInfo}
                                      onChange={(e) => setSearchProductInfo(e.target.value)}
                                    />
                                    <Button
                                      className="btn btn-sm btn-primary ms-4"
                                      style={{ fontSize: '15px' }}
                                      onClick={() =>
                                        initiate
                                          ? showAddProductModal()
                                          : customAlert('Insuffient privileges, please contact system administrator')
                                      }
                                    >
                                      + Add Product
                                    </Button>
                                  </>
                                }
                                customStyles={estilos}
                              ></DataTable>
                            </Col>
                          </Row>
                        </div>
                      </div>
                    </div>
                    {/* </Col> */}
                  </Row>
                  <Row>
                    {/* <Col md={3} className="order-md-2"> */}
                    <div className="tab-content">
                      <div className={activeProfileTab === 'saletypes' ? profilePanActiveClass : profilePanClass} id="saletypes">
                        <div>
                          <div className=" mx-2 mt-1">
                            <Row>
                              <Col md={12} className="mt-md-4">
                                <DataTable
                                  columns={subCatCodeColumns}
                                  data={fillProductCatInfo}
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
                                      value={searchProductCat}
                                      onChange={(e) => setSearchProductCat(e.target.value)}
                                    />
                                  }
                                  customStyles={estilos}
                                ></DataTable>
                              </Col>
                            </Row>
                          </div>
                        </div>
                      </div>
                    </div>
                    {/* </Col> */}
                  </Row>
                </Card.Body>
              </Card>
            </div>
          </Col>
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
              <Modal.Title as="h6"></Modal.Title>
            </Modal.Header>
            <Modal.Body>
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
                      // maxDate={maximumDate}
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
                      // maxDate={maximumDate}
                      selected={lastDate}
                      onChange={(date, e) => {
                        setLastDate(date);
                      }}
                    />
                  </div>
                </Col>
              </Row>
              <Row>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="clientName">
                      VAT Rate
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="vatRate"
                      name="vatRate"
                      value={vatRate}
                      onChange={(e) => setVatRate(e.target.value)}
                    />
                  </div>
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button className="btn btn-primary" onClick={(e) => saveHeader(e)}>
                Save VAT
              </Button>
            </Modal.Footer>
          </Modal>
        ) : (
          ''
        )}

        {stdRatesModal === true ? (
          <Modal
            size="lg"
            show={stdRatesModal}
            onHide={() => {
              setStdRatesModal(false);
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6"></Modal.Title>
            </Modal.Header>
            <Modal.Body>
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
                      // maxDate={maximumDate}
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
                      // maxDate={maximumDate}
                      selected={lastDate}
                      onChange={(date, e) => {
                        setLastDate(date);
                      }}
                    />
                  </div>
                </Col>
              </Row>
              <Row>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="clientName">
                      Rate
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="vatRate"
                      name="vatRate"
                      value={vatRate}
                      onChange={(e) => setVatRate(e.target.value)}
                    />
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="clientName">
                      Rate Base
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="vatRate"
                      name="vatRate"
                      value={rateBase}
                      onChange={(e) => setRateBase(e.target.value)}
                    />
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="clientName">
                      Rate Code
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="vatRate"
                      name="vatRate"
                      value={rateCode}
                      onChange={(e) => setRateCode(e.target.value)}
                    />
                  </div>
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button className="btn btn-primary" onClick={(e) => saveStandardRates(e)}>
                Save Rate
              </Button>
            </Modal.Footer>
          </Modal>
        ) : (
          ''
        )}

        {genRatesModal === true ? (
          <Modal
            size="lg"
            show={genRatesModal}
            onHide={() => {
              setGenRatesModal(false);
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6"></Modal.Title>
            </Modal.Header>
            <Modal.Body>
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
                      // maxDate={maximumDate}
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
                      // maxDate={maximumDate}
                      selected={lastDate}
                      onChange={(date, e) => {
                        setLastDate(date);
                      }}
                    />
                  </div>
                </Col>
              </Row>
              <Row>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="clientName">
                      Rate
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="vatRate"
                      name="vatRate"
                      value={vatRate}
                      onChange={(e) => setVatRate(e.target.value)}
                    />
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="clientName">
                      Rate Base
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="vatRate"
                      name="vatRate"
                      value={rateBase}
                      onChange={(e) => setRateBase(e.target.value)}
                    />
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="clientName">
                      Rate Code
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="vatRate"
                      name="vatRate"
                      value={rateCode}
                      onChange={(e) => setRateCode(e.target.value)}
                    />
                  </div>
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button className="btn btn-primary" onClick={(e) => saveGeneralRates(e)}>
                Save Rate
              </Button>
            </Modal.Footer>
          </Modal>
        ) : (
          ''
        )}

        {editRateModal === true ? (
          <Modal
            size="lg"
            show={editRateModal}
            onHide={() => {
              setEditRateModal(false);
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6"></Modal.Title>
            </Modal.Header>
            <Modal.Body>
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
                      // maxDate={maximumDate}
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
                      // maxDate={maximumDate}
                      selected={lastDate}
                      onChange={(date, e) => {
                        setLastDate(date);
                      }}
                    />
                  </div>
                </Col>
              </Row>
              <Row>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md">VAT Rate:</label>
                  </div>
                </Col>
                <Col sm={3}>
                  <div className="form-group fill pb-2">
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="vatRate"
                      name="vatRate"
                      value={vatRate}
                      onChange={(e) => setVatRate(e.target.value)}
                    />
                  </div>
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button className="btn btn-primary" onClick={(e) => saveChanges(e)}>
                Save VAT
              </Button>
            </Modal.Footer>
          </Modal>
        ) : (
          ''
        )}

        {editStdRateModal === true ? (
          <Modal
            size="lg"
            show={editStdRateModal}
            onHide={() => {
              setEditStdRateModal(false);
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6"></Modal.Title>
            </Modal.Header>
            <Modal.Body>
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
                      // maxDate={maximumDate}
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
                      // maxDate={maximumDate}
                      selected={lastDate}
                      onChange={(date, e) => {
                        setLastDate(date);
                      }}
                    />
                  </div>
                </Col>
              </Row>
              <Row>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="clientName">
                      Rate
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="vatRate"
                      name="vatRate"
                      value={vatRate}
                      onChange={(e) => setVatRate(e.target.value)}
                    />
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="clientName">
                      Rate Base
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="vatRate"
                      name="vatRate"
                      value={rateBase}
                      onChange={(e) => setRateBase(e.target.value)}
                    />
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="clientName">
                      Rate Code
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="vatRate"
                      name="vatRate"
                      value={rateCode}
                      onChange={(e) => setRateCode(e.target.value)}
                    />
                  </div>
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button className="btn btn-primary" onClick={(e) => updateStandaRates(e)}>
                Save Changes
              </Button>
            </Modal.Footer>
          </Modal>
        ) : (
          ''
        )}

        {editGenRateModal === true ? (
          <Modal
            size="lg"
            show={editGenRateModal}
            onHide={() => {
              setEditGenRateModal(false);
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6"></Modal.Title>
            </Modal.Header>
            <Modal.Body>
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
                      // maxDate={maximumDate}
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
                      // maxDate={maximumDate}
                      selected={lastDate}
                      onChange={(date, e) => {
                        setLastDate(date);
                      }}
                    />
                  </div>
                </Col>
              </Row>
              <Row>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="clientName">
                      Rate
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="vatRate"
                      name="vatRate"
                      value={vatRate}
                      onChange={(e) => setVatRate(e.target.value)}
                    />
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="clientName">
                      Rate Base
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="vatRate"
                      name="vatRate"
                      value={rateBase}
                      onChange={(e) => setRateBase(e.target.value)}
                    />
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="clientName">
                      Rate Code
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="vatRate"
                      name="vatRate"
                      value={rateCode}
                      onChange={(e) => setRateCode(e.target.value)}
                    />
                  </div>
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button className="btn btn-primary" onClick={(e) => updateGeneralRates(e)}>
                Save Changes
              </Button>
            </Modal.Footer>
          </Modal>
        ) : (
          ''
        )}

        {editPeriodModal === true ? (
          <Modal
            size="lg"
            show={editPeriodModal}
            onHide={() => {
              setEditPeriodModal(false);
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6"></Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="lastDate">
                      End Date:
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
                      // maxDate={maximumDate}
                      selected={periodEndDate}
                      onChange={(date, e) => {
                        setPeriodEndDate(date);
                      }}
                    />
                  </div>
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button className="btn btn-primary" onClick={(e) => updatePeriod(e)}>
                Save Changes
              </Button>
            </Modal.Footer>
          </Modal>
        ) : (
          ''
        )}

        {editProductModal === true ? (
          <Modal
            size="lg"
            show={editProductModal}
            onHide={() => {
              setEditProductModal(false);
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6"></Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="productCode">
                      Product Code
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="productCode"
                      name="productCode"
                      value={selectedProdct?.productCode}
                      onChange={(e) => {
                        handleInputChange(e);
                      }}
                    />
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="productName">
                      Product Name
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="productName"
                      name="productName"
                      value={selectedProdct?.productName}
                      onChange={(e) => {
                        handleInputChange(e);
                      }}
                    />
                  </div>
                </Col>

                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="clientName">
                      Unit of Measure
                    </label>
                    <select
                      name="unitOfMeasure"
                      className="form-control form-control-sm"
                      Value={selectedProdct?.unitOfMeasure}
                      onChange={(e) => {
                        handleInputChange(e);
                      }}
                    >
                      <option value="" selected={selectedProdct?.unitOfMeasure === ""}></option>
                      <option value="PCS" selected={selectedProdct?.unitOfMeasure === "PCS"}>PCS</option>
                      <option value="INCHES" selected={selectedProdct?.unitOfMeasure === "INCHES"}>INCHES</option>
                      <option value="LTRS" selected={selectedProdct?.unitOfMeasure === "LTRS"}>LTRS</option>
                    </select>
                  </div>
                </Col>
              </Row>
              <Row>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="tariffCategory">
                      Tariff Category
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="tariffCategory"
                      name="tariffCategory"
                      value={selectedProdct?.tariffCategory}
                    //onChange={(e) => setVatRate(e.target.value)}
                    />
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="vatableYn">
                      VAT?
                    </label>
                    <select
                      name="vatableYn"
                      className="form-control form-control-sm"
                      Value={selectedProdct?.vatableYn}
                      onChange={(e) => {
                        handleInputChange(e);
                      }}
                    >
                      <option value="" selected={selectedProdct?.vatableYn === ""}></option>
                      <option value="Y" selected={selectedProdct?.vatableYn === "Y"}>Y</option>
                    </select>
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="vatRate">
                      VAT Rate
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="vatRate"
                      name="vatRate"
                      value={selectedProdct?.vatRate}
                      onChange={(e) => {
                        handleInputChange(e);
                      }}
                    />
                  </div>
                </Col>
              </Row>
              <Row>
                <Col sm={3}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="solarYn">
                      Solar?
                    </label>
                    <select
                      name="solarYn"
                      className="form-control form-control-sm"
                      Value={selectedProdct?.solarYn}
                      onChange={(e) => {
                        handleInputChange(e);
                      }}
                    >
                      <option value="" selected={selectedProdct?.solarYn === ""}></option>
                      <option value="Y" selected={selectedProdct?.solarYn === "Y"}>Y</option>
                    </select>
                  </div>
                </Col>
                <Col sm={3}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="catCode">
                      Cat Code
                    </label>
                    <select
                      name="catCode"
                      className="form-control form-control-sm"
                      Value={selectedProdct?.catCode}
                      onChange={(e) => {
                        handleInputChange(e);
                      }}
                    >
                      <option value="10" selected={selectedProdct?.catCode === "10"}>10</option>
                      <option value="20" selected={selectedProdct?.catCode === "20"}>20</option>
                    </select>
                  </div>
                </Col>
                <Col sm={6}>
                  <div className="form-group fill pb-2">
                    <Row>
                      <Col sm={12}>
                        <label className="lb-md" htmlFor="effectiveFromDate">
                          Effective From Date
                        </label>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={12}>
                        <DatePicker
                          type="text"
                          className="form-control form-control-sm"
                          name="effectiveFromDate"
                          id="effectiveFromDate"
                          showIcon
                          dateFormat="dd/MM/yyyy"
                          maxDate={maximumDate}
                          selected={selectedProdct?.effectiveFromDate ? new Date(selectedProdct?.effectiveFromDate) : effDate}
                          onChange={(date, e) => {
                            handleDateChnage(date);
                          }}

                        />
                      </Col>
                    </Row>
                  </div>
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button className="btn btn-primary" onClick={(e) => updateProduct(e)}>
                Save Changes
              </Button>
            </Modal.Footer>
          </Modal>
        ) : (
          ''
        )}

        {addProductModal === true ? (
          <Modal
            size="lg"
            show={addProductModal}
            onHide={() => {
              setAddProductModal(false);
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6"></Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="productCode">
                      Product Code
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="productCode"
                      name="productCode"
                      value={selectedProdct.productCode}
                      onChange={(e) => {
                        handleInputChange(e);
                      }}
                    />
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="productName">
                      Product Name
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="productName"
                      name="productName"
                      value={selectedProdct.productName}
                      onChange={(e) => {
                        handleInputChange(e);
                      }}
                    />
                  </div>
                </Col>

                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="clientName">
                      Unit of Measure
                    </label>
                    <select
                      name="unitOfMeasure"
                      className="form-control form-control-sm"
                      Value={selectedProdct.unitOfMeasure}
                      onChange={(e) => {
                        handleInputChange(e);
                      }}
                    >
                      <option value={selectedProdct.unitOfMeasure}>{selectedProdct.unitOfMeasure}</option>
                      <option value=""></option>
                      <option value="PCS">PCS</option>
                      <option value="INCHES">INCHES</option>
                      <option value="LTRS">LTRS</option>
                    </select>
                  </div>
                </Col>
              </Row>
              <Row>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="tariffCategory">
                      Tariff Category
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="tariffCategory"
                      name="tariffCategory"
                      value={selectedProdct.tariffCategory}
                      onChange={(e) => {
                        handleInputChange(e);
                      }}
                    />
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="vatableYn">
                      VAT?
                    </label>
                    <select
                      name="vatableYn"
                      className="form-control form-control-sm"
                      Value={selectedProdct.vatableYn}
                      onChange={(e) => {
                        handleInputChange(e);
                      }}
                    >
                      <option value={selectedProdct.vatableYn}>{selectedProdct.vatableYn}</option>
                      <option value=""></option>
                      <option value="Y">Y</option>
                    </select>
                  </div>
                </Col>
                <Col sm={4}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="vatRate">
                      VAT Rate
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="vatRate"
                      name="vatRate"
                      value={selectedProdct.vatRate}
                      onChange={(e) => {
                        handleInputChange(e);
                      }}
                    />
                  </div>
                </Col>
              </Row>
              <Row>
                <Col sm={3}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="solarYn">
                      Solar?
                    </label>
                    <select
                      name="solarYn"
                      className="form-control form-control-sm"
                      Value={selectedProdct.solarYn}
                      onChange={(e) => {
                        handleInputChange(e);
                      }}
                    >
                      <option value={selectedProdct.solarYn}>{selectedProdct.solarYn}</option>
                      <option value=""></option>
                      <option value="Y">Y</option>
                    </select>
                  </div>
                </Col>
                <Col sm={3}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="catCode">
                      Cat Code
                    </label>
                    <select
                      name="catCode"
                      className="form-control form-control-sm"
                      Value={selectedProdct.catCode}
                      onChange={(e) => {
                        handleInputChange(e);
                      }}
                    >
                      <option value={selectedProdct.catCode}>{selectedProdct.catCode}</option>
                      <option value="10">10</option>
                      <option value="20">20</option>
                    </select>
                  </div>
                </Col>
                <Col sm={6}>
                  <div className="form-group fill pb-2">
                    <Row>
                      <Col sm={12}>
                        <label className="lb-md" htmlFor="effectiveFromDate">
                          Effective From Date
                        </label>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={12}>
                        <DatePicker
                          type="text"
                          className="form-control form-control-sm"
                          name="effectiveFromDate"
                          id="effectiveFromDate"
                          showIcon
                          dateFormat="dd/MM/yyyy"
                          maxDate={maximumDate}
                          selected={selectedProdct.effectiveFromDate ? new Date(selectedProdct.effectiveFromDate) : effDate}
                          onChange={(date, e) => {
                            setEffDate(date);
                          }}
                        />
                      </Col>
                    </Row>
                  </div>
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button className="btn btn-primary" onClick={(e) => addProduct(e)}>
                Add Product
              </Button>
            </Modal.Footer>
          </Modal>
        ) : (
          ''
        )}

        {addProductCatCodeModal === true ? (
          <Modal
            size="lg"
            show={addProductCatCodeModal}
            onHide={() => {
              setAddProductCatCodeModal(false);
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6"></Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col sm={3}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="productCode">
                      Product Code
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="productCode"
                      name="productCode"
                      value={productCode}
                      readOnly

                    />
                  </div>
                </Col>
                <Col sm={3}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="productCode">
                      Product Name
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="productCode"
                      name="productCode"
                      value={productName}
                      readOnly

                    />
                  </div>
                </Col>
                <Col sm={3}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="productName">
                      Subcategory Code
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="productName"
                      name="productName"
                      value={productCatCode}
                      readOnly
                    />
                  </div>
                </Col>
                <Col sm={3}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="productName">
                      Subcategory Name
                    </label>
                    <input
                      type="text"
                      className="form form-control form-control-sm"
                      id="productName"
                      name="productName"
                      Value={subCatName}
                      onChange={(e) => setSubCatName(e.target.value)}
                    />
                  </div>
                </Col>

              </Row>


            </Modal.Body>
            <Modal.Footer>
              <Button className="btn btn-primary" onClick={(e) => addSubCategory(e)}>
                Add Subcategory
              </Button>
            </Modal.Footer>
          </Modal>
        ) : (
          ''
        )}

        {deleteQuoteModal === true ? (
          <Modal
            size="md"
            show={deleteQuoteModal}
            onHide={() => {
              setDeleteQuoteModal(false);
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6">Delete Rate</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col sm={12}>
                  <div className="form-group fill pb-2">
                    <p>Click Delete Rate Button to Delete the Rate</p>
                  </div>
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button
                className="btn-danger"
                onClick={(event) => {
                  deleteRate(event);
                }}
              >
                Delete Rate
              </Button>
            </Modal.Footer>
          </Modal>
        ) : (
          ''
        )}

        {removeStdRateModal === true ? (
          <Modal
            size="md"
            show={removeStdRateModal}
            onHide={() => {
              setRemoveStdRateModal(false);
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6">Delete Rate</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col sm={12}>
                  <div className="form-group fill pb-2">
                    <p>Click Delete Rate Button to Delete the Rate</p>
                  </div>
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button
                className="btn-danger"
                onClick={(event) => {
                  deleteStdRate(event);
                }}
              >
                Delete Rate
              </Button>
            </Modal.Footer>
          </Modal>
        ) : (
          ''
        )}

        {removeGenRateModal === true ? (
          <Modal
            size="md"
            show={removeGenRateModal}
            onHide={() => {
              setRemoveGenRateModal(false);
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6">Delete Rate</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col sm={12}>
                  <div className="form-group fill pb-2">
                    <p>Click Delete Rate Button to Delete the Rate</p>
                  </div>
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button
                className="btn-danger"
                onClick={(event) => {
                  deleteGenRate(event);
                }}
              >
                Delete Rate
              </Button>
            </Modal.Footer>
          </Modal>
        ) : (
          ''
        )}

        {deleteProductModal === true ? (
          <Modal
            size="md"
            show={deleteProductModal}
            onHide={() => {
              setDeleteProductModal(false);
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6">Delete Product</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col sm={12}>
                  <div className="form-group fill pb-2">
                    <p>Clicik the button below to delete the product</p>
                  </div>
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button
                className="btn-danger"
                onClick={(event) => {
                  deleteProduct(event);
                }}
              >
                Delete Product
              </Button>
            </Modal.Footer>
          </Modal>
        ) : (
          ''
        )}

        {closePeriodModal === true ? (
          <Modal
            size="md"
            show={closePeriodModal}
            onHide={() => {
              setClosePeriodModal(false);
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6">Close Period</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col sm={12}>
                  <div className="form-group fill pb-2">
                    <p>Are you sure you want to close the period?</p>
                  </div>
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button
                className="btn-danger"
                onClick={() => {
                  getClosedPeriod();
                }}
              >
                Yes, Proceed
              </Button>
            </Modal.Footer>
          </Modal>
        ) : (
          ''
        )}
        {newPModal === true ? (
          <Modal
            size="md"
            show={newPModal}
            onHide={() => {
              setNewPModal(false);
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6">Open New Period</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col sm={12}>
                  <div className="form-group fill pb-2">
                    <p>Are you sure you want to open Period?</p>
                  </div>
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button
                className="btn-success"
                onClick={() => {
                  savePeriod();
                }}
              >
                Yes, Proceed
              </Button>
            </Modal.Footer>
          </Modal>
        ) : (
          ''
        )}
        {productsHistModal === true ? (
          <Modal
            size="xl"
            show={productsHistModal}
            onHide={() => {
              setProductsHistModal(false);
            }}
            backdrop="static"
          >
            <Modal.Header closeButton>
              <Modal.Title as="h6">Product History</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col md={10} className="mt-md-4">
                  <DataTable
                    columns={productsHistColumns}
                    data={productsHist}
                    dense
                    fixedHeader
                    pagination
                    paginationPerPage={5}
                    paginationRowsPerPageOptions={[5, 10, 15]}
                    striped
                    highlightOnHover
                    bordered
                    size="sm"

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
      </React.Fragment>
    ) : (
      <>

      </>
    )
  );
};

export default GeneralSettings;
