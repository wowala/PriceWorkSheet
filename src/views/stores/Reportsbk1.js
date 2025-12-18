/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { Row, Col, Button, Form } from 'react-bootstrap';
import { NavLink, useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import Spinner from 'react-bootstrap/Spinner';
import 'react-datepicker/dist/react-datepicker.css';
import './custom.scss';
import userService from '../../services/user-service';
import DataTable from 'react-data-table-component';
import axios from 'axios';
import { API_URLU } from '../../config/constant';
import moment from 'moment';
import filesaver from 'file-saver';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

import CsvDownloader from 'react-csv-downloader';
// import { jsPDF } from 'jspdf';
// import QuoteInitialState from './QuoteInfo';
// import combQuoteInitialState from './QuoteInfo';

import { estilos1 } from '../../components/Widgets/estilos1';
import { estilos2 } from '../../components/Widgets/estilos2';

const Reports = () => {
  const [activeProfileTab, setActiveProfileTab] = useState('home');
  const profileTabClass = 'nav-link text-reset';
  const profileTabActiveClass = 'nav-link text-reset active';
  const profilePanClass = 'tab-pane fade';
  const profilePanActiveClass = 'tab-pane fade show active';
  const { user } = useAuth();
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const [search, setSearch] = useState('');
  const [filRecords, setFilRecords] = useState([]);
  const [priceCataloq, setPriceCatalog] = useState([]);
  const [company, setCompany] = useState([]);
  const [pending, setPending] = useState(true);
  const navigate = useNavigate();
  const [logPriod, setLogPeriod] = useState([]);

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

  useEffect(() => {
    const result = priceCataloq.filter((item) => {
      if (!search.includes('\\')) {
        return (
          (item.stock_CODE && item.stock_CODE.toLowerCase().match(search.toLowerCase())) ||
          (item.stock_NAME && item.stock_NAME.toLowerCase().match(search.toLowerCase())) ||
          (item.supplier_CODE && item.supplier_CODE.toLowerCase().match(search.toLowerCase())) ||
          (item.activedormant && item.activedormant.toLowerCase().match(search.toLowerCase()))
        );
      } else return '';
    });
    setFilRecords(result);
  }, [priceCataloq, search]);

  useEffect(() => {
    fetchCataloguePeriods();
    fetchCompany();
  }, []);

  const fetchCataloguePeriods = () => {
    userService
      .getCataloguePeriods()
      .then((res) => {
        console.log(res.data);
        setLogPeriod(res.data);
        fetchPriceCataloq(res.data[0].period_YEAR.toString()+res.data[0].period_MONTH.toString());
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchPriceCataloq = (Y) => {
    userService
      .getPriceCataloq(Y)
      .then((response) => {
        const timeout = setTimeout(() => {
          setPriceCatalog(response.data);
          setFilRecords(response.data);
          setPending(false);
        }, 2000);
        return () => clearTimeout(timeout);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const combinedStockColumns = [
    {
      name: 'STOCK CODE',
      selector: (row) => row.stock_CODE,
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'PRODUCT DESCRIPTION',
      selector: (row) => row.stock_NAME,
      sortable: true,
      width: '15rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'COST(EX.VAT)',
      selector: (row) => row.supplier_PRICE.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '9rem',
      style: { justifyContent: 'right', paddingRight: '20px' }
    },
    {
      name: 'MARKUP',
      selector: (row) => row.mark_UP,
      sortable: true,
      // width: '6rem',
      style: { justifyContent: 'left', paddingLeft: '30px' }
    },
    {
      name: 'CASH PRICE',
      selector: (row) => row.cash_SALE_PRICE.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'right', paddingRight: '60px' }
    },
    {
      name: 'VAT RATE',
      selector: (row) => row.sale_VAT_RATE,
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'left', paddingRight: '0px' }
    },
    {
      name: 'VAT AMOUNT',
      selector: (row) => row.sale_VAT_AMOUNT.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'right', paddingRight: '20px' }
    },
    {
      name: 'TOTAL PRICE',
      selector: (row) => row.total_CASH_SALE_PRICE.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'right', paddingRight: '50px' }
    },
    {
      name: 'STATUS',
      selector: (row) => row.activedormant,
      sortable: true
      // width: '6rem',
      // style: { justifyContent: 'right', paddingRight: '50px' }
    },
    {
      name: 'IN/OUT STOCK',
      selector: (row) => (row.inoutstock === 'I' ? 'IN' : row.inoutstock === 'O' ? 'OUT' : ''),
      sortable: true,
      width: '9rem'
      // style: { justifyContent: 'right', paddingRight: '50px' }
    }
  ];

  const columns = [
    {
      id: 'stock_CODE',
      displayName: 'STOCK CODE'
    },
    {
      id: 'stock_NAME',
      displayName: 'PRODUCT DESCRIPTION'
    },
    {
      id: 'supplier_PRICE',
      displayName: 'COST(EX.VAT)'
    },
    {
      id: 'mark_UP',
      displayName: 'MARKUP'
    },
    {
      id: 'cash_SALE_PRICE',
      displayName: 'CASH PRICE'
    },
    {
      id: 'sale_VAT_RATE',
      displayName: 'VAT RATE'
    },
    {
      id: 'sale_VAT_AMOUNT',
      displayName: 'VAT AMOUNT'
    },

    {
      id: 'total_CASH_SALE_PRICE',
      displayName: 'TOTAL PRICE'
    }
  ];

  const combinedStockColumnsHP = [
    {
      name: 'STOCK CODE',
      selector: (row) => row.stock_CODE,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'PRODUCT DESCRIPTION',
      selector: (row) => row.stock_NAME,
      sortable: true,
      width: '15rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'COST(EX.VAT)',
      selector: (row) => row.supplier_PRICE.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'center' }
    },
    {
      name: 'HP MARKUP',
      selector: (row) => row.hp_MARKUP_PERC,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'center', paddingRight: '50px' }
    },
    {
      name: 'VAT AMOUNT',
      selector: (row) => row.sale_VAT_AMOUNT.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'center' }
    },
    {
      name: 'PRICE',
      selector: (row) => row.price.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'center' }
    },
    {
      name: 'ADMIN FEE',
      selector: (row) => row.admin_FEE.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'center', paddingRight: '50px' }
    },
    {
      name: 'SALE PRICE',
      selector: (row) => row.total_HP_PRICE.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'center', paddingRight: '50px' }
    },
    {
      name: 'DEPOSIT',
      selector: (row) => row.hp_DEPOSIT_AMOUNT.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'center' }
    },
    {
      name: 'BALANCE',
      selector: (row) => row.hp_TOTAL_INSTALMENT_AMOUNT.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'center' }
    },
    {
      name: 'INSTALMENT',
      selector: (row) => row.hp_MONTHLY_INSTALMENT_AMOUNT.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'center' }
    },
    {
      name: 'MONTHS',
      selector: (row) => row.hp_INSTALMENT_MONTHS,
      sortable: true
      // width: '6rem',
      // style: { justifyContent: 'left', paddingLeft: '0px' }
    },
    {
      name: 'STATUS',
      selector: (row) => row.activedormant,
      sortable: true
      // width: '6rem',
      // style: { justifyContent: 'right', paddingRight: '50px' }
    },
    {
      name: 'IN/OUT STOCK',
      selector: (row) => (row.inoutstock === 'I' ? 'IN' : row.inoutstock === 'O' ? 'OUT' : ''),
      sortable: true,
      width: '9rem'
      // style: { justifyContent: 'right', paddingRight: '50px' }
    }
  ];

  const columnsHp = [
    {
      id: 'stock_CODE',
      displayName: 'STOCK CODE'
    },
    {
      id: 'stock_NAME',
      displayName: 'PRODUCT DESCRIPTION'
    },
    {
      id: 'supplier_PRICE',
      displayName: 'COST(EX.VAT)'
    },
    {
      id: 'hp_MARKUP_PERC',
      displayName: 'MARKUP'
    },
    {
      id: 'sale_VAT_AMOUNT',
      displayName: 'VAT AMOUNT'
    },
    {
      id: 'price',
      displayName: 'PRICE'
    },
    {
      id: 'admin_FEE',
      displayName: 'ADMIN FEE'
    },
    {
      id: 'total_HP_PRICE',
      displayName: 'SALE PRICE'
    },
    {
      id: 'hp_DEPOSIT_AMOUNT',
      displayName: 'DEPOSIT'
    },
    {
      id: 'hp_TOTAL_INSTALMENT_AMOUNT',
      displayName: 'BALANCE'
    },
    {
      id: 'hp_MONTHLY_INSTALMENT_AMOUNT',
      displayName: 'INSTALMENT'
    },
    {
      id: 'hp_INSTALMENT_MONTHS',
      displayName: 'MONTHS'
    }
  ];

  const checkoffColumns = [
    {
      name: 'STOCK CODE',
      selector: (row) => row.stock_CODE,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'PRODUCT DESCRIPTION',
      selector: (row) => row.stock_NAME,
      sortable: true,
      width: '12rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'CS PRICE 3 MONTHS',
      selector: (row) => row.ordinary_CS_PRICE_3MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'CS INSTAL 3 MONTHS',
      selector: (row) =>
        row.ordinary_CS_INSTALMENT_3MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'CS PRICE 6 MONTHS',
      selector: (row) => row.ordinary_CS_PRICE_6MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'CS INSTAL 6 MONTHS',
      selector: (row) =>
        row.ordinary_CS_INSTALMENT_6MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'CS PRICE 9 MONTHS',
      selector: (row) => row.ordinary_CS_PRICE_9MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'CS INSTAL 9 MONTHS',
      selector: (row) =>
        row.ordinary_CS_INSTALMENT_9MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'CS PRICE 12 MONTHS',
      selector: (row) => row.ordinary_CS_PRICE_12MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'CS INSTAL 12 MONTHS',
      selector: (row) =>
        row.ordinary_CS_INSTALMENT_12MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'CS PRICE 15 MONTHS',
      selector: (row) => row.ordinary_CS_PRICE_15MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'CS INSTAL 15 MONTHS',
      selector: (row) =>
        row.ordinary_CS_INSTALMENT_15MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'CS PRICE 18 MONTHS',
      selector: (row) => row.ordinary_CS_PRICE_18MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'CS INSTAL 18 MONTHS',
      selector: (row) =>
        row.ordinary_CS_INSTALMENT_18MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'CS PRICE 21 MONTHS',
      selector: (row) => row.ordinary_CS_PRICE_21MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'CS INSTAL 21 MONTHS',
      selector: (row) =>
        row.ordinary_CS_INSTALMENT_21MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'SUPPLIER CODE',
      selector: (row) => row.supplier_CODE,
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'center' }
    },
    {
      name: 'STATUS',
      selector: (row) => row.activedormant,
      sortable: true,
      width: '6rem'
      // style: { justifyContent: 'right', paddingRight: '50px' }
    },
    {
      name: 'IN/OUT STOCK',
      selector: (row) => (row.inoutstock === 'I' ? 'IN' : row.inoutstock === 'O' ? 'OUT' : ''),
      sortable: true,
      width: '9rem'
      // style: { justifyContent: 'right', paddingRight: '50px' }
    }
  ];

  const columns1 = [
    {
      id: 'stock_CODE',
      displayName: 'STOCK CODE'
    },
    {
      id: 'stock_NAME',
      displayName: 'PRODUCT DESCRIPTION'
    },
    {
      id: 'ordinary_CS_PRICE_3MONTHS',
      displayName: 'CS PRICE 3 MONTHS'
    },
    {
      id: 'ordinary_CS_INSTALMENT_3MONTHS',
      displayName: 'CS INSTAL 3 MONTHS'
    },

    {
      id: 'ordinary_CS_PRICE_6MONTHS',
      displayName: 'CS PRICE 6 MONTHS'
    },
    {
      id: 'ordinary_CS_INSTALMENT_6MONTHS',
      displayName: 'CS INSTAL 6 MONTHS'
    },

    {
      id: 'ordinary_CS_PRICE_9MONTHS',
      displayName: 'CS PRICE 9 MONTHS'
    },
    {
      id: 'ordinary_CS_INSTALMENT_9MONTHS',
      displayName: 'CS INSTAL 9 MONTHS'
    },

    {
      id: 'ordinary_CS_PRICE_12MONTHS',
      displayName: 'CS PRICE 12 MONTHS'
    },
    {
      id: 'ordinary_CS_INSTALMENT_12MONTHS',
      displayName: 'CS INSTAL 12 MONTHS'
    },

    {
      id: 'ordinary_CS_PRICE_15MONTHS',
      displayName: 'CS PRICE 15 MONTHS'
    },
    {
      id: 'ordinary_CS_INSTALMENT_15MONTHS',
      displayName: 'CS INSTAL 15 MONTHS'
    },

    {
      id: 'ordinary_CS_PRICE_18MONTHS',
      displayName: 'CS PRICE 18 MONTHS'
    },
    {
      id: 'ordinary_CS_INSTALMENT_18MONTHS',
      displayName: 'CS INSTAL 18 MONTHS'
    },

    {
      id: 'ordinary_CS_PRICE_21MONTHS',
      displayName: 'CS PRICE 21 MONTHS'
    },
    {
      id: 'ordinary_CS_INSTALMENT_21MONTHS',
      displayName: 'CS INSTAL 21 MONTHS'
    }

    // {
    //   id: 'supplier_CODE',
    //   displayName: 'SUPPLIER CODE'
    // }
  ];

  const checkoffMColumns = [
    {
      name: 'STOCK CODE',
      selector: (row) => row.stock_CODE,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'PRODUCT DESCRIPTION',
      selector: (row) => row.stock_NAME,
      sortable: true,
      width: '12rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'MOB PRICE 3 MONTHS',
      selector: (row) => row.mobile_CS_PRICE_3MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'MOB INSTAL 3 MONTHS',
      selector: (row) => row.mobile_CS_INSTALMENT_3MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'MOB PRICE 6 MONTHS',
      selector: (row) => row.mobile_CS_PRICE_6MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'MOB INSTAL 6 MONTHS',
      selector: (row) => row.mobile_CS_INSTALMENT_6MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'MOB PRICE 9 MONTHS',
      selector: (row) => row.mobile_CS_PRICE_9MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'MOB INSTAL 9 MONTHS',
      selector: (row) => row.mobile_CS_INSTALMENT_9MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'MOB PRICE 12 MONTHS',
      selector: (row) => row.mobile_CS_PRICE_12MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'MOB INSTAL 12 MONTHS',
      selector: (row) =>
        row.mobile_CS_INSTALMENT_12MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'MOB PRICE 15 MONTHS',
      selector: (row) => row.mobile_CS_PRICE_15MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'MOB INSTAL 15 MONTHS',
      selector: (row) =>
        row.mobile_CS_INSTALMENT_15MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'MOB PRICE 18 MONTHS',
      selector: (row) => row.mobile_CS_PRICE_18MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'MOB INSTAL 18 MONTHS',
      selector: (row) =>
        row.mobile_CS_INSTALMENT_18MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '10rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'MOB PRICE 21 MONTHS',
      selector: (row) => row.mobile_CS_PRICE_21MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'right' }
    },
    {
      name: 'MOB INSTAL 21 MONTHS',
      selector: (row) =>
        row.mobile_CS_INSTALMENT_21MONTHS.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'right' }
    },
    // {
    //   name: 'SUPPLIER CODE',
    //   selector: (row) => row.supplier_CODE,
    //   sortable: true,
    //   // width: '8rem',
    //   style: { justifyContent: 'center' }
    // },
    {
      name: 'STATUS',
      selector: (row) => row.activedormant,
      sortable: true,
      width: '6rem'
      // style: { justifyContent: 'right', paddingRight: '50px' }
    },
    {
      name: 'IN/OUT STOCK',
      selector: (row) => (row.inoutstock === 'I' ? 'IN' : row.inoutstock === 'O' ? 'OUT' : ''),
      sortable: true,
      width: '9rem'
      // style: { justifyContent: 'right', paddingRight: '50px' }
    }
  ];

  const columns2 = [
    {
      id: 'stock_CODE',
      displayName: 'STOCK CODE'
    },
    {
      id: 'stock_NAME',
      displayName: 'PRODUCT DESCRIPTION'
    },
    {
      id: 'mobile_CS_PRICE_3MONTHS',
      displayName: 'MOBILE PRICE 3 MONTHS'
    },
    {
      id: 'mobile_CS_INSTALMENT_3MONTHS',
      displayName: 'MOBILE INSTAL 3 MONTHS'
    },

    {
      id: 'mobile_CS_PRICE_6MONTHS',
      displayName: 'MOBILE PRICE 6 MONTHS'
    },
    {
      id: 'mobile_CS_INSTALMENT_6MONTHS',
      displayName: 'MOBILE INSTAL 6 MONTHS'
    },

    {
      id: 'mobile_CS_PRICE_9MONTHS',
      displayName: 'MOBILE PRICE 9 MONTHS'
    },
    {
      id: 'mobile_CS_INSTALMENT_9MONTHS',
      displayName: 'MOBILE INSTAL 9 MONTHS'
    },

    {
      id: 'mobile_CS_PRICE_12MONTHS',
      displayName: 'CS PRICE 12 MONTHS'
    },
    {
      id: 'mobile_CS_INSTALMENT_12MONTHS',
      displayName: 'MOBILE INSTAL 12 MONTHS'
    },

    {
      id: 'mobile_CS_PRICE_15MONTHS',
      displayName: 'MOBILE PRICE 15 MONTHS'
    },
    {
      id: 'mobile_CS_INSTALMENT_15MONTHS',
      displayName: 'CS INSTAL 15 MONTHS'
    },

    {
      id: 'mobile_CS_PRICE_18MONTHS',
      displayName: 'MOBILE PRICE 18 MONTHS'
    },
    {
      id: 'mobile_CS_INSTALMENT_18MONTHS',
      displayName: 'MOBILE INSTAL 18 MONTHS'
    },

    {
      id: 'mobile_CS_PRICE_21MONTHS',
      displayName: 'MOBILE PRICE 21 MONTHS'
    },
    {
      id: 'mobile_CS_INSTALMENT_21MONTHS',
      displayName: 'MOBILE INSTAL 21 MONTHS'
    }

    // {
    //   id: 'supplier_CODE',
    //   displayName: 'SUPPLIER CODE'
    // }
  ];

  const printCashPDF = async (e, repName) => {
    let repFormat = 'pdf';
    let repname = repName;
    let dateOfQuote = moment(new Date()).format('DD-MM-YYYY');
    let quoteId = 0;
    let clientName = '';
    let clientPhone = '';
    let clientAddress = '';
    let code = '';
    let sname = '';
    let itemQuantity = 1;
    let totalCashSalePrice = 0;
    await userService
      .getQuoteReport(
        quoteId,
        repFormat,
        company.companyName,
        clientName,
        clientPhone,
        clientAddress,
        code,
        sname,
        dateOfQuote,
        repname,
        itemQuantity,
        totalCashSalePrice,
        company.phyLocation,
        company.postalAddress,
        company.town,
        company.telephone,
        filRecords
      )
      .then(async (response) => {
        if (response.data) {
          e.preventDefault();
          repFormat === 'xlsx'
            ? await axios.get(API_URLU + `downloadpdf/${repname}.xlsx`, { responseType: 'arraybuffer' }).then((response) => {
                var blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
                filesaver.saveAs(blob, `${repname}.xlsx`);
                successHandler({ title: 'Report Generated!!', type: 'success', text: 'Your report has been generated successfully' });
              })
            : window.open(API_URLU + `downloadpdf/${repname}.pdf`, '__blank');
        } else navigate(0);
        // navigate('/app/dashboard/analytics', { replace: true });
      })
      .catch((e) => {
        sweetAlertHandler({ title: 'Report Generation Failed!!', type: 'danger', text: 'Failed to download the repquired report' });
      });
  };

  const fetchCompany = () => {
    userService
      .getCompById(cmpId)
      .then((response) => {
        setCompany(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  return (
    <React.Fragment>
      {user ? (
        <>
          <Row className="mt-md-0">
            <div className="user-profile ms-3">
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
                      Cash Price
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      to="#"
                      className={activeProfileTab === 'hirePurchase' ? profileTabActiveClass : profileTabClass}
                      onClick={() => {
                        setActiveProfileTab('hirePurchase');
                      }}
                      id="hirePurchase"
                    >
                      <i className="feather mr-2 px-2" />
                      Hire Purchase Price
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      to="#"
                      className={activeProfileTab === 'checkoff' ? profileTabActiveClass : profileTabClass}
                      onClick={() => {
                        setActiveProfileTab('checkoff');
                      }}
                      id="checkoff"
                    >
                      <i className="feather mr-2 px-2" />
                      Checkoff Price
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      to="#"
                      className={activeProfileTab === 'checkoff-mobile' ? profileTabActiveClass : profileTabClass}
                      onClick={() => {
                        setActiveProfileTab('checkoff-mobile');
                      }}
                      id="checkoff-mobile"
                    >
                      <i className="feather mr-2 px-2" />
                      Mobile Price
                    </Link>
                  </li>
                </ul>
              </Col>
            </div>
          </Row>
          <Row>
            <div className="tab-content">
              <div className={activeProfileTab === 'home' ? profilePanActiveClass : profilePanClass} id="home">
                <div className=" mx-1 mt-3">
                  <div className="fieldset">
                    <div className="legend text-dark" style={{ fontSize: '13px' }}></div>
                    <DataTable
                      columns={combinedStockColumns}
                      data={filRecords}
                      progressPending={pending}
                      progressComponent={
                        <Button variant="primary" disabled>
                          <Spinner as="span" animation="grow" size="sm" role="status" aria-hidden="true" />
                          Loading...
                        </Button>
                      }
                      dense
                      fixedHeader
                      pagination
                      striped
                      highlightOnHover
                      bordered
                      size="sm"
                      subHeader
                      subHeaderComponent={
                        <div className="row w-100">
                          <div className="col-md-6 text-start">
                            <Row>
                              <Col>
                                <CsvDownloader
                                  style={{
                                    backgroundColor: '#454bad',
                                    color: 'white',
                                    fontSize: '15px',
                                    borderRadius: '14px',
                                    width: '120px'
                                  }}
                                  filename="CashPrice"
                                  extension=".csv"
                                  separator=","
                                  columns={columns}
                                  datas={filRecords}
                                  text="EXPORT CSV"
                                />
                              </Col>
                              <Col>
                                <input
                                  style={{
                                    backgroundColor: '#48b559',
                                    color: 'white',
                                    fontSize: '20px',
                                    width: '120px',
                                    borderRadius: '14px'
                                  }}
                                  type="button"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="cashp"
                                  name="cashp"
                                  value="EXPORT PDF"
                                  onClick={(e) => printCashPDF(e, 'cashprice_rpt')}
                                />
                              </Col>
                              <Col>
                                <Form.Select size="sm" onChange={(e) => fetchPriceCataloq(e.target.value)}>
                                  {logPriod &&
                                    logPriod.map((e, index) => (
                                      <option key={index} value={e.period_YEAR.toString() + e.period_MONTH.toString()}>
                                        <div className="text-end">
                                          {e.period_YEAR}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{e.period_MONTH}
                                        </div>
                                      </option>
                                    ))}
                                </Form.Select>
                              </Col>
                            </Row>
                          </div>
                          <div className="col-md-6 text-end">
                            <input
                              type="text"
                              className="form-control text-end"
                              placeholder="Search..."
                              style={{}}
                              autoFocus
                              value={search}
                              onChange={(e) => setSearch(e.target.value)}
                            />
                          </div>
                        </div>
                      }
                      customStyles={estilos1}
                    ></DataTable>
                  </div>
                </div>
              </div>

              <div className={activeProfileTab === 'hirePurchase' ? profilePanActiveClass : profilePanClass} id="hirePurchase">
                <div className=" mx-1 mt-3">
                  <div className="fieldset">
                    <div className="legend text-dark" style={{ fontSize: '13px' }}></div>
                    <DataTable
                      columns={combinedStockColumnsHP}
                      data={filRecords}
                      progressPending={pending}
                      progressComponent={
                        <Button variant="primary" disabled>
                          <Spinner as="span" animation="grow" size="sm" role="status" aria-hidden="true" />
                          Loading...
                        </Button>
                      }
                      dense
                      fixedHeader
                      pagination
                      striped
                      highlightOnHover
                      bordered
                      size="sm"
                      subHeader
                      subHeaderComponent={
                        <div className="row w-100">
                          <div className="col-md-6 text-start">
                            <Row>
                              <Col>
                                <CsvDownloader
                                  style={{
                                    backgroundColor: '#454bad',
                                    color: 'white',
                                    fontSize: '15px',
                                    borderRadius: '12px',
                                    width: '120px'
                                  }}
                                  filename="HP-Price"
                                  extension=".csv"
                                  separator=","
                                  columns={columnsHp}
                                  datas={filRecords}
                                  text="Export csv"
                                />
                              </Col>
                              <Col>
                                <input
                                  style={{
                                    backgroundColor: '#48b559',
                                    color: 'white',
                                    fontSize: '20px',
                                    width: '120px',
                                    borderRadius: '14px'
                                  }}
                                  type="button"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="hpp"
                                  name="hpp"
                                  value="EXPORT PDF"
                                  onClick={(e) => printCashPDF(e, 'HPprice_rpt_new')}
                                />
                              </Col>
                              <Col>
                                <Form.Select size="sm" onChange={(e) => fetchPriceCataloq(e.target.value)}>
                                  {logPriod &&
                                    logPriod.map((e, index) => (
                                      <option key={index} value={e.period_YEAR.toString() + e.period_MONTH.toString()}>
                                        <div className="text-end">
                                          {e.period_YEAR}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{e.period_MONTH}
                                        </div>
                                      </option>
                                    ))}
                                </Form.Select>
                              </Col>
                            </Row>
                          </div>
                          <div className="col-md-6 text-end">
                            <input
                              type="text"
                              className="form-control text-end"
                              placeholder="Search..."
                              style={{}}
                              autoFocus
                              value={search}
                              onChange={(e) => setSearch(e.target.value)}
                            />
                          </div>
                        </div>
                      }
                      customStyles={estilos2}
                    ></DataTable>
                  </div>
                </div>
              </div>

              <div className={activeProfileTab === 'checkoff' ? profilePanActiveClass : profilePanClass} id="checkoff">
                <div className="mt-3">
                  <div className="fieldset">
                    <div className="legend text-dark" style={{ fontSize: '13px' }}></div>
                    <DataTable
                      columns={checkoffColumns}
                      data={filRecords}
                      progressPending={pending}
                      progressComponent={
                        <Button variant="primary" disabled>
                          <Spinner as="span" animation="grow" size="sm" role="status" aria-hidden="true" />
                          Loading...
                        </Button>
                      }
                      dense
                      fixedHeader
                      pagination
                      striped
                      highlightOnHover
                      bordered
                      size="sm"
                      subHeader
                      subHeaderComponent={
                        <div className="row w-100">
                          <div className="col-md-6 text-start">
                            <Row>
                              <Col>
                                <CsvDownloader
                                  style={{
                                    backgroundColor: '#454bad',
                                    color: 'white',
                                    fontSize: '15px',
                                    borderRadius: '12px',
                                    width: '120px'
                                  }}
                                  filename="checkoffPrice"
                                  extension=".csv"
                                  separator=","
                                  columns={columns1}
                                  datas={filRecords}
                                  text="Export csv"
                                />
                              </Col>
                              <Col>
                                <input
                                  style={{
                                    backgroundColor: '#48b559',
                                    color: 'white',
                                    fontSize: '20px',
                                    width: '120px',
                                    borderRadius: '14px'
                                  }}
                                  type="button"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="hpp"
                                  name="hpp"
                                  value="EXPORT PDF"
                                  onClick={(e) => printCashPDF(e, 'CSprice_rpt')}
                                />
                              </Col>
                              <Col>
                                <Form.Select size="sm" onChange={(e) => fetchPriceCataloq(e.target.value)}>
                                  {logPriod &&
                                    logPriod.map((e, index) => (
                                      <option key={index} value={e.period_YEAR.toString() + e.period_MONTH.toString()}>
                                        <div className="text-end">
                                          {e.period_YEAR}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{e.period_MONTH}
                                        </div>
                                      </option>
                                    ))}
                                </Form.Select>
                              </Col>
                            </Row>
                          </div>
                          <div className="col-md-6 text-end">
                            <input
                              type="text"
                              className="form-control text-end"
                              placeholder="Search..."
                              style={{}}
                              autoFocus
                              value={search}
                              onChange={(e) => setSearch(e.target.value)}
                            />
                          </div>
                        </div>
                      }
                      customStyles={estilos1}
                    ></DataTable>
                  </div>
                </div>
              </div>

              <div className={activeProfileTab === 'checkoff-mobile' ? profilePanActiveClass : profilePanClass} id="checkoff-mobile">
                <div className="mt-3">
                  <div className="fieldset">
                    <div className="legend text-dark" style={{ fontSize: '13px' }}></div>
                    <DataTable
                      columns={checkoffMColumns}
                      data={filRecords}
                      progressPending={pending}
                      progressComponent={
                        <Button variant="primary" disabled>
                          <Spinner as="span" animation="grow" size="sm" role="status" aria-hidden="true" />
                          Loading...
                        </Button>
                      }
                      dense
                      fixedHeader
                      pagination
                      striped
                      highlightOnHover
                      bordered
                      size="sm"
                      subHeader
                      subHeaderComponent={
                        <div className="row w-100">
                          <div className="col-md-6 text-start">
                            <Row>
                              <Col>
                                <CsvDownloader
                                  style={{
                                    backgroundColor: '#454bad',
                                    color: 'white',
                                    fontSize: '15px',
                                    borderRadius: '12px',
                                    width: '120px'
                                  }}
                                  filename="checkoffPrice"
                                  extension=".csv"
                                  separator=","
                                  columns={columns2}
                                  datas={filRecords}
                                  text="Export csv"
                                />
                              </Col>
                              <Col>
                                <input
                                  style={{
                                    backgroundColor: '#48b559',
                                    color: 'white',
                                    fontSize: '20px',
                                    width: '120px',
                                    borderRadius: '14px'
                                  }}
                                  type="button"
                                  className="form form-control form-control-sm btn-sm btn-round"
                                  id="hpp"
                                  name="hpp"
                                  value="EXPORT PDF"
                                  onClick={(e) => printCashPDF(e, 'Mprice_rpt')}
                                />
                              </Col>
                              <Col>
                                <Form.Select size="sm" onChange={(e) => fetchPriceCataloq(e.target.value)}>
                                  {logPriod &&
                                    logPriod.map((e, index) => (
                                      <option key={index} value={e.period_YEAR.toString() + e.period_MONTH.toString()}>
                                        <div className="text-end">
                                          {e.period_YEAR}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{e.period_MONTH}
                                        </div>
                                      </option>
                                    ))}
                                </Form.Select>
                              </Col>
                            </Row>
                          </div>

                          <div className="col-md-6 text-end">
                            <input
                              type="text"
                              className="form-control text-end"
                              placeholder="Search..."
                              style={{}}
                              autoFocus
                              value={search}
                              onChange={(e) => setSearch(e.target.value)}
                            />
                          </div>
                        </div>
                      }
                      customStyles={estilos1}
                    ></DataTable>
                  </div>
                </div>
              </div>
            </div>
          </Row>
          {/* Modal start */}
        </>
      ) : (
        <>
          <NavLink to="/auth/signin-2" className="f-w-400">
            No component
          </NavLink>
        </>
      )}
    </React.Fragment>
  );
};

export default Reports;
