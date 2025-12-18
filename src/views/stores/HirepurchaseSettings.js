import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Button, Modal } from 'react-bootstrap';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import '../custom.scss';
import moment from 'moment';
import useAuth from '../../hooks/useAuth';
import userService from '../../services/user-service';
import DataTable from 'react-data-table-component';



const HirepurchaseSettings = () => {
  const initialTariffPeriodsInfo = [
    {
      trpid: 0,
      tariffcode: '',
      startdate: new Date(),
      enddate: new Date()
    }
  ];
  const initialHpDepositPerc = [
    {
      rateId: 0,
      trpId: 0,
      minAmount: 0,
      maxAmount: 0,
      depositPerc: 0,

    }
  ];

  const initialDiscountPercs = [
    {
      rateId: 0,
      trpId: 0,
      minDays: 0,
      maxDays: 0,
      discountPerc: 0,
    }
  ];
  const initialInstalMonths = [
    {
      rateId: 0,
      trpId: 0,
      minAmount: 0,
      maxAmount: 0,
      months: 0,
    }
  ];
  const initialHpMarkupRates = [
    {
      rateId: 0,
      trpId: 0,
      cateCode: '',
      cmpId: 0,
      minAmount: 0,
      maxAmount: 0,
      totalPerc: 0,
      solarComponentPerc: 0,
      solarPanelPerc: 0
    }
  ];
  const initialHpMarkupPercs = [
    {
      rateId: 0,
      trpId: 0,
      cateCode: '',
      saleType: '',
      cmpId: 0,
      minAmount: 0,
      maxAmount: 0,
      minMonths: 0,
      maxMonths: 0,
      perc: 0,
      createdBy: '',
      createdDate: new Date(),
      modifiedBy: '',
      modifiedDate: new Date()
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
  const [activeProfileTab, setActiveProfileTab] = useState('home');
  const profileTabClass = 'nav-link text-reset';
  const profileTabActiveClass = 'nav-link text-reset active';
  const profilePanClass = 'tab-pane fade';
  const profilePanActiveClass = 'tab-pane fade show active';
  const { user, logout } = useAuth();
  const [fillTariffPeriodInfo, setFillTariffPeriodInfo] = useState([initialTariffPeriodsInfo]);
  const [searchTariffInfo, setSearTariffInfo] = useState('');
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const [tariffPeriods, setTariffPeriods] = useState([initialTariffPeriodsInfo]);
  const [hpDepositPerc, setHpDepositPerc] = useState([initialHpDepositPerc]);
  const [hpDiscounts, setHpDiscounts] = useState([initialDiscountPercs]);
  const [hpDepositModal, setHpDepositModal] = useState(false);
  const [hpDepositDetails, setHpDepositDetails] = useState([initialHpDepositPerc]);
  const [discountDetails, setDiscountDetails] = useState([initialDiscountPercs]);
  const [discountDetailsModal, setDiscountDetailsModal] = useState(false);
  const [instalMonths, setInstalMonths] = useState([initialInstalMonths]);
  const [instalDetails, setInstalDetails] = useState([initialInstalMonths]);
  const [instalDetailsModal, setInstalDetailsModal] = useState(false);
  const [hpMarkupRates, setHpMarkupRates] = useState([initialHpMarkupRates]);
  const [markupRatesDetails, setMarkupRatesDetails] = useState([initialHpMarkupRates]);
  const [markupRatesModal, setMarkupRatesModal] = useState(false);
  const [hpMarkupPercs, setHpMarkupPercs] = useState([initialHpMarkupPercs]);
  const [markupPercsDetails, setMarkupPercsDetails] = useState([initialHpMarkupPercs]);
  const [markupPercsModal, setMarkupPercsModal] = useState(false);
  const [period, setPeriod] = useState('');
  const [hideError, setHidError] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [newDepositPercModal, setNewDepositPercModal] = useState(false);
  const [delDepositModal, setDelDepositModal] = useState(false);
  const [delDiscountModal, setDelDiscountModal] = useState(false);
  const [newDiscountModal, setNewDiscountModal] = useState(false);
  const [newInstalMonthsModal, setNewInstalMonthsModal] = useState(false);
  const [delInstalMonthsModal, setDelInstalMonthsModal] = useState(false);
  const [newMarkupRatesModal, setNewMarkupRatesModal] = useState(false);
  const [deleteMarkupRateModal, setDeleteMarkupRateModal] = useState(false);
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

  const handleInputChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setHpDepositDetails({ ...hpDepositDetails, [name]: value });
  };
  const handleDiscountChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setDiscountDetails({ ...discountDetails, [name]: value });
  };

  const handleInstalChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setInstalDetails({ ...instalDetails, [name]: value });
  };

  const handleMarkupChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setMarkupRatesDetails({ ...markupRatesDetails, [name]: value });
  };

  const handleMarkupPercsChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setMarkupPercsDetails({ ...markupPercsDetails, [name]: value });
  };

  const showTariffPeriods = () => {
    userService
      .getCompanyTariffPeriods(cmpId)
      .then((response) => {
        setTariffPeriods(response.data);
        setFillTariffPeriodInfo(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const refreshHpDepositPerc = () => {

    if (currUser && currUser?.id) {
      setHpDepositDetails(initialHpDepositPerc);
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

  const showNewHpDepositModal = () => {
    if (currUser && currUser?.id) {
      if (period === '') {
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'No Period Selected. You must select a period.' });
      }
      else {
        setHidError(true);
        setErrorMessage('');
        setNewDepositPercModal(true);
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

  const refreshDiscounts = () => {

    if (currUser && currUser?.id) {
      setDiscountDetails(initialDiscountPercs);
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

  const showNewDiscountModal = () => {
    if (currUser && currUser?.id) {
      if (period === '') {
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'No Period Selected. You must select a period.' });
      }
      else {
        setHidError(true);
        setErrorMessage('');
        setNewDiscountModal(true);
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


  useEffect(() => {
    const result = tariffPeriods.filter((item) => {
      if (!searchTariffInfo.includes('\\')) {
        return (
          (item.tripid && item.trpid.toLowerCase().toString().match(searchTariffInfo.toLowerCase())) ||
          (item.tariffcode && item.tariffcode.toLowerCase().match(searchTariffInfo.toLowerCase()))
        );
      } else return '';
    });
    setFillTariffPeriodInfo(result);
  }, [searchTariffInfo, tariffPeriods]);

  const changeTrpId = (id) => {

    if (currUser && currUser?.id) {
      setPeriod(id);
      userService
        .getTrpHpDeposit(id)
        .then((response) => {

          setHpDepositPerc(response.data);
        })
        .catch((e) => {
          console.log(e);
        });

      userService
        .getTrpDiscounts(id)
        .then((response) => {

          setHpDiscounts(response.data);
        })
        .catch((e) => {
          console.log(e);
        });

      userService
        .getTrpInstalMonths(id)
        .then((response) => {

          setInstalMonths(response.data);
        })
        .catch((e) => {
          console.log(e);
        });

      userService
        .getHpMarkupRates(id)
        .then((response) => {

          setHpMarkupRates(response.data);
        })
        .catch((e) => {
          console.log(e);
        });

      userService
        .getHpMarkupPercs(id)
        .then((response) => {

          setHpMarkupPercs(response.data);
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
  }, []);

  const loadDepositDetails = (rateId) => {
    if (currUser && currUser?.id) {
      userService
        .getHPDepositDetails(rateId)
        .then((response) => {
          setHpDepositDetails(response.data);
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

  const loadDiscountDetails = (rateId) => {
    if (currUser && currUser?.id) {
      userService
        .getDiscountDetails(rateId)
        .then((response) => {
          setDiscountDetails(response.data);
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

  const showHpDepositDetailsModal = () => {
    if (currUser && currUser?.id) {
      if (period === '') {
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'No Period Selected. You must select a period.' });
      }
      else {
        setHidError(true);
        setErrorMessage('');

        setHpDepositModal(true);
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

  const showDelDepositModal = () => {
    if (currUser && currUser?.id) {
      if (period === '') {
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'No Period Selected. You must select a period.' });
      }
      else {
        setHidError(true);
        setErrorMessage('');

        setDelDepositModal(true);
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

  const showDiscountDetailsModal = () => {
    if (currUser && currUser?.id) {
      if (period === '') {
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'No Period Selected. You must select a period.' });
      }
      else {
        setHidError(true);
        setErrorMessage('');
        setDiscountDetailsModal(true);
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

  const showDeleteDiscountModal = () => {
    if (currUser && currUser?.id) {
      if (period === '') {
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'No Period Selected. You must select a period.' });
      }
      else {
        setHidError(true);
        setErrorMessage('');
        setDelDiscountModal(true);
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

  const loadInstalMonthsDetails = (rateId) => {
    if (currUser && currUser?.id) {
      userService
        .getInstalMonthsDetails(rateId)
        .then((response) => {
          setInstalDetails(response.data);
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

  const showInstalMonthsModal = () => {
    if (currUser && currUser?.id) {
      if (period === '') {
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'No Period Selected. You must select a period.' });
      }
      else {
        setHidError(true);
        setErrorMessage('');
        setInstalDetailsModal(true);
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

  const loadHpMarkupDetails = (rateId) => {
    if (currUser && currUser?.id) {
      userService
        .getMarkupDetails(rateId)
        .then((response) => {
          setMarkupRatesDetails(response.data);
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

  const showHpMarkupRatesModal = () => {

    if (currUser && currUser?.id) {
      if (period === '') {
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'No Period Selected. You must select a period.' });
      }
      else {
        setHidError(true);
        setErrorMessage('');
        setMarkupRatesModal(true);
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

  const refreshInstalMonths = () => {
    if (currUser && currUser?.id) {
      setInstalDetails(initialInstalMonths);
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


  const showNewInstalMonthsModal = () => {

    if (currUser && currUser?.id) {
      if (period === '') {
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'No Period Selected. You must select a period.' });
      }
      else {
        setHidError(true);
        setErrorMessage('');
        setNewInstalMonthsModal(true);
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

  const showDelInstalMonthsModal = () => {
    if (currUser && currUser?.id) {
      if (period === '') {
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'No Period Selected. You must select a period.' });
      }
      else {
        setHidError(true);
        setErrorMessage('');

        setDelInstalMonthsModal(true);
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

  const loadHpMarkupPercsDetails = (rateId) => {
    userService
      .getMarkupPerc(rateId)
      .then((response) => {
        setMarkupPercsDetails(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };
  const showHpMarkupPercsModal = () => {
    if (period === '') {
      sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'No Period Selected. You must select a period.' });
    }
    else {
      setHidError(true);
      setErrorMessage('');
      setMarkupPercsModal(true);
    }
  };

  const refreshMarkupRates = () => {

    if (currUser && currUser?.id) {
      setMarkupRatesDetails(initialHpMarkupRates);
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

  const showNewMarkpRatesModal = () => {

    if (currUser && currUser?.id) {
      if (period === '') {
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'No Period Selected. You must select a period.' });
      }
      else {
        setHidError(true);
        setErrorMessage('');
        setNewMarkupRatesModal(true);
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
        setDeleteMarkupRateModal(true);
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




  const updateHpDeposit = (e) => {
    setHidError(true);
    setErrorMessage('');
    e.preventDefault();

    if (currUser && currUser?.id) {
      var data = {
        trpId: hpDepositDetails.trpId,
        minAmount: hpDepositDetails.minAmount,
        maxAmount: hpDepositDetails.maxAmount,
        depositPerc: hpDepositDetails.depositPerc,
      };

      userService
        .putHpDepositDetails(hpDepositDetails.rateId, data)
        .then((response) => {
          changeTrpId(hpDepositDetails.trpId);
          setHpDepositModal(false);
          successHandler({ title: 'Percentage Updated!!', type: 'success', text: 'HP Deposit Percentage Saved Successfully' });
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

  const addNewHPDeposit = (e) => {
    setHidError(true);
    setErrorMessage('');
    e.preventDefault();

    if (currUser && currUser?.id) {
      var data = {
        trpId: period,
        minAmount: hpDepositDetails.minAmount,
        maxAmount: hpDepositDetails.maxAmount,
        depositPerc: hpDepositDetails.depositPerc,
      };

      userService
        .postHpDepositDetails(data)
        .then((response) => {
          changeTrpId(period);
          setNewDepositPercModal(false);
          successHandler({ title: 'Percentage Added!!', type: 'success', text: 'HP Deposit Percentage Saved Successfully' });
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

  const deleteDeposit = (e) => {
    setHidError(true);
    setErrorMessage('');
    e.preventDefault();

    if (currUser && currUser?.id) {
      userService
        .delHpDepositDetails(hpDepositDetails.rateId)
        .then((response) => {
          changeTrpId(period);
          setDelDepositModal(false);
          successHandler({ title: 'Percentage Deleted!!', type: 'success', text: 'HP Deposit Percentage Deleted Successfully' });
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

  const deleteDiscount = (e) => {
    setHidError(true);
    setErrorMessage('');
    e.preventDefault();

    if (currUser && currUser?.id) {
      userService
        .delDiscountDetails(discountDetails.rateId)
        .then((response) => {
          changeTrpId(period);
          setDelDiscountModal(false);
          successHandler({ title: 'Discount Deleted!!', type: 'success', text: 'Discount Percentage Deleted Successfully' });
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

  const deleteInstalmentMonth = (e) => {
    setHidError(true);
    setErrorMessage('');
    e.preventDefault();

    if (currUser && currUser?.id) {
      userService
        .delInstalMonths(instalDetails.rateId)
        .then((response) => {
          changeTrpId(period);
          setDelInstalMonthsModal(false);
          successHandler({ title: 'Instalment Month Deleted!!', type: 'success', text: 'Instalment Month Deleted Successfully' });
        })
        .catch((e) => {
          setHidError(false);
          setErrorMessage('Failed to delte the installment month.');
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

  const deleteMarkupRate = (e) => {
    setHidError(true);
    setErrorMessage('');
    e.preventDefault();

    if (currUser && currUser?.id) {
      userService
        .delMarkupRate(markupRatesDetails.rateId)
        .then((response) => {
          changeTrpId(period);
          setDeleteMarkupRateModal(false);
          successHandler({ title: 'Markup Rate Deleted!!', type: 'success', text: 'Markup Rate Deleted Successfully' });
        })
        .catch((e) => {
          setHidError(false);
          setErrorMessage('Failed to delete the markup rate.');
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

  const updateDiscount = (e) => {
    setHidError(true);
    setErrorMessage('');
    e.preventDefault();

    if (currUser && currUser?.id) {
      var data = {
        trpId: discountDetails.trpId,
        minDays: discountDetails.minDays,
        maxDays: discountDetails.maxDays,
        discountPerc: discountDetails.discountPerc,

      };

      userService
        .putDiscountDetails(discountDetails.rateId, data)
        .then((response) => {
          changeTrpId(discountDetails.trpId);
          setDiscountDetailsModal(false);
          successHandler({ title: 'Discount Updated!!', type: 'success', text: 'Discount Percentage Updated Successfully' });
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

  const newDiscount = (e) => {

    setHidError(true);
    setErrorMessage('');
    e.preventDefault();

    if (currUser && currUser?.id) {
      var data = {
        trpId: period,
        minDays: discountDetails.minDays,
        maxDays: discountDetails.maxDays,
        discountPerc: discountDetails.discountPerc,

      };

      userService
        .postDiscountDetails(data)
        .then((response) => {
          changeTrpId(period);
          setNewDiscountModal(false);
          successHandler({ title: 'Discount Added!!', type: 'success', text: 'Discount Percentage Added Successfully' });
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

  const updateInstalMonths = (e) => {
    setHidError(true);
    setErrorMessage('');
    e.preventDefault();
    
 if (currUser && currUser?.id) {
      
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
    var data = {
      trpId: instalDetails.trpId,
      minAmount: instalDetails.minAmount,
      maxAmount: instalDetails.maxAmount,
      months: instalDetails.months

    };

    userService
      .putInstalMonths(instalDetails.rateId, data)
      .then((response) => {
        changeTrpId(instalDetails.trpId);
        setInstalDetailsModal(false);
        successHandler({ title: 'Months Updated!!', type: 'success', text: 'Instalment Months Updated Successfully' });
      })
      .catch((e) => {
        setHidError(false);
        setErrorMessage(e);
      });

  };

  const addNewInstalMonths = (e) => {
    setHidError(true);
    setErrorMessage('');
    e.preventDefault();
    var data = {
      trpId: period,
      minAmount: instalDetails.minAmount,
      maxAmount: instalDetails.maxAmount,
      months: instalDetails.months

    };

    userService
      .postInstalMonths(data)
      .then((response) => {
        changeTrpId(period);
        setNewInstalMonthsModal(false);
        successHandler({ title: 'Months Updated!!', type: 'success', text: 'Instalment Months Updated Successfully' });
      })
      .catch((e) => {
        setHidError(false);
        setErrorMessage('Failed to update Months. Confirm the entiries and retry.');
      });

  };


  const updateMarkupRates = (e) => {
    setHidError(true);
    setErrorMessage('');
    e.preventDefault();
    var data = {
      trpId: markupRatesDetails.trpId,
      catCode: markupRatesDetails.catCode,
      cmpId: markupRatesDetails.cmpId,
      minAmount: markupRatesDetails.minAmount,
      maxAmount: markupRatesDetails.maxAmount,
      totalPerc: markupRatesDetails.totalPerc,
      solarComponentPerc: markupRatesDetails.solarComponentPerc,
      solarPanelPerc: markupRatesDetails.solarPanelPerc

    };

    userService
      .putMarkupRates(markupRatesDetails.rateId, data)
      .then((response) => {
        changeTrpId(markupRatesDetails.trpId);
        setMarkupRatesModal(false);
        successHandler({ title: 'Updated!!', type: 'success', text: 'Markup Rates Updated Successfully' });
      })
      .catch((e) => {
        setHidError(false);
        setErrorMessage('Failed to update rates. Confirm the entiries and retry.');
      });
  };

  const addNewMarkupRates = (e) => {
    if (!markupRatesDetails.catCode) {
      setHidError(false);
      setErrorMessage('Failed to update, ensure you select category code.');
    }
    else {
      setHidError(true);
      setErrorMessage('');
      e.preventDefault();
      var data = {
        trpId: period,
        catCode: markupRatesDetails.catCode,
        cmpId: cmpId,
        minAmount: markupRatesDetails.minAmount,
        maxAmount: markupRatesDetails.maxAmount,
        totalPerc: markupRatesDetails.totalPerc,
        solarComponentPerc: markupRatesDetails.solarComponentPerc,
        solarPanelPerc: markupRatesDetails.solarPanelPerc

      };

      userService
        .postMarkupRates(data)
        .then((response) => {
          changeTrpId(period);
          setNewMarkupRatesModal(false);
          successHandler({ title: 'Added!!', type: 'success', text: 'Markup Rates Added Successfully' });
        })
        .catch((e) => {
          setHidError(false);
          setErrorMessage('Failed to add new month rates. Confirm the entiries and retry.');
        });
    }
  };

  const updateMarkupPercs = (e) => {
    e.preventDefault();
    var data = {
      trpId: markupPercsDetails.trpId,
      catCode: markupPercsDetails.catCode,
      saleType: markupPercsDetails.saleType,
      cmpId: markupPercsDetails.cmpId,
      minAmount: markupPercsDetails.minAmount,
      maxAmount: markupPercsDetails.maxAmount,
      minMonths: markupPercsDetails.minMonths,
      maxMonths: markupPercsDetails.maxMonths,
      perc: markupPercsDetails.perc,
      createdBy: markupPercsDetails.createdBy,
      createdDate: new Date(markupPercsDetails.createdDate),
      modifiedBy: user?.username
    };

    userService
      .putMarkupPercs(markupPercsDetails.rateId, data)
      .then((response) => {
        changeTrpId(markupPercsDetails.trpId);
        setMarkupPercsModal(false);
        successHandler({ title: 'Updated!!', type: 'success', text: 'Markup Percentages Updated Successfully' });
      })
      .catch((e) => {
        setMarkupPercsModal(false);
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: e });
      });
  };

  const tariffPeriodsColumns = [
    {
      name: 'Tariff Code',
      selector: (row) => row.tariffcode,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Start Date',
      selector: (row) => moment(row.startdate).format('DD/MM/YYYY'),
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'End Date',
      selector: (row) => moment(row.enddate).format('DD/MM/YYYY'),
      sortable: true,
      width: '10rem',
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
            // disabled={disableFields}
            onClick={() => changeTrpId(row.trpid)}
          >
            Select
          </Button>
        </div>
      )
    }
  ];

  const hpDepositPercColumns = [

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
      name: 'Deposit Percentage',
      selector: (row) => row.depositPerc,
      sortable: true,
      width: '10rem',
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
              loadDepositDetails(row.rateId);
              showHpDepositDetailsModal();
            }}
          >
            View/Edit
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
              loadDepositDetails(row.rateId);
              showDelDepositModal();
            }}
          >
            Delete
          </Button>
        </div>
      )
    }
  ];
  const discountColumns = [
    {
      name: 'Minimum Days',
      selector: (row) => row.minDays,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Maximum Days',
      selector: (row) => row.maxDays,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Discount %',
      selector: (row) => row.discountPerc,
      sortable: true,
      width: '10rem',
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
              loadDiscountDetails(row.rateId);
              showDiscountDetailsModal();
            }}
          >
            View/Edit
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
              loadDiscountDetails(row.rateId);
              showDeleteDiscountModal();
            }}
          >
            Delete
          </Button>
        </div>
      )
    }
  ];

  const instalmonthsColumns = [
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
      name: 'Months',
      selector: (row) => row.months,
      sortable: true,
      width: '10rem',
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
              loadInstalMonthsDetails(row.rateId);
              showInstalMonthsModal();
            }}
          >
            View/Edit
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
              loadInstalMonthsDetails(row.rateId);
              showDelInstalMonthsModal();
            }}
          >
            Delete
          </Button>
        </div>
      )
    }
  ];

  const markupRateColumns = [
    {
      name: 'Category',
      selector: (row) => row.catCode,
      sortable: true,
      width: '8rem',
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
      name: 'Total %',
      selector: (row) => row.totalPerc,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Solar Component %',
      selector: (row) => row.solarComponentPerc,
      sortable: true,
      width: '12rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Solar Panel %',
      selector: (row) => row.solarPanelPerc,
      sortable: true,
      width: '12rem',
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
              loadHpMarkupDetails(row.rateId);
              showHpMarkupRatesModal();
            }}
          >
            View/Edit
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
              loadHpMarkupDetails(row.rateId);
              showDeleteMarkupModal();
            }}
          >
            Delete
          </Button>
        </div>
      )
    }
  ];

  // const markupPercsColumns = [
  //   {
  //     name: 'Category',
  //     selector: (row) => row.catCode,
  //     sortable: true,
  //     width: '8rem',
  //     style: { justifyContent: 'left' }
  //   },
  //   {
  //     name: 'Sale Tye',
  //     selector: (row) => row.saleType,
  //     sortable: true,
  //     width: '8rem',
  //     style: { justifyContent: 'left' }
  //   },
  //   {
  //     name: 'Minimum Amount',
  //     selector: (row) => row.minAmount,
  //     sortable: true,
  //     width: '10rem',
  //     style: { justifyContent: 'left' }
  //   },
  //   {
  //     name: 'Maximum Amount',
  //     selector: (row) => row.maxAmount,
  //     sortable: true,
  //     width: '10rem',
  //     style: { justifyContent: 'left' }
  //   },
  //   {
  //     name: 'Minimum Months',
  //     selector: (row) => row.minMonths,
  //     sortable: true,
  //     width: '10rem',
  //     style: { justifyContent: 'left' }
  //   },
  //   {
  //     name: 'Maximum Months',
  //     selector: (row) => row.maxMonths,
  //     sortable: true,
  //     width: '10rem',
  //     style: { justifyContent: 'left' }
  //   },
  //   {
  //     name: 'Percentage',
  //     selector: (row) => row.perc,
  //     sortable: true,
  //     width: '8rem',
  //     style: { justifyContent: 'left' }
  //   },
  //   {
  //     name: 'Edit',
  //     selector: (row) => (
  //       <div>
  //         <Button
  //           variant={'outline-primary'}
  //           className="text-capitalize text-small mx-1"
  //           size="sm"
  //           style={{ fontSize: '10px' }}
  //           onClick={() => {
  //             loadHpMarkupPercsDetails(row.rateId);
  //             showHpMarkupPercsModal();
  //           }}
  //         >
  //           Make Changes
  //         </Button>
  //       </div>
  //     )
  //   }
  // ];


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
      {currUser && currUser?.id ? (
        <>
          {' '}
          <div>
            <Row>
              <Card className="user-profile-list">
                <Card.Body className="p-0">
                  <Row>
                    <Col sm={8}>
                      <div className="fieldset">
                        <div className="legend text-dark" style={{ fontSize: '13px' }}>
                          Tariff Periods
                        </div>
                        <Row></Row>
                        <Row>
                          <Col sm={12}>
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

                            ></DataTable>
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
                              Deposit Percentages
                            </Link>
                          </li>
                          <li className="nav-item">
                            <Link
                              to="#"
                              className={activeProfileTab === 'discounts' ? profileTabActiveClass : profileTabClass}
                              onClick={() => {
                                setActiveProfileTab('discounts');
                              }}
                              id="discounts"
                            >
                              <i className="feather mr-2 px-2" />
                              Discounts
                            </Link>
                          </li>
                          <li className="nav-item">
                            <Link
                              to="#"
                              className={activeProfileTab === 'instalmonths' ? profileTabActiveClass : profileTabClass}
                              onClick={() => {
                                setActiveProfileTab('instalmonths');
                              }}
                              id="instalmonths"
                            >
                              <i className="feather mr-2 px-2" />
                              Instalment Months
                            </Link>
                          </li>
                          <li className="nav-item">
                            <Link
                              to="#"
                              className={activeProfileTab === 'markuprates' ? profileTabActiveClass : profileTabClass}
                              onClick={() => {
                                setActiveProfileTab('markuprates');
                              }}
                              id="markuprates"
                            >
                              <i className="feather mr-2 px-2" />
                              Markup Rates
                            </Link>
                          </li>
                          {/* <li className="nav-item">
                            <Link
                              to="#"
                              className={activeProfileTab === 'markuppercs' ? profileTabActiveClass : profileTabClass}
                              onClick={() => {
                                setActiveProfileTab('markuppercs');
                              }}
                              id="markuppercs"
                            >
                              <i className="feather mr-2 px-2" />
                              Instal Markup Percentages
                            </Link>
                          </li> */}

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
                                  columns={hpDepositPercColumns}
                                  data={hpDepositPerc}
                                  dense
                                  fixedHeader
                                  pagination
                                  paginationPerPage={5}
                                  paginationRowsPerPageOptions={[5, 10, 15]}
                                  striped
                                  highlightOnHover
                                  bordered
                                  size="sm"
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
                                    onClick={() => { refreshHpDepositPerc(); showNewHpDepositModal() }}
                                  />
                                </div>
                              </Col>
                            </Row>
                          </div>
                        </div>
                      </div>
                      <div className={activeProfileTab === 'discounts' ? profilePanActiveClass : profilePanClass} id="discounts">
                        <div>
                          <div className=" mx-1 mt-3">
                            <Row>
                              <Col sm={10}>
                                <DataTable
                                  columns={discountColumns}
                                  data={hpDiscounts}
                                  dense
                                  fixedHeader
                                  pagination
                                  paginationPerPage={5}
                                  paginationRowsPerPageOptions={[5, 10, 15]}
                                  striped
                                  highlightOnHover
                                  bordered
                                  size="sm"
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
                                    onClick={() => { refreshDiscounts(); showNewDiscountModal() }}
                                  />
                                </div>
                              </Col>
                            </Row>
                          </div>
                        </div>
                      </div>
                      <div className={activeProfileTab === 'instalmonths' ? profilePanActiveClass : profilePanClass} id="instalmonths">
                        <div>
                          <div className=" mx-1 mt-3">
                            <Row>
                              <Col sm={10}>
                                <DataTable
                                  columns={instalmonthsColumns}
                                  data={instalMonths}
                                  dense
                                  fixedHeader
                                  pagination
                                  paginationPerPage={5}
                                  paginationRowsPerPageOptions={[5, 10, 15]}
                                  striped
                                  highlightOnHover
                                  bordered
                                  size="sm"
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
                                    onClick={() => { refreshInstalMonths(); showNewInstalMonthsModal() }}
                                  />
                                </div>
                              </Col>
                            </Row>
                          </div>
                        </div>
                      </div>
                      <div className={activeProfileTab === 'markuprates' ? profilePanActiveClass : profilePanClass} id="markuprates">
                        <div>
                          <div className=" mx-1 mt-3">
                            <Row>
                              <Col sm={10}>
                                <DataTable
                                  columns={markupRateColumns}
                                  data={hpMarkupRates}
                                  dense
                                  fixedHeader
                                  pagination
                                  paginationPerPage={5}
                                  paginationRowsPerPageOptions={[5, 10, 15]}
                                  striped
                                  highlightOnHover
                                  bordered
                                  size="sm"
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
                                    onClick={() => { refreshMarkupRates(); showNewMarkpRatesModal() }}
                                  />
                                </div>
                              </Col>
                            </Row>
                          </div>
                        </div>
                      </div>
                      {/* <div className={activeProfileTab === 'markuppercs' ? profilePanActiveClass : profilePanClass} id="markuppercs">
                        <div>
                          <div className=" mx-1 mt-3">
                            <Row>
                              <Col sm={12}>
                                <DataTable
                                  columns={markupPercsColumns}
                                  data={hpMarkupPercs}
                                  dense
                                  fixedHeader
                                  pagination
                                  paginationPerPage={5}
                                  paginationRowsPerPageOptions={[5, 10, 15]}
                                  striped
                                  highlightOnHover
                                  bordered
                                  size="sm"
                                ></DataTable>
                              </Col>
                            </Row>
                          </div>
                        </div>
                      </div> */}
                    </div>
                    {/* </Col> */}
                  </Row>
                </Card.Body>
              </Card>
            </Row>
          </div>

          {hpDepositModal === true ? (
            <Modal
              size="lg"
              show={hpDepositModal}
              onHide={() => {
                setHpDepositModal(false);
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
                      <label className="lb-md" htmlFor="minAmount">
                        Minimum Amount
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="minAmount"
                        name="minAmount"
                        value={hpDepositDetails.minAmount}
                        onChange={(e) => {
                          handleInputChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="maxAmount">
                        Maximum Amount
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="maxAmount"
                        name="maxAmount"
                        value={hpDepositDetails.maxAmount}
                        onChange={(e) => {
                          handleInputChange(e);
                        }}
                      />
                    </div>
                  </Col>


                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="depositPerc">
                        Deposit Percentage
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="depositPerc"
                        name="depositPerc"
                        value={hpDepositDetails.depositPerc}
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
                <Button
                  className="btn btn-primary"
                  onClick={(e) => updateHpDeposit(e)}
                >
                  Save Changes
                </Button>
              </Modal.Footer>
            </Modal>
          ) : (
            ''
          )}

          {newDepositPercModal === true ? (
            <Modal
              size="lg"
              show={newDepositPercModal}
              onHide={() => {
                setNewDepositPercModal(false);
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
                      <label className="lb-md" htmlFor="minAmount">
                        Minimum Amount
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="minAmount"
                        name="minAmount"
                        value={hpDepositDetails.minAmount}
                        onChange={(e) => {
                          handleInputChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="maxAmount">
                        Maximum Amount
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="maxAmount"
                        name="maxAmount"
                        value={hpDepositDetails.maxAmount}
                        onChange={(e) => {
                          handleInputChange(e);
                        }}
                      />
                    </div>
                  </Col>


                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="depositPerc">
                        Deposit Percentage
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="depositPerc"
                        name="depositPerc"
                        value={hpDepositDetails.depositPerc}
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
                <Button
                  className="btn btn-primary"
                  onClick={(e) => addNewHPDeposit(e)}
                >
                  Save
                </Button>
              </Modal.Footer>
            </Modal>
          ) : (
            ''
          )}

          {delDepositModal === true ? (
            <Modal
              size="md"
              show={delDepositModal}
              onHide={() => {
                setDelDepositModal(false);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">Delete H.P Deposit</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Row>
                  <Col sm={12}>
                    <div className="form-group fill pb-2">
                      <p>Are you Sure you want to delete the depposit percentage?</p>
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={12}><p hidden={hideError} style={{ color: 'red', fontSize: '10px' }}>{errorMessage}</p></Col>
                </Row>
              </Modal.Body>
              <Modal.Footer>
                <Button
                  className="btn-danger"
                  onClick={(event) => {
                    deleteDeposit(event);
                  }}
                >
                  Yes, Proceed
                </Button>
              </Modal.Footer>
            </Modal>
          ) : (
            ''
          )}


          {discountDetailsModal === true ? (
            <Modal
              size="lg"
              show={discountDetailsModal}
              onHide={() => {
                setDiscountDetailsModal(false);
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
                      <label className="lb-md" htmlFor="minDays">
                        Minimum Days
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="minDays"
                        name="minDays"
                        value={discountDetails.minDays}
                        onChange={(e) => {
                          handleDiscountChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="maxDays">
                        Maximum Days
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="maxDays"
                        name="maxDays"
                        value={discountDetails.maxDays}
                        onChange={(e) => {
                          handleDiscountChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="discountPerc">
                        Discount %
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="discountPerc"
                        name="discountPerc"
                        value={discountDetails.discountPerc}
                        onChange={(e) => {
                          handleDiscountChange(e);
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
                <Button
                  className="btn btn-primary"
                  onClick={(e) => updateDiscount(e)}
                >
                  Save Changes
                </Button>
              </Modal.Footer>
            </Modal>
          ) : (
            ''
          )}

          {newDiscountModal === true ? (
            <Modal
              size="lg"
              show={newDiscountModal}
              onHide={() => {
                setNewDiscountModal(false);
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
                      <label className="lb-md" htmlFor="minDays">
                        Minimum Days
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="minDays"
                        name="minDays"
                        value={discountDetails.minDays}
                        onChange={(e) => {
                          handleDiscountChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="maxDays">
                        Maximum Days
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="maxDays"
                        name="maxDays"
                        value={discountDetails.maxDays}
                        onChange={(e) => {
                          handleDiscountChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="discountPerc">
                        Discount %
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="discountPerc"
                        name="discountPerc"
                        value={discountDetails.discountPerc}
                        onChange={(e) => {
                          handleDiscountChange(e);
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
                <Button
                  className="btn btn-primary"
                  onClick={(e) => newDiscount(e)}
                >
                  Save
                </Button>
              </Modal.Footer>
            </Modal>
          ) : (
            ''
          )}

          {delDiscountModal === true ? (
            <Modal
              size="md"
              show={delDiscountModal}
              onHide={() => {
                setDelDiscountModal(false);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">Delete Discount</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Row>
                  <Col sm={12}>
                    <div className="form-group fill pb-2">
                      <p>Are you Sure you want to delete the Discount Percentage?</p>
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={12}><p hidden={hideError} style={{ color: 'red', fontSize: '10px' }}>{errorMessage}</p></Col>
                </Row>
              </Modal.Body>
              <Modal.Footer>
                <Button
                  className="btn-danger"
                  onClick={(event) => {
                    deleteDiscount(event);
                  }}
                >
                  Yes, Proceed
                </Button>
              </Modal.Footer>
            </Modal>
          ) : (
            ''
          )}

          {instalDetailsModal === true ? (
            <Modal
              size="lg"
              show={instalDetailsModal}
              onHide={() => {
                setInstalDetailsModal(false);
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
                      <label className="lb-md" htmlFor="minAmount">
                        Minimum Amount
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="minAmount"
                        name="minAmount"
                        value={instalDetails.minAmount}
                        onChange={(e) => {
                          handleInstalChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="maxAmount">
                        Maximum Amount
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="maxAmount"
                        name="maxAmount"
                        value={instalDetails.maxAmount}
                        onChange={(e) => {
                          handleInstalChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="months">
                        Months
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="months"
                        name="months"
                        value={instalDetails.months}
                        onChange={(e) => {
                          handleInstalChange(e);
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
                <Button
                  className="btn btn-primary"
                  onClick={(e) => updateInstalMonths(e)}
                >
                  Save Changes
                </Button>
              </Modal.Footer>
            </Modal>
          ) : (
            ''
          )}

          {newInstalMonthsModal === true ? (
            <Modal
              size="lg"
              show={newInstalMonthsModal}
              onHide={() => {
                setNewInstalMonthsModal(false);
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
                      <label className="lb-md" htmlFor="minAmount">
                        Minimum Amount
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="minAmount"
                        name="minAmount"
                        value={instalDetails.minAmount}
                        onChange={(e) => {
                          handleInstalChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="maxAmount">
                        Maximum Amount
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="maxAmount"
                        name="maxAmount"
                        value={instalDetails.maxAmount}
                        onChange={(e) => {
                          handleInstalChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="months">
                        Months
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="months"
                        name="months"
                        value={instalDetails.months}
                        onChange={(e) => {
                          handleInstalChange(e);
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
                <Button
                  className="btn btn-primary"
                  onClick={(e) => addNewInstalMonths(e)}
                >
                  Save
                </Button>
              </Modal.Footer>
            </Modal>
          ) : (
            ''
          )}

          {delInstalMonthsModal === true ? (
            <Modal
              size="md"
              show={delInstalMonthsModal}
              onHide={() => {
                setDelInstalMonthsModal(false);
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
                      <p>Are you Sure you want to delete the Instalment Month?</p>
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={12}><p hidden={hideError} style={{ color: 'red', fontSize: '10px' }}>{errorMessage}</p></Col>
                </Row>
              </Modal.Body>
              <Modal.Footer>
                <Button
                  className="btn-danger"
                  onClick={(event) => {
                    deleteInstalmentMonth(event);
                  }}
                >
                  Yes, Proceed
                </Button>
              </Modal.Footer>
            </Modal>
          ) : (
            ''
          )}

          {markupRatesModal === true ? (
            <Modal
              size="lg"
              show={markupRatesModal}
              onHide={() => {
                setMarkupRatesModal(false);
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
                      <label className="lb-md" htmlFor="catCode">
                        Category
                      </label>
                      <select
                        name="catCode"
                        className="form-control form-control-sm"
                        Value={markupRatesDetails.catCode}
                        onChange={(e) => {
                          handleMarkupChange(e);
                        }}
                      >
                        <option value={markupRatesDetails.catCode}>{markupRatesDetails.catCode === 'H' ? 'Heavy' : 'Light'}</option>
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
                        value={markupRatesDetails.minAmount}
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
                        value={markupRatesDetails.maxAmount}
                        onChange={(e) => {
                          handleMarkupChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="totalPerc">
                        Total %*
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="totalPerc"
                        name="totalPerc"
                        value={markupRatesDetails.totalPerc}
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
                      <label className="lb-md" htmlFor="solarComponentPerc">
                        Solar Component %*
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="solarComponentPerc"
                        name="solarComponentPerc"
                        value={markupRatesDetails.solarComponentPerc}
                        onChange={(e) => {
                          handleMarkupChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="solarPanelPerc">
                        Solar Panel %*
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="solarPanelPerc"
                        name="solarPanelPerc"
                        value={markupRatesDetails.solarPanelPerc}
                        onChange={(e) => {
                          handleMarkupChange(e);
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
                <Button
                  className="btn btn-primary"
                  onClick={(e) => updateMarkupRates(e)}
                >
                  Save Changes
                </Button>
              </Modal.Footer>
            </Modal>
          ) : (
            ''
          )}

          {newMarkupRatesModal === true ? (
            <Modal
              size="lg"
              show={newMarkupRatesModal}
              onHide={() => {
                setNewMarkupRatesModal(false);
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
                      <label className="lb-md" htmlFor="catCode">
                        Category
                      </label>
                      <select
                        name="catCode"
                        className="form-control form-control-sm"
                        Value={markupRatesDetails.catCode}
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
                        value={markupRatesDetails.minAmount}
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
                        value={markupRatesDetails.maxAmount}
                        onChange={(e) => {
                          handleMarkupChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="totalPerc">
                        Total %*
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="totalPerc"
                        name="totalPerc"
                        value={markupRatesDetails.totalPerc}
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
                      <label className="lb-md" htmlFor="solarComponentPerc">
                        Solar Component %*
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="solarComponentPerc"
                        name="solarComponentPerc"
                        value={markupRatesDetails.solarComponentPerc}
                        onChange={(e) => {
                          handleMarkupChange(e);
                        }}
                      />
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="solarPanelPerc">
                        Solar Panel %*
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="solarPanelPerc"
                        name="solarPanelPerc"
                        value={markupRatesDetails.solarPanelPerc}
                        onChange={(e) => {
                          handleMarkupChange(e);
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
                <Button
                  className="btn btn-primary"
                  onClick={(e) => addNewMarkupRates(e)}
                >
                  Save
                </Button>
              </Modal.Footer>
            </Modal>
          ) : (
            ''
          )}

          {deleteMarkupRateModal === true ? (
            <Modal
              size="md"
              show={deleteMarkupRateModal}
              onHide={() => {
                setDeleteMarkupRateModal(false);
              }}
              backdrop="static"
            >
              <Modal.Header closeButton>
                <Modal.Title as="h6">Delete Markup Rate</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Row>
                  <Col sm={12}>
                    <div className="form-group fill pb-2">
                      <p>Are you Sure you want to delete the Markup Rate?</p>
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col sm={12}><p hidden={hideError} style={{ color: 'red', fontSize: '10px' }}>{errorMessage}</p></Col>
                </Row>
              </Modal.Body>
              <Modal.Footer>
                <Button
                  className="btn-danger"
                  onClick={(event) => {
                    deleteMarkupRate(event);
                  }}
                >
                  Yes, Proceed
                </Button>
              </Modal.Footer>
            </Modal>
          ) : (
            ''
          )}



          {markupPercsModal === true ? (
            <Modal
              size="lg"
              show={markupPercsModal}
              onHide={() => {
                setMarkupPercsDetails(false);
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
                      <label className="lb-md" htmlFor="catCode">
                        Category
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="catCode"
                        name="catCode"
                        value={markupPercsDetails.catCode}
                      />
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="saleType">
                        Sale Type
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="saleType"
                        name="saleType"
                        value={markupPercsDetails.saleType}
                      />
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
                        value={markupPercsDetails.minAmount}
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
                        value={markupPercsDetails.maxAmount}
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
                        value={markupPercsDetails.minMonths}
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
                        value={markupPercsDetails.maxMonths}
                      />
                    </div>
                  </Col>
                  <Col sm={3}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="perc">
                        Perc*
                      </label>
                      <input
                        type="text"
                        className="form form-control form-control-sm"
                        id="perc"
                        name="perc"
                        value={markupPercsDetails.perc}
                        onChange={(e) => {
                          handleMarkupPercsChange(e);
                        }}
                      />
                    </div>
                  </Col>
                </Row>

              </Modal.Body>
              <Modal.Footer>
                <Button
                  className="btn btn-primary"
                  onClick={(e) => updateMarkupPercs(e)}
                >
                  Save Changes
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

export default HirepurchaseSettings;
