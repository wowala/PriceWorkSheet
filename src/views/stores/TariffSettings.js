/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Button, Modal } from 'react-bootstrap';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import '../custom.scss';
import moment from 'moment';
import useAuth from '../../hooks/useAuth';
import userService from '../../services/user-service';
import DataTable from 'react-data-table-component';
import DatePicker from 'react-datepicker';

const TariffSettings = () => {
  const initialTariffPeriodsInfo = [
    {
      trpid: 0,
      tariffcode: '',
      startdate: new Date(),
      enddate: new Date()
    }
  ];
  const initialTarrifCashRate = [
    {
      rateid: 0,
      trpid: 0,
      markupperc: 0,
      minamount: 0,
      maxamount: 0,
      transportperc: 0,
      discountperc: 0,
      otherperc: 0,
      totalmarkupperc: 0,
      solarcomponentperc: 0,
      solarpanelperc: 0,
      createdBy: '',
      createdDate: new Date(),
      modifiedBy: '',
      modifiedDate: new Date(),
      approvedBy: '',
      approvedDate: new Date()
    }
  ];

  const initialCheckOffMarkUp = [
    {
      rateId: 0,
      trpId: 0,
      catCode: 'H',
      cmpId: 0,
      minAmount: 0,
      maxAmount: 0,
      minMonths: 0,
      maxMonths: 0,
      perc: 0,
      saleType: 'ORDINARY',
      createdBy: '',
      createdDate: new Date(),
      modifiedBy: '',
      modifiedDate: new Date(),
      approvedBy: '',
      approvedDate: new Date()
    }
  ];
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
          approveTariffPeriod(id);
        }
        else if (func === 'APCAR') {
          approveCashRate(id);
        }
        else if (func === 'APCHK') {
          approveCheckOff(id);
        }
        else return;
      }
    });
  };

  const [activeProfileTab, setActiveProfileTab] = useState('home');
  const profileTabClass = 'nav-link text-reset';
  const profileTabActiveClass = 'nav-link text-reset active';
  const profilePanClass = 'tab-pane fade';
  const profilePanActiveClass = 'tab-pane fade show active';
  const { user, logout } = useAuth();
  const [fillTariffPeriodInfo, setFillTariffPeriodInfo] = useState([initialTariffPeriodsInfo]);
  const [searchTariffInfo, setSearTariffInfo] = useState('');
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const sst_Id = JSON.parse(localStorage.getItem('sstId'));
  const [tariffPeriods, setTariffPeriods] = useState([initialTariffPeriodsInfo]);
  const [tarifCashrates, setTarifCashRates] = useState([initialTarrifCashRate]);
  const [checkOffMarkUp, setCheckOffMarkUp] = useState([initialCheckOffMarkUp]);
  const [startDate, setStartDate] = useState(new Date());
  const [updateDate, setUpdateDate] = useState(new Date());
  const [cashRateModal, setCashRateModal] = useState(false);
  const [cashRateDetails, setCashRateDetails] = useState([initialTarrifCashRate]);
  const [markupPerDetails, setMarkupPercDetails] = useState([initialCheckOffMarkUp]);
  const [checkOffModal, setCheckOffModal] = useState(false);
  const [newPeriodModal, setNewPeriodModal] = useState(false);
  const [updatePeriodModal, setUpdatePeriodModal] = useState(false);
  const [newCashRateModal, setNewCashRateModal] = useState(false);
  const [period, setPeriod] = useState('');
  const [deleteCashrateModal, setDeleteCashrateModal] = useState(false);
  const [newMarkupModal, setNewMarkupModal] = useState(false);
  const [deleteMarkupModal, setDeleteMarkupModal] = useState(false);
  const [hideError, setHidError] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [initiate, setInitiate] = useState(false);
  const [approve, setApprove] = useState(false);
  const [viewOnly, setViewOnly] = useState(false);
  const [editPeriodData, setEditPeriodData] = useState([]);
  const [selectedCashRate, setSeletedCashrate] = useState([initialTarrifCashRate]);
  const [selectedCheckOffMarkup, setSelectedCheckOffMarkup] = useState([initialCheckOffMarkUp]);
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
        })
        .catch((e) => {
          console.log(e);
        });
    } else return;
  }, [user]);


  let maximumDate = new Date();

  const handleInputChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setCashRateDetails({ ...cashRateDetails, [name]: value });
  };
  const handleMarkupChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setMarkupPercDetails({ ...markupPerDetails, [name]: value });
  };

  const showTariffPeriods = () => {
    userService
      .getCompanyTariffPeriods(cmpId)
      .then((response) => {
        setTariffPeriods(response.data);
        setFillTariffPeriodInfo(response.data);
        console.log(response.data)
      })
      .catch((e) => {
        console.log(e);
      });
  };

  useEffect(() => {
    const result = tariffPeriods.filter((item) => {
      if (!searchTariffInfo.includes('\\')) {
        return (
          (item?.trpid && item?.trpid.toString().match(searchTariffInfo.toLowerCase())) ||
          (item?.tariffcode && item?.tariffcode.toLowerCase().match(searchTariffInfo.toLowerCase()))
        );
      } else return '';
    });
    setFillTariffPeriodInfo(result);
  }, [searchTariffInfo, tariffPeriods]);

  const copyFromPrevious = (id, stdate) => {
    if (currUser && currUser?.id) {
      let d = moment(stdate).format('DD-MMM-YYYY')
      userService
        .copyPeriods(cmpId, id, user?.username, d)
        .then((response) => {
          changeTrpId(id);
          successHandler({ title: 'Copied!!', type: 'success', text: 'Tariff Rates Copied Successfully' });
        })
        .catch((e) => {
          sweetAlertHandler({ title: 'Error!!', type: 'danger', text: e });
        });

    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }

  };

  const selected = (row) => {
    if (currUser && currUser?.id) {
      setSeletedCashrate(row.selectedRows);
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }


  };

  const selectedMarkup = (row) => {
    if (currUser && currUser?.id) {
      setSelectedCheckOffMarkup(row.selectedRows);
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }


  };

  const changeTrpId = (id) => {
    if (currUser && currUser?.id) {
      userService
        .getTariffCashRates(id)
        .then((response) => {
          setPeriod(id);
          setTarifCashRates(response.data);
        })
        .catch((e) => {
          console.log(e);
        });

      userService
        .getCheckOffMarkupPercs(id)
        .then((response) => {
          setCheckOffMarkUp(response.data);
        })
        .catch((e) => {
          console.log(e);
        });
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  useEffect(() => {
    showTariffPeriods();
    fetchUserRights();
  }, []);

  const loadCashRateDetails = (row) => {

    if (currUser && currUser?.id) {
      setCashRateDetails(row);
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const loadMarkupPercs = (rateId) => {
    if (currUser && currUser?.id) {
      userService
        .getMarkupPercDetails(rateId)
        .then((response) => {
          setMarkupPercDetails(response.data);
        })
        .catch((e) => {
          console.log(e);
        });
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const openTariffPeriod = () => {
    if (currUser && currUser?.id) {
      let pdate = moment(startDate).format('DD-MMM-YYYY');
      userService
        .closeTariffPeriod(cmpId, pdate, user?.username)
        .then((response) => {

          if (response.data === 1) {
            setNewPeriodModal(false);
            showTariffPeriods();
            successHandler({ title: 'New Period Opened!!', type: 'success', text: 'You have successfully opened a new period' });
          } else {
            setNewPeriodModal(false);
            sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'Please Confirm that the effective from data is not less then the start date of the previous period' });
          }
        })
        .catch((e) => {
          console.log(e);
        });
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const showCheckOffModal = () => {
    if (currUser && currUser?.id) {
      setHidError(true);
      setErrorMessage('');
      setCheckOffModal(true);
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const updateCashRate = (e) => {
    e.preventDefault();

    if (currUser && currUser?.id) {
      let mu = parseFloat(cashRateDetails?.markupperc) ? parseFloat(cashRateDetails?.markupperc) : 0;
      let tp = parseFloat(cashRateDetails?.transportperc) ? parseFloat(cashRateDetails?.transportperc) : 0;
      let ds = parseFloat(cashRateDetails?.discountperc) ? parseFloat(cashRateDetails?.discountperc) : 0;
      let ot = parseFloat(cashRateDetails?.otherperc) ? parseFloat(cashRateDetails?.otherperc) : 0;
      let tot = mu + tp + ds + ot;

      var data = {
        trpid: cashRateDetails?.trpid,
        markupperc: cashRateDetails.markupperc,
        minamount: cashRateDetails?.minamount,
        maxamount: cashRateDetails?.maxamount,
        transportperc: cashRateDetails?.transportperc,
        discountperc: cashRateDetails?.discountperc,
        otherperc: cashRateDetails?.otherperc,
        totalmarkupperc: tot,
        solarcomponentperc: cashRateDetails?.solarcomponentperc,
        solarpanelperc: cashRateDetails?.solarpanelperc,
        createdBy: cashRateDetails?.createdBy,
        createdDate: cashRateDetails?.createdDate,
        modifiedBy: user?.username

      };

      userService
        .putCashRateDetails(cashRateDetails?.rateid, data)
        .then((response) => {
          changeTrpId(cashRateDetails?.trpid);
          setCashRateModal(false);
          successHandler({ title: 'Rate Updated!!', type: 'success', text: 'Rate Details Saved Successfully' });
        })
        .catch((e) => {
          setCashRateModal(false);
          sweetAlertHandler({ title: 'Error!!', type: 'danger', text: e });
        });
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const addCashRate = (e) => {
    e.preventDefault();
    if (currUser && currUser?.id) {
      let mu = parseFloat(cashRateDetails?.markupperc) ? parseFloat(cashRateDetails?.markupperc) : 0;
      let tp = parseFloat(cashRateDetails?.transportperc) ? parseFloat(cashRateDetails?.transportperc) : 0;
      let ds = parseFloat(cashRateDetails?.discountperc) ? parseFloat(cashRateDetails?.discountperc) : 0;
      let ot = parseFloat(cashRateDetails?.otherperc) ? parseFloat(cashRateDetails?.otherperc) : 0;
      let tot = mu + tp + ds + ot;

      var data = {
        trpid: period,
        markupperc: cashRateDetails?.markupperc,
        minamount: cashRateDetails?.minamount,
        maxamount: cashRateDetails?.maxamount,
        transportperc: cashRateDetails?.transportperc,
        discountperc: cashRateDetails?.discountperc,
        otherperc: cashRateDetails?.otherperc,
        totalmarkupperc: tot,
        solarcomponentperc: cashRateDetails?.solarcomponentperc,
        solarpanelperc: cashRateDetails?.solarpanelperc,
        createdby: user?.username,
        modifiedBy: user?.username
      };

      userService
        .postCashRateDetails(data)
        .then((response) => {
          changeTrpId(cashRateDetails?.trpid);
          setNewCashRateModal(false);
          successHandler({ title: 'Rate Added!!', type: 'success', text: 'Rate Details Added Successfully' });
        })
        .catch((e) => {
          setNewCashRateModal(false);
          sweetAlertHandler({ title: 'Error!!', type: 'danger', text: e });
        });
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };


  const updateMarkup = (e) => {
    setHidError(false);
    setErrorMessage('');
    e.preventDefault();
    if (currUser && currUser?.id) {
      var data = {
        trpId: markupPerDetails?.trpId,
        catCode: markupPerDetails?.catCode,
        cmpId: markupPerDetails?.cmpId,
        minAmount: markupPerDetails?.minAmount,
        maxAmount: markupPerDetails?.maxAmount,
        minMonths: markupPerDetails?.minMonths,
        maxMonths: markupPerDetails?.maxMonths,
        perc: markupPerDetails?.perc,
        saleType: markupPerDetails?.saleType,
        createdBy: markupPerDetails?.createdBy,
        createdDate: new Date(markupPerDetails?.createdDate),
        modifiedBy: user?.username
      };

      userService
        .putMarkupDetails(markupPerDetails?.rateId, data)
        .then((response) => {
          changeTrpId(markupPerDetails?.trpId);
          setCheckOffModal(false);
          successHandler({ title: 'Percentage Updated!!', type: 'success', text: 'Percentage Updated Successfully' });
        })
        .catch((e) => {
          setHidError(false);
          setErrorMessage(e);
        });
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }

  };

  const defaultSelectedRows = useCallback((row, index) => {
    return row[0] === index;
  }, []);

  const addNewMarkup = (e) => {
    setHidError(false);
    setErrorMessage('');

    if (currUser && currUser?.id) {
      if (!markupPerDetails?.catCode || !markupPerDetails?.minAmount || !markupPerDetails?.maxAmount || !markupPerDetails?.minMonths || !markupPerDetails?.maxMonths || !markupPerDetails?.perc || !markupPerDetails?.saleType) {
        setHidError(false);
        setErrorMessage('You must provide values for all the fields');
      }
      else {

        e.preventDefault();
        var data = {
          trpId: period,
          catCode: markupPerDetails?.catCode,
          cmpId: cmpId,
          minAmount: markupPerDetails?.minAmount,
          maxAmount: markupPerDetails?.maxAmount,
          minMonths: markupPerDetails?.minMonths,
          maxMonths: markupPerDetails?.maxMonths,
          perc: markupPerDetails?.perc,
          saleType: markupPerDetails?.saleType,
          createdBy: user?.username,
          modifiedBy: user?.username
        };

        userService
          .postMarkupDetails(data)
          .then((response) => {
            changeTrpId(period);
            setNewMarkupModal(false);
            successHandler({ title: 'Check-Off  Added!!', type: 'success', text: 'New Check-Off Markup Added Successfully' });
          })
          .catch((e) => {
            changeTrpId(period);
            setNewMarkupModal(false);
            sweetAlertHandler({ title: 'Error!!', type: 'danger', text: e });
          });
      }
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }

  };

  const showNewPeriodModal = () => {
    if (currUser && currUser?.id) {
      setHidError(true);
      setErrorMessage('');
      setNewPeriodModal(true);
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };
  const refreshCashRate = () => {
    if (currUser && currUser?.id) {
      setCashRateDetails(initialTarrifCashRate);
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  }

  const showNewCashRateModal = () => {
    if (currUser && currUser?.id) {
      if (period === '') {
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'No Period Selected. You must select a period.' });
      }
      else {
        setHidError(true);
        setErrorMessage('');
        setNewCashRateModal(true);
      }
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const refreshMarkup = () => {
    if (currUser && currUser?.id) {
      setMarkupPercDetails(initialCheckOffMarkUp);
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  }

  const showNewMarkupModal = () => {
    if (currUser && currUser?.id) {
      if (period === '') {
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'No Period Selected. You must select a period.' });
      }
      else {
        setHidError(true);
        setErrorMessage('');
        setNewMarkupModal(true);
      }
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const showCasRateModal = () => {
    if (currUser && currUser?.id) {
      if (period === '') {
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'No Period Selected. You must select a period.' });
      }
      else {
        setHidError(true);
        setErrorMessage('');
        setCashRateModal(true);
      }

    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const showDeleteCashRateModal = () => {
    if (currUser && currUser?.id) {
      if (period === '') {
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'No Period Selected. You must select a period.' });
      }
      else {
        setHidError(true);
        setErrorMessage('');
        setDeleteCashrateModal(true);
      }
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };

  const showDeleteMarkupModal = () => {

    if (currUser && currUser?.id) {
      if (period === '') {
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'No Period Selected. You must select a period.' });
      }
      else {
        setHidError(true);
        setErrorMessage('');
        setDeleteMarkupModal(true);
      }
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }

  };



  const deleteCashRate = (event) => {
    event.preventDefault();

    if (currUser && currUser?.id) {
      userService
        .delCashRate(cashRateDetails?.rateid)
        .then((response) => {
          changeTrpId(period);
          setDeleteCashrateModal(false);
          successHandler({ title: 'Rate Deleted!!', type: 'success', text: 'The Rate has been deleted' });
        })
        .catch((e) => {
          changeTrpId(period);
          setDeleteCashrateModal(false);
          sweetAlertHandler({ title: 'Error!!', type: 'danger', text: e });
        });
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }


  };

  const deleteMarkup = (event) => {
    event.preventDefault();

    if (currUser && currUser?.id) {
      userService
        .delMarkup(markupPerDetails?.rateId)
        .then((response) => {
          changeTrpId(period);
          loadMarkupPercs(markupPerDetails?.rateId);
          setDeleteMarkupModal(false);
          successHandler({ title: 'Markup Deleted!!', type: 'success', text: 'The markup rate has been deleted' });
        })
        .catch((e) => {
          changeTrpId(period);
          setDeleteMarkupModal(false);
          sweetAlertHandler({ title: 'Error!!', type: 'danger', text: e });
        });
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }

  };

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

  const editTariffPeriod = () => {
    if (currUser && currUser?.id) {
      var data = { id: editPeriodData?.trpid, startdate: moment(updateDate).format('YYYY-MM-DD'), cmpId: cmpId }
      userService
        .updateTariffPeriod(data)
        .then((response) => {
          showTariffPeriods();
          setUpdatePeriodModal(false)
          customAlertS(response.data);
        })
        .catch((e) => {
          console.log(e);
        });
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }


  }

  const showEditPeriodModal = (row) => {
    if (currUser && currUser?.id) {
      setEditPeriodData(row);
      setUpdateDate(new Date(moment(row.startdate).format('DD/MM/YYYY')));
      setUpdatePeriodModal(true);
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }

  };

  const approveTariffPeriod = (id) => {
    if (currUser && currUser?.id) {
      var data = { id: id, username: user?.username, cmpId: cmpId };
      userService
        .approvetariffPeriod(data)
        .then((response) => {
          showTariffPeriods();
          customAlertS(response.data);
        })
        .catch((e) => {
          console.log(e);
        });
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }

  };

  const approveCashRate = (id) => {

    if (currUser && currUser?.id) {
      var data = { id: id, username: user?.username };
      userService
        .approveCashRate(data)
        .then((response) => {

          changeTrpId(cashRateDetails?.trpid);
          customAlertS('Cash Rate Approved');
        })
        .catch((e) => {
          console.log(e);
        });
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }

  };

  const approveCheckOff = (id) => {

    if (currUser && currUser?.id) {
      var data = { id: id, username: user?.username };
      userService
        .approveCheckOff(data)
        .then((response) => {
          changeTrpId(markupPerDetails?.trpId);

          customAlertS('Check-off Mark-up Approved');
        })
        .catch((e) => {
          console.log(e);
        });
    }
    else {
      Swal.fire({
        title: "Session Expired",
        text: "Your session has expired. Click the Ok button to logout and login again.",
        type: "warning",
        showCancelButton: false,
        confirmButtonColor: "#917917",
        confirmButtonText: "OK",
        closeOnConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          handleLogout();
        }
      });
    }
  };


  const tariffPeriodsColumns = [
    {
      name: 'Tariff Code',
      selector: (row) => row.tariffcode,
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Start Date',
      selector: (row) => moment(row.startdate).format('DD/MM/YYYY'),
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'End Date',
      selector: (row) => moment(row.enddate).format('DD/MM/YYYY'),
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Status',
      selector: (row) => (row.approvedyn === 'Y' ? <div className="text-primary">Approved</div> : ''),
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
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px' }}
            // disabled={disableFields}
            onClick={() => changeTrpId(row.trpid)}
          >
            Select
          </Button>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.approvedyn === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px' }}
            // disabled={disableFields}
            onClick={() => initiate ? copyFromPrevious(row.trpid, row.startdate) : customAlert('Insufficient privileges')}
          >
            Copy from Previous
          </Button>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.approvedyn === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px' }}
            // disabled={disableFields}
            onClick={() => { showEditPeriodModal(row) }}
          >
            Edit
          </Button>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.approvedyn === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px' }}
            // disabled={disableFields}
            onClick={() =>
              approve && user?.username !== row.createdby
                ? sweetAlertHandler2(row.trpid, 'This will approve the period, click ok to proceed', 'AVAT')
                : customAlert(
                  `${!approve
                    ? 'Insufficient privileges'
                    : user?.username === row.createdby
                      ? 'You can not approve your own changes'
                      : 'something went wrong'
                  }`
                )
            }
          >
            {row.approvedyn === 'Y' ? 'Approved' : 'Approve'}
          </Button>
        </div>
      ),
      width: '21rem'
    }
  ];

  const tariffCashRateColumns = [
    {
      name: 'Minimum Amount',
      selector: (row) => row.minamount,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Maximum Amount',
      selector: (row) => row.maxamount,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Markup Perc',
      selector: (row) => row.markupperc,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Transport Perc',
      selector: (row) => row.transportperc,
      sortable: true,
      width: '9rem',
      style: { justifyContent: 'left' }
    },

    {
      name: 'Discount Perc',
      selector: (row) => row.discountperc,
      sortable: true,
      width: '9rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Other Perc',
      selector: (row) => row.otherperc,
      sortable: true,
      width: '7rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Total Markup Perc',
      selector: (row) => row.totalmarkupperc,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Solar Component Perc',
      selector: (row) => row.solarcomponentperc,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Solar Panel Perc',
      selector: (row) => row.solarpanelperc,
      sortable: true,
      width: '6rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Status',
      selector: (row) => (row.approvedYn === 'Y' ? <div className="text-primary">Approved</div> : ''),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'left' }
    },

    {
      name: 'View/Edit',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px' }}
            // disabled={disableFields}
            onClick={() => {
              initiate ?
                loadCashRateDetails(row) : customAlert('Insufficient privileges');
              initiate ? showCasRateModal() : customAlert('Insufficient privileges');
            }}
          >
            View/Edit
          </Button>
        </div>
      )
    },
    {
      name: 'Approve',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.approvedYn === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px' }}
            // disabled={disableFields}
            onClick={() => {
              {
                approve ?
                  loadCashRateDetails(row) : customAlert('Insufficient privileges');
                approve && user?.username !== row.modifiedBy
                  ? sweetAlertHandler2(row.rateid, 'This will approve the cash rate, click ok to proceed', 'APCAR')
                  : customAlert(
                    `${!approve
                      ? 'Insufficient privileges'
                      : user?.username === row.modifiedBy
                        ? 'You can not approve your own changes'
                        : 'something went wrong'
                    }`
                  )
              }
            }
            }
          >
            {row.approvedYn === 'Y' ? 'Approved' : 'Approve'}
          </Button>
        </div>
      )
    },
    {
      name: 'Delete',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-danger'}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px' }}
            // disabled={disableFields}
            onClick={() => {
              approve ? loadCashRateDetails(row) : customAlert('You do not have have delete priviledges');
              approve ? showDeleteCashRateModal() : customAlert('You do not have have delete priviledges');
            }}
          >
            Delete
          </Button>
        </div>
      )
    }
  ];
  const checkOffColumns = [
    {
      name: 'Cat Code',
      selector: (row) => row.catCode,
      sortable: true,
      width: '7rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Minimum Amount',
      selector: (row) => row.minAmount,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Maximum Amount',
      selector: (row) => row.maxAmount,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Minimum Months',
      selector: (row) => row.minMonths,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Maximum Months',
      selector: (row) => row.maxMonths,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Percentage',
      selector: (row) => row.perc,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Sale Type',
      selector: (row) => row.saleType,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Status',
      selector: (row) => (row.approvedYn === 'Y' ? <div className="text-primary">Approved</div> : ''),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'View/Edit',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => {
              initiate ? loadMarkupPercs(row.rateId) : customAlert('You do not have edit priviledges');
              initiate ? showCheckOffModal() : customAlert('You do not have edit priviledges');
            }}
          >
            View/Edit
          </Button>
        </div>
      )
    },
    {
      name: 'Approve',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className={`text-capitalize text-small mx-1 ${row.approvedYn === 'Y' ? 'disabled' : ''}`}
            size="sm"
            style={{ fontSize: '10px' }}
            // disabled={disableFields}
            onClick={() => {
              {
                approve ? loadMarkupPercs(row.rateId) : customAlert('You do not have approve priviledges');
                approve && user?.username !== row.modifiedBy
                  ? sweetAlertHandler2(row.rateId, 'This will approve the check-off markup, click ok to proceed', 'APCHK')
                  : customAlert(
                    `${!approve
                      ? 'Insufficient privileges'
                      : user?.username === row.modifiedBy
                        ? 'You can not approve your own check-off markup changes'
                        : 'something went wrong'
                    }`
                  )
              }
            }
            }
          >
            {row.approvedYn === 'Y' ? 'Approved' : 'Approve'}
          </Button>
        </div>
      )
    },
    {
      name: 'Delete',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-danger'}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => {
              approve ? loadMarkupPercs(row.rateId) : customAlert('You do not have have delete priviledges');
              approve ? showDeleteMarkupModal() : customAlert('You do not have have delete priviledges');
            }}
          >
            Delete
          </Button>
        </div>
      )
    }
  ];

  return (
    <React.Fragment>
      {currUser && currUser?.id ? (
        <>
          {' '}
          <div>
            <Row>
              <Card className="user-profile-list">
                <Card.Body className="p-0">
                  <Row>
                    <Col sm={12}>
                      <div className="fieldset">
                        <div className="legend text-dark" style={{ fontSize: '13px' }}>
                          Tariff Periods
                        </div>
                        <Row></Row>
                        <Row>
                          <Col sm={10}>
                            <DataTable
                              columns={tariffPeriodsColumns}
                              data={fillTariffPeriodInfo}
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
                                  value={searchTariffInfo}
                                  onChange={(e) => setSearTariffInfo(e.target.value)}
                                />
                              }
                            ></DataTable>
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
                                value="Open New Period"
                                onClick={() => initiate ? showNewPeriodModal() : customAlert('Insufficient privileges')}
                              />
                            </div>
                          </Col>
                        </Row>
                      </div>
                    </Col>
                  </Row>

                  <Row className="mt-3">
                    <card>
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
                              <i className="feather mr-2 px-2  " />
                              Tariff Cash Rates
                            </Link>
                          </li>
                          <li className="nav-item">
                            <Link
                              to="#"
                              className={activeProfileTab === 'checkoffmarkup' ? profileTabActiveClass : profileTabClass}
                              onClick={() => {
                                setActiveProfileTab('checkoffmarkup');
                              }}
                              id="checkoffmarkup"
                            >
                              <i className="feather mr-2 px-2" />
                              Check-Off Markup Percentages
                            </Link>
                          </li>
                        </ul>
                      </Col>
                    </card>
                  </Row>
                  <Row>
                    {/* <Col md={3} className="order-md-2"> */}
                    <div className="tab-content">
                      <div className={activeProfileTab === 'home' ? profilePanActiveClass : profilePanClass} id="home">
                        <div>
                          <div className=" mx-1 mt-3">
                            <Row>
                              <Col sm={10}>
                                <DataTable
                                  columns={tariffCashRateColumns}
                                  data={tarifCashrates}
                                  dense
                                  fixedHeader
                                  pagination
                                  paginationPerPage={5}
                                  paginationRowsPerPageOptions={[5, 10, 15]}
                                  striped
                                  highlightOnHover
                                  bordered
                                  selectableRows
                                  selectableRowsSingle
                                  selectableRowsHighlight
                                  selectableRowSelected={defaultSelectedRows}
                                  onSelectedRowsChange={selected}
                                  defaultSelectedRows

                                  size="sm"
                                ></DataTable>
                              </Col>
                              <Col sm={2}>
                                <Row>
                                  <div className="form-group fill pb-2">
                                    <label className="lb-md" htmlFor="addNewCashRateButton"></label>
                                    <input
                                      style={{ backgroundColor: '#32a852', color: 'white', fontSize: '14px' }}
                                      type="button"
                                      className="form form-control form-control-sm btn-sm btn-round"
                                      id="addNewCashRateButton"
                                      name="addNewCashRateButton"
                                      value="Add New"
                                      onClick={() => { refreshCashRate(); showNewCashRateModal() }}
                                    />
                                  </div>
                                </Row>
                                <div >

                                </div>
                              </Col>
                            </Row>


                            <Row>
                              <Col sm={4}> <label className="lb-md" style={{ color: '#acb0ad' }}>Created By: {selectedCashRate[0] && selectedCashRate[0]?.createdBy} Created Date:  {selectedCashRate[0] && selectedCashRate[0].createdDate ? moment(selectedCashRate[0]?.createdDate).format('DD-MM-YYYY hh:mm:ss') : ''}</label></Col>
                              <Col sm={4}> <label className="lb-md" style={{ color: '#acb0ad' }}>Modified By: {selectedCashRate[0] && selectedCashRate[0]?.modifiedBy} Modified Date:  {selectedCashRate[0] && selectedCashRate[0].modifiedDate ? moment(selectedCashRate[0]?.modifiedDate).format('DD-MM-YYYY hh:mm:ss') : ''}</label></Col>
                              <Col sm={4}> <label className="lb-md" style={{ color: '#acb0ad' }}>Approved By: {selectedCashRate[0] && selectedCashRate[0]?.approvedBy} Approved Date:  {selectedCashRate[0] && selectedCashRate[0].approvedDate ? moment(selectedCashRate[0]?.approvedDate).format('DD-MM-YYYY hh:mm:ss') : ''}</label></Col>
                            </Row>
                          </div>
                        </div>
                      </div>
                      <div className={activeProfileTab === 'checkoffmarkup' ? profilePanActiveClass : profilePanClass} id="checkoffmarkup">
                        <div>
                          <div className=" mx-1 mt-3">
                            <Row>
                              <Col sm={10}>
                                <DataTable
                                  columns={checkOffColumns}
                                  data={checkOffMarkUp}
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
                                  selectableRowsSingle
                                  selectableRowsHighlight
                                  selectableRowSelected={defaultSelectedRows}
                                  onSelectedRowsChange={selectedMarkup}
                                  defaultSelectedRows
                                ></DataTable>
                              </Col>
                              <Col sm={2}>
                                <div className="form-group fill pb-2">
                                  <label className="lb-md" htmlFor="addNewCashRateButton"></label>
                                  <input
                                    style={{ backgroundColor: '#32a852', color: 'white', fontSize: '20px' }}
                                    type="button"
                                    className="form form-control form-control-sm btn-sm btn-round"
                                    id="addNewCashRateButton"
                                    name="addNewCashRateButton"
                                    value="Add New"
                                    onClick={() => { refreshMarkup(); showNewMarkupModal() }}
                                  />
                                </div>
                              </Col>
                            </Row>
                            <Row>
                              <Col sm={4}> <label className="lb-md" style={{ color: '#acb0ad' }}>Created By: {selectedCheckOffMarkup[0] && selectedCheckOffMarkup[0]?.createdBy} Created Date:  {selectedCheckOffMarkup[0] && selectedCheckOffMarkup[0].createdDate ? moment(selectedCheckOffMarkup[0]?.createdDate).format('DD-MM-YYYY hh:mm:ss') : ''}</label></Col>
                              <Col sm={4}> <label className="lb-md" style={{ color: '#acb0ad' }}>Modified By: {selectedCheckOffMarkup[0] && selectedCheckOffMarkup[0]?.modifiedBy} Modified Date:  {selectedCheckOffMarkup[0] && selectedCheckOffMarkup[0].modifiedDate ? moment(selectedCheckOffMarkup[0]?.modifiedDate).format('DD-MM-YYYY hh:mm:ss') : ''}</label></Col>
                              <Col sm={4}> <label className="lb-md" style={{ color: '#acb0ad' }}>Approved By: {selectedCashRate[0] && selectedCashRate[0]?.approvedBy} Approved Date:  {selectedCheckOffMarkup[0] && selectedCheckOffMarkup[0].approvedDate ? moment(selectedCheckOffMarkup[0]?.selectedCheckOffMarkup).format('DD-MM-YYYY hh:mm:ss') : ''}</label></Col>
                            </Row>
                          </div>
                        </div>
                      </div>
                    </div>
                    {/* </Col> */}
                  </Row>
                </Card.Body>
              </Card>
            </Row>
          </div>
          {cashRateModal === true ? (
            <Modal
              size="xl"
              show={cashRateModal}
              onHide={() => {
                setCashRateModal(false);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">Cash Rate Details</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Row>

                  <Col sm={2}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="minamount">
                        Minimum Amount
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="minamount"
                        name="minamount"
                        value={cashRateDetails?.minamount}
                        onChange={(e) => {
                          handleInputChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={2}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="maxamount">
                        Maximum Amount
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="maxamount"
                        name="maxamount"
                        value={cashRateDetails?.maxamount}
                        onChange={(e) => {
                          handleInputChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="solarcomponentperc">
                        Solar Component Percentate
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="solarcomponentperc"
                        name="solarcomponentperc"
                        value={cashRateDetails?.solarcomponentperc}
                        onChange={(e) => {
                          handleInputChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="solarpanelperc">
                        Solar Panel Percentage
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="solarpanelperc"
                        name="solarpanelperc"
                        value={cashRateDetails?.solarpanelperc}
                        onChange={(e) => {
                          handleInputChange(e);
                        }}
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={2}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="markupperc">
                        Markup Percentage
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="markupperc"
                        name="markupperc"
                        value={cashRateDetails?.markupperc}
                        onChange={(e) => {
                          handleInputChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={2}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="transportperc">
                        Transport Percentage
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="transportperc"
                        name="transportperc"
                        value={cashRateDetails?.transportperc}
                        onChange={(e) => {
                          handleInputChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={2}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="discountperc">
                        Discount Percentage
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="discountperc"
                        name="discountperc"
                        value={cashRateDetails?.discountperc}
                        onChange={(e) => {
                          handleInputChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="otherperc">
                        Other Percentage
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="otherperc"
                        name="otherperc"
                        value={cashRateDetails?.otherperc}
                        onChange={(e) => {
                          handleInputChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="totalmarkupperc">
                        Total Markup Percentate
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="totalmarkupperc"
                        name="totalmarkupperc"
                        value={cashRateDetails?.totalmarkupperc}
                      // onChange={(e) => {
                      //   handleInputChange(e);
                      // }}
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={12}><p hidden={hideError} style={{ color: 'red', fontSize: '10px' }}>{errorMessage}</p></Col>
                </Row>
              </Modal.Body>
              <Modal.Footer>
                <Button className="btn btn-primary" onClick={(e) => updateCashRate(e)}>
                  Save Changes
                </Button>
              </Modal.Footer>
            </Modal>
          ) : (
            ''
          )}

          {newCashRateModal === true ? (
            <Modal
              size="xl"
              show={newCashRateModal}
              onHide={() => {
                setNewCashRateModal(false);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">Add New Cash Rate</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Row>

                  <Col sm={2}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="minamount">
                        Minimum Amount
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="minamount"
                        name="minamount"
                        value={cashRateDetails?.minamount}
                        onChange={(e) => {
                          handleInputChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={2}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="maxamount">
                        Maximum Amount
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="maxamount"
                        name="maxamount"
                        value={cashRateDetails?.maxamount}
                        onChange={(e) => {
                          handleInputChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="solarcomponentperc">
                        Solar Component Percentate
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="solarcomponentperc"
                        name="solarcomponentperc"
                        value={cashRateDetails?.solarcomponentperc}
                        onChange={(e) => {
                          handleInputChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="solarpanelperc">
                        Solar Panel Percentage
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="solarpanelperc"
                        name="solarpanelperc"
                        value={cashRateDetails?.solarpanelperc}
                        onChange={(e) => {
                          handleInputChange(e);
                        }}
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={2}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="markupperc">
                        Markup Percentage
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="markupperc"
                        name="markupperc"
                        value={cashRateDetails?.markupperc}
                        onChange={(e) => {
                          handleInputChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={2}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="transportperc">
                        Transport Percentage
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="transportperc"
                        name="transportperc"
                        value={cashRateDetails?.transportperc}
                        onChange={(e) => {
                          handleInputChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={2}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="discountperc">
                        Discount Percentage
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="discountperc"
                        name="discountperc"
                        value={cashRateDetails?.discountperc}
                        onChange={(e) => {
                          handleInputChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="otherperc">
                        Other Percentage
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="otherperc"
                        name="otherperc"
                        value={cashRateDetails?.otherperc}
                        onChange={(e) => {
                          handleInputChange(e);
                        }}
                      />
                    </div>
                  </Col>

                </Row>
                <Row>
                  <Col sm={12}><p hidden={hideError} style={{ color: 'red', fontSize: '10px' }}>{errorMessage}</p></Col>
                </Row>
              </Modal.Body>
              <Modal.Footer>
                <Button className="btn btn-primary" onClick={(e) => addCashRate(e)}>
                  Add New
                </Button>
              </Modal.Footer>
            </Modal>
          ) : (
            ''
          )}

          {deleteCashrateModal === true ? (
            <Modal
              size="md"
              show={deleteCashrateModal}
              onHide={() => {
                setDeleteCashrateModal(false);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">Delete Cash Rate</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Row>
                  <Col sm={12}>
                    <div className="form-group fill pb-2">
                      <p>Are you Sure you want to delete the cash rate?</p>
                    </div>
                  </Col>
                </Row>
              </Modal.Body>
              <Modal.Footer>
                <Button
                  className="btn-danger"
                  onClick={(event) => {
                    deleteCashRate(event);
                  }}
                >
                  Yes, Proceed
                </Button>
              </Modal.Footer>
            </Modal>
          ) : (
            ''
          )}

          {checkOffModal === true ? (
            <Modal
              size="lg"
              show={checkOffModal}
              onHide={() => {
                setCheckOffModal(false);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">Check-Off Markup Percs Details</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Row>

                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="catCode">
                        Category
                      </label>
                      <select
                        name="catCode"
                        className="form-control form-control-sm"
                        Value={markupPerDetails?.catCode}
                        onChange={(e) => {
                          handleMarkupChange(e);
                        }}
                      >

                        <option value="H" selected={markupPerDetails?.catCode === "H"} >Heavy</option>
                        <option value="L" selected={markupPerDetails?.catCode === "L"} >Light</option>

                      </select>
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="minAmount">
                        Minimum Amount
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="minAmount"
                        name="minAmount"
                        value={markupPerDetails?.minAmount}
                        onChange={(e) => {
                          handleMarkupChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="maxAmount">
                        Maximum Amount
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="maxAmount"
                        name="maxAmount"
                        value={markupPerDetails?.maxAmount}
                        onChange={(e) => {
                          handleMarkupChange(e);
                        }}
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="minMonths">
                        Minimum Months
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="minMonths"
                        name="minMonths"
                        value={markupPerDetails?.minMonths}
                        onChange={(e) => {
                          handleMarkupChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="maxMonths">
                        Maximum Months
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="maxMonths"
                        name="maxMonths"
                        value={markupPerDetails?.maxMonths}
                        onChange={(e) => {
                          handleMarkupChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="perc">
                        Percentage
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="perc"
                        name="perc"
                        value={markupPerDetails?.perc}
                        onChange={(e) => {
                          handleMarkupChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="saleType">
                        Sale Type
                      </label>
                      <select
                        name="saleType"
                        className="form-control form-control-sm"
                        Value={markupPerDetails?.saleType}
                        onChange={(e) => {
                          handleMarkupChange(e);
                        }}
                      >
                        <option value="ORDINARY" selected={markupPerDetails?.saleType === "ORDINARY"}>ORDINARY</option>
                        <option value="MOBILE" selected={markupPerDetails.saleType === "MOBILE"}>MOBILE</option>
                      </select>
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={12}><p hidden={hideError} style={{ color: 'red', fontSize: '10px' }}>{errorMessage}</p></Col>
                </Row>
              </Modal.Body>
              <Modal.Footer>
                <Button className="btn btn-primary" onClick={(e) => updateMarkup(e)}>
                  Save Changes
                </Button>
              </Modal.Footer>
            </Modal>
          ) : (
            ''
          )}

          {newMarkupModal === true ? (
            <Modal
              size="lg"
              show={newMarkupModal}
              onHide={() => {
                setNewMarkupModal(false);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">New Check-Off Markup Perc</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Row>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="catCode">
                        Category
                      </label>
                      <select
                        name="catCode"
                        className="form-control form-control-sm"
                        Value={markupPerDetails?.catCode}
                        onChange={(e) => {
                          handleMarkupChange(e);
                        }}
                      >
                        <option value="">Select Option</option>
                        <option value="H">Heavy</option>
                        <option value="L">Light</option>
                      </select>
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="minAmount">
                        Minimum Amount
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="minAmount"
                        name="minAmount"
                        value={markupPerDetails?.minAmount}
                        onChange={(e) => {
                          handleMarkupChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="maxAmount">
                        Maximum Amount
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="maxAmount"
                        name="maxAmount"
                        value={markupPerDetails?.maxAmount}
                        onChange={(e) => {
                          handleMarkupChange(e);
                        }}
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="minMonths">
                        Minimum Months
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="minMonths"
                        name="minMonths"
                        value={markupPerDetails?.minMonths}
                        onChange={(e) => {
                          handleMarkupChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="maxMonths">
                        Maximum Months
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="maxMonths"
                        name="maxMonths"
                        value={markupPerDetails?.maxMonths}
                        onChange={(e) => {
                          handleMarkupChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="perc">
                        Percentage
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="perc"
                        name="perc"
                        value={markupPerDetails?.perc}
                        onChange={(e) => {
                          handleMarkupChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="saleType">
                        Sale Type
                      </label>
                      <select
                        name="saleType"
                        className="form-control form-control-sm"
                        Value={markupPerDetails?.saleType}
                        onChange={(e) => {
                          handleMarkupChange(e);
                        }}
                      >
                        <option value="">Select Option</option>
                        <option value="ORDINARY">ORDINARY</option>
                        <option value="MOBILE">MOBILE</option>
                      </select>
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={12}><p hidden={hideError} style={{ color: 'red', fontSize: '10px' }}>{errorMessage}</p></Col>
                </Row>
              </Modal.Body>
              <Modal.Footer>
                <Button className="btn btn-primary" onClick={(e) => addNewMarkup(e)}>
                  Add New
                </Button>
              </Modal.Footer>
            </Modal>
          ) : (
            ''
          )}

          {deleteMarkupModal === true ? (
            <Modal
              size="md"
              show={deleteMarkupModal}
              onHide={() => {
                setDeleteMarkupModal(false);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">Delete Check-Off Markup</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Row>
                  <Col sm={12}>
                    <div className="form-group fill pb-2">
                      <p>Are you Sure you want to delete the Markup Values?</p>
                    </div>
                  </Col>
                </Row>
              </Modal.Body>
              <Modal.Footer>
                <Button
                  className="btn-danger"
                  onClick={(event) => {
                    deleteMarkup(event);
                  }}
                >
                  Yes, Proceed
                </Button>
              </Modal.Footer>
            </Modal>
          ) : (
            ''
          )}

          {newPeriodModal === true ? (
            <Modal
              size="lg"
              show={newPeriodModal}
              onHide={() => {
                setNewPeriodModal(false);
                // setCustomer(initialState);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">New Period</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <div>
                  <div className=" card p-3">
                    <Card className="user-profile-list">
                      <Card.Body className="p-2">
                        <Row>
                          <Col sm={12}>
                            <div className="form-group fill pb-2">
                              <Row>
                                <Col sm={12}>
                                  <label className="lb-md" htmlFor="quoteDate">
                                    Effective From Date
                                  </label>
                                </Col>
                              </Row>
                              <Row>
                                <Col sm={12}>
                                  <DatePicker
                                    type="text"
                                    className="form-control form-control-sm"
                                    name="quoteDate"
                                    id="quoteDate"
                                    showIcon
                                    dateFormat="dd/MM/yyyy"
                                    maxDate={maximumDate}
                                    selected={startDate}
                                    onChange={(date, e) => {
                                      setStartDate(date);
                                    }}
                                  />
                                </Col>
                              </Row>
                            </div>
                          </Col>
                        </Row>
                        <Row>
                          <Col sm={9}></Col>
                          <Col sm={3}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="openPeriod"></label>
                              <input
                                style={{ backgroundColor: '#454bad', color: 'white', fontSize: '14px' }}
                                type="button"
                                className="form form-control form-control-sm btn-sm btn-round"
                                id="openPeriod"
                                name="openPeriod"
                                value="Save"
                                onClick={() => openTariffPeriod()}
                              />
                            </div>
                          </Col>
                        </Row>
                      </Card.Body>
                    </Card>
                  </div>
                </div>
                <div></div>
              </Modal.Body>
            </Modal>
          ) : (
            ''
          )}
          {updatePeriodModal === true ? (
            <Modal
              size="md"
              show={updatePeriodModal}
              onHide={() => {
                setUpdatePeriodModal(false);
                // setCustomer(initialState);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">Update Period</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <div>
                  <div className=" card p-3">
                    <Card className="user-profile-list">
                      <Card.Body className="p-2">
                        <Row>
                          <Col sm={12}>
                            <div className="form-group fill pb-2">
                              <Row>
                                <Col sm={12}>
                                  <label className="lb-md" htmlFor="quoteDate">
                                    Start Dates------
                                  </label>
                                </Col>
                              </Row>
                              <Row>
                                <Col sm={12}>
                                  <DatePicker
                                    type="text"
                                    className="form-control form-control-sm"
                                    name="quoteDate"
                                    id="quoteDate"
                                    showIcon
                                    dateFormat="dd/MM/yyyy"
                                    //maxDate={maximumDate}
                                    selected={updateDate}
                                    onChange={(date, e) => {
                                      setUpdateDate(date);
                                    }}
                                  />
                                </Col>
                              </Row>
                            </div>
                          </Col>
                        </Row>
                        <Row>
                          <Col sm={9}></Col>
                          <Col sm={3}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="openPeriod"></label>
                              <input
                                style={{ backgroundColor: '#454bad', color: 'white', fontSize: '20px' }}
                                type="button"
                                className="form form-control form-control-sm btn-sm btn-round"
                                id="openPeriod"
                                name="openPeriod"
                                value="Save"
                                onClick={() => editTariffPeriod()}
                              />
                            </div>
                          </Col>
                        </Row>
                      </Card.Body>
                    </Card>
                  </div>
                </div>
                <div></div>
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

export default TariffSettings;
